// Release derlemesini yükleme anahtarıyla imzalar.
// Anahtar bilgileri gradle özelliklerinden gelir (CI: ~/.gradle/gradle.properties):
// MIHRAB_UPLOAD_STORE_FILE, MIHRAB_UPLOAD_STORE_PASSWORD, MIHRAB_UPLOAD_KEY_ALIAS, MIHRAB_UPLOAD_KEY_PASSWORD
// Özellikler yoksa debug imzasıyla devam eder (yerel denemeler için).
const { withAppBuildGradle } = require('expo/config-plugins');

module.exports = function withAndroidReleaseSigning(config) {
  return withAppBuildGradle(config, (cfg) => {
    let g = cfg.modResults.contents;
    if (g.includes('MIHRAB_UPLOAD_STORE_FILE')) return cfg;
    g = g.replace(
      /signingConfigs \{\n(\s*)debug \{/,
      `signingConfigs {
$1release {
$1    if (project.hasProperty('MIHRAB_UPLOAD_STORE_FILE')) {
$1        storeFile file(MIHRAB_UPLOAD_STORE_FILE)
$1        storePassword MIHRAB_UPLOAD_STORE_PASSWORD
$1        keyAlias MIHRAB_UPLOAD_KEY_ALIAS
$1        keyPassword MIHRAB_UPLOAD_KEY_PASSWORD
$1    }
$1}
$1debug {`
    );
    g = g.replace(
      /(release \{\n\s*\/\/ Caution![^\n]*\n\s*\/\/ see[^\n]*\n\s*)signingConfig signingConfigs\.debug/,
      "$1signingConfig project.hasProperty('MIHRAB_UPLOAD_STORE_FILE') ? signingConfigs.release : signingConfigs.debug"
    );
    cfg.modResults.contents = g;
    return cfg;
  });
};
