# Mihrab: kategori durumunu oku; düzenlenebilir appInfo varsa birincil kategoriyi LIFESTYLE yap (Ömer istedi 12-23)
import os, time, jwt, requests
tok = jwt.encode({"iss": "9d221dfb-0698-476a-8a98-7c618247a45b", "iat": int(time.time()), "exp": int(time.time()) + 1200, "aud": "appstoreconnect-v1"}, os.environ["ASC_KEY"], algorithm="ES256", headers={"kid": "5WTX2UXSDK", "typ": "JWT"})
H={"Authorization":"Bearer "+tok,"Content-Type":"application/json"}; B="https://api.appstoreconnect.apple.com"; APP="6848850472"
r=requests.get(B+f"/v1/apps/{APP}/appInfos",headers=H,params={"include":"primaryCategory,secondaryCategory"}).json()
for x in r["data"]:
    a=x["attributes"]; rel=x["relationships"]
    print("INFO",x["id"],a.get("appStoreState"),a.get("state"),"primary",(rel["primaryCategory"].get("data") or {}).get("id"),"secondary",(rel.get("secondaryCategory",{}).get("data") or {}).get("id"))
for x in r["data"]:
    st=x["attributes"].get("state") or x["attributes"].get("appStoreState")
    if st in ("PREPARE_FOR_SUBMISSION","DEVELOPER_REJECTED","REJECTED","WAITING_FOR_REVIEW","READY_FOR_REVIEW") or True:
        p=requests.patch(B+f"/v1/appInfos/{x['id']}",headers=H,json={"data":{"type":"appInfos","id":x["id"],"relationships":{"primaryCategory":{"data":{"type":"appCategories","id":"LIFESTYLE"}}}}})
        print("PATCH",x["id"],p.status_code,p.text[:600])
v=requests.get(B+f"/v1/apps/{APP}/appStoreVersions",headers=H).json()
for x in v["data"]: print("VER",x["attributes"]["versionString"],x["attributes"]["appStoreState"])
