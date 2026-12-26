"""Bundle the edgekit source into public/playground/edgekit.zip for the browser playground.

The playground imports this archive into Pyodide, so the page runs the real library and not a
port of it. Re-run after changing edgekit:

    python scripts/sync_playground.py [path/to/edgekit]     # default: ../edgekit
"""
import sys
import zipfile
from pathlib import Path

docs = Path(__file__).resolve().parent.parent
src = (Path(sys.argv[1]) if len(sys.argv) > 1 else docs.parent / "edgekit") / "src"
out = docs / "public" / "playground" / "edgekit.zip"
# The mcp package is a server for desktop tools; the browser never imports it.
SKIP = {"__pycache__", "mcp"}
files = sorted(p for p in (src / "edgekit").rglob("*.py") if not SKIP & set(p.relative_to(src / "edgekit").parts[:-1]))
if not files:
    sys.exit(f"no edgekit source under {src}")
out.parent.mkdir(parents=True, exist_ok=True)
with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as z:
    for p in files:
        info = zipfile.ZipInfo(str(p.relative_to(src)), date_time=(2026, 1, 1, 0, 0, 0))  # reproducible bytes
        info.compress_type = zipfile.ZIP_DEFLATED
        z.writestr(info, p.read_bytes())
print(f"{len(files)} files -> {out.relative_to(docs)} ({out.stat().st_size / 1024:.0f} KB)")
