import os, time, json, jwt, requests
tok = jwt.encode({"iss": "9d221dfb-0698-476a-8a98-7c618247a45b", "iat": int(time.time()), "exp": int(time.time()) + 900, "aud": "appstoreconnect-v1"}, os.environ["ASC_KEY"], algorithm="ES256", headers={"kid": "5WTX2UXSDK", "typ": "JWT"})
H = {"Authorization": "Bearer " + tok}; B = "https://api.appstoreconnect.apple.com"
def get(p):
    r = requests.get(B + p, headers=H, timeout=60); print("GET", p.split("?")[0], r.status_code)
    return r.json() if r.status_code < 400 else (print(r.text[:400]) or {})
vid = "17507389-b088-4906-8d6d-a05ff1ade77c"
v = get(f"/v1/appStoreVersions/{vid}")["data"]["attributes"]; print("VER", json.dumps(v))
b = get(f"/v1/appStoreVersions/{vid}/build")["data"]; print("BUILDATTR", json.dumps(b["attributes"]))
for k in ["buildBetaDetail", "appEncryptionDeclaration"]:
    d = get(f"/v1/builds/{b['id']}/{k}"); print(k.upper(), json.dumps(d.get("data", {}).get("attributes") if isinstance(d.get("data"), dict) else d.get("data")))
sets = get(f"/v1/appStoreVersionLocalizations/33520256-a6bd-4a12-a02f-ddc440ab2c53/appScreenshotSets")
for s in sets.get("data", []):
    n = get(f"/v1/appScreenshotSets/{s['id']}/appScreenshots").get("data", [])
    print("SHOTS", s["attributes"]["screenshotDisplayType"], len(n), [x["attributes"].get("assetDeliveryState", {}).get("state") for x in n][:3])
rd = get(f"/v1/appStoreVersions/{vid}/appStoreReviewDetail")["data"]["attributes"]; print("REVIEWDETAIL", json.dumps({k: (bool(v) if k!='notes' else v[:40]) for k, v in rd.items()}))
pr = get(f"/v1/apps/6845250053/appPriceSchedule"); print("PRICE", bool(pr.get("data")))
for k in ["ageRatingDeclaration"]:
    pass
rs = get("/v1/reviewSubmissions?filter[app]=6845250053&limit=10&include=items")
for s in rs.get("data", []): print("SUB", s["id"][:8], json.dumps(s["attributes"]))
