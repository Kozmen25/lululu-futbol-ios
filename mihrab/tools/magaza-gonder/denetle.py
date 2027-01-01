from ortak import *; from metin import *
v = [x for x in surumler() if x["attributes"]["versionString"] == VER][0]; x = v["attributes"]
a = req("GET", f"/v1/apps/{APP}")["data"]["attributes"]; HAK = a.get("contentRightsDeclaration")
b = req("GET", f"/v1/appStoreVersions/{v['id']}/build")["data"]["attributes"]
print("SURUM", VER, x["appStoreState"], x["releaseType"], "derleme", b["version"], b["processingState"], "| ICERIK_HAKLARI", HAK)
l = req("GET", f"/v1/appStoreVersions/{v['id']}/appStoreVersionLocalizations")["data"][0]; t = l["attributes"]
assert t["whatsNew"] == YENI and t["promotionalText"] == TANITIM and YENI_MADDE in t["description"] and "KAYNAKLAR" in t["description"]
for s in req("GET", f"/v1/appStoreVersionLocalizations/{l['id']}/appScreenshotSets")["data"]:
    print("SET", s["attributes"]["screenshotDisplayType"], [i["attributes"]["fileName"] for i in req("GET", f"/v1/appScreenshotSets/{s['id']}/appScreenshots")["data"]])
d = req("GET", f"/v1/appStoreVersions/{v['id']}/appStoreReviewDetail")["data"]["attributes"]; assert d["notes"] == NOT and all(d.get(k) for k in ("contactFirstName", "contactLastName", "contactPhone", "contactEmail"))
for i in req("GET", f"/v1/apps/{APP}/appInfos", include="primaryCategory")["data"]: print("BILGI", i["attributes"]["state"], (i["relationships"]["primaryCategory"].get("data") or {}).get("id"), i["attributes"]["appStoreAgeRating"])
print("DENETIM TAMAM")
