"""Handover reminders for Claude Code and Codex. One script, two moments.

When a session starts (SessionStart): if an earlier session in this project did real work and left no
handover note, the assistant is told to offer one, after doing what the person asked. Someone who
hasn't met handover notes before gets a short explanation.

After each reply (Stop): quietly remembers whether this session did real work without a note, for the
next start. If the person says they're stopping, the assistant writes the note, or offers one if this
project has never kept notes.

It never writes a note itself, and stays silent when:
  - the folder isn't a git project, or nobody is there to answer (automated runs, subagents);
  - `git config handover.reminders off` is set in the project;
  - it has already asked: once ever in a project without notes, once a day in one that keeps them.

What it remembers stays on this computer, in ~/.local/state/bs-skills/handover (small files: the
project folder, branch, counts and where the conversation is stored). Deleting that folder is safe.
"""
import datetime
import hashlib
import json
import os
import re
import subprocess
import sys
import time

QUIET = 30 * 60           # a session untouched for this long counts as left
ASK_AGAIN = 20 * 3600     # in projects that keep notes
FORGET = 30 * 24 * 3600   # unfinished business older than this is dropped
MIN_FILES = 3             # changed files that count as real work when nothing was committed

STOPPING = re.compile(
    r"\b(stopping|stop (for|here)|done for (the day|today|now|tonight)|that'?s (it|all|enough) for (today|now|tonight)"
    r"|wrap(ping)? (it )?up|call(ing)? it a day|signing off|logging off|heading off|i'?m off\b|good ?night"
    r"|see you tomorrow|end (of|the) (day|session)|write (the|a) handover|handover note)",
    re.IGNORECASE,
)
ASKED = re.compile(r"\b(write|leave|make|create|do) (me )?(the|a) handover", re.IGNORECASE)
DECLINED = re.compile(r"\b(no|not|don'?t(?! forget)|without|skip|never)\b[^.,!?\n]{0,40}\bhandovers?\b", re.IGNORECASE)

WHAT = (
    "a handover note is a short page saying what got done, what's left and what to watch out for, so the next "
    "session doesn't start from zero, and it's saved in this project's docs/handovers/ folder"
)
MANNERS = (
    " Create nothing unless they say yes. If they say no or don't answer, carry on and don't bring it up again. "
    "If they ask to turn these reminders off, run `git config handover.reminders off` in the project."
)


def git(cwd, *args):
    try:
        result = subprocess.run(["git", "-C", cwd, *args], capture_output=True, text=True, errors="replace", timeout=5)
    except (OSError, subprocess.SubprocessError):
        return 1, ""
    return result.returncode, result.stdout


def entries(transcript_path, limit=None):
    try:
        with open(transcript_path, encoding="utf-8", errors="replace") as f:
            for number, line in enumerate(f):
                if limit is not None and number >= limit:
                    return
                try:
                    entry = json.loads(line)
                except ValueError:
                    continue
                if isinstance(entry, dict):
                    yield entry
    except (OSError, TypeError):
        return


def latest_person_message(transcript_path):
    """Return the text of the last message the person typed, or ''."""
    last = ""
    for entry in entries(transcript_path):
        if entry.get("isMeta"):
            continue
        payload = entry.get("payload") or {}
        if not isinstance(payload, dict):
            continue
        if entry.get("type") == "user":
            origin = entry.get("origin") or {}
            message = entry.get("message") or {}
            if not isinstance(origin, dict) or origin.get("kind") not in (None, "human"):
                continue
            if not isinstance(message, dict):
                continue
            content = message.get("content")
        elif entry.get("type") == "event_msg" and payload.get("type") == "user_message":
            content = payload.get("message")
        elif (entry.get("type") == "response_item" and payload.get("type") == "message"
              and payload.get("role") == "user"):
            content = payload.get("content")
        else:
            continue
        if isinstance(content, list):
            content = " ".join(c["text"] for c in content if isinstance(c, dict)
                               and c.get("type") in ("text", "input_text")
                               and isinstance(c.get("text"), str))
        if isinstance(content, str):
            text = re.sub(r"<system-reminder>.*?</system-reminder>", "", content, flags=re.DOTALL).strip()
            if text.startswith(("# AGENTS.md instructions for ", "<environment_context>",
                                "<skill>", "<turn_aborted>", "<subagent_notification>")):
                continue
            if text:
                last = text
    return last


def someone_there(transcript_path):
    """False for automated runs and subagents, where nobody would see an offer."""
    if os.environ.get("HANDOVER_ATTENDED") == "1":  # for tests
        return True
    if os.environ.get("CLAUDE_CODE_SESSION_ATTENDED") == "0" or os.environ.get("CLAUDE_CODE_ENTRYPOINT") == "sdk-cli":
        return False
    for entry in entries(transcript_path, 1):
        payload = entry.get("payload")
        if entry.get("type") == "session_meta" and isinstance(payload, dict):
            return payload.get("originator") != "codex_exec" and not isinstance(payload.get("source"), dict)
    return True


def started_at(transcript_path):
    """When this session began: the later of the file's creation and its first dated line."""
    times = []
    try:
        born = getattr(os.stat(transcript_path), "st_birthtime", None)
        if born:
            times.append(born)
    except (OSError, TypeError):
        pass
    for entry in entries(transcript_path, 50):
        stamp = entry.get("timestamp")
        if isinstance(stamp, str):
            try:
                times.append(datetime.datetime.fromisoformat(stamp.replace("Z", "+00:00")).timestamp())
                break
            except ValueError:
                continue
    return max(times) if times else time.time() - 12 * 3600


def work_since(root, since):
    """Return (commits made, files changed but not committed) since a time."""
    _, log = git(root, "log", "--since=@%d" % int(since), "--format=%H")
    code, status = git(root, "status", "--porcelain", "-z", "--untracked-files=all")
    files = 0
    if code == 0:
        parts = iter(status.split("\0"))
        for part in parts:
            if len(part) < 4:
                continue
            if part[0] in "RC":
                next(parts, None)  # the old name
            path = os.path.join(root, part[3:])
            try:
                changed = os.lstat(path).st_mtime
            except OSError:  # deleted: the folder's own time shows when
                try:
                    changed = os.stat(os.path.dirname(path)).st_mtime
                except OSError:
                    changed = since
            files += changed >= since
    return len(log.split()), files


def notes(root):
    folder = os.path.join(root, "docs", "handovers")
    try:
        return sorted(n for n in os.listdir(folder) if n.endswith(".md") and n.lower() != "readme.md")
    except OSError:
        return []


def note_since(root, since):
    folder = os.path.join(root, "docs", "handovers")
    for name in notes(root):
        try:
            if os.path.getmtime(os.path.join(folder, name)) >= since:
                return True
        except OSError:
            continue
    return False


class Memory:
    """Small files on this computer, shared by Claude Code and Codex."""

    def __init__(self, project):
        base = os.environ.get("HANDOVER_STATE_DIR") or os.path.join(
            os.environ.get("XDG_STATE_HOME") or os.path.join(os.path.expanduser("~"), ".local", "state"),
            "bs-skills", "handover")
        self.base = base
        self.folder = os.path.join(base, project)
        os.makedirs(self.folder, exist_ok=True)

    def path(self, name, everywhere=False):
        return os.path.join(self.base if everywhere else self.folder, name)

    def age(self, name, everywhere=False):
        try:
            return time.time() - os.path.getmtime(self.path(name, everywhere))
        except OSError:
            return None

    def mark(self, name, everywhere=False):
        with open(self.path(name, everywhere), "w") as f:
            f.write(str(int(time.time())))

    def claim(self, name):
        """True for the first caller only, so two copies running at once don't both ask."""
        try:
            with open(self.path(name), "x"):
                return True
        except FileExistsError:
            return False

    def drop(self, name):
        try:
            os.remove(self.path(name))
        except OSError:
            pass

    def unfinished(self):
        found = []
        for name in os.listdir(self.folder):
            if not name.startswith("left-"):
                continue
            try:
                with open(self.path(name)) as f:
                    left = json.load(f)
                left["name"] = name
                if time.time() - left["last"] > FORGET:
                    self.drop(name)
                else:
                    found.append(left)
            except (OSError, ValueError, KeyError, TypeError):
                self.drop(name)
        return sorted(found, key=lambda x: x["last"])


def knows_handovers(root, memory):
    """Has this person met handover notes, here or in another project?"""
    if memory.age("known", everywhere=True) is not None:
        return True
    _, email = git(root, "config", "user.email")
    if email.strip():
        _, theirs = git(root, "log", "-1", "--fixed-strings", "--author=<%s>" % email.strip(), "--format=%H",
                        "--", "docs/handovers")
        if theirs.strip():
            memory.mark("known", everywhere=True)
            return True
    return False


def plural(count, word):
    return "%d %s%s" % (count, word, "" if count == 1 else "s")


def describe(left):
    did = []
    if left.get("commits"):
        did.append("made " + plural(left["commits"], "commit"))
    if left.get("files"):
        did.append("changed %s without committing" % plural(left["files"], "file"))
    where = " on branch `%s`" % left["branch"] if left.get("branch") else ""
    return " and ".join(did) + where


def on_start(event, root, memory):
    session = str(event.get("session_id") or "")
    left = []
    for item in memory.unfinished():
        if item.get("session") == session or time.time() - item["last"] < QUIET:
            continue
        if note_since(item.get("root") or root, item["started"]) or note_since(root, item["started"]):
            memory.drop(item["name"])
            continue
        left.append(item)

    kept = notes(root)
    known = knows_handovers(root, memory)
    if not left and (known or not kept):
        return
    if left and known and kept:
        age = memory.age("asked")
        if age is not None and age < ASK_AGAIN:
            return
        memory.mark("asked")
    elif not kept and not memory.claim("asked"):
        return

    lines = ["Reminder from the handover skill (project-setup plugin). First do what the person asks. Then, at the end "
             "of that same reply, add this in a sentence or two, in your own words:"]
    if kept and not known:
        lines.append("this project already keeps handover notes, and this person may not have come across them. Say so, "
                     "explain that " + WHAT + ", and offer to catch them up from the latest one, docs/handovers/"
                     + kept[-1] + ".")
    if left:
        last = left[-1]
        many = "%d earlier sessions" % len(left) if len(left) > 1 else "an earlier session"
        lines.append("%s did work here and left no handover note (the latest %s). Offer to write one now from the saved "
                     "changes." % (many, describe(last)))
        if not kept and not known:
            lines.append("This project has no handover notes yet, so first explain that " + WHAT + ".")
        if last.get("transcript") and os.path.exists(last["transcript"]):
            lines.append("If they say yes, follow \"A note for an earlier session\" in the handover skill; that "
                         "conversation is stored at " + last["transcript"] + ".")
        else:
            lines.append("If they say yes, follow \"A note for an earlier session\" in the handover skill.")
    memory.mark("known", everywhere=True)
    for item in left:
        memory.drop(item["name"])
    print(json.dumps({"hookSpecificOutput": {"hookEventName": "SessionStart",
                                             "additionalContext": " ".join(lines) + MANNERS}}))


def on_reply(event, root, memory):
    transcript = event.get("transcript_path") or ""
    session = str(event.get("session_id") or "unknown")
    safe = re.sub(r"[^A-Za-z0-9_-]", "", session) or "unknown"
    started = started_at(transcript)
    commits, files = work_since(root, started)
    wrote = note_since(root, started)

    if wrote:
        memory.mark("known", everywhere=True)
    if wrote or not (commits or files >= MIN_FILES):
        memory.drop("left-" + safe)
    else:
        _, branch = git(root, "branch", "--show-current")
        left = {"session": session, "root": root, "branch": branch.strip(), "commits": commits, "files": files,
                "transcript": transcript, "started": started, "last": time.time()}
        temporary = memory.path("tmp-%s-%d" % (safe, os.getpid()))
        with open(temporary, "w") as f:
            json.dump(left, f)
        os.replace(temporary, memory.path("left-" + safe))

    if wrote or not (commits or files):
        return
    said = latest_person_message(transcript)
    if DECLINED.search(said) or not STOPPING.search(said):
        return
    kept = notes(root)
    asked = bool(ASKED.search(said))
    known = knows_handovers(root, memory)
    if not asked and not kept and memory.age("asked") is not None:
        return
    if not memory.claim("reminded-" + safe):
        return

    opening = ("Reminder from the handover skill: the person sounds like they're stopping, real work happened in this "
               "project, and no handover note was written this session. ")
    ending = " If they aren't actually stopping, ignore this and carry on. This reminder only appears once per session."
    if asked or (kept and known):
        reason = opening + "Follow the handover skill now: write one note in docs/handovers/, then finish your reply." + ending
    else:
        memory.mark("asked")
        if kept:
            offer = "This project keeps handover notes, but this person may not know them. Explain that " + WHAT + ", and ask if they'd like one before they go."
        elif known:
            offer = "This project has no handover notes yet. Ask, in one sentence, if they'd like one before they go."
        else:
            offer = "This project has no handover notes yet, and this person may not know them. Explain that " + WHAT + ", and ask if they'd like one before they go."
        memory.mark("known", everywhere=True)
        reason = opening + offer + MANNERS + ending
    print(json.dumps({"decision": "block", "reason": reason}))


def main():
    try:
        event = json.load(sys.stdin)
    except ValueError:
        return 0
    if not isinstance(event, dict) or event.get("stop_hook_active"):
        return 0
    code, root = git(event.get("cwd") or os.getcwd(), "rev-parse", "--show-toplevel")
    root = root.strip()
    if code != 0 or not root or not someone_there(event.get("transcript_path")):
        return 0
    if git(root, "config", "--get", "handover.reminders")[1].strip().lower() in ("off", "false", "no"):
        return 0
    # Every worktree of a project shares one memory.
    _, shared = git(root, "rev-parse", "--path-format=absolute", "--git-common-dir")
    project = hashlib.sha256((shared.strip() or root).encode()).hexdigest()[:16]
    try:
        memory = Memory(project)
        if event.get("hook_event_name") == "SessionStart":
            on_start(event, root, memory)
        else:
            on_reply(event, root, memory)
    except OSError:
        pass  # a reminder is never worth an error message
    return 0


if __name__ == "__main__":
    sys.exit(main())
