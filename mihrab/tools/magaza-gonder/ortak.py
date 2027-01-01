import os, time, jwt, requests
B = "https://api.appstoreconnect.apple.com"; APP = "6848850472"
def tok(): return jwt.encode({"iss": "9d221dfb-0698-476a-8a98-7c618247a45b", "iat": int(time.time()), "exp": int(time.time()) + 1100, "aud": "appstoreconnect-v1"}, os.environ["ASC_KEY"], algorithm="ES256", headers={"kid": "5WTX2UXSDK", "typ": "JWT"})
def req(m, p, body=None, izin=(), **k):
    r = requests.request(m, B + p, headers={"Authorization": "Bearer " + tok(), "Content-Type": "application/json"}, json=body, params=k, timeout=90)
    if r.status_code >= 400:
        print("HATA", m, p, r.status_code, r.text[:1200])
        if r.status_code not in izin: raise SystemExit(1)
        return {}
    return r.json() if r.text else {}
def surumler(): return req("GET", f"/v1/apps/{APP}/appStoreVersions", limit=20)["data"]
