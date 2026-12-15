# Ömer: "sen yap" (12-15 22:01Z) — 1.0'ı Apple incelemesine gönder.
import os, time, json, jwt, requests
tok = jwt.encode({"iss": "9d221dfb-0698-476a-8a98-7c618247a45b", "iat": int(time.time()), "exp": int(time.time()) + 900, "aud": "appstoreconnect-v1"}, os.environ["ASC_KEY"], algorithm="ES256", headers={"kid": "5WTX2UXSDK", "typ": "JWT"})
H = {"Authorization": "Bearer " + tok, "Content-Type": "application/json"}
B = "https://api.appstoreconnect.apple.com"; AID = "6845250053"; VID = "17507389-b088-4906-8d6d-a05ff1ade77c"
OLD = "a74201b4-d804-4d9a-9e08-324fcefe326f"
def req(m, p, body=None):
    r = requests.request(m, B + p, headers=H, json=body, timeout=60)
    print(m, p.split("?")[0], r.status_code)
    if r.status_code >= 400: print("ERR", r.text[:2500]); return None
    return r.json() if r.text else {}
def submit(sid):
    r = req("PATCH", f"/v1/reviewSubmissions/{sid}", {"data": {"type": "reviewSubmissions", "id": sid, "attributes": {"submitted": True}}})
    if r: print("SUBMITTED", sid[:8], r["data"]["attributes"]["state"]); return True
    return False
ok = submit(OLD)
if not ok:
    subs = req("GET", f"/v1/reviewSubmissions?filter[app]={AID}&filter[platform]=IOS")["data"]
    draft = [s for s in subs if s["id"] != OLD and s["attributes"]["state"] == "READY_FOR_REVIEW"]
    items = req("GET", f"/v1/reviewSubmissions/{OLD}/items")["data"]
    for it in items: print("OLDITEM", it["id"], json.dumps(it["attributes"]))
    if draft and items:
        sid = draft[0]["id"]
        if req("DELETE", f"/v1/reviewSubmissionItems/{items[0]['id']}") is not None:
            x = req("POST", "/v1/reviewSubmissionItems", {"data": {"type": "reviewSubmissionItems", "relationships": {"reviewSubmission": {"data": {"type": "reviewSubmissions", "id": sid}}, "appStoreVersion": {"data": {"type": "appStoreVersions", "id": VID}}}}})
            if x is not None: ok = submit(sid)
time.sleep(5)
v = req("GET", f"/v1/appStoreVersions/{VID}")["data"]["attributes"]; print("VERSION_STATE", v["appStoreState"])
for s in req("GET", f"/v1/reviewSubmissions?filter[app]={AID}&filter[platform]=IOS")["data"]:
    it = req("GET", f"/v1/reviewSubmissions/{s['id']}/items")
    print("SUB", s["id"][:8], s["attributes"]["state"], len((it or {}).get("data", [])))
