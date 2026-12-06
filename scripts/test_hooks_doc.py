"""Regression checks for docs/console/software/hooks.md (run: python3 scripts/test_hooks_doc.py)."""
import pathlib
import re

DOC = pathlib.Path(__file__).resolve().parent.parent / "docs/console/software/hooks.md"
text = re.sub(r"\s+", " ", DOC.read_text())


def test_uninstall_skipped_when_app_leaves_catalog():
    assert "serves secret variables only for an app in the device's catalog" in text
    assert "its uninstall hook is therefore always skipped" in text
    assert ("removed {name}, its uninstall script was skipped: the secret params "
            "of this app are not available") in text
    assert "changed after the app left the catalog" not in text


def test_comment_only_body_not_a_command():
    assert "Comment lines (starting with `#`) and blank lines do not count as commands" in text
    assert ("The script has no commands, only the interpreter line, comments or "
            "blank lines.") in text
    assert "no commands after the interpreter line" not in text


if __name__ == "__main__":
    test_uninstall_skipped_when_app_leaves_catalog()
    test_comment_only_body_not_a_command()
    print("ok")
