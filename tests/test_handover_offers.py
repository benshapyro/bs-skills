"""Who sees which handover reminder, without running an AI: python3 tests/test_handover_offers.py"""
import json
import os
import subprocess
import tempfile
import time
import unittest

HOOK = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),
                    "plugins", "project-setup", "hooks", "handover_nudge.py")
HOUR = 3600


class Offers(unittest.TestCase):
    def setUp(self):
        self.box = tempfile.TemporaryDirectory()
        self.addCleanup(self.box.cleanup)
        self.root = self.new_project("shop")

    def new_project(self, name):
        root = os.path.join(self.box.name, name)
        os.makedirs(root)
        self.git(root, "init", "-q", "-b", "main")
        self.git(root, "config", "user.email", "me@example.com")
        self.git(root, "config", "user.name", "Me")
        self.git(root, "config", "core.hooksPath", "/dev/null")
        self.write(root, "a.txt", "a")
        self.commit(root, "start", when=time.time() - 9 * 24 * HOUR)
        return root

    def git(self, root, *args, env=None):
        return subprocess.run(["git", "-C", root, *args], check=True, capture_output=True, text=True,
                              env={**os.environ, **(env or {})}).stdout

    def write(self, root, name, text):
        path = os.path.join(root, name)
        os.makedirs(os.path.dirname(path), exist_ok=True)
        with open(path, "w") as f:
            f.write(text)

    def commit(self, root, message, when=None, author=None):
        self.git(root, "add", "-A")
        dates = {"GIT_AUTHOR_DATE": "@%d +0000" % when, "GIT_COMMITTER_DATE": "@%d +0000" % when} if when else {}
        self.git(root, "commit", "-q", "-m", message, *(["--author", author] if author else []), env=dates)

    def keeps_notes(self, root, author=None):
        self.write(root, "docs/handovers/2026-01-01-first.md", "note")
        self.commit(root, "note", when=time.time() - 8 * 24 * HOUR, author=author)
        old = time.time() - 8 * 24 * HOUR
        os.utime(os.path.join(root, "docs/handovers/2026-01-01-first.md"), (old, old))

    def run_hook(self, event, root, env=None):
        full = {k: v for k, v in os.environ.items() if not k.startswith(("CLAUDE", "CODEX", "HANDOVER"))}
        full.update({"HANDOVER_STATE_DIR": os.path.join(self.box.name, "memory"), **(env or {})})
        done = subprocess.run(["/usr/bin/python3", HOOK], input=json.dumps({"cwd": root, **event}),
                              capture_output=True, text=True, env=full)
        self.assertEqual((done.returncode, done.stderr), (0, ""))
        return json.loads(done.stdout) if done.stdout else None

    def talk(self, session, said="add the VAT column", first=None):
        path = os.path.join(self.box.name, session + ".jsonl")
        with open(path, "w") as f:
            for line in ([first] if first else []) + [{"type": "user", "message": {"role": "user", "content": said}}]:
                f.write(json.dumps(line) + "\n")
        return path

    def session(self, name, root=None, said="add the VAT column", files=4, env=None, first=None):
        """A session that changes files, and what the reminder says after the reply."""
        root = root or self.root
        path = self.talk(name, said, first)
        time.sleep(0.02)
        for n in range(files):
            self.write(root, "work-%s-%d.txt" % (name, n), "x")
        return self.run_hook({"hook_event_name": "Stop", "session_id": name, "transcript_path": path}, root, env)

    def leave(self, hours=2):
        """Pretend the earlier sessions ended a while ago."""
        memory = os.path.join(self.box.name, "memory")
        for folder, _, names in os.walk(memory):
            for name in names:
                if name.startswith("left-"):
                    path = os.path.join(folder, name)
                    with open(path) as f:
                        left = json.load(f)
                    left["last"] -= hours * HOUR
                    with open(path, "w") as f:
                        json.dump(left, f)

    def start(self, name, root=None, env=None):
        said = self.run_hook({"hook_event_name": "SessionStart", "source": "startup", "session_id": name,
                              "transcript_path": os.path.join(self.box.name, name + ".jsonl")}, root or self.root, env)
        return said["hookSpecificOutput"]["additionalContext"] if said else ""

    # Coming back

    def test_new_person_new_project_gets_the_explanation_once_ever(self):
        self.assertIsNone(self.session("one"))
        self.leave()
        offer = self.start("two")
        for part in ("a short page saying", "no handover notes yet", "changed 4 files", "Create nothing unless they say yes"):
            self.assertIn(part, offer)
        self.session("two")
        self.leave()
        self.assertEqual(self.start("three"), "")
        self.leave(48)
        self.assertEqual(self.start("four"), "")
        self.assertFalse(os.path.exists(os.path.join(self.root, "docs")))

    def test_person_who_knows_notes_gets_a_short_offer_in_a_new_project(self):
        self.keeps_notes(self.root)
        self.start("zero")
        other = self.new_project("lab")
        self.session("one", other)
        self.leave()
        offer = self.start("two", other)
        self.assertIn("left no handover note", offer)
        self.assertNotIn("a short page saying", offer)

    def test_person_who_knows_notes_is_asked_at_most_daily_where_notes_exist(self):
        self.keeps_notes(self.root)
        self.session("one")
        self.leave()
        offer = self.start("two")
        self.assertIn("left no handover note", offer)
        self.assertNotIn("a short page saying", offer)
        self.session("two")
        self.leave()
        self.assertEqual(self.start("three"), "")
        for folder, _, names in os.walk(os.path.join(self.box.name, "memory")):
            if "asked" in names:
                old = time.time() - 21 * HOUR
                os.utime(os.path.join(folder, "asked"), (old, old))
        self.assertIn("left no handover note", self.start("four"))

    def test_new_person_in_a_project_with_notes_is_told_about_them_once(self):
        self.keeps_notes(self.root, author="Someone Else <else@example.com>")
        offer = self.start("one")
        for part in ("already keeps handover notes", "a short page saying", "2026-01-01-first.md"):
            self.assertIn(part, offer)
        self.assertEqual(self.start("two"), "")

    def test_nothing_to_say(self):
        self.assertEqual(self.start("one"), "")                 # nothing happened yet
        self.session("two", files=1)
        self.leave()
        self.assertEqual(self.start("three"), "")               # one small change isn't real work
        self.session("four")
        self.assertEqual(self.start("five"), "")                # the other session may still be going
        self.leave()
        self.assertEqual(self.start("four"), "")                # back in the same session

    def test_a_note_written_later_settles_it(self):
        self.session("one")
        # The next session writes the note itself.
        path = self.talk("two")
        time.sleep(0.02)
        self.write(self.root, "docs/handovers/2026-02-02-late.md", "note")
        self.run_hook({"hook_event_name": "Stop", "session_id": "two", "transcript_path": path}, self.root)
        self.leave()
        self.assertEqual(self.start("three"), "")

    def test_commits_count_and_older_changes_do_not(self):
        path = self.talk("one")
        time.sleep(1.1)
        self.write(self.root, "b.txt", "b")
        self.commit(self.root, "b")
        self.run_hook({"hook_event_name": "Stop", "session_id": "one", "transcript_path": path}, self.root)
        self.leave()
        self.assertIn("made 1 commit on branch `main`", self.start("two"))
        other = self.new_project("old")
        for n in range(5):
            self.write(other, "mine-%d.txt" % n, "x")
            old = time.time() - 3 * HOUR
            os.utime(os.path.join(other, "mine-%d.txt" % n), (old, old))
        self.session("three", other, files=0)
        self.leave()
        self.assertEqual(self.start("four", other), "")

    def test_worktrees_share_one_memory(self):
        tree = os.path.join(self.box.name, "tree")
        self.git(self.root, "worktree", "add", "-q", "-b", "side", tree)
        self.session("one", tree)
        self.leave()
        self.assertIn("branch `side`", self.start("two"))

    # Saying goodbye

    def reason(self, said):
        return said["reason"] if said else ""

    def test_goodbye_writes_only_where_notes_are_kept_and_known(self):
        self.keeps_notes(self.root)
        self.assertIn("write one note", self.reason(self.session("one", said="done for today")))

    def test_goodbye_offers_elsewhere(self):
        new = self.reason(self.session("one", said="done for today"))
        self.assertIn("a short page saying", new)
        self.assertIn("Create nothing unless they say yes", new)
        self.assertNotIn("write one note", new)
        self.leave()
        self.assertEqual(self.start("two"), "")                 # already asked in this project
        self.assertIsNone(self.session("three", said="done for today"))
        other = self.reason(self.session("four", self.new_project("lab"), said="done for today"))
        self.assertIn("in one sentence", other)

    def test_goodbye_to_a_new_person_where_others_keep_notes(self):
        self.keeps_notes(self.root, author="Someone Else <else@example.com>")
        self.assertIn("may not know them", self.reason(self.session("one", said="done for today")))

    def test_asking_and_declining(self):
        self.assertIn("write one note", self.reason(self.session("one", said="write a handover note please")))
        self.assertIsNone(self.session("two", said="no handover note, thanks. done for today"))
        self.assertIsNone(self.session("three", said="don't write a handover, I'm off"))
        self.assertIn("write one note", self.reason(self.session("four", said="don't forget, write the handover")))

    # Staying out of the way

    def test_off_switch(self):
        self.git(self.root, "config", "handover.reminders", "off")
        self.assertIsNone(self.session("one", said="done for today"))
        self.leave()
        self.assertEqual(self.start("two"), "")

    def test_automated_runs_are_ignored_and_do_not_use_up_the_offer(self):
        self.session("one")
        self.leave()
        self.assertEqual(self.start("robot", env={"CLAUDE_CODE_SESSION_ATTENDED": "0"}), "")
        self.assertEqual(self.start("robot", env={"CLAUDE_CODE_ENTRYPOINT": "sdk-cli"}), "")
        meta = {"type": "session_meta", "payload": {"originator": "codex_exec", "source": "exec"}}
        self.assertIsNone(self.session("codex", said="done for today", first=meta))
        meta = {"type": "session_meta", "payload": {"originator": "Codex Desktop", "source": {"subagent": {}}}}
        self.assertIsNone(self.session("helper", said="done for today", first=meta))
        self.assertIn("left no handover note", self.start("two"))

    def test_outside_a_project_and_bad_input(self):
        self.assertIsNone(self.run_hook({"hook_event_name": "SessionStart", "session_id": "x"}, self.box.name))
        self.assertIsNone(self.run_hook({"hook_event_name": "Stop", "session_id": None, "transcript_path": None}, self.root))
        self.assertIsNone(self.run_hook({"hook_event_name": "SessionStart"}, self.root,
                                        {"HANDOVER_STATE_DIR": "/dev/null/nope"}))


if __name__ == "__main__":
    unittest.main()
