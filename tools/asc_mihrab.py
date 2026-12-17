# Mihrab: derleme işlenince sürüm 1.0'a bağla; şifreleme beyanı app.json'daki ITSAppUsesNonExemptEncryption=false ile gelir
import os, time, json, jwt, requests
tok = jwt.encode({"iss": "9d221dfb-0698-476a-8a98-7c618247a45b", "iat": int(time.time()), "exp": int(time.time()) + 1200, "aud": "appstoreconnect-v1"}, os.environ["ASC_KEY"], algorithm="ES256", headers={"kid": "5WTX2UXSDK", "typ": "JWT"})
H = {"Authorization": "Bearer " + tok, "Content-Type": "application/json"}; B = "https://api.appstoreconnect.apple.com"
def req(m, p, body=None):
    r = requests.request(m, B + p, headers=H, json=body, timeout=60); print(m, p.split("?")[0], r.status_code)
    if r.status_code >= 400: print(r.text[:1500])
    return r.json() if r.text else {}
AID = "6848850472"; VID = "eaa74190-3242-420b-bb7e-820011c6b6c6"
b = None
for i in range(40):
    bs = req("GET", f"/v1/builds?filter[app]={AID}&sort=-uploadedDate&limit=5")["data"]
    for x in bs: print("BUILD", x["id"], x["attributes"]["version"], x["attributes"]["processingState"], x["attributes"].get("usesNonExemptEncryption"))
    ok = [x for x in bs if x["attributes"]["processingState"] == "VALID"]
    if ok: b = ok[0]; break
    if any(x["attributes"]["processingState"] in ("FAILED", "INVALID") for x in bs): break
    time.sleep(30)
if b:
    req("PATCH", f"/v1/appStoreVersions/{VID}/relationships/build", {"data": {"type": "builds", "id": b["id"]}})
    print("ATTACHED", b["attributes"]["version"])
