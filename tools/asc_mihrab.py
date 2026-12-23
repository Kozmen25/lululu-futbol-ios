# Mihrab 1.0.5 hazırlık: build 6'yı bekle; 1.0.4 incelemede değilse 1.0.5 sürümünü aç,
# build bağla, yenilikler, kategori (Yaşam Tarzı), iPhone 6,7" görselleri. İNCELEMEYE GÖNDERMEZ.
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
bid=None
for i in range(30):
    d=req("GET","/v1/builds",**{"filter[app]":APP,"filter[version]":BUILD,"filter[preReleaseVersion.version]":VER})["data"]
    if d:
        st=d[0]["attributes"]["processingState"]; print("BUILD",st)
        if st=="VALID": bid=d[0]["id"]; break
        if st in ("FAILED","INVALID"): raise SystemExit("build gecersiz")
    time.sleep(60)
vs=req("GET",f"/v1/apps/{APP}/appStoreVersions",limit=20)["data"]
for x in vs: print("VER",x["attributes"]["versionString"],x["attributes"]["appStoreState"])
busy=[x for x in vs if x["attributes"]["appStoreState"] in ("WAITING_FOR_REVIEW","IN_REVIEW","PENDING_DEVELOPER_RELEASE","PROCESSING_FOR_APP_STORE")]
if busy and not [x for x in vs if x["attributes"]["versionString"]==VER]:
    print("BEKLE: onceki surum incelemede, 1.0.5 acilamaz simdilik"); raise SystemExit(0)
v=[x for x in vs if x["attributes"]["versionString"]==VER]
VID=v[0]["id"] if v else req("POST","/v1/appStoreVersions",{"data":{"type":"appStoreVersions","attributes":{"platform":"IOS","versionString":VER,"releaseType":"AFTER_APPROVAL"},"relationships":{"app":{"data":{"type":"apps","id":APP}}}}})["data"]["id"]
print("VID",VID)
if bid: req("PATCH",f"/v1/appStoreVersions/{VID}/relationships/build",{"data":{"type":"builds","id":bid}})
for info in req("GET",f"/v1/apps/{APP}/appInfos")["data"]:
    if info["attributes"].get("state") not in ("READY_FOR_DISTRIBUTION","WAITING_FOR_REVIEW","IN_REVIEW"):
        req("PATCH",f"/v1/appInfos/{info['id']}",{"data":{"type":"appInfos","id":info["id"],"relationships":{"primaryCategory":{"data":{"type":"appCategories","id":"LIFESTYLE"}},"secondaryCategory":{"data":{"type":"appCategories","id":"REFERENCE"}}}}})
for l in req("GET",f"/v1/appStoreVersions/{VID}/appStoreVersionLocalizations")["data"]:
    req("PATCH",f"/v1/appStoreVersionLocalizations/{l['id']}",{"data":{"type":"appStoreVersionLocalizations","id":l["id"],"attributes":{"whatsNew":WHATS}}})
    sets=req("GET",f"/v1/appStoreVersionLocalizations/{l['id']}/appScreenshotSets")["data"]
    print("SETS",[(s["attributes"]["screenshotDisplayType"]) for s in sets])
    t=[s for s in sets if s["attributes"]["screenshotDisplayType"]=="APP_IPHONE_67"]
    if t: SID=t[0]["id"]
    else: SID=req("POST","/v1/appScreenshotSets",{"data":{"type":"appScreenshotSets","attributes":{"screenshotDisplayType":"APP_IPHONE_67"},"relationships":{"appStoreVersionLocalization":{"data":{"type":"appStoreVersionLocalizations","id":l["id"]}}}}})["data"]["id"]
    for sc in req("GET",f"/v1/appScreenshotSets/{SID}/appScreenshots")["data"]:
        req("DELETE",f"/v1/appScreenshots/{sc['id']}")
    for f in sorted(glob.glob("tools/magaza/*.png")):
        data=open(f,"rb").read()
        r=req("POST","/v1/appScreenshots",{"data":{"type":"appScreenshots","attributes":{"fileName":os.path.basename(f),"fileSize":len(data)},"relationships":{"appScreenshotSet":{"data":{"type":"appScreenshotSets","id":SID}}}}})["data"]
        for op in r["attributes"]["uploadOperations"]:
            part=data[op["offset"]:op["offset"]+op["length"]]
            requests.request(op["method"],op["url"],headers={h["name"]:h["value"] for h in op["requestHeaders"]},data=part)
        req("PATCH",f"/v1/appScreenshots/{r['id']}",{"data":{"type":"appScreenshots","id":r["id"],"attributes":{"uploaded":True,"sourceFileChecksum":hashlib.md5(data).hexdigest()}}})
    time.sleep(20)
    for sc in req("GET",f"/v1/appScreenshotSets/{SID}/appScreenshots")["data"]:
        print("SHOT",sc["attributes"]["fileName"],(sc["attributes"].get("assetDeliveryState") or {}).get("state"))
print("VERSTATE",req("GET",f"/v1/appStoreVersions/{VID}")["data"]["attributes"]["appStoreState"])
