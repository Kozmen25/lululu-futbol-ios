# Yalnızca okur: Mihrab'ın App Store sürümleri ve son derlemeleri
import os, time, jwt, requests
B = "https://api.appstoreconnect.apple.com"; APP = "6848850472"
T = jwt.encode({"iss": "9d221dfb-0698-476a-8a98-7c618247a45b", "iat": int(time.time()), "exp": int(time.time()) + 900, "aud": "appstoreconnect-v1"}, os.environ["ASC_KEY"], algorithm="ES256", headers={"kid": "5WTX2UXSDK", "typ": "JWT"})
def get(p, **k):
    r = requests.get(B + p, headers={"Authorization": "Bearer " + T}, params=k, timeout=60); r.raise_for_status(); return r.json()
for v in get(f"/v1/apps/{APP}/appStoreVersions", limit=10)["data"]:
    print("SURUM", v["attributes"]["versionString"], v["attributes"]["appStoreState"], v["id"])
for b in get("/v1/builds", **{"filter[app]": APP, "sort": "-uploadedDate", "limit": 8, "include": "preReleaseVersion"})["data"]:
    a = b["attributes"]; print("DERLEME", a["version"], a["processingState"], a["uploadedDate"], b["relationships"]["preReleaseVersion"]["data"]["id"] if b["relationships"]["preReleaseVersion"].get("data") else "")
