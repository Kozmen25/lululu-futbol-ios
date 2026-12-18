# Mihrab: yaş derecelendirmesi ve içerik hakları alanlarını oku (Lumina ile karşılaştır)
import os, time, json, jwt, requests
tok = jwt.encode({"iss": "9d221dfb-0698-476a-8a98-7c618247a45b", "iat": int(time.time()), "exp": int(time.time()) + 1200, "aud": "appstoreconnect-v1"}, os.environ["ASC_KEY"], algorithm="ES256", headers={"kid": "5WTX2UXSDK", "typ": "JWT"})
H = {"Authorization": "Bearer " + tok, "Content-Type": "application/json"}; B = "https://api.appstoreconnect.apple.com"
def req(m, p, body=None):
    r = requests.request(m, B + p, headers=H, json=body, timeout=60); print(m, p.split("?")[0], r.status_code)
    if r.status_code >= 400: print(r.text[:1500])
    return r.json() if r.text else {}
for name, aid in [("MIHRAB", "6848850472"), ("LUMINA", "6848027119")]:
    a = req("GET", f"/v1/apps/{aid}")["data"]["attributes"]; print(name, "contentRights", a.get("contentRightsDeclaration"))
    for ai in req("GET", f"/v1/apps/{aid}/appInfos")["data"]:
        print(name, "INFO", ai["id"], ai["attributes"].get("appStoreState") or ai["attributes"].get("state"), ai["attributes"].get("appStoreAgeRating"))
        d = req("GET", f"/v1/appInfos/{ai['id']}/ageRatingDeclaration").get("data")
        if d: print(name, "AGE", d["id"], json.dumps(d["attributes"], ensure_ascii=False))
