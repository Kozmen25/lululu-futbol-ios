from ortak import *
a = req("GET", f"/v1/apps/{APP}")["data"]["attributes"]
print("UYGULAMA", a["name"], a["primaryLocale"], "ICERIK_HAKLARI =", a.get("contentRightsDeclaration"))
for v in surumler()[:3]:
    x = v["attributes"]; print("SURUM", v["id"], x["versionString"], x["appStoreState"], x.get("releaseType"), x.get("usesIdfa"), x.get("copyright"))
for b in req("GET", "/v1/builds", **{"filter[app]": APP, "sort": "-uploadedDate", "limit": 4})["data"]:
    x = b["attributes"]; print("DERLEME", b["id"], x["version"], x["processingState"], "sifreleme", x.get("usesNonExemptEncryption"), "bitis", x.get("expirationDate"))
for s in req("GET", "/v1/reviewSubmissions", **{"filter[app]": APP, "limit": 5})["data"]: print("GONDERIM", s["id"], s["attributes"])
v = [x for x in surumler() if x["attributes"]["appStoreState"] == "READY_FOR_SALE"][0]
for l in req("GET", f"/v1/appStoreVersions/{v['id']}/appStoreVersionLocalizations")["data"]:
    x = l["attributes"]; print("\n=== DIL", x["locale"], l["id"])
    for k in ("promotionalText", "keywords", "whatsNew", "supportUrl", "marketingUrl", "description"): print(f"--{k}:", x.get(k))
    for s in req("GET", f"/v1/appStoreVersionLocalizations/{l['id']}/appScreenshotSets", include="appScreenshots")["data"]:
        ss = req("GET", f"/v1/appScreenshotSets/{s['id']}/appScreenshots")["data"]
        print("SET", s["attributes"]["screenshotDisplayType"], [(i["attributes"]["fileName"], i["attributes"]["imageAsset"]["width"], i["attributes"]["imageAsset"]["height"]) for i in ss])
d = req("GET", f"/v1/appStoreVersions/{v['id']}/appStoreReviewDetail")["data"]["attributes"]
print("\nINCELEME_NOTU", d.get("notes"), "demo", d.get("demoAccountRequired"), "iletisim dolu:", all(d.get(k) for k in ("contactFirstName", "contactLastName", "contactPhone", "contactEmail")))
print("EKLER", [(x["attributes"]["fileName"], x["attributes"]["assetDeliveryState"]) for x in req("GET", "/v1/appStoreReviewDetails/" + req("GET", f"/v1/appStoreVersions/{v["id"]}/appStoreReviewDetail")["data"]["id"] + "/appStoreReviewAttachments")["data"]])
for i in req("GET", f"/v1/apps/{APP}/appInfos")["data"]:
    print("\nBILGI", i["id"], i["attributes"])
    print("YAS", req("GET", f"/v1/appInfos/{i['id']}/ageRatingDeclaration", izin=(403, 404)).get("data", {}).get("attributes"))
    for l in req("GET", f"/v1/appInfos/{i['id']}/appInfoLocalizations")["data"]: print("AD", {k: l["attributes"].get(k) for k in ("locale", "name", "subtitle", "privacyPolicyUrl")})
