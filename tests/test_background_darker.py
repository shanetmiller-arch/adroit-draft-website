"""The page backdrop should sit darker than bare white in both themes.

The previous check multiplied a channel by the wrong factor and failed on import.
This reads the brand tokens the stylesheet actually ships.
"""
import re
from pathlib import Path


def _hex_luminance(value: str) -> float:
    channel = value.lstrip('#')
    red = int(channel[0:2], 16) / 255
    green = int(channel[2:4], 16) / 255
    blue = int(channel[4:6], 16) / 255
    return 0.2126 * red + 0.7152 * green + 0.0722 * blue


def _token(css: str, name: str) -> str:
    match = re.search(rf'{name}\s*:\s*(#[0-9a-fA-F]{{6}})', css)
    assert match, f'{name} is not defined as a hex color'
    return match.group(1)


def test_light_background_is_darker_than_white():
    css = Path('styles.css').read_text(encoding='utf-8')
    light = css.split('@media', 1)[0]
    paper = _token(light, '--brand-bg-light')
    assert _hex_luminance(paper) < _hex_luminance('#ffffff')
    assert paper.lower() != '#ffffff'


def test_dark_mode_background_is_dark():
    css = Path('styles.css').read_text(encoding='utf-8')
    dark = _token(css, '--brand-bg-dark')
    assert _hex_luminance(dark) < 0.15
