# Mihrab: iPad 13 inç ekran görüntülerini yükle
import os, time, json, glob, hashlib, subprocess, jwt, requests
tok = jwt.encode({"iss": "9d221dfb-0698-476a-8a98-7c618247a45b", "iat": int(time.time()), "exp": int(time.time()) + 1200, "aud": "appstoreconnect-v1"}, os.environ["ASC_KEY"], algorithm="ES256", headers={"kid": "5WTX2UXSDK", "typ": "JWT"})
H = {"Authorization": "Bearer " + tok, "Content-Type": "application/json"}; B = "https://api.appstoreconnect.apple.com"
def req(m, p, body=None):
    r = requests.request(m, B + p, headers=H, json=body, timeout=60); print(m, p.split("?")[0], r.status_code)
    if r.status_code >= 400: print(r.text[:1500])
    return r.json() if r.text else {}
LOC = "9176ec3d-d9bd-4b1c-89ab-4b51af11ec8f"; DT = "APP_IPAD_PRO_3GEN_129"
subprocess.run("git fetch -q --depth 1 origin mihrab-ekran && mkdir -p /tmp/ek && git --work-tree=/tmp/ek checkout FETCH_HEAD -- .", shell=True, check=True)
files = sorted(glob.glob("/tmp/ek/ipad/*.png")); print("FILES", len(files))
sets = req("GET", f"/v1/appStoreVersionLocalizations/{LOC}/appScreenshotSets")["data"]
print("SETS", [x["attributes"]["screenshotDisplayType"] for x in sets])
s = next((x for x in sets if x["attributes"]["screenshotDisplayType"] == DT), None)
if not s:
    s = req("POST", "/v1/appScreenshotSets", {"data": {"type": "appScreenshotSets", "attributes": {"screenshotDisplayType": DT},
        "relationships": {"appStoreVersionLocalization": {"data": {"type": "appStoreVersionLocalizations", "id": LOC}}}}})["data"]
if not req("GET", f"/v1/appScreenshotSets/{s['id']}/appScreenshots")["data"]:
    for i, f in enumerate(files, 1):
        data = open(f, "rb").read()
        sc = req("POST", "/v1/appScreenshots", {"data": {"type": "appScreenshots", "attributes": {"fileName": f"mihrab-ipad-{i}.png", "fileSize": len(data)},
            "relationships": {"appScreenshotSet": {"data": {"type": "appScreenshotSets", "id": s["id"]}}}}})["data"]
        for op in sc["attributes"]["uploadOperations"]:
            hd = {h["name"]: h["value"] for h in op["requestHeaders"]}
            requests.request(op["method"], op["url"], headers=hd, data=data[op["offset"]:op["offset"] + op["length"]], timeout=120)
        req("PATCH", f"/v1/appScreenshots/{sc['id']}", {"data": {"type": "appScreenshots", "id": sc["id"], "attributes": {"uploaded": True, "sourceFileChecksum": hashlib.md5(data).hexdigest()}}})
    time.sleep(25)
for x in req("GET", f"/v1/appScreenshotSets/{s['id']}/appScreenshots")["data"]:
    print("SHOT", x["attributes"]["fileName"], x["attributes"].get("assetDeliveryState", {}).get("state"))
