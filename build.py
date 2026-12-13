"""Build the offline edition from the same sources and assets as index.html."""
import base64
import re
from pathlib import Path

root = Path(__file__).resolve().parent
modules = {}
imports = re.compile(r'^import\s+[^;]+?\s+from\s+"([^"]+)";\s*', re.MULTILINE)


def bundle(path):
    """Load the game's named imports once, before their dependents."""
    path = path.resolve()
    if path in modules:
        return
    src = path.read_text(encoding="utf-8")
    for name in imports.findall(src):
        bundle(path.parent / name)
    src = re.sub(r"^export\s+", "", imports.sub("", src), flags=re.MULTILINE)
    modules[path] = f"// ===== {path.relative_to(root).as_posix()} =====\n{src}\n"


def inline(match):
    name = match[1]
    path = root / (name if name.startswith("assets/") else "assets/audio/sfx/" + name)
    mime = {".svg": "image/svg+xml", ".ttf": "font/ttf", ".mp3": "audio/mpeg", ".webp": "image/webp"}
    data = base64.b64encode(path.read_bytes()).decode("ascii")
    return f'"data:{mime[path.suffix]};base64,{data}"'


bundle(root / "js/main.js")
js = "".join(modules.values())
css = (root / "css/style.css").read_text(encoding="utf-8")
html = (root / "index.html").read_text(encoding="utf-8")
html = html.replace('<link rel="stylesheet" href="css/style.css" />', f"<style>\n{css}</style>")
html = html.replace('<script type="module" src="js/main.js"></script>',
                    "<script>\n(() => {\n" + js + "})();\n</script>")
html = re.sub(r'"(?:\.\./)?((?:assets/[^"]+\.(?:svg|ttf|webp|mp3))|\w+\.mp3)"', inline, html)
target = root / "dist/minigolf.html"
target.parent.mkdir(exist_ok=True)
target.write_bytes(html.encode("utf-8"))
print("bundled", target.stat().st_size, "bytes")
