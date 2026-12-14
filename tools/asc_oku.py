import os, time, json, sys, jwt, requests
KEY_ID = "5WTX2UXSDK"; ISSUER = "9d221dfb-0698-476a-8a98-7c618247a45b"
key = os.environ["ASC_KEY"]
tok = jwt.encode({"iss": ISSUER, "iat": int(time.time()), "exp": int(time.time()) + 900, "aud": "appstoreconnect-v1"}, key, algorithm="ES256", headers={"kid": KEY_ID, "typ": "JWT"})
H = {"Authorization": "Bearer " + tok}
B = "https://api.appstoreconnect.apple.com"
def get(p):
    r = requests.get(B + p, headers=H, timeout=60)
    print("GET", p.split("?")[0], r.status_code)
    if r.status_code >= 400: print(r.text[:600]); return {}
    return r.json()
apps = get("/v1/apps?filter[bundleId]=com.lululufutbol.app")
app = apps["data"][0]; aid = app["id"]; print("APP", aid, app["attributes"].get("name"))
for info in get(f"/v1/apps/{aid}/appInfos").get("data", []):
    a = info["attributes"]; print("APPINFO", info["id"], a.get("appStoreState") or a.get("state"), a.get("appStoreAgeRating"), a.get("kidsAgeBand"))
    ar = get(f"/v1/appInfos/{info['id']}/ageRatingDeclaration")
    if ar.get("data"): print("AGE", info["id"], json.dumps(ar["data"]["attributes"], ensure_ascii=False, indent=1))
    loc = get(f"/v1/appInfos/{info['id']}/appInfoLocalizations")
    for l in loc.get("data", []): print("INFOLOC", json.dumps(l["attributes"], ensure_ascii=False))
    cats = get(f"/v1/appInfos/{info['id']}?include=primaryCategory,secondaryCategory")
    print("CATS", [i["id"] for i in cats.get("included", [])])
for v in get(f"/v1/apps/{aid}/appStoreVersions?filter[platform]=IOS").get("data", []):
    a = v["attributes"]; print("VERSION", v["id"], a.get("versionString"), a.get("appStoreState"), a.get("appVersionState"))
    b = get(f"/v1/appStoreVersions/{v['id']}/build")
    if b.get("data"): print("  BUILD", b["data"]["attributes"].get("version"))
    for l in get(f"/v1/appStoreVersions/{v['id']}/appStoreVersionLocalizations").get("data", []):
        print("VERLOC", json.dumps(l["attributes"], ensure_ascii=False))
for s in get(f"/v1/reviewSubmissions?filter[app]={aid}&filter[platform]=IOS").get("data", []):
    print("SUBMISSION", s["id"], json.dumps(s["attributes"]))
for p in get(f"/v1/apps/{aid}/inAppPurchasesV2").get("data", []): print("IAP", p["attributes"].get("name"))
gc = get(f"/v1/apps/{aid}/gameCenterDetail")
print("GAMECENTER", bool(gc.get("data")))
