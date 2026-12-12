import { copyFile, mkdir, readFile, writeFile, readdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const plist = 'ios/App/App/Info.plist';
if (!existsSync(plist)) throw new Error('iOS projesi bulunamadı. Önce: npx cap add ios');

const pb = '/usr/libexec/PlistBuddy';
const run = (cmd) => { try { execFileSync(pb, ['-c', cmd, plist], { stdio: 'pipe' }); } catch (e) { /* anahtar yoksa Add ile devam */ } };
const set = (key, type, value) => { run(`Delete :${key}`); run(`Add :${key} ${type} ${value}`); };

// Yalnızca yatay (iPhone + iPad), tam ekran
for (const key of ['UISupportedInterfaceOrientations', 'UISupportedInterfaceOrientations~ipad']) {
  run(`Delete :${key}`);
  run(`Add :${key} array`);
  run(`Add :${key}:0 string UIInterfaceOrientationLandscapeLeft`);
  run(`Add :${key}:1 string UIInterfaceOrientationLandscapeRight`);
}
set('UIRequiresFullScreen', 'bool', 'true');
set('UIStatusBarHidden', 'bool', 'true');
set('UIViewControllerBasedStatusBarAppearance', 'bool', 'false');
// Yalnızca standart/muaf şifreleme (HTTPS) kullanır
set('ITSAppUsesNonExemptEncryption', 'bool', 'false');
set('CFBundleDisplayName', 'string', 'Lülülü Futbol');

await copyFile('ios-template/PrivacyInfo.xcprivacy', 'ios/App/App/PrivacyInfo.xcprivacy');
const icons = 'ios/App/App/Assets.xcassets/AppIcon.appiconset';
await mkdir(icons, { recursive: true });
await copyFile('resources/icon-1024.png', `${icons}/AppIcon-512@2x.png`);

// Açılış ekranı: Capacitor'ın varsayılan (mavi X) görseli yerine oyunun kendi görseli
const splash = 'ios/App/App/Assets.xcassets/Splash.imageset';
if (existsSync(splash)) {
  for (const f of await readdir(splash)) {
    if (f.endsWith('.png')) await copyFile('resources/splash-2732.png', `${splash}/${f}`);
  }
}

// Ses: oyunun sesi telefonun yan sessiz düğmesi açıkken de duyulsun (WKWebView varsayılanı "ambient" → sessiz).
// .mixWithOthers: kullanıcının çaldığı müzik kesilmez.
const appDelegate = 'ios/App/App/AppDelegate.swift';
if (existsSync(appDelegate)) {
  let src = await readFile(appDelegate, 'utf8');
  if (!src.includes('AVAudioSession')) {
    src = src.replace('import UIKit', 'import UIKit\nimport AVFoundation');
    src = src.replace(
      /(didFinishLaunchingWithOptions[^{]*\{)/,
      `$1\n        try? AVAudioSession.sharedInstance().setCategory(.playback, mode: .default, options: [.mixWithOthers])\n        try? AVAudioSession.sharedInstance().setActive(true)`
    );
    await writeFile(appDelegate, src);
  }
}

// PrivacyInfo.xcprivacy dosyasını uygulama hedefine (Copy Bundle Resources) ekle
try {
  execFileSync('ruby', ['-e', `require 'xcodeproj'
pr = Xcodeproj::Project.open('ios/App/App.xcodeproj')
t = pr.targets.find { |x| x.name == 'App' }
g = pr.main_group.find_subpath('App', false)
unless g.files.any? { |f| f.path == 'PrivacyInfo.xcprivacy' }
  ref = g.new_reference('PrivacyInfo.xcprivacy')
  t.resources_build_phase.add_file_reference(ref)
  pr.save
end`], { stdio: 'inherit' });
} catch (e) { console.warn('PrivacyInfo hedefe eklenemedi (xcodeproj yok?):', e.message); }

// Game Center: yerel eklenti + kendi görünüm denetleyicisi (eklentiyi kaydeder)
await copyFile('ios-template/LululuGameCenterPlugin.swift', 'ios/App/App/LululuGameCenterPlugin.swift');
await copyFile('ios-template/MainViewController.swift', 'ios/App/App/MainViewController.swift');
await copyFile('ios-template/App.entitlements', 'ios/App/App/App.entitlements');
const storyboard = 'ios/App/App/Base.lproj/Main.storyboard';
if (existsSync(storyboard)) {
  let sb = await readFile(storyboard, 'utf8');
  if (!sb.includes('customClass="MainViewController"')) {
    sb = sb.replace(/customClass="CAPBridgeViewController" customModule="Capacitor"/, 'customClass="MainViewController" customModule="App" customModuleProvider="target"');
    await writeFile(storyboard, sb);
  }
}
execFileSync('ruby', ['-e', `require 'xcodeproj'
pr = Xcodeproj::Project.open('ios/App/App.xcodeproj')
t = pr.targets.find { |x| x.name == 'App' }
g = pr.main_group.find_subpath('App', false)
['LululuGameCenterPlugin.swift', 'MainViewController.swift'].each do |f|
  next if g.files.any? { |x| x.path == f }
  ref = g.new_reference(f)
  t.source_build_phase.add_file_reference(ref)
end
g.new_reference('App.entitlements') unless g.files.any? { |x| x.path == 'App.entitlements' }
pr.save`], { stdio: 'inherit' });

console.log('iOS ayarları (yatay, tam ekran, şifreleme muaf, PrivacyInfo, ikon, açılış ekranı, ses oturumu, Game Center) eklendi.');
