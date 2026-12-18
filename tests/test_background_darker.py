"""The page background is 20% darker than the brand surfaces.

color-mix keeps 80% of each brand token and mixes in 20% black, which is
the darker treatment without painting a black band through the page.
"""
from pathlib import Path


def _read(name: str) -> str:
    return (Path(__file__).resolve().parent.parent / name).read_text(encoding="utf-8")


def test_background_colors_are_darker():
    css = _read("styles.css")
    html = _read("index.html")
    darker = "color-mix(in srgb, var(--brand-bg"
    assert darker in css
    assert darker in html
    assert "80%, black" in css
    assert "80%, black" in html
    assert "#0b1220 50%" not in css
    assert "linear-gradient(180deg, #d1d5db 0%, #0b1220 50%, #d1d5db 100%)" not in css
