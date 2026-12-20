"""Build one self-contained HTML file from the Math Squadron source."""

import argparse
import base64
from pathlib import Path


ROOT = Path(__file__).resolve().parent
ASSETS = ROOT / "assets"
FONT_RANGES = {
    "vietnamese": (
        "U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,"
        "U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+20AB"
    ),
    "latin": (
        "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,"
        "U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD"
    ),
}


def data_url(path, media_type):
    encoded = base64.b64encode(path.read_bytes()).decode("ascii")
    return f"data:{media_type};base64,{encoded}"


def build(destination):
    font_styles = []
    for subset, unicode_range in FONT_RANGES.items():
        url = data_url(ASSETS / f"montserrat-{subset}.woff2", "font/woff2")
        font_styles.append(
            "@font-face {font-family:Montserrat;font-style:normal;font-weight:400 800;"
            f"font-display:swap;src:url({url}) format('woff2');unicode-range:{unicode_range}}}"
        )

    source = (ROOT / "game.template.html").read_text(encoding="utf-8")
    license_text = (ASSETS / "montserrat-OFL.txt").read_text(encoding="utf-8").strip()
    stylesheet = (ROOT / "game.css").read_text(encoding="utf-8")
    scripts = ("questions.js", "unit10-operations.js", "unit10-divisibility.js",
               "flight.js", "flight-view.js", "session.js", "audio.js", "game.js")
    script = "\n\n".join((ROOT / name).read_text(encoding="utf-8").rstrip() for name in scripts)
    if script.count("OCEAN_DATA") != 1:
        raise ValueError("Expected exactly one OCEAN_DATA in the game scripts")
    parts = {
        "/* OFFLINE-FONTS */": "\n".join(font_styles),
        "/* GAME-CSS */": stylesheet.rstrip(),
        "LOGO_DATA": data_url(ASSETS / "algocore-logo.png", "image/png"),
        "FAVICON_DATA": data_url(ASSETS / "flight-icon.svg", "image/svg+xml"),
        "/* GAME-SCRIPT */": script.replace("OCEAN_DATA", data_url(ASSETS / "flight-route.webp", "image/webp")),
        "<!-- OFFLINE-LICENSE -->": f"<!--\n{license_text}\n-->",
    }
    for token, content in parts.items():
        if source.count(token) != 1:
            raise ValueError(f"Expected exactly one {token} in the template")
        source = source.replace(token, content)
    destination.write_text(source, encoding="utf-8", newline="\n")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("destination", type=Path)
    build(parser.parse_args().destination)
