# Mihrab: ekran görüntüleri (6.9"), fiyat Ücretsiz, Çin hariç tüm ülkeler
import os, time, json, glob, hashlib, subprocess, jwt, requests
tok = jwt.encode({"iss": "9d221dfb-0698-476a-8a98-7c618247a45b", "iat": int(time.time()), "exp": int(time.time()) + 1200, "aud": "appstoreconnect-v1"}, os.environ["ASC_KEY"], algorithm="ES256", headers={"kid": "5WTX2UXSDK", "typ": "JWT"})
H = {"Authorization": "Bearer " + tok, "Content-Type": "application/json"}; B = "https://api.appstoreconnect.apple.com"
def req(m, p, body=None):
    r = requests.request(m, B + p, headers=H, json=body, timeout=60); print(m, p.split("?")[0], r.status_code)
    if r.status_code >= 400: print(r.text[:1500])
    return r.json() if r.text else {}
AID = "6848850472"; LOC = "9176ec3d-d9bd-4b1c-89ab-4b51af11ec8f"
# 1) Ekran görüntüleri
subprocess.run("git fetch -q --depth 1 origin mihrab-ekran && mkdir -p /tmp/ek && git --work-tree=/tmp/ek checkout FETCH_HEAD -- .", shell=True, check=True)
files = sorted(glob.glob("/tmp/ek/*.png")); print("FILES", [os.path.basename(f) for f in files])
sets = req("GET", f"/v1/appStoreVersionLocalizations/{LOC}/appScreenshotSets")["data"]
s = next((x for x in sets if x["attributes"]["screenshotDisplayType"] == "APP_IPHONE_67"), None)
if not s:
    s = req("POST", "/v1/appScreenshotSets", {"data": {"type": "appScreenshotSets", "attributes": {"screenshotDisplayType": "APP_IPHONE_67"},
        "relationships": {"appStoreVersionLocalization": {"data": {"type": "appStoreVersionLocalizations", "id": LOC}}}}})["data"]
existing = req("GET", f"/v1/appScreenshotSets/{s['id']}/appScreenshots")["data"]
print("EXISTING", len(existing))
if not existing:
    for i, f in enumerate(files, 1):
        data = open(f, "rb").read(); name = f"mihrab-{i}.png"
        sc = req("POST", "/v1/appScreenshots", {"data": {"type": "appScreenshots", "attributes": {"fileName": name, "fileSize": len(data)},
            "relationships": {"appScreenshotSet": {"data": {"type": "appScreenshotSets", "id": s["id"]}}}}})["data"]
        for op in sc["attributes"]["uploadOperations"]:
            hd = {h["name"]: h["value"] for h in op["requestHeaders"]}
            r = requests.request(op["method"], op["url"], headers=hd, data=data[op["offset"]:op["offset"] + op["length"]], timeout=120); print("PART", r.status_code)
        req("PATCH", f"/v1/appScreenshots/{sc['id']}", {"data": {"type": "appScreenshots", "id": sc["id"], "attributes": {"uploaded": True, "sourceFileChecksum": hashlib.md5(data).hexdigest()}}})
    time.sleep(20)
for x in req("GET", f"/v1/appScreenshotSets/{s['id']}/appScreenshots")["data"]:
    print("SHOT", x["attributes"]["fileName"], json.dumps(x["attributes"].get("assetDeliveryState")))
# 2) Fiyat: Ücretsiz
pp = req("GET", f"/v1/apps/{AID}/appPricePoints?filter[territory]=USA&limit=200")["data"]
free = next(p for p in pp if float(p["attributes"]["customerPrice"]) == 0.0); print("FREE", free["id"])
req("POST", "/v1/appPriceSchedules", {"data": {"type": "appPriceSchedules", "relationships": {
    "app": {"data": {"type": "apps", "id": AID}}, "baseTerritory": {"data": {"type": "territories", "id": "USA"}},
    "manualPrices": {"data": [{"type": "appPrices", "id": "${p1}"}]}}},
    "included": [{"type": "appPrices", "id": "${p1}", "attributes": {"startDate": None},
                  "relationships": {"appPricePoint": {"data": {"type": "appPricePoints", "id": free["id"]}}}}]})
# 3) Ülkeler: Çin anakarası hariç hepsi
terr = [t["id"] for t in req("GET", "/v1/territories?limit=200")["data"] if t["id"] != "CHN"]; print("TERR", len(terr))
inc = [{"type": "territoryAvailabilities", "id": f"${{t{i}}}", "attributes": {"available": True},
        "relationships": {"territory": {"data": {"type": "territories", "id": t}}}} for i, t in enumerate(terr)]
req("POST", "/v2/appAvailabilities", {"data": {"type": "appAvailabilities", "attributes": {"availableInNewTerritories": True},
    "relationships": {"app": {"data": {"type": "apps", "id": AID}},
                      "territoryAvailabilities": {"data": [{"type": "territoryAvailabilities", "id": x["id"]} for x in inc]}}}, "included": inc})
# 4) Derlemeler
for b in req("GET", f"/v1/builds?filter[app]={AID}")["data"]:
    print("BUILD", b["id"], b["attributes"]["version"], b["attributes"]["processingState"])
