# Mihrab: durum oku (değişiklik yok)
import os, time, json, jwt, requests
tok = jwt.encode({"iss": "9d221dfb-0698-476a-8a98-7c618247a45b", "iat": int(time.time()), "exp": int(time.time()) + 1200, "aud": "appstoreconnect-v1"}, os.environ["ASC_KEY"], algorithm="ES256", headers={"kid": "5WTX2UXSDK", "typ": "JWT"})
H={"Authorization":"Bearer "+tok,"Content-Type":"application/json"}; B="https://api.appstoreconnect.apple.com"
APP="6848850472"
def g(p,**k):
    r=requests.get(B+p,headers=H,params=k); print("GET",p,r.status_code); return r.json()
v=g(f"/v1/apps/{APP}/appStoreVersions")
for x in v["data"]: print("VER",x["id"],x["attributes"]["versionString"],x["attributes"]["appStoreState"],x["attributes"].get("appVersionState"))
s=g("/v1/reviewSubmissions",**{"filter[app]":APP})
for x in s["data"]: print("SUB",x["id"],x["attributes"])
for x in s["data"]:
    it=g(f"/v1/reviewSubmissions/{x['id']}/items")
    for i in it["data"]: print("  ITEM",i["id"],i["attributes"],json.dumps(i.get("relationships",{}).get("appStoreVersion",{}).get("data")))
