# Yalnızca UI testi içeren küçük Xcode projesi (uygulama projesine dokunmaz)
require 'xcodeproj'
out = ARGV[0]; src = ARGV[1]
pr = Xcodeproj::Project.new("#{out}/WidgetUITest.xcodeproj")
t = pr.new_target(:ui_test_bundle, 'WidgetUITest', :ios, '17.0')
t.add_file_references([pr.new_file(File.expand_path(src))])
t.build_configurations.each do |c|
  c.build_settings.merge!('PRODUCT_BUNDLE_IDENTIFIER' => 'com.mihrab.widgettest', 'SWIFT_VERSION' => '5.0',
    'GENERATE_INFOPLIST_FILE' => 'YES', 'CODE_SIGN_IDENTITY' => '-', 'CODE_SIGNING_ALLOWED' => 'YES', 'TARGETED_DEVICE_FAMILY' => '1')
end
pr.save
s = Xcodeproj::XCScheme.new
s.add_build_target(t); s.add_test_target(t)
s.save_as(pr.path, 'WidgetUITest', true)
