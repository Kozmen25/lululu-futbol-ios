# Ömer onayı (12-26 07:09Z): 1.0.1'i build 18 ile Apple incelemesine gönder.
import os, time, json, jwt, requests
tok = jwt.encode({"iss": "9d221dfb-0698-476a-8a98-7c618247a45b", "iat": int(time.time()), "exp": int(time.time()) + 1200, "aud": "appstoreconnect-v1"}, os.environ["ASC_KEY"], algorithm="ES256", headers={"kid": "5WTX2UXSDK", "typ": "JWT"})
H = {"Authorization": "Bearer " + tok, "Content-Type": "application/json"}
B = "https://api.appstoreconnect.apple.com"; AID = "6845250053"
def req(m, p, body=None):
    r = requests.request(m, B + p, headers=H, json=body, timeout=60)
    print(m, p.split("?")[0], r.status_code)
    if r.status_code >= 400: print("ERR", r.text[:2500]); return None
    return r.json() if r.text else {}
WHATS_NEW = ("Maç sonu ekranı artık her iPhone'da ekrana tam sığıyor, düğmeler hep görünüyor.\n"
             "Yeni: Kolay, Normal ve Zor bot zorluğu.\n"
             "Yeni: Ayarlar'da müzik ve efekt sesi için ayrı ses düzeyi.")
vers = req("GET", f"/v1/apps/{AID}/appStoreVersions?filter[platform]=IOS&limit=10")["data"]
for v in vers: print("VER", v["attributes"]["versionString"], v["attributes"]["appStoreState"])
v101 = [v for v in vers if v["attributes"]["versionString"] == "1.0.1"]
if v101: vid = v101[0]["id"]
else:
    r = req("POST", "/v1/appStoreVersions", {"data": {"type": "appStoreVersions", "attributes": {"platform": "IOS", "versionString": "1.0.1", "releaseType": "AFTER_APPROVAL"}, "relationships": {"app": {"data": {"type": "apps", "id": AID}}}}})
    if not r: raise SystemExit("VERSION_CREATE_FAILED")
    vid = r["data"]["id"]
print("VID", vid)
# Build 18
b = None
for i in range(40):
    bl = req("GET", f"/v1/builds?filter[app]={AID}&filter[version]=18&filter[preReleaseVersion.platform]=IOS")["data"]
    if bl and bl[0]["attributes"]["processingState"] == "VALID": b = bl[0]; break
    print("B18", bl and bl[0]["attributes"]["processingState"]); time.sleep(30)
if not b: raise SystemExit("BUILD18_NOT_READY")
if b["attributes"].get("usesNonExemptEncryption") is None:
    req("PATCH", f"/v1/builds/{b['id']}", {"data": {"type": "builds", "id": b["id"], "attributes": {"usesNonExemptEncryption": False}}})
req("PATCH", f"/v1/appStoreVersions/{vid}/relationships/build", {"data": {"type": "builds", "id": b["id"]}})
print("BUILD_ON_VERSION", req("GET", f"/v1/appStoreVersions/{vid}/build")["data"]["attributes"]["version"])
# Yenilikler
for l in req("GET", f"/v1/appStoreVersions/{vid}/appStoreVersionLocalizations")["data"]:
    a = l["attributes"]; print("LOC", a["locale"], {k: bool(a.get(k)) for k in ("description", "keywords", "supportUrl", "whatsNew")})
    req("PATCH", f"/v1/appStoreVersionLocalizations/{l['id']}", {"data": {"type": "appStoreVersionLocalizations", "id": l["id"], "attributes": {"whatsNew": WHATS_NEW}}})
# İnceleme bilgileri (iletişim) yeni sürümde yoksa eskisinden kopyala
rd = req("GET", f"/v1/appStoreVersions/{vid}/appStoreReviewDetail")
if not (rd and rd.get("data")):
    old = [v for v in vers if v["attributes"]["versionString"] == "1.0"][0]["id"]
    ord_ = req("GET", f"/v1/appStoreVersions/{old}/appStoreReviewDetail")["data"]["attributes"]
    keep = {k: ord_.get(k) for k in ("contactFirstName", "contactLastName", "contactPhone", "contactEmail", "demoAccountRequired")}
    keep["notes"] = "Bug-fix update: the end-of-match screen now fits all iPhone screens; adds bot difficulty and separate music/effects volume. No random-reward features."
    req("POST", "/v1/appStoreReviewDetails", {"data": {"type": "appStoreReviewDetails", "attributes": keep, "relationships": {"appStoreVersion": {"data": {"type": "appStoreVersions", "id": vid}}}}})
# Gönder: mevcut boş taslağı kullan, yoksa yeni aç
subs = req("GET", f"/v1/reviewSubmissions?filter[app]={AID}&filter[platform]=IOS")["data"]
for s in subs: print("SUB", s["id"][:8], s["attributes"]["state"])
draft = [s for s in subs if s["attributes"]["state"] == "READY_FOR_REVIEW"]
sid = draft[0]["id"] if draft else req("POST", "/v1/reviewSubmissions", {"data": {"type": "reviewSubmissions", "attributes": {"platform": "IOS"}, "relationships": {"app": {"data": {"type": "apps", "id": AID}}}}})["data"]["id"]
req("POST", "/v1/reviewSubmissionItems", {"data": {"type": "reviewSubmissionItems", "relationships": {"reviewSubmission": {"data": {"type": "reviewSubmissions", "id": sid}}, "appStoreVersion": {"data": {"type": "appStoreVersions", "id": vid}}}}})
r = req("PATCH", f"/v1/reviewSubmissions/{sid}", {"data": {"type": "reviewSubmissions", "id": sid, "attributes": {"submitted": True}}})
if r: print("SUBMITTED", sid[:8], r["data"]["attributes"]["state"])
time.sleep(5)
print("VERSION_STATE", req("GET", f"/v1/appStoreVersions/{vid}")["data"]["attributes"]["appStoreState"])
