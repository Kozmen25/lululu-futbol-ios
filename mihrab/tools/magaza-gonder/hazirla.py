# 1.0.9 sürüm kaydını hazırlar; İNCELEMEYE GÖNDERMEZ, içerik hakları beyanına dokunmaz.
import hashlib, pathlib, time, requests
from ortak import *; from metin import *
G = pathlib.Path(__file__).parent / "gorseller"
vs = surumler(); canli = [v for v in vs if v["attributes"]["appStoreState"] == "READY_FOR_SALE"][0]
v = [x for x in vs if x["attributes"]["versionString"] == VER]
acik = [x for x in vs if x["attributes"]["appStoreState"] not in ("READY_FOR_SALE", "REPLACED_WITH_NEW_VERSION") and x not in v]; assert not acik, acik
if v: assert v[0]["attributes"]["appStoreState"] in ("PREPARE_FOR_SUBMISSION", "DEVELOPER_REJECTED"); VID = v[0]["id"]
else: VID = req("POST", "/v1/appStoreVersions", {"data": {"type": "appStoreVersions", "attributes": {"platform": "IOS", "versionString": VER, "releaseType": "AFTER_APPROVAL"}, "relationships": {"app": {"data": {"type": "apps", "id": APP}}}}})["data"]["id"]
b = req("GET", "/v1/builds", **{"filter[app]": APP, "filter[version]": BUILD, "filter[preReleaseVersion.version]": VER})["data"]; assert len(b) == 1 and b[0]["attributes"]["processingState"] == "VALID"
req("PATCH", f"/v1/appStoreVersions/{VID}/relationships/build", {"data": {"type": "builds", "id": b[0]["id"]}})
eski = {l["attributes"]["locale"]: l["attributes"] for l in req("GET", f"/v1/appStoreVersions/{canli['id']}/appStoreVersionLocalizations")["data"]}
ls = req("GET", f"/v1/appStoreVersions/{VID}/appStoreVersionLocalizations")["data"]; assert [l["attributes"]["locale"] for l in ls] == ["tr"]
L = ls[0]; d = eski["tr"]["description"]; assert ESKI_MADDE in d
d = d.replace(ESKI_MADDE, YENI_MADDE).rstrip() + KAYNAK
req("PATCH", f"/v1/appStoreVersionLocalizations/{L['id']}", {"data": {"type": "appStoreVersionLocalizations", "id": L["id"], "attributes": {"whatsNew": YENI, "promotionalText": TANITIM, "description": d, "keywords": eski["tr"]["keywords"], "supportUrl": eski["tr"]["supportUrl"]}}})
def liste(sid): return req("GET", f"/v1/appScreenshotSets/{sid}/appScreenshots", limit=20)["data"]
def yukle(sid, f):
    data = f.read_bytes()
    s = req("POST", "/v1/appScreenshots", {"data": {"type": "appScreenshots", "attributes": {"fileName": f.name, "fileSize": len(data)}, "relationships": {"appScreenshotSet": {"data": {"type": "appScreenshotSets", "id": sid}}}}})["data"]
    for o in s["attributes"]["uploadOperations"]:
        requests.request(o["method"], o["url"], headers={h["name"]: h["value"] for h in o["requestHeaders"]}, data=data[o["offset"]:o["offset"] + o["length"]], timeout=120).raise_for_status()
    req("PATCH", f"/v1/appScreenshots/{s['id']}", {"data": {"type": "appScreenshots", "id": s["id"], "attributes": {"uploaded": True, "sourceFileChecksum": hashlib.md5(data).hexdigest()}}})
DEGIS = {"APP_IPHONE_67": ("04-m4-kuran.png", ["04-kuran-kitap.png", "05-kuran-meal.png"]), "APP_IPAD_PRO_3GEN_129": ("mihrab-ipad-3.png", ["mihrab-ipad-3-kuran.png", "mihrab-ipad-4-meal.png"])}
for s in req("GET", f"/v1/appStoreVersionLocalizations/{L['id']}/appScreenshotSets")["data"]:
    t = s["attributes"]["screenshotDisplayType"]; cikan, giren = DEGIS[t]; sid = s["id"]
    once = [i["attributes"]["fileName"] for i in liste(sid)]; print(t, "once", once)
    sira = []
    for n in once:
        if n == cikan: sira += giren
        elif n not in giren: sira.append(n)
    if cikan not in once and not set(giren) <= set(once): raise SystemExit("beklenmeyen görsel seti")
    if cikan in once: sira = sum([giren if n == cikan else [n] for n in once if n not in giren], [])
    else: sira = once
    for n in giren:
        if n not in once: yukle(sid, G / n)
    for i in liste(sid):
        if i["attributes"]["fileName"] == cikan: req("DELETE", f"/v1/appScreenshots/{i['id']}")
    for _ in range(20):
        ss = liste(sid)
        if all(i["attributes"]["assetDeliveryState"]["state"] == "COMPLETE" for i in ss): break
        time.sleep(6)
    idler = {i["attributes"]["fileName"]: i["id"] for i in ss}
    req("PATCH", f"/v1/appScreenshotSets/{sid}/relationships/appScreenshots", {"data": [{"type": "appScreenshots", "id": idler[n]} for n in sira]})
    print(t, "sonra", [(i["attributes"]["fileName"], i["attributes"]["assetDeliveryState"]["state"]) for i in liste(sid)])
o = req("GET", f"/v1/appStoreVersions/{canli['id']}/appStoreReviewDetail")["data"]["attributes"]
at = {k: o.get(k) for k in ("contactFirstName", "contactLastName", "contactPhone", "contactEmail", "demoAccountRequired")}; at["notes"] = NOT; assert len(NOT) <= 4000
r = req("GET", f"/v1/appStoreVersions/{VID}/appStoreReviewDetail", izin=(404,)).get("data")
if r: req("PATCH", f"/v1/appStoreReviewDetails/{r['id']}", {"data": {"type": "appStoreReviewDetails", "id": r["id"], "attributes": at}})
else: req("POST", "/v1/appStoreReviewDetails", {"data": {"type": "appStoreReviewDetails", "attributes": at, "relationships": {"appStoreVersion": {"data": {"type": "appStoreVersions", "id": VID}}}}})
import runpy; runpy.run_path(str(pathlib.Path(__file__).parent / "denetle.py"))
