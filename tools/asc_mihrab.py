# Mihrab: Ömer'in onayıyla yaş derecelendirmesi (4+, tümü Hayır/Yok) ve içerik hakları (üçüncü taraf içerik yok)
import os, time, json, jwt, requests
tok = jwt.encode({"iss": "9d221dfb-0698-476a-8a98-7c618247a45b", "iat": int(time.time()), "exp": int(time.time()) + 1200, "aud": "appstoreconnect-v1"}, os.environ["ASC_KEY"], algorithm="ES256", headers={"kid": "5WTX2UXSDK", "typ": "JWT"})
H = {"Authorization": "Bearer " + tok, "Content-Type": "application/json"}; B = "https://api.appstoreconnect.apple.com"
def req(m, p, body=None):
    r = requests.request(m, B + p, headers=H, json=body, timeout=60); print(m, p.split("?")[0], r.status_code)
    if r.status_code >= 400: print(r.text[:1500])
    return r.json() if r.text else {}
AID = "6848850472"; AI = "9bbc082d-81d1-4489-bbb3-485813900780"
NONE = ["alcoholTobaccoOrDrugUseOrReferences", "contests", "gamblingSimulated", "gunsOrOtherWeapons", "medicalOrTreatmentInformation", "profanityOrCrudeHumor",
        "sexualContentGraphicAndNudity", "sexualContentOrNudity", "horrorOrFearThemes", "matureOrSuggestiveThemes", "violenceCartoonOrFantasy",
        "violenceRealisticProlongedGraphicOrSadistic", "violenceRealistic"]
FALSE = ["advertising", "datingAndRelationships", "gambling", "healthOrWellnessTopics", "lootBox", "messagingAndChat", "parentalControls", "ageAssurance",
         "sharedLocation", "socialMedia", "unrestrictedWebAccess", "userGeneratedContent"]
attrs = {**{k: "NONE" for k in NONE}, **{k: False for k in FALSE}}
req("PATCH", f"/v1/ageRatingDeclarations/{AI}", {"data": {"type": "ageRatingDeclarations", "id": AI, "attributes": attrs}})
req("PATCH", f"/v1/apps/{AID}", {"data": {"type": "apps", "id": AID, "attributes": {"contentRightsDeclaration": "DOES_NOT_USE_THIRD_PARTY_CONTENT"}}})
print("RIGHTS", req("GET", f"/v1/apps/{AID}")["data"]["attributes"].get("contentRightsDeclaration"))
print("RATING", req("GET", f"/v1/apps/{AID}/appInfos")["data"][0]["attributes"].get("appStoreAgeRating"))
