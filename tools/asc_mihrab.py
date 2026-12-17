# Mihrab: Çin anakarası hariç tüm ülkeler; derleme durumu
import os, time, json, glob, hashlib, subprocess, jwt, requests
tok = jwt.encode({"iss": "9d221dfb-0698-476a-8a98-7c618247a45b", "iat": int(time.time()), "exp": int(time.time()) + 1200, "aud": "appstoreconnect-v1"}, os.environ["ASC_KEY"], algorithm="ES256", headers={"kid": "5WTX2UXSDK", "typ": "JWT"})
H = {"Authorization": "Bearer " + tok, "Content-Type": "application/json"}; B = "https://api.appstoreconnect.apple.com"
def req(m, p, body=None):
    r = requests.request(m, B + p, headers=H, json=body, timeout=60); print(m, p.split("?")[0], r.status_code)
    if r.status_code >= 400: print(r.text[:1500])
    return r.json() if r.text else {}
AID = "6848850472"; LOC = "9176ec3d-d9bd-4b1c-89ab-4b51af11ec8f"
# 3) Ülkeler: Çin anakarası hariç hepsi
terr = [t["id"] for t in req("GET", "/v1/territories?limit=200")["data"]]; print("TERR", len(terr), "CHN" in terr)
inc = [{"type": "territoryAvailabilities", "id": f"${{t{i}}}", "attributes": {"available": t != "CHN"},
        "relationships": {"territory": {"data": {"type": "territories", "id": t}}}} for i, t in enumerate(terr)]
req("POST", "/v2/appAvailabilities", {"data": {"type": "appAvailabilities", "attributes": {"availableInNewTerritories": True},
    "relationships": {"app": {"data": {"type": "apps", "id": AID}},
                      "territoryAvailabilities": {"data": [{"type": "territoryAvailabilities", "id": x["id"]} for x in inc]}}}, "included": inc})
# 4) Derlemeler
for b in req("GET", f"/v1/builds?filter[app]={AID}")["data"]:
    print("BUILD", b["id"], b["attributes"]["version"], b["attributes"]["processingState"])
av = req("GET", f"/v1/apps/{AID}/appAvailabilityV2")
print("AVAIL", json.dumps(av.get("data", {}).get("attributes")))
