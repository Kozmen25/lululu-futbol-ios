# Ömer (2027-01-01 14:17 UTC): "ben test ettim güzel olmuş gönder ios a"; 14:23 "İşaretledim" (içerik hakları)
import pathlib, runpy, time
from ortak import *
g = runpy.run_path(str(pathlib.Path(__file__).parent / "denetle.py")); v, VER = g["v"], g["VER"]
if g["HAK"] != "USES_THIRD_PARTY_CONTENT": raise SystemExit(f"GÖNDERİLMEDİ: içerik hakları hâlâ {g['HAK']}")
assert v["attributes"]["appStoreState"] == "PREPARE_FOR_SUBMISSION" and g["b"]["version"] == g["BUILD"]
F = {"filter[app]": APP, "filter[platform]": "IOS"}
assert not req("GET", "/v1/reviewSubmissions", **F, **{"filter[state]": "WAITING_FOR_REVIEW,IN_REVIEW,UNRESOLVED_ISSUES"})["data"], "açık gönderim var"
a = req("GET", "/v1/reviewSubmissions", **F, **{"filter[state]": "READY_FOR_REVIEW"})["data"]
S = a[0]["id"] if a else req("POST", "/v1/reviewSubmissions", {"data": {"type": "reviewSubmissions", "attributes": {"platform": "IOS"}, "relationships": {"app": {"data": {"type": "apps", "id": APP}}}}})["data"]["id"]
it = req("GET", f"/v1/reviewSubmissions/{S}/items", include="appStoreVersion")["data"]
if not it: req("POST", "/v1/reviewSubmissionItems", {"data": {"type": "reviewSubmissionItems", "relationships": {"reviewSubmission": {"data": {"type": "reviewSubmissions", "id": S}}, "appStoreVersion": {"data": {"type": "appStoreVersions", "id": v["id"]}}}}})
else: assert len(it) == 1 and it[0]["relationships"]["appStoreVersion"]["data"]["id"] == v["id"]
r = req("PATCH", f"/v1/reviewSubmissions/{S}", {"data": {"type": "reviewSubmissions", "id": S, "attributes": {"submitted": True}}})
print("GONDERIM", r["data"]["attributes"]); time.sleep(8)
for x in surumler()[:2]: print("SON DURUM", x["attributes"]["versionString"], x["attributes"]["appStoreState"], x["attributes"]["releaseType"])
