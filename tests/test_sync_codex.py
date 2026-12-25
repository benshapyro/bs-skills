"""python3 tests/test_sync_codex.py"""
import contextlib
import importlib.util
import io
import json
import pathlib
import shutil
import tempfile
import unittest

HERE = pathlib.Path(__file__).resolve().parent.parent
spec = importlib.util.spec_from_file_location("sync_codex", HERE / "scripts/sync-codex.py")
sync = importlib.util.module_from_spec(spec)
spec.loader.exec_module(sync)


class SyncCodex(unittest.TestCase):
    def setUp(self):
        box = tempfile.TemporaryDirectory()
        self.addCleanup(box.cleanup)
        self.root = pathlib.Path(box.name).resolve()
        for folder in (".claude-plugin", ".agents"):
            shutil.copytree(HERE / folder, self.root / folder)
        for plugin in (HERE / "plugins").iterdir():
            for folder in (".claude-plugin", ".codex-plugin"):
                if (plugin / folder).is_dir():
                    shutil.copytree(plugin / folder, self.root / "plugins" / plugin.name / folder)

    def run_sync(self, check):
        out = io.StringIO()
        with contextlib.redirect_stdout(out):
            return sync.main(self.root, check), out.getvalue()

    def change(self, path, **values):
        path = self.root / path
        data = json.loads(path.read_text())
        data.update(values)
        path.write_text(json.dumps(data))

    def test_committed_files_match(self):
        self.assertEqual(self.run_sync(check=True), (0, ""))

    def test_a_new_version_is_caught_then_fixed(self):
        self.change("plugins/writing/.claude-plugin/plugin.json", version="9.9.9")
        code, said = self.run_sync(check=True)
        self.assertEqual(code, 1)
        self.assertIn("plugins/writing/.codex-plugin/plugin.json is out of step", said)
        self.assertEqual(self.run_sync(check=False)[0], 0)
        codex = json.loads((self.root / "plugins/writing/.codex-plugin/plugin.json").read_text())
        self.assertEqual(codex["version"], "9.9.9")
        self.assertTrue(codex["interface"]["shortDescription"])
        self.assertEqual(self.run_sync(check=True), (0, ""))

    def test_a_new_plugin_needs_its_codex_words(self):
        shutil.rmtree(self.root / "plugins/music/.codex-plugin")
        code, said = self.run_sync(check=False)
        self.assertEqual(code, 1)
        self.assertIn("music: add shortDescription, category, capabilities, defaultPrompt", said)

    def test_limits_and_unlisted_plugins(self):
        self.change("plugins/music/.claude-plugin/plugin.json", displayName="x" * 31)
        (self.root / "plugins/extra").mkdir()
        code, said = self.run_sync(check=True)
        self.assertEqual(code, 1)
        self.assertIn("Codex allows 30", said)
        self.assertIn("extra: not listed", said)


if __name__ == "__main__":
    unittest.main()
