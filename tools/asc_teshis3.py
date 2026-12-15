import os, time, json, jwt, requests
tok = jwt.encode({"iss": "9d221dfb-0698-476a-8a98-7c618247a45b", "iat": int(time.time()), "exp": int(time.time()) + 900, "aud": "appstoreconnect-v1"}, os.environ["ASC_KEY"], algorithm="ES256", headers={"kid": "5WTX2UXSDK", "typ": "JWT"})
H = {"Authorization": "Bearer " + tok}; B = "https://api.appstoreconnect.apple.com"
def get(p):
    r = requests.get(B + p, headers=H, timeout=60); print("GET", p.split("?")[0], r.status_code)
    if r.status_code >= 400: print(r.text[:600]); return {}
    return r.json()
for ai in get("/v1/apps/6845250053/appInfos")["data"]:
    d = get(f"/v1/appInfos/{ai['id']}/ageRatingDeclaration").get("data") or {}
    print("AGEDECL", d.get("id"), json.dumps(d.get("attributes")))
    print("APPINFO_STATE", ai["attributes"].get("state"))
ag = get("/v1/apps/6845250053/endUserLicenseAgreement"); print("EULA", bool(ag.get("data")))
