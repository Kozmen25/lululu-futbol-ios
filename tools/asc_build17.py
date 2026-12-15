# Ömer onayı (12-15 21:33Z): 1.0'a build 17'yi bağla ve Apple incelemesine gönder.
import os, time, json, jwt, requests
tok = jwt.encode({"iss": "9d221dfb-0698-476a-8a98-7c618247a45b", "iat": int(time.time()), "exp": int(time.time()) + 900, "aud": "appstoreconnect-v1"}, os.environ["ASC_KEY"], algorithm="ES256", headers={"kid": "5WTX2UXSDK", "typ": "JWT"})
H = {"Authorization": "Bearer " + tok, "Content-Type": "application/json"}
B = "https://api.appstoreconnect.apple.com"
AID = "6845250053"
def req(m, p, body=None):
    r = requests.request(m, B + p, headers=H, json=body, timeout=60)
    print(m, p.split("?")[0], r.status_code)
    if r.status_code >= 400:
        print("ERR", r.text[:3000]); return None
    return r.json() if r.text else {}
ver = [v for v in req("GET", f"/v1/apps/{AID}/appStoreVersions?filter[platform]=IOS")["data"] if v["attributes"]["versionString"] == "1.0"][0]
vid = ver["id"]
# Tanı: sık eksik kalan alanlar
app = req("GET", f"/v1/apps/{AID}")["data"]["attributes"]
print("APP", json.dumps({k: app.get(k) for k in ("contentRightsDeclaration", "primaryLocale", "isOrEverWasMadeForKids")}))
for ai in req("GET", f"/v1/apps/{AID}/appInfos")["data"]:
    print("APPINFO", json.dumps(ai["attributes"]))
    pc = req("GET", f"/v1/appInfos/{ai['id']}/primaryCategory"); print("PRIMARYCAT", json.dumps((pc or {}).get("data")))
    for l in (req("GET", f"/v1/appInfos/{ai['id']}/appInfoLocalizations") or {}).get("data", []):
        a = l["attributes"]; print("APPINFOLOC", a.get("locale"), bool(a.get("name")), bool(a.get("privacyPolicyUrl")))
for l in req("GET", f"/v1/appStoreVersions/{vid}/appStoreVersionLocalizations")["data"]:
    a = l["attributes"]; print("VERLOC", a.get("locale"), {k: bool(a.get(k)) for k in ("description", "keywords", "supportUrl", "marketingUrl", "promotionalText", "whatsNew")})
# Build 17
bl = req("GET", f"/v1/builds?filter[app]={AID}&filter[version]=17&filter[preReleaseVersion.platform]=IOS")["data"]
if not bl: raise SystemExit("BUILD17_YOK")
b17 = bl[0]; a = b17["attributes"]
print("B17", a.get("processingState"), a.get("usesNonExemptEncryption"), a.get("expired"))
if a.get("processingState") != "VALID": raise SystemExit("BUILD17_HAZIR_DEGIL")
if a.get("usesNonExemptEncryption") is None:
    req("PATCH", f"/v1/builds/{b17['id']}", {"data": {"type": "builds", "id": b17["id"], "attributes": {"usesNonExemptEncryption": False}}})
r = req("PATCH", f"/v1/appStoreVersions/{vid}/relationships/build", {"data": {"type": "builds", "id": b17["id"]}})
print("BUILD_ON_VERSION", req("GET", f"/v1/appStoreVersions/{vid}/build")["data"]["attributes"]["version"])
# Gönder
OLD = "a74201b4-d804-4d9a-9e08-324fcefe326f"
it = req("GET", f"/v1/reviewSubmissions/{OLD}/items")
for x in (it or {}).get("data", []): print("ITEM", json.dumps(x["attributes"]))
r = req("PATCH", f"/v1/reviewSubmissions/{OLD}", {"data": {"type": "reviewSubmissions", "id": OLD, "attributes": {"submitted": True}}})
if r: print("RESUBMITTED", r["data"]["attributes"]["state"])
else:
    subs = req("GET", f"/v1/reviewSubmissions?filter[app]={AID}&filter[platform]=IOS")["data"]
    emp = [s for s in subs if s["id"] != OLD and s["attributes"]["state"] == "READY_FOR_REVIEW"]
    if emp:
        sid = emp[0]["id"]
        x = req("POST", "/v1/reviewSubmissionItems", {"data": {"type": "reviewSubmissionItems", "relationships": {"reviewSubmission": {"data": {"type": "reviewSubmissions", "id": sid}}, "appStoreVersion": {"data": {"type": "appStoreVersions", "id": vid}}}}})
        if x is not None:
            r = req("PATCH", f"/v1/reviewSubmissions/{sid}", {"data": {"type": "reviewSubmissions", "id": sid, "attributes": {"submitted": True}}})
            if r: print("SUBMITTED_VIA", sid[:8], r["data"]["attributes"]["state"])
time.sleep(5)
v2 = req("GET", f"/v1/appStoreVersions/{vid}")["data"]["attributes"]
print("VERSION_STATE", v2.get("appStoreState"), v2.get("appVersionState"))
for s in req("GET", f"/v1/reviewSubmissions?filter[app]={AID}&filter[platform]=IOS")["data"]: print("SUB", s["id"][:8], s["attributes"]["state"])
