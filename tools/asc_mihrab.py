# Mihrab: durum oku (değişiklik yok)
import os, time, jwt, requests
tok = jwt.encode({"iss": "9d221dfb-0698-476a-8a98-7c618247a45b", "iat": int(time.time()), "exp": int(time.time()) + 1200, "aud": "appstoreconnect-v1"}, os.environ["ASC_KEY"], algorithm="ES256", headers={"kid": "5WTX2UXSDK", "typ": "JWT"})
H={"Authorization":"Bearer "+tok}; B="https://api.appstoreconnect.apple.com"; APP="6848850472"
for i in range(10):
    r=requests.get(B+"/v1/builds",headers=H,params={"filter[app]":APP,"sort":"-uploadedDate","limit":3,"fields[builds]":"version,processingState"}).json()
    rows=[(b["attributes"]["version"],b["attributes"]["processingState"]) for b in r["data"]]; print("BUILDS",rows)
    if any(v=="3" and s!="PROCESSING" for v,s in rows): break
    time.sleep(60)
v=requests.get(B+f"/v1/apps/{APP}/appStoreVersions",headers=H).json()
for x in v["data"]: print("VER",x["attributes"]["versionString"],x["attributes"]["appStoreState"])
