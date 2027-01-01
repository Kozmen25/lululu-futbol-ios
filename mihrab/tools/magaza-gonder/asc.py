import pathlib, runpy
d = pathlib.Path(__file__).parent; a = (d / "adim.txt").read_text().strip(); assert a in ("oku", "hazirla", "gonder"); print("ADIM", a)
import sys; sys.path.insert(0, str(d))
runpy.run_path(str(d / f"{a}.py"))
