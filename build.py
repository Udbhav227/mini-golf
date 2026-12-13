"""Bundles the ES-module source into ONE self-contained HTML file (dist/minigolf.html)."""
import pathlib, re
root = pathlib.Path(__file__).parent
order = ["config.js","core/math.js","core/EventBus.js","core/StateMachine.js","core/Loop.js","levels.js",
 "game/movers.js","game/Level.js","game/Ball.js","game/Session.js","game/ScoreStore.js","systems/Physics.js",
 "systems/AimController.js","systems/GamepadController.js","systems/SoundEngine.js","systems/MusicPlayer.js","systems/Effects.js","render/Ambient.js","render/MenuScene.js","render/Background.js",
 "render/Renderer.js","ui/views.js","ui/Overlay.js","ui/Hud.js","ui/Toast.js","game/Game.js","main.js"]
js = ""
for name in order:
    src = (root / "js" / name).read_text()
    src = re.sub(r"^import .*;\s*$", "", src, flags=re.M)
    src = re.sub(r"^export\s+", "", src, flags=re.M)
    js += f"// ===== {name} =====\n{src}\n"
html = (root / "index.html").read_text()
html = html.replace('<link rel="stylesheet" href="css/style.css">', "<style>\n" + (root / "css/style.css").read_text() + "</style>")
html = html.replace('<script type="module" src="js/main.js"></script>', "<script>\n(() => {\n" + js + "})();\n</script>")
(root / "dist").mkdir(exist_ok=True)
(root / "dist" / "minigolf.html").write_text(html)
print("bundled", len(html), "bytes")
