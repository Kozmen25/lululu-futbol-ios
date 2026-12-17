# Mihrab: bundle ID ve App Store dağıtım profili kaydı (ASC API)
import os, time, json, jwt, requests
tok = jwt.encode({"iss": "9d221dfb-0698-476a-8a98-7c618247a45b", "iat": int(time.time()), "exp": int(time.time()) + 900, "aud": "appstoreconnect-v1"}, os.environ["ASC_KEY"], algorithm="ES256", headers={"kid": "5WTX2UXSDK", "typ": "JWT"})
H = {"Authorization": "Bearer " + tok, "Content-Type": "application/json"}; B = "https://api.appstoreconnect.apple.com"
def req(m, p, body=None):
    r = requests.request(m, B + p, headers=H, json=body, timeout=60); print(m, p.split("?")[0], r.status_code)
    if r.status_code >= 400: print(r.text[:800])
    return r
bid = None
for ident in ["com.mihrab.ezanvakti", "com.kozmen25.mihrab"]:
    d = req("GET", f"/v1/bundleIds?filter[identifier]={ident}").json().get("data", [])
    d = [x for x in d if x["attributes"]["identifier"] == ident]
    if d: bid = d[0]; break
    r = req("POST", "/v1/bundleIds", {"data": {"type": "bundleIds", "attributes": {"identifier": ident, "name": "Mihrab Ezan Vakti", "platform": "IOS"}}})
    if r.status_code == 201: bid = r.json()["data"]; break
print("BUNDLE", bid and bid["id"], bid and bid["attributes"]["identifier"])
if bid:
    prof = [p for p in req("GET", "/v1/profiles?filter[name]=mihrab%20AppStore").json().get("data", [])]
    if not prof:
        r = req("POST", "/v1/profiles", {"data": {"type": "profiles", "attributes": {"name": "mihrab AppStore", "profileType": "IOS_APP_STORE"},
            "relationships": {"bundleId": {"data": {"type": "bundleIds", "id": bid["id"]}}, "certificates": {"data": [{"type": "certificates", "id": "PDRQUP6B4S"}]}}}})
        if r.status_code == 201: prof = [r.json()["data"]]
    for p in prof: print("PROFILE", p["id"], p["attributes"]["name"], p["attributes"]["profileState"])
