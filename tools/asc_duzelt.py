import os, time, json, jwt, requests
KEY_ID = "5WTX2UXSDK"; ISSUER = "9d221dfb-0698-476a-8a98-7c618247a45b"
tok = jwt.encode({"iss": ISSUER, "iat": int(time.time()), "exp": int(time.time()) + 900, "aud": "appstoreconnect-v1"}, os.environ["ASC_KEY"], algorithm="ES256", headers={"kid": KEY_ID, "typ": "JWT"})
H = {"Authorization": "Bearer " + tok, "Content-Type": "application/json"}
B = "https://api.appstoreconnect.apple.com"
STEP = open("tools/adim.txt").read().strip()
def req(m, p, body=None):
    r = requests.request(m, B + p, headers=H, json=body, timeout=60)
    print(m, p.split("?")[0], r.status_code)
    if r.status_code >= 400: print(r.text[:800]); raise SystemExit(1)
    return r.json() if r.text else {}
aid = req("GET", "/v1/apps?filter[bundleId]=com.lululufutbol.app")["data"][0]["id"]
ver = [v for v in req("GET", f"/v1/apps/{aid}/appStoreVersions?filter[platform]=IOS")["data"] if v["attributes"]["versionString"] == "1.0"][0]
DESC = open("tools/aciklama.txt", encoding="utf-8").read().strip()
if "yas" in STEP:
    info = req("GET", f"/v1/apps/{aid}/appInfos")["data"][0]
    ar = req("GET", f"/v1/appInfos/{info['id']}/ageRatingDeclaration")["data"]
    req("PATCH", f"/v1/ageRatingDeclarations/{ar['id']}", {"data": {"type": "ageRatingDeclarations", "id": ar["id"], "attributes": {"gamblingSimulated": "NONE", "lootBox": False}}})
    ar2 = req("GET", f"/v1/appInfos/{info['id']}/ageRatingDeclaration")["data"]["attributes"]
    print("AGE_NOW gamblingSimulated", ar2["gamblingSimulated"], "lootBox", ar2["lootBox"])
    for l in req("GET", f"/v1/appStoreVersions/{ver['id']}/appStoreVersionLocalizations")["data"]:
        req("PATCH", f"/v1/appStoreVersionLocalizations/{l['id']}", {"data": {"type": "appStoreVersionLocalizations", "id": l["id"], "attributes": {"description": DESC}}})
        print("DESC_UPDATED", l["attributes"]["locale"])
if "build" in STEP:
    want = STEP.split("build")[1].strip()
    bl = req("GET", f"/v1/builds?filter[app]={aid}&filter[version]={want}&filter[preReleaseVersion.platform]=IOS")["data"]
    if not bl: print("BUILD_NOT_FOUND", want); raise SystemExit(1)
    b = bl[0]; print("BUILD", want, b["attributes"]["processingState"])
    if b["attributes"]["processingState"] != "VALID": raise SystemExit(1)
    req("PATCH", f"/v1/appStoreVersions/{ver['id']}/relationships/build", {"data": {"type": "builds", "id": b["id"]}})
    print("ATTACHED", want, req("GET", f"/v1/appStoreVersions/{ver['id']}/build")["data"]["attributes"]["version"])
info = req("GET", f"/v1/apps/{aid}/appInfos")["data"][0]["attributes"]
print("RATING_NOW", info.get("appStoreAgeRating"), "STATE", ver["attributes"]["appStoreState"])
