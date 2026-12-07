// Run after `npx cap add android`: landscape, Bluetooth permissions, fullscreen, screen always on.
const fs = require('fs');
const man = 'android/app/src/main/AndroidManifest.xml';
let s = fs.readFileSync(man, 'utf8');
if (!s.includes('sensorLandscape')) s = s.replace('android:launchMode="singleTask"', 'android:launchMode="singleTask"\n            android:screenOrientation="sensorLandscape"');
if (!s.includes('BLUETOOTH_SCAN')) s = s.replace('<uses-permission android:name="android.permission.INTERNET" />', `<uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.WAKE_LOCK" />
    <uses-permission android:name="android.permission.BLUETOOTH" android:maxSdkVersion="30" />
    <uses-permission android:name="android.permission.BLUETOOTH_ADMIN" android:maxSdkVersion="30" />
    <uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" android:maxSdkVersion="30" />
    <uses-permission android:name="android.permission.BLUETOOTH_SCAN" android:usesPermissionFlags="neverForLocation" />
    <uses-permission android:name="android.permission.BLUETOOTH_CONNECT" />
    <uses-feature android:name="android.hardware.bluetooth_le" android:required="true" />`);
fs.writeFileSync(man, s);
fs.writeFileSync('android/app/src/main/java/com/pedalpower/asasdepedalhd/MainActivity.java', `package com.pedalpower.asasdepedalhd;

import android.os.Bundle;
import android.view.View;
import android.view.WindowManager;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        if (android.os.Build.VERSION.SDK_INT >= 28) {
            getWindow().getAttributes().layoutInDisplayCutoutMode =
                WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
        }
        hideBars();
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) hideBars();
    }

    private void hideBars() {
        WindowCompat.setDecorFitsSystemWindows(getWindow(), false);
        View decor = getWindow().getDecorView();
        WindowInsetsControllerCompat c = WindowCompat.getInsetsController(getWindow(), decor);
        if (c != null) {
            c.hide(WindowInsetsCompat.Type.systemBars());
            c.setSystemBarsBehavior(WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
        }
    }
}
`);

// Sign every build with the same key (debug.keystore in the repo root) so new APKs install over the old one and keep your records.
const gr = 'android/app/build.gradle';
let g = fs.readFileSync(gr, 'utf8');
if (!g.includes('signingConfigs')) {
  g = g.replace('android {\n', 'android {\n    signingConfigs {\n        debug {\n            storeFile file("../../debug.keystore")\n            storePassword "android"\n            keyAlias "androiddebugkey"\n            keyPassword "android"\n        }\n    }\n');
  fs.writeFileSync(gr, g);
}
console.log('patched android project');

// App icon: copy the launcher icons made from icon/source.jpg over Capacitor's defaults.
const copyRes = (src, dst) => {
  for (const f of fs.readdirSync(src)) {
    const s = `${src}/${f}`, d = `${dst}/${f}`;
    if (fs.statSync(s).isDirectory()) { fs.mkdirSync(d, { recursive: true }); copyRes(s, d); } else fs.copyFileSync(s, d);
  }
};
copyRes('icon/res', 'android/app/src/main/res');
