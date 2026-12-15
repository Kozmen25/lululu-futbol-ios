import os, time, json, jwt, requests
tok = jwt.encode({"iss": "9d221dfb-0698-476a-8a98-7c618247a45b", "iat": int(time.time()), "exp": int(time.time()) + 900, "aud": "appstoreconnect-v1"}, os.environ["ASC_KEY"], algorithm="ES256", headers={"kid": "5WTX2UXSDK", "typ": "JWT"})
H = {"Authorization": "Bearer " + tok}; B = "https://api.appstoreconnect.apple.com"
def get(p):
    r = requests.get(B + p, headers=H, timeout=60); print("GET", p.split("?")[0], r.status_code)
    if r.status_code >= 400: print(r.text[:600]); return {}
    return r.json()
av = get("/v1/apps/6845250053/appAvailabilityV2"); print("AVAIL", json.dumps((av.get("data") or {}).get("attributes")))
if av.get("data"):
    t = get(f"/v2/appAvailabilities/{av['data']['id']}/territoryAvailabilities?limit=200")
    print("TERR", len(t.get("data", [])), sum(1 for x in t.get("data", []) if x["attributes"].get("available")))
ar = get("/v1/appStoreVersions/17507389-b088-4906-8d6d-a05ff1ade77c/ageRatingDeclaration"); print("AGE", bool(ar.get("data")))
