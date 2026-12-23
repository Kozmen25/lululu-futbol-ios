Pod::Spec.new do |s|
  s.name           = 'MihrabLive'
  s.version        = '1.0.0'
  s.summary        = 'Mihrab: kilit ekranında vakitler (Canlı Etkinlik)'
  s.description    = 'Mihrab uygulamasının Live Activity başlatma/güncelleme modülü'
  s.author         = 'Mihrab'
  s.homepage       = 'https://github.com/Kozmen25/lululu-futbol-ios'
  s.license        = 'MIT'
  s.platforms      = { :ios => '15.1' }
  s.source         = { git: '' }
  s.static_framework = true
  s.dependency 'ExpoModulesCore'
  s.source_files = '**/*.{h,m,swift}'
  s.swift_version = '5.9'
end
