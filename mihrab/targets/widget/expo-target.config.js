/** @type {import('@bacons/apple-targets/app.plugin').ConfigFunction} */
module.exports = (config) => ({
  type: 'widget',
  name: 'MihrabWidget',
  displayName: 'Mihrab',
  bundleIdentifier: '.widget',
  deploymentTarget: '17.0',
  frameworks: ['SwiftUI', 'WidgetKit', 'AppIntents', 'ActivityKit'],
  colors: {
    $accent: '#FFDA8A',
    $widgetBackground: '#0B1636',
  },
  entitlements: {},
});
