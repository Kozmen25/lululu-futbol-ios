/** @type {import('@bacons/apple-targets/app.plugin').ConfigFunction} */
module.exports = (config) => ({
  type: 'widget',
  name: 'MihrabWidget',
  displayName: 'Mihrab',
  bundleIdentifier: '.widget',
  deploymentTarget: '17.0',
  frameworks: ['SwiftUI', 'WidgetKit', 'AppIntents', 'ActivityKit', 'CoreLocation', 'Security'],
  colors: {
    $accent: '#FFDA8A',
    $widgetBackground: '#0B1636',
  },
  // Uygulamayla ortak şehir kaydı (SharedCity.swift); app.json'daki grupla aynı olmalı
  entitlements: { 'keychain-access-groups': ['$(AppIdentifierPrefix)com.mihrab.ezanvakti.ortak'] },
});
