# Ömer "3" dedi (12-23 06:03 UTC): 1.0.4 incelemesini geri çek, 1.0.5 (build 6) gönder;
# kategori Yaşam Tarzı, 6 yeni iPhone 6,7" görseli.
import os, time, jwt, requests, hashlib, glob
def tok(): return jwt.encode({"iss": "9d221dfb-0698-476a-8a98-7c618247a45b", "iat": int(time.time()), "exp": int(time.time()) + 1200, "aud": "appstoreconnect-v1"}, os.environ["ASC_KEY"], algorithm="ES256", headers={"kid": "5WTX2UXSDK", "typ": "JWT"})
B="https://api.appstoreconnect.apple.com"; APP="6848850472"; VER="1.0.5"; BUILD="6"
def req(m,p,body=None,**k):
    r=requests.request(m,B+p,headers={"Authorization":"Bearer "+tok(),"Content-Type":"application/json"},json=body,params=k); print(m,p,r.status_code)
    if r.status_code>=400: print(r.text[:900])
    return r.json() if r.text else {}
WHATS="""• Ezan sesi: vakit tam girdiğinde Ayasofya'dan ezan (açılıp kapatılabilir)
• 10 yeni bildirim sesi: ney ezgileri ve tesbih; dinleyerek seç
• Her vakit için ayrı ses seçimi; hatırlatmada ezan okunmaz
• Sessiz modda bildirimler titreşimle gelir
• Yeni zikirmatik: bugün, dün ve toplam zikir, geri al
• Yenilenen gece modu ve açılış ekranı"""
def vers():
    vs=req("GET",f"/v1/apps/{APP}/appStoreVersions",limit=20)["data"]
    for x in vs: print("VER",x["id"],x["attributes"]["versionString"],x["attributes"]["appStoreState"])
    return vs
# 1) 1.0.4 gönderimini iptal et
for s in req("GET","/v1/reviewSubmissions",**{"filter[app]":APP,"filter[state]":"WAITING_FOR_REVIEW,IN_REVIEW,UNRESOLVED_ISSUES"})["data"]:
    print("SUB",s["id"],s["attributes"]["state"])
    r=req("PATCH",f"/v1/reviewSubmissions/{s['id']}",{"data":{"type":"reviewSubmissions","id":s["id"],"attributes":{"canceled":True}}})
    print("CANCEL",r.get("data",{}).get("attributes"))
for i in range(20):
    vs=vers()
    if not [x for x in vs if x["attributes"]["appStoreState"] in ("WAITING_FOR_REVIEW","IN_REVIEW")]: break
    time.sleep(15)
# 2) düzenlenebilir sürümü 1.0.5 yap
live=[x for x in vs if x["attributes"]["appStoreState"]=="READY_FOR_SALE"]
edit=[x for x in vs if x["attributes"]["appStoreState"] in ("PREPARE_FOR_SUBMISSION","DEVELOPER_REJECTED","REJECTED","METADATA_REJECTED")]
if not edit: raise SystemExit("duzenlenebilir surum yok")
VID=edit[0]["id"]
req("PATCH",f"/v1/appStoreVersions/{VID}",{"data":{"type":"appStoreVersions","id":VID,"attributes":{"versionString":VER,"releaseType":"AFTER_APPROVAL"}}})
bid=req("GET","/v1/builds",**{"filter[app]":APP,"filter[version]":BUILD,"filter[preReleaseVersion.version]":VER})["data"][0]["id"]
req("PATCH",f"/v1/appStoreVersions/{VID}/relationships/build",{"data":{"type":"builds","id":bid}})
# 3) kategori
for info in req("GET",f"/v1/apps/{APP}/appInfos")["data"]:
    print("INFO",info["attributes"].get("state"))
    if info["attributes"].get("state") not in ("READY_FOR_DISTRIBUTION",):
        req("PATCH",f"/v1/appInfos/{info['id']}",{"data":{"type":"appInfos","id":info["id"],"relationships":{"primaryCategory":{"data":{"type":"appCategories","id":"LIFESTYLE"}},"secondaryCategory":{"data":{"type":"appCategories","id":"REFERENCE"}}}}})
# 4) yenilikler + görseller
for l in req("GET",f"/v1/appStoreVersions/{VID}/appStoreVersionLocalizations")["data"]:
    req("PATCH",f"/v1/appStoreVersionLocalizations/{l['id']}",{"data":{"type":"appStoreVersionLocalizations","id":l["id"],"attributes":{"whatsNew":WHATS}}})
    sets=req("GET",f"/v1/appStoreVersionLocalizations/{l['id']}/appScreenshotSets")["data"]
    print("SETS",[s["attributes"]["screenshotDisplayType"] for s in sets])
    t=[s for s in sets if s["attributes"]["screenshotDisplayType"]=="APP_IPHONE_67"]
    SID=t[0]["id"] if t else req("POST","/v1/appScreenshotSets",{"data":{"type":"appScreenshotSets","attributes":{"screenshotDisplayType":"APP_IPHONE_67"},"relationships":{"appStoreVersionLocalization":{"data":{"type":"appStoreVersionLocalizations","id":l["id"]}}}}})["data"]["id"]
    for sc in req("GET",f"/v1/appScreenshotSets/{SID}/appScreenshots")["data"]:
        req("DELETE",f"/v1/appScreenshots/{sc['id']}")
    for f in sorted(glob.glob("tools/magaza/*.png")):
        data=open(f,"rb").read()
        r=req("POST","/v1/appScreenshots",{"data":{"type":"appScreenshots","attributes":{"fileName":os.path.basename(f),"fileSize":len(data)},"relationships":{"appScreenshotSet":{"data":{"type":"appScreenshotSets","id":SID}}}}})["data"]
        for op in r["attributes"]["uploadOperations"]:
            requests.request(op["method"],op["url"],headers={h["name"]:h["value"] for h in op["requestHeaders"]},data=data[op["offset"]:op["offset"]+op["length"]])
        req("PATCH",f"/v1/appScreenshots/{r['id']}",{"data":{"type":"appScreenshots","id":r["id"],"attributes":{"uploaded":True,"sourceFileChecksum":hashlib.md5(data).hexdigest()}}})
    for i in range(12):
        sts=[(sc["attributes"]["fileName"],(sc["attributes"].get("assetDeliveryState") or {}).get("state")) for sc in req("GET",f"/v1/appScreenshotSets/{SID}/appScreenshots")["data"]]
        print("SHOTS",sts)
        if all(s=="COMPLETE" for _,s in sts): break
        time.sleep(15)
# 5) inceleme bilgisi (yayındaki sürümden)
if live:
    old=req("GET",f"/v1/appStoreVersions/{live[0]['id']}/appStoreReviewDetail")["data"]["attributes"]
    attrs={k:old.get(k) for k in ["contactFirstName","contactLastName","contactPhone","contactEmail","demoAccountRequired","notes"]}
    rd=requests.get(B+f"/v1/appStoreVersions/{VID}/appStoreReviewDetail",headers={"Authorization":"Bearer "+tok()})
    if rd.status_code==200 and rd.json().get("data"):
        rid=rd.json()["data"]["id"]; req("PATCH",f"/v1/appStoreReviewDetails/{rid}",{"data":{"type":"appStoreReviewDetails","id":rid,"attributes":attrs}})
    else:
        req("POST","/v1/appStoreReviewDetails",{"data":{"type":"appStoreReviewDetails","attributes":attrs,"relationships":{"appStoreVersion":{"data":{"type":"appStoreVersions","id":VID}}}}})
# 6) gönder
open_=req("GET","/v1/reviewSubmissions",**{"filter[app]":APP,"filter[state]":"READY_FOR_REVIEW"})["data"]
SID2=open_[0]["id"] if open_ else req("POST","/v1/reviewSubmissions",{"data":{"type":"reviewSubmissions","attributes":{"platform":"IOS"},"relationships":{"app":{"data":{"type":"apps","id":APP}}}}})["data"]["id"]
if not req("GET",f"/v1/reviewSubmissions/{SID2}/items")["data"]:
    req("POST","/v1/reviewSubmissionItems",{"data":{"type":"reviewSubmissionItems","relationships":{"reviewSubmission":{"data":{"type":"reviewSubmissions","id":SID2}},"appStoreVersion":{"data":{"type":"appStoreVersions","id":VID}}}}})
r=req("PATCH",f"/v1/reviewSubmissions/{SID2}",{"data":{"type":"reviewSubmissions","id":SID2,"attributes":{"submitted":True}}})
print("SUBSTATE",r.get("data",{}).get("attributes"))
time.sleep(5); vers()
for info in req("GET",f"/v1/apps/{APP}/appInfos",include="primaryCategory")["data"]:
    print("CAT",info["attributes"].get("state"),(info["relationships"]["primaryCategory"].get("data") or {}).get("id"))
