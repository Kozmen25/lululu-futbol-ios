import os, time, json, jwt, requests
KEY_ID = "5WTX2UXSDK"; ISSUER = "9d221dfb-0698-476a-8a98-7c618247a45b"
tok = jwt.encode({"iss": ISSUER, "iat": int(time.time()), "exp": int(time.time()) + 900, "aud": "appstoreconnect-v1"}, os.environ["ASC_KEY"], algorithm="ES256", headers={"kid": KEY_ID, "typ": "JWT"})
H = {"Authorization": "Bearer " + tok, "Content-Type": "application/json"}
B = "https://api.appstoreconnect.apple.com"
def req(m, p, body=None, ok_fail=False):
    r = requests.request(m, B + p, headers=H, json=body, timeout=60)
    print(m, p.split("?")[0], r.status_code)
    if r.status_code >= 400:
        print(r.text[:1200])
        if ok_fail: return None
        raise SystemExit(1)
    return r.json() if r.text else {}
NOTES = open("tools/inceleme_notu.txt", encoding="utf-8").read().strip()
aid = req("GET", "/v1/apps?filter[bundleId]=com.lululufutbol.app")["data"][0]["id"]
ver = [v for v in req("GET", f"/v1/apps/{aid}/appStoreVersions?filter[platform]=IOS")["data"] if v["attributes"]["versionString"] == "1.0"][0]
vid = ver["id"]
print("BUILD_ON_VERSION", req("GET", f"/v1/appStoreVersions/{vid}/build")["data"]["attributes"]["version"])
rd = req("GET", f"/v1/appStoreVersions/{vid}/appStoreReviewDetail", ok_fail=True)
if rd and rd.get("data"):
    req("PATCH", f"/v1/appStoreReviewDetails/{rd['data']['id']}", {"data": {"type": "appStoreReviewDetails", "id": rd["data"]["id"], "attributes": {"notes": NOTES}}})
else:
    req("POST", "/v1/appStoreReviewDetails", {"data": {"type": "appStoreReviewDetails", "attributes": {"notes": NOTES}, "relationships": {"appStoreVersion": {"data": {"type": "appStoreVersions", "id": vid}}}}})
print("NOTES_SET")
subs = req("GET", f"/v1/reviewSubmissions?filter[app]={aid}&filter[platform]=IOS")["data"]
for s in subs: print("SUB", s["id"], s["attributes"]["state"])
# Önceki denemede açılan boş gönderiyi kapat
for s in subs:
    if s["id"] != "a74201b4-d804-4d9a-9e08-324fcefe326f" and s["attributes"]["state"] == "READY_FOR_REVIEW":
        it = req("GET", f"/v1/reviewSubmissions/{s['id']}/items", ok_fail=True)
        if it is not None and not it.get("data"):
            req("PATCH", f"/v1/reviewSubmissions/{s['id']}", {"data": {"type": "reviewSubmissions", "id": s["id"], "attributes": {"canceled": True}}}, ok_fail=True)
            print("CANCELED_EMPTY", s["id"])
subs = [s for s in subs if s["id"] == "a74201b4-d804-4d9a-9e08-324fcefe326f"]
open_sub = [s for s in subs if s["attributes"]["state"] in ("UNRESOLVED_ISSUES", "READY_FOR_REVIEW")]
done = False
if open_sub:
    sid = open_sub[0]["id"]
    items = req("GET", f"/v1/reviewSubmissions/{sid}/items", ok_fail=True)
    for it in (items or {}).get("data", []): print("ITEM", it["id"], it["attributes"].get("state"))
    r = req("PATCH", f"/v1/reviewSubmissions/{sid}", {"data": {"type": "reviewSubmissions", "id": sid, "attributes": {"submitted": True}}}, ok_fail=True)
    if r: print("RESUBMITTED", sid, r["data"]["attributes"]["state"]); done = True
if not done:
    raise SystemExit("NOT_SUBMITTED")
    new = req("POST", "/v1/reviewSubmissions", {"data": {"type": "reviewSubmissions", "attributes": {"platform": "IOS"}, "relationships": {"app": {"data": {"type": "apps", "id": aid}}}}})
    sid = new["data"]["id"]
    req("POST", "/v1/reviewSubmissionItems", {"data": {"type": "reviewSubmissionItems", "relationships": {"reviewSubmission": {"data": {"type": "reviewSubmissions", "id": sid}}, "appStoreVersion": {"data": {"type": "appStoreVersions", "id": vid}}}}})
    r = req("PATCH", f"/v1/reviewSubmissions/{sid}", {"data": {"type": "reviewSubmissions", "id": sid, "attributes": {"submitted": True}}})
    print("SUBMITTED_NEW", sid, r["data"]["attributes"]["state"])
time.sleep(5)
v2 = req("GET", f"/v1/appStoreVersions/{vid}")["data"]["attributes"]
print("VERSION_STATE", v2.get("appStoreState"), v2.get("appVersionState"))
