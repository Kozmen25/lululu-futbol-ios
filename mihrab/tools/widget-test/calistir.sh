#!/bin/bash
# mihrab/ içinden çalışır; ios/ önceden "expo prebuild" ile üretilmiş olmalı
OUT=/tmp/widget-test; mkdir -p $OUT; APPID=com.mihrab.ezanvakti
set -x
sudo systemsetup -settimezone Europe/Istanbul > /dev/null 2>&1
APP=/tmp/uygulama/Mihrab.app
if [ ! -d "$APP" ]; then
xcodebuild -workspace ios/Mihrab.xcworkspace -scheme Mihrab -configuration Release -sdk iphonesimulator \
  -destination 'generic/platform=iOS Simulator' -derivedDataPath /tmp/dd ARCHS=arm64 ONLY_ACTIVE_ARCH=NO \
  CODE_SIGN_IDENTITY=- CODE_SIGNING_ALLOWED=YES CODE_SIGNING_REQUIRED=NO build > $OUT/derleme.log 2>&1
grep -E "error:|BUILD (SUCCEEDED|FAILED)" $OUT/derleme.log | sort -u | head -40
mkdir -p /tmp/uygulama; cp -R /tmp/dd/Build/Products/Release-iphonesimulator/Mihrab.app /tmp/uygulama/ || exit 1
find /tmp/dd -name "*Simulated.xcent" -path "*ihrab*" -exec sh -c 'echo {}; cat "{}"' \; | grep -A3 -i "xcent$\|keychain" | head -40
fi
ruby tools/widget-test/ui/proje.rb /tmp tools/widget-test/ui/WidgetUITests.swift
DEV=$(xcrun simctl list devices available | grep -E "iPhone 1[67] Pro \(" | tail -1 | sed -E 's/.*\(([0-9A-F-]{36})\).*/\1/')
xcrun simctl list devices available | grep "$DEV"
xcrun simctl boot $DEV; xcrun simctl bootstatus $DEV -b > /dev/null
xcodebuild build-for-testing -project /tmp/WidgetUITest.xcodeproj -scheme WidgetUITest -destination "id=$DEV" -derivedDataPath /tmp/ddt > $OUT/test-derleme.log 2>&1 || { grep error: $OUT/test-derleme.log; exit 1; }
t() { perl -e 'alarm shift; exec @ARGV' 300 xcodebuild test-without-building -project /tmp/WidgetUITest.xcodeproj -scheme WidgetUITest -destination "id=$DEV" -derivedDataPath /tmp/ddt -only-testing:WidgetUITest/WidgetUITests/$1 > $OUT/$1$2.log 2>&1; grep -E "error:|Test Case.*(passed|failed)|EKRAN" $OUT/$1$2.log | head -30; }
pre() { for f in $OUT/3-*.png $OUT/3-*.txt; do [ -f "$f" ] && mv "$f" "${f/\/3-//$1-}"; done; }
security find-identity -p codesigning
KIM=$(security find-identity -p codesigning | grep -m1 -oE '[0-9A-F]{40}')
[ -z "$KIM" ] && [ "$ADIM" = elle ] && { echo "İmza kimliği yok, elle seçim denenemez"; exit 1; }
if [ -n "$KIM" ]; then
  for f in "$APP"/PlugIns/*.appex "$APP"; do codesign -f -s "$KIM" --preserve-metadata=identifier,entitlements,flags --timestamp=none "$f"; done
  codesign -dv "$APP"/PlugIns/*.appex 2>&1 | grep -E "Team|Signature"
fi
xcrun simctl install $DEV "$APP"
if [ "$ADIM" = elle ]; then
  xcrun simctl privacy $DEV revoke location $APPID
  xcrun simctl launch $DEV $APPID; sleep 20; xcrun simctl terminate $DEV $APPID
  t test1_anaEkranaEkle; t test6_eldeSehir
  xcrun simctl spawn $DEV log show --last 9m --style compact --predicate 'eventMessage CONTAINS "MIHRAB" OR process == "MihrabWidget" OR ((process == "chronod" OR process == "SpringBoard" OR process == "linkd" OR process == "WidgetConfigurationExtension") AND eventMessage CONTAINS[c] "mihrab")' > $OUT/sistem.log 2>&1
  grep -a "MIHRAB\|Full Intent" -A3 $OUT/sistem.log | tail -60; exit 0
fi
# 1) izin yok, uygulama hiç açılmadı → widget "Şehir seç"
xcrun simctl privacy $DEV revoke location $APPID
t test1_anaEkranaEkle
# 2) izin kapalı, listeden Bartın → widget Bartın
t test2_listedenBartin
# 3) izin yalnızca uygulamada; İstanbul Kartal → Bartın
xcrun simctl privacy $DEV grant location $APPID
xcrun simctl location $DEV set 40.8886,29.1856
xcrun simctl terminate $DEV $APPID
# elle seçim otomatik konumu kapattı; kaydı silip konumlu baştan başla
DATA=$(xcrun simctl get_app_container $DEV $APPID data); rm -rf "$DATA/Library/Application Support/$APPID"
t test3_uygulamayiAc _kartal; pre 3a-kartal
xcrun simctl location $DEV set 41.6360,32.3400
t test3_uygulamayiAc _bartin; pre 3b-bartin
t test5_kilitEkrani
t test6_eldeSehir
[ -n "$AYARLAR" ] && t test4_ayarlar
exit 0
