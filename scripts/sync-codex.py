"""Keep the Codex plugin files in step with the Claude ones.

    python3 scripts/sync-codex.py           # write the Codex files
    python3 scripts/sync-codex.py --check   # change nothing; fail if they're out of step

The Claude files are the source for everything both apps share: name, version, description, author, links,
keywords and display name. Four things only Codex uses are written by hand, under "interface" in each
plugins/<name>/.codex-plugin/plugin.json, and kept: shortDescription, category, capabilities, defaultPrompt.
"""
import json
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
SHARED = ("name", "version", "description", "author", "homepage", "repository", "license", "keywords")
BY_HAND = ("shortDescription", "category", "capabilities", "defaultPrompt")


def text(data):
    return json.dumps(data, indent=2, ensure_ascii=False) + "\n"


def build(root):
    """Return ({path: wanted text}, [problems])."""
    market = json.loads((root / ".claude-plugin/marketplace.json").read_text())
    files, problems, entries = {}, [], []
    for plugin in market["plugins"]:
        name = plugin["name"]
        folder = root / "plugins" / name
        claude = json.loads((folder / ".claude-plugin/plugin.json").read_text())
        path = folder / ".codex-plugin/plugin.json"
        try:
            ours = json.loads(path.read_text()).get("interface", {})
        except (OSError, ValueError):
            ours = {}
        missing = [key for key in BY_HAND if not ours.get(key)]
        if missing:
            problems.append(f"{name}: add {', '.join(missing)} under \"interface\" in {path.relative_to(root)}")
            continue
        # OpenAI's limits: developers.openai.com/plugins/deploy/submission
        for key, value in (("displayName", claude["displayName"]), ("shortDescription", ours["shortDescription"])):
            if len(value) > 30:
                problems.append(f"{name}: {key} is {len(value)} characters; Codex allows 30")
        prompts = ours["defaultPrompt"]
        if not isinstance(prompts, list) or len(prompts) > 3 or any(len(p) > 128 for p in prompts):
            problems.append(f"{name}: defaultPrompt must be a list of up to 3 prompts, 128 characters each")
        files[path] = text({
            **{key: claude[key] for key in SHARED if key in claude},
            "skills": "./skills/",
            "interface": {
                "displayName": claude["displayName"],
                "shortDescription": ours["shortDescription"],
                "longDescription": claude["description"],
                "developerName": claude["author"]["name"],
                "category": ours["category"],
                "capabilities": ours["capabilities"],
                "websiteURL": claude["homepage"],
                "defaultPrompt": prompts,
            },
        })
        entries.append({
            "name": name,
            "source": {"source": "local", "path": f"./plugins/{name}"},
            "policy": {"installation": "AVAILABLE", "authentication": "ON_INSTALL"},
            "category": ours["category"],
        })
    files[root / ".agents/plugins/marketplace.json"] = text(
        {"name": market["name"], "interface": {"displayName": "BS Skills"}, "plugins": entries})
    listed = {plugin["name"] for plugin in market["plugins"]}
    for folder in sorted((root / "plugins").iterdir()):
        if folder.is_dir() and folder.name not in listed:
            problems.append(f"{folder.name}: not listed in .claude-plugin/marketplace.json")
    return files, problems


def main(root=ROOT, check=False):
    files, problems = build(root)
    if not problems:
        for path, wanted in files.items():
            if path.is_file() and path.read_text() == wanted:
                continue
            if check:
                problems.append(f"{path.relative_to(root)} is out of step. Run: python3 scripts/sync-codex.py")
            else:
                path.parent.mkdir(parents=True, exist_ok=True)
                path.write_text(wanted)
                print("wrote", path.relative_to(root))
    for problem in problems:
        print(problem)
    return int(bool(problems))


if __name__ == "__main__":
    sys.exit(main(check="--check" in sys.argv))
