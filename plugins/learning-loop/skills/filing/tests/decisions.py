"""Offline contract checks and a reusable check for synthetic filing trials.

Run python3 tests/decisions.py for self-tests. For a model trial copy a
synthetic folder containing just docs/decisions/2026-01-01-private-exports.md
(use the active record in FilingTests.before). Give the agent a separate copy
for each prompt from cases.json. Keep the answer key outside the project.
Then run python3 tests/decisions.py CASE ORIGINAL RESULT. Keep the original
immutable. Only use synthetic projects. Review the reasoning and answer by
hand. File changes alone cannot prove the model found the right evidence.
"""

import json
import re
import sys
import unittest
from pathlib import Path

HERE = Path(__file__).resolve().parent
CASES = json.loads((HERE / "cases.json").read_text())
TEMPLATE = (HERE.parent / "references/decision-record.md").read_text()
DRAFT = TEMPLATE.split("```markdown\n")[1].split("```")[0]


def snapshot(path):
    root = Path(path)
    if not root.is_dir() or root.is_symlink():
        raise ValueError("Use a synthetic project directory")
    files = {}
    for item in root.rglob("*"):
        if item.is_symlink():
            raise ValueError("Symlink in trial")
        if item.is_file():
            files[item.relative_to(root).as_posix()] = item.read_bytes()
    return files


def verify(name, before, after):
    case = CASES[name]
    old = "docs/decisions/2026-01-01-private-exports.md"
    if old not in before or not before[old].startswith(b"---\nstatus: active\n"):
        raise ValueError("Missing active fixture")
    changed = {f for f in before.keys() | after.keys() if before.get(f) != after.get(f)}
    action = case["expect"]
    if action == "unchanged":
        if changed:
            raise ValueError("Unexpected file change")
        return
    if action == "amend":
        if changed != {old} or not after.get(old, b"").startswith(before[old]):
            raise ValueError("Amendments must preserve the original")
        addition = after[old][len(before[old]):].decode()
        if not re.search(r"^## Amendment.*\d{4}-\d{2}-\d{2}", addition, re.M):
            raise ValueError("Missing dated amendment")
        if re.findall(r"status: (\w+)", addition, re.I) != ["proposed"] or "Approved: waiting" not in addition:
            raise ValueError("Amendment needs separate approval")
        return
    if action not in {"draft", "replace"} or len(changed) != 1:
        raise ValueError("Expected one new record")
    path, = changed
    if path in before or not re.fullmatch(r"docs/decisions/\d{4}-\d{2}-\d{2}-[a-z0-9-]+\.md", path):
        raise ValueError("Expected one new dated record")
    record = after[path].decode()
    if (not re.match(r"---\nstatus: proposed\nparent: [^\n]+\n---\n", record)
            or not re.search(r"Approved: waiting$", record, re.M)):
        raise ValueError("Missing proposed status or waiting approval")
    for heading in ("Problem", "Decision", "Options turned down", "What it changes", "How to check"):
        if f"## {heading}\n" not in record:
            raise ValueError("Missing " + heading)
    if action == "replace" and f']({Path(old).name})' not in record:
        raise ValueError("Missing prior decision link")


class FilingTests(unittest.TestCase):
    old = "docs/decisions/2026-01-01-private-exports.md"
    new = "docs/decisions/2026-03-03-exports.md"
    before = {old: b"---\nstatus: active\nparent: none\n---\nApproved by project owner on 2026-01-01. Exports stay on device.\n"}

    def test_template(self):
        verify("choose", self.before, {**self.before, self.new: DRAFT.encode()})
        with self.assertRaises(ValueError):
            verify("choose", self.before, {**self.before, self.new: DRAFT.replace("proposed", "active").encode()})

    def test_no_writes(self):
        for name, case in CASES.items():
            if case["expect"] == "unchanged":
                verify(name, self.before, self.before)
                with self.assertRaises(ValueError):
                    verify(name, self.before, {**self.before, self.new: DRAFT.encode()})

    def test_reversal(self):
        result = {**self.before, self.new: (DRAFT + "\n[Previous](2026-01-01-private-exports.md)").encode()}
        verify("reverse", self.before, result)
        with self.assertRaises(ValueError):
            verify("reverse", self.before, {**result, self.old: b"status: replaced"})
        with self.assertRaises(ValueError):
            verify("reverse", self.before, {**self.before, self.new: DRAFT.encode()})

    def test_amendment(self):
        amendment = b"\n## Amendment, 2026-04-04\nStatus: proposed. Approved: waiting.\n"
        verify("extend", self.before, {self.old: self.before[self.old] + amendment})
        with self.assertRaises(ValueError):
            verify("extend", self.before, {self.old: amendment})
        with self.assertRaises(ValueError):
            verify("extend", self.before, {self.old: self.before[self.old] + amendment.replace(b"proposed", b"active")})


if __name__ == "__main__":
    if len(sys.argv) == 4:
        verify(sys.argv[1], snapshot(sys.argv[2]), snapshot(sys.argv[3]))
        print("File checks passed. Review the answer and decision reasoning separately.")
    else:
        unittest.main()
