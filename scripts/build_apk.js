// scripts/build_apk.js
const fs = require('fs');
const path = require('path');
const { execSync, spawnSync } = require('child_process');

const ROOT_DIR = path.resolve(__dirname, '..');
const BUILD_DIR = path.join(ROOT_DIR, 'android-build');
const SDK_DIR = 'C:\\Users\\FAFALI\\AppData\\Local\\Android\\Sdk';
const BUILD_TOOLS_DIR = path.join(SDK_DIR, 'build-tools', '36.0.0');
const JBR_DIR = 'C:\\Program Files\\Android\\Android Studio\\jbr';

const AAPT2 = path.join(BUILD_TOOLS_DIR, 'aapt2.exe');
const D8 = path.join(BUILD_TOOLS_DIR, 'd8.bat');
const ZIPALIGN = path.join(BUILD_TOOLS_DIR, 'zipalign.exe');
const APKSIGNER = path.join(BUILD_TOOLS_DIR, 'apksigner.bat');
const JAVAC = path.join(JBR_DIR, 'bin', 'javac.exe');
const KEYTOOL = path.join(JBR_DIR, 'bin', 'keytool.exe');
const ANDROID_JAR = path.join(SDK_DIR, 'platforms', 'android-36.1', 'android.jar');

const urlArg = process.argv.find(a => a.startsWith('--url='));
const PROD_SERVER_URL = (urlArg ? urlArg.slice('--url='.length) : (process.env.SEN_PROD_URL || 'https://sen-hub-production.up.railway.app')).replace(/\/+$/, '');
const OUTPUT_APK = path.join(ROOT_DIR, 'sen-hub-test.apk');

console.log('=== SEN Hub Mobile APK Builder ===');
console.log('Target APK:', OUTPUT_APK);
console.log('Live Server URL:', PROD_SERVER_URL);

// 1. Clean & Prepare Build Directories
if (fs.existsSync(BUILD_DIR)) {
  fs.rmSync(BUILD_DIR, { recursive: true, force: true });
}

const dirs = [
  path.join(BUILD_DIR, 'src', 'main', 'java', 'com', 'sen', 'app'),
  path.join(BUILD_DIR, 'src', 'main', 'res', 'values'),
  path.join(BUILD_DIR, 'src', 'main', 'res', 'layout'),
  path.join(BUILD_DIR, 'src', 'main', 'res', 'drawable'),
  path.join(BUILD_DIR, 'src', 'main', 'res', 'xml'),
  path.join(BUILD_DIR, 'src', 'main', 'assets', 'www'),
  path.join(BUILD_DIR, 'gen'),
  path.join(BUILD_DIR, 'obj'),
  path.join(BUILD_DIR, 'dex'),
  path.join(BUILD_DIR, 'compiled_res')
];

dirs.forEach(d => fs.mkdirSync(d, { recursive: true }));

// 2. Create AndroidManifest.xml
const manifestContent = `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    package="com.sen.app"
    android:versionCode="3"
    android:versionName="1.2.0">

    <uses-sdk android:minSdkVersion="24" android:targetSdkVersion="34" />

    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
    <uses-permission android:name="android.permission.CAMERA" />
    <uses-permission android:name="android.permission.RECORD_AUDIO" />
    <uses-permission android:name="android.permission.MODIFY_AUDIO_SETTINGS" />
    <uses-permission android:name="android.permission.READ_EXTERNAL_STORAGE" android:maxSdkVersion="32" />
    <uses-permission android:name="android.permission.READ_MEDIA_IMAGES" />

    <application
        android:label="@string/app_name"
        android:icon="@drawable/ic_launcher"
        android:usesCleartextTraffic="true"
        android:networkSecurityConfig="@xml/network_security_config"
        android:hardwareAccelerated="true"
        android:theme="@android:style/Theme.DeviceDefault.NoActionBar">
        
        <activity
            android:name=".MainActivity"
            android:exported="true"
            android:configChanges="orientation|screenSize|keyboardHidden|screenLayout"
            android:windowSoftInputMode="adjustResize">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>
    </application>
</manifest>`;
fs.writeFileSync(path.join(BUILD_DIR, 'src', 'main', 'AndroidManifest.xml'), manifestContent);

// 3. Create Resources
const stringsContent = `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="app_name">SEN Hub</string>
</resources>`;
fs.writeFileSync(path.join(BUILD_DIR, 'src', 'main', 'res', 'values', 'strings.xml'), stringsContent);

const colorsContent = `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="primary">#0f766e</color>
    <color name="primary_dark">#184e77</color>
    <color name="accent">#c2410c</color>
    <color name="bg_dark">#0b1329</color>
    <color name="text_light">#f8fafc</color>
</resources>`;
fs.writeFileSync(path.join(BUILD_DIR, 'src', 'main', 'res', 'values', 'colors.xml'), colorsContent);

const netSecContent = `<?xml version="1.0" encoding="utf-8"?>
<network-security-config>
    <base-config cleartextTrafficPermitted="true">
        <trust-anchors>
            <certificates src="system" />
            <certificates src="user" />
        </trust-anchors>
    </base-config>
</network-security-config>`;
fs.writeFileSync(path.join(BUILD_DIR, 'src', 'main', 'res', 'xml', 'network_security_config.xml'), netSecContent);

// Vector Icon — Official SEN HUB Connected Paths Mark
const iconContent = `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="120"
    android:viewportHeight="120">
    <path
        android:fillColor="#102A43"
        android:pathData="M32,0 L88,0 A32,32 0 0,1 120,32 L120,88 A32,32 0 0,1 88,120 L32,120 A32,32 0 0,1 0,88 L0,32 A32,32 0 0,1 32,0 Z" />
    <path
        android:strokeColor="#11A896"
        android:strokeWidth="10"
        android:strokeLineCap="round"
        android:pathData="M23,46 C39,29 57,29 72,46 L78,52 C90,64 102,64 109,57 M23,74 C39,91 57,91 72,74 L78,68 C90,56 102,56 109,63" />
    <path
        android:strokeColor="#FFFFFF"
        android:strokeWidth="6"
        android:strokeLineCap="round"
        android:pathData="M23,74 C39,91 57,91 72,74 L78,68 C90,56 102,56 109,63" />
    <path
        android:fillColor="#F2B84B"
        android:pathData="M96,19 A5,5 0 1,1 95.99,19 Z" />
</vector>`;
fs.writeFileSync(path.join(BUILD_DIR, 'src', 'main', 'res', 'drawable', 'ic_launcher.xml'), iconContent);

// 4. Create Activity Layout (activity_main.xml)
const layoutContent = `<?xml version="1.0" encoding="utf-8"?>
<FrameLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:background="#f1f6f8">

    <WebView
        android:id="@+id/webview"
        android:layout_width="match_parent"
        android:layout_height="match_parent" />

    <ProgressBar
        android:id="@+id/progress_bar"
        style="?android:attr/progressBarStyleHorizontal"
        android:layout_width="match_parent"
        android:layout_height="4dp"
        android:layout_gravity="top"
        android:indeterminate="false"
        android:max="100"
        android:visibility="gone" />

    <!-- Connection / Offline Overlay Screen if server is unreachable -->
    <LinearLayout
        android:id="@+id/error_panel"
        android:layout_width="match_parent"
        android:layout_height="match_parent"
        android:orientation="vertical"
        android:gravity="center"
        android:padding="24dp"
        android:background="#0b1329"
        android:visibility="gone">

        <TextView
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:text="SEN HUB MOBILE"
            android:textColor="#38bdf8"
            android:textSize="24sp"
            android:textStyle="bold"
            android:layout_marginBottom="8dp" />

        <TextView
            android:id="@+id/txt_status"
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:text="Cannot connect to server. Configure test connection below:"
            android:textColor="#cbd5e1"
            android:textSize="14sp"
            android:gravity="center"
            android:layout_marginBottom="24dp" />

        <EditText
            android:id="@+id/edit_server_url"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:hint="http://192.168.100.4:3000"
            android:textColor="#ffffff"
            android:textColorHint="#64748b"
            android:background="#1e293b"
            android:padding="14dp"
            android:singleLine="true"
            android:layout_marginBottom="16dp" />

        <Button
            android:id="@+id/btn_connect"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:text="Connect to Server"
            android:textColor="#ffffff"
            android:background="#0f766e"
            android:layout_marginBottom="12dp" />

        <Button
            android:id="@+id/btn_preset_wifi"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:text="Use Host Wi-Fi (192.168.100.4:3000)"
            android:textColor="#e2e8f0"
            android:background="#334155"
            android:layout_marginBottom="8dp" />

        <Button
            android:id="@+id/btn_preset_emulator"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:text="Use Emulator (10.0.2.2:3000)"
            android:textColor="#e2e8f0"
            android:background="#334155"
            android:layout_marginBottom="8dp" />

        <Button
            android:id="@+id/btn_preset_offline"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:text="Load Offline Bundled Version"
            android:textColor="#e2e8f0"
            android:background="#1e293b" />
    </LinearLayout>
</FrameLayout>`;
fs.writeFileSync(path.join(BUILD_DIR, 'src', 'main', 'res', 'layout', 'activity_main.xml'), layoutContent);

// 5. Copy Web Assets for Offline Fallback
fs.copyFileSync(path.join(ROOT_DIR, 'index.html'), path.join(BUILD_DIR, 'src', 'main', 'assets', 'www', 'index.html'));
['sen-logo.svg', 'sen-icon.svg', 'corporate-bg.jpg', 'bg-executive-teal.jpg', 'bg-minimal-slate.jpg'].forEach(assetFile => {
  if (fs.existsSync(path.join(ROOT_DIR, assetFile))) {
    fs.copyFileSync(path.join(ROOT_DIR, assetFile), path.join(BUILD_DIR, 'src', 'main', 'assets', 'www', assetFile));
  }
});

// 6. Create MainActivity.java
const mainActivityContent = `package com.sen.app;

import android.app.Activity;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Bitmap;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.KeyEvent;
import android.view.View;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Button;
import android.widget.EditText;
import android.widget.LinearLayout;
import android.widget.ProgressBar;
import android.widget.TextView;
import android.widget.Toast;

public class MainActivity extends Activity {

    private static final String PREFS_NAME = "sen_hub_prefs";
    private static final String PREF_SERVER_URL = "server_url";
    private static final String PREF_DEFAULT_PROD = "${PROD_SERVER_URL}";
    private static final String PREF_DEFAULT_WIFI = "${PROD_SERVER_URL}";
    private static final String PREF_DEFAULT_EMU = "http://10.0.2.2:3000";
    private static final String OFFLINE_URL = "file:///android_asset/www/index.html";
    private static final int FILE_CHOOSER_REQUEST = 1001;

    private WebView webView;
    private ProgressBar progressBar;
    private LinearLayout errorPanel;
    private EditText editServerUrl;
    private TextView txtStatus;
    private ValueCallback<Uri[]> uploadMessage;
    private SharedPreferences prefs;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_main);

        prefs = getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);

        webView = findViewById(R.id.webview);
        progressBar = findViewById(R.id.progress_bar);
        errorPanel = findViewById(R.id.error_panel);
        editServerUrl = findViewById(R.id.edit_server_url);
        txtStatus = findViewById(R.id.txt_status);

        setupWebView();
        setupErrorPanel();

        String initialUrl = getSavedServerUrl();
        editServerUrl.setText(initialUrl);
        loadUrl(initialUrl);
    }

    private boolean isRunningOnEmulator() {
        return Build.FINGERPRINT.startsWith("generic")
                || Build.FINGERPRINT.startsWith("unknown")
                || Build.MODEL.contains("google_sdk")
                || Build.MODEL.contains("Emulator")
                || Build.MODEL.contains("Android SDK built for x86")
                || Build.MANUFACTURER.contains("Genymotion")
                || (Build.BRAND.startsWith("generic") && Build.DEVICE.startsWith("generic"))
                || "google_sdk".equals(Build.PRODUCT);
    }

    private String getSavedServerUrl() {
        String saved = prefs.getString(PREF_SERVER_URL, null);
        if (saved != null && !saved.trim().isEmpty()) {
            String trimmed = saved.trim();
            // Auto-migrate stale local Wi-Fi, emulator, or offline file:// URLs to live cloud HTTPS
            if (trimmed.startsWith("http://192.168.") || trimmed.startsWith("http://10.0.2.2")
                    || trimmed.startsWith("http://localhost") || trimmed.startsWith("http://127.0.0.1")
                    || trimmed.startsWith("file://")) {
                saveServerUrl(PREF_DEFAULT_PROD);
                return PREF_DEFAULT_PROD;
            }
            return trimmed;
        }
        return PREF_DEFAULT_PROD;
    }

    private void saveServerUrl(String url) {
        prefs.edit().putString(PREF_SERVER_URL, url).apply();
    }

    private void setupWebView() {
        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setDatabaseEnabled(true);
        settings.setAllowFileAccess(true);
        settings.setAllowContentAccess(true);
        settings.setUseWideViewPort(true);
        settings.setLoadWithOverviewMode(true);
        settings.setSupportZoom(true);
        settings.setBuiltInZoomControls(false);
        settings.setMediaPlaybackRequiresUserGesture(false);

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP) {
            settings.setMixedContentMode(WebSettings.MIXED_CONTENT_ALWAYS_ALLOW);
        }

        android.webkit.CookieManager cookieManager = android.webkit.CookieManager.getInstance();
        cookieManager.setAcceptCookie(true);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP) {
            cookieManager.setAcceptThirdPartyCookies(webView, true);
        }

        webView.setWebViewClient(new WebViewClient() {
            @Override
            public void onPageStarted(WebView view, String url, Bitmap favicon) {
                super.onPageStarted(view, url, favicon);
                progressBar.setVisibility(View.VISIBLE);
                errorPanel.setVisibility(View.GONE);
            }

            @Override
            public void onPageFinished(WebView view, String url) {
                super.onPageFinished(view, url);
                progressBar.setVisibility(View.GONE);
            }

            @Override
            public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
                super.onReceivedError(view, request, error);
                if (request.isForMainFrame()) {
                    showErrorPanel("Unable to reach SEN Hub at: " + request.getUrl().toString());
                }
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                String url = uri != null ? uri.toString() : "";
                if (url.startsWith("https://wa.me/") || url.startsWith("whatsapp:") || url.startsWith("tel:") || url.startsWith("mailto:")
                        || url.contains("orc.gov.gh") || url.contains("ghana.gov.gh")) {
                    try {
                        startActivity(new Intent(Intent.ACTION_VIEW, uri));
                        return true;
                    } catch (Exception ignored) {}
                }
                return false;
            }
        });

        webView.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onPermissionRequest(final android.webkit.PermissionRequest request) {
                runOnUiThread(() -> {
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                        boolean needCam = checkSelfPermission(android.Manifest.permission.CAMERA) != android.content.pm.PackageManager.PERMISSION_GRANTED;
                        boolean needMic = checkSelfPermission(android.Manifest.permission.RECORD_AUDIO) != android.content.pm.PackageManager.PERMISSION_GRANTED;
                        if (needCam || needMic) {
                            requestPermissions(new String[]{android.Manifest.permission.CAMERA, android.Manifest.permission.RECORD_AUDIO}, 1002);
                        }
                    }
                    request.grant(request.getResources());
                });
            }

            @Override
            public void onProgressChanged(WebView view, int newProgress) {
                progressBar.setProgress(newProgress);
                if (newProgress >= 100) {
                    progressBar.setVisibility(View.GONE);
                }
            }

            @Override
            public boolean onShowFileChooser(WebView webView, ValueCallback<Uri[]> filePathCallback, FileChooserParams fileChooserParams) {
                if (uploadMessage != null) {
                    uploadMessage.onReceiveValue(null);
                    uploadMessage = null;
                }
                uploadMessage = filePathCallback;

                Intent intent = new Intent(Intent.ACTION_GET_CONTENT);
                intent.addCategory(Intent.CATEGORY_OPENABLE);
                intent.setType("*/*");

                try {
                    startActivityForResult(Intent.createChooser(intent, "Select File (Image, CV, or Pitch Deck)"), FILE_CHOOSER_REQUEST);
                } catch (Exception e) {
                    uploadMessage = null;
                    Toast.makeText(MainActivity.this, "Cannot open file picker", Toast.LENGTH_SHORT).show();
                    return false;
                }
                return true;
            }
        });
    }

    private void setupErrorPanel() {
        Button btnConnect = findViewById(R.id.btn_connect);
        Button btnWifi = findViewById(R.id.btn_preset_wifi);
        Button btnEmu = findViewById(R.id.btn_preset_emulator);
        Button btnOffline = findViewById(R.id.btn_preset_offline);

        btnConnect.setOnClickListener(v -> {
            String url = editServerUrl.getText().toString().trim();
            if (url.isEmpty()) {
                Toast.makeText(this, "Please enter a valid URL", Toast.LENGTH_SHORT).show();
                return;
            }
            if (!url.startsWith("http://") && !url.startsWith("https://")) {
                url = "http://" + url;
            }
            saveServerUrl(url);
            loadUrl(url);
        });

        btnWifi.setOnClickListener(v -> {
            editServerUrl.setText(PREF_DEFAULT_WIFI);
            saveServerUrl(PREF_DEFAULT_WIFI);
            loadUrl(PREF_DEFAULT_WIFI);
        });

        btnEmu.setOnClickListener(v -> {
            editServerUrl.setText(PREF_DEFAULT_EMU);
            saveServerUrl(PREF_DEFAULT_EMU);
            loadUrl(PREF_DEFAULT_EMU);
        });

        btnOffline.setOnClickListener(v -> {
            saveServerUrl(OFFLINE_URL);
            loadUrl(OFFLINE_URL);
        });
    }

    private void showErrorPanel(String reason) {
        progressBar.setVisibility(View.GONE);
        txtStatus.setText(reason);
        errorPanel.setVisibility(View.VISIBLE);
    }

    private void loadUrl(String url) {
        errorPanel.setVisibility(View.GONE);
        webView.loadUrl(url);
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode == FILE_CHOOSER_REQUEST) {
            if (uploadMessage == null) return;
            Uri[] result = null;
            if (resultCode == RESULT_OK && data != null) {
                if (data.getData() != null) {
                    result = new Uri[]{data.getData()};
                } else if (data.getClipData() != null) {
                    int count = data.getClipData().getItemCount();
                    result = new Uri[count];
                    for (int i = 0; i < count; i++) {
                        result[i] = data.getClipData().getItemAt(i).getUri();
                    }
                }
            }
            uploadMessage.onReceiveValue(result);
            uploadMessage = null;
        }
    }

    @Override
    public boolean onKeyDown(int keyCode, KeyEvent event) {
        if (keyCode == KeyEvent.KEYCODE_BACK) {
            if (errorPanel.getVisibility() == View.VISIBLE) {
                errorPanel.setVisibility(View.GONE);
                return true;
            }
            if (webView.canGoBack()) {
                webView.goBack();
                return true;
            }
        }
        return super.onKeyDown(keyCode, event);
    }
}
`;
fs.writeFileSync(path.join(BUILD_DIR, 'src', 'main', 'java', 'com', 'sen', 'app', 'MainActivity.java'), mainActivityContent);

console.log('Project source structure generated successfully.');

// 7. Compilation & Packaging Pipeline
const JAR = path.join(JBR_DIR, 'bin', 'jar.exe');
const KEYSTORE = path.join(BUILD_DIR, 'test-debug.keystore');
const COMPILED_RES = path.join(BUILD_DIR, 'compiled_res.zip');
const INITIAL_APK = path.join(BUILD_DIR, 'initial.apk');
const ALIGNED_APK = path.join(BUILD_DIR, 'aligned.apk');

const execEnv = {
  ...process.env,
  JAVA_HOME: JBR_DIR,
  PATH: `${path.join(JBR_DIR, 'bin')};${BUILD_TOOLS_DIR};${process.env.PATH}`
};

function run(cmd, args, cwd = BUILD_DIR) {
  console.log(`\n> ${path.basename(cmd)} ${args.join(' ')}`);
  let res;
  if (cmd.endsWith('.bat')) {
    // Wrap entire command for cmd.exe /s /c " "..." ... "
    const fullCmd = `"${cmd}" ` + args.map(a => a.includes(' ') ? `"${a}"` : a).join(' ');
    res = spawnSync('cmd.exe', ['/s', '/c', `"${fullCmd}"`], { cwd, env: execEnv, stdio: 'inherit', windowsVerbatimArguments: true });
  } else {
    res = spawnSync(cmd, args, { cwd, env: execEnv, stdio: 'inherit' });
  }
  if (res.status !== 0) {
    throw new Error(`Command failed with status ${res.status}: ${cmd}`);
  }
}

try {
  // Step A: Generate Debug Keystore if not present
  if (!fs.existsSync(KEYSTORE)) {
    console.log('\n[Step 1/7] Generating debug keystore...');
    run(KEYTOOL, [
      '-genkeypair', '-v',
      '-keystore', KEYSTORE,
      '-alias', 'androiddebugkey',
      '-keyalg', 'RSA',
      '-keysize', '2048',
      '-validity', '10000',
      '-storepass', 'android',
      '-keypass', 'android',
      '-dname', 'CN=SEN,OU=Dev,O=SEN,L=City,ST=State,C=US'
    ]);
  }

  // Step B: Compile Resources with AAPT2
  console.log('\n[Step 2/7] Compiling Android resources with aapt2...');
  run(AAPT2, [
    'compile',
    '--dir', path.join(BUILD_DIR, 'src', 'main', 'res'),
    '-o', COMPILED_RES
  ]);

  // Step C: Link Resources with AAPT2
  console.log('\n[Step 3/7] Linking resources and generating R.java...');
  run(AAPT2, [
    'link',
    '-I', ANDROID_JAR,
    '--manifest', path.join(BUILD_DIR, 'src', 'main', 'AndroidManifest.xml'),
    '-o', INITIAL_APK,
    '-A', path.join(BUILD_DIR, 'src', 'main', 'assets'),
    '--java', path.join(BUILD_DIR, 'gen'),
    '-R', COMPILED_RES,
    '--auto-add-overlay'
  ]);

  // Step D: Compile Java code with javac
  console.log('\n[Step 4/7] Compiling Java sources with javac...');
  const javaFiles = [
    path.join(BUILD_DIR, 'gen', 'com', 'sen', 'app', 'R.java'),
    path.join(BUILD_DIR, 'src', 'main', 'java', 'com', 'sen', 'app', 'MainActivity.java')
  ];
  run(JAVAC, [
    '-cp', ANDROID_JAR,
    '-d', path.join(BUILD_DIR, 'obj'),
    '-source', '1.8',
    '-target', '1.8',
    ...javaFiles
  ]);

  // Step E: Convert compiled classes to DEX with d8
  console.log('\n[Step 5/7] Converting bytecode to Dalvik Executable (DEX) with d8...');
  const classFiles = [
    path.join(BUILD_DIR, 'obj', 'com', 'sen', 'app', 'MainActivity.class'),
    path.join(BUILD_DIR, 'obj', 'com', 'sen', 'app', 'MainActivity$1.class'),
    path.join(BUILD_DIR, 'obj', 'com', 'sen', 'app', 'MainActivity$2.class'),
    path.join(BUILD_DIR, 'obj', 'com', 'sen', 'app', 'R.class'),
    path.join(BUILD_DIR, 'obj', 'com', 'sen', 'app', 'R$color.class'),
    path.join(BUILD_DIR, 'obj', 'com', 'sen', 'app', 'R$drawable.class'),
    path.join(BUILD_DIR, 'obj', 'com', 'sen', 'app', 'R$id.class'),
    path.join(BUILD_DIR, 'obj', 'com', 'sen', 'app', 'R$layout.class'),
    path.join(BUILD_DIR, 'obj', 'com', 'sen', 'app', 'R$string.class'),
    path.join(BUILD_DIR, 'obj', 'com', 'sen', 'app', 'R$xml.class')
  ].filter(f => fs.existsSync(f));

  // If there are any other generated inner classes (e.g. lambdas or subclasses), grab all .class files in obj
  function getAllClassFiles(dir) {
    let results = [];
    const list = fs.readdirSync(dir);
    list.forEach(file => {
      const fullPath = path.join(dir, file);
      const stat = fs.statSync(fullPath);
      if (stat && stat.isDirectory()) {
        results = results.concat(getAllClassFiles(fullPath));
      } else if (file.endsWith('.class')) {
        results.push(fullPath);
      }
    });
    return results;
  }
  const allClasses = getAllClassFiles(path.join(BUILD_DIR, 'obj'));

  run(D8, [
    '--output', path.join(BUILD_DIR, 'dex'),
    '--lib', ANDROID_JAR,
    ...allClasses
  ]);

  // Step F: Add classes.dex into initial APK
  console.log('\n[Step 6/7] Adding classes.dex to APK package...');
  run(JAR, [
    '-uf', INITIAL_APK,
    '-C', path.join(BUILD_DIR, 'dex'),
    'classes.dex'
  ]);

  // Step G: Zipalign & Sign
  console.log('\n[Step 7/7] Aligning and signing APK...');
  run(ZIPALIGN, [
    '-v', '-p', '-f', '4',
    INITIAL_APK,
    ALIGNED_APK
  ]);

  run(APKSIGNER, [
    'sign',
    '--ks', KEYSTORE,
    '--ks-pass', 'pass:android',
    '--key-pass', 'pass:android',
    '--out', OUTPUT_APK,
    ALIGNED_APK
  ]);

  // Step H: Verify Signature
  console.log('\nVerifying APK signature...');
  run(APKSIGNER, [
    'verify',
    '-v',
    OUTPUT_APK
  ]);

  const stats = fs.statSync(OUTPUT_APK);
  console.log('\n========================================================');
  console.log('SUCCESS! SEN Hub test APK built successfully:');
  console.log('Location:', OUTPUT_APK);
  console.log('Size:', (stats.size / 1024 / 1024).toFixed(2), 'MB');
  console.log('========================================================\n');
} catch (err) {
  console.error('\nBUILD ERROR:', err.message);
  process.exit(1);
}
