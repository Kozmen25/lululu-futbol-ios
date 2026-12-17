import os, time, json, jwt, requests
tok = jwt.encode({"iss": "9d221dfb-0698-476a-8a98-7c618247a45b", "iat": int(time.time()), "exp": int(time.time()) + 900, "aud": "appstoreconnect-v1"}, os.environ["ASC_KEY"], algorithm="ES256", headers={"kid": "5WTX2UXSDK", "typ": "JWT"})
H = {"Authorization": "Bearer " + tok}; B = "https://api.appstoreconnect.apple.com"
def get(p):
    r = requests.get(B + p, headers=H, timeout=60); print("GET", p, r.status_code)
    if r.status_code >= 400: print(r.text[:600]); return {}
    return r.json()
for ident in ["com.mihrab.ezanvakti", "com.kozmen25.mihrab"]:
    for b in get(f"/v1/bundleIds?filter[identifier]={ident}&limit=5").get("data", []):
        print("BUNDLE", b["id"], json.dumps(b["attributes"]))
for a in get("/v1/apps?limit=50&fields[apps]=name,bundleId,sku,primaryLocale").get("data", []):
    print("APP", a["id"], json.dumps(a["attributes"], ensure_ascii=False))
for c in get("/v1/certificates?limit=50&fields[certificates]=certificateType,displayName,expirationDate,serialNumber").get("data", []):
    print("CERT", c["id"], json.dumps(c["attributes"]))
for p in get("/v1/profiles?limit=50&fields[profiles]=name,profileType,profileState,expirationDate").get("data", []):
    print("PROFILE", p["id"], json.dumps(p["attributes"]))
