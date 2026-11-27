package com.flashdown.app;

import android.app.Activity;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.net.Uri;
import android.os.Bundle;
import android.text.TextUtils;
import android.util.TypedValue;
import android.view.Gravity;
import android.view.KeyEvent;
import android.view.View;
import android.view.inputmethod.EditorInfo;
import android.webkit.CookieManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Button;
import android.widget.EditText;
import android.widget.LinearLayout;
import android.widget.ProgressBar;
import android.widget.TextView;
import androidx.appcompat.app.AppCompatActivity;
import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.Set;
import java.util.regex.Pattern;

public class MiniBrowserActivity extends AppCompatActivity {
    public static final String EXTRA_INITIAL_URL = "initialUrl";
    public static final String EXTRA_ACTION = "action";
    public static final String EXTRA_PAGE_URL = "pageUrl";
    public static final String EXTRA_PAGE_TITLE = "pageTitle";
    public static final String EXTRA_DETECTED_MEDIA = "detectedMediaUrls";

    private static final String MOBILE_CHROME_UA =
        "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36";

    private static final Pattern MEDIA_URL_PATTERN = Pattern.compile(
        "(?i).*(\\.(mp4|m4v|webm|mp3|m4a|aac)(\\?.*)?$|fbcdn\\.net/.*\\.mp4|video\\.twimg\\.com/.*\\.mp4)"
    );

    private WebView webView;
    private EditText urlInput;
    private ProgressBar progressBar;
    private TextView mediaStatusText;
    private Button downloadBtn;

    private final Set<String> detectedMediaUrls = new LinkedHashSet<>();

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setBackgroundColor(Color.parseColor("#121212"));
        root.setFitsSystemWindows(true);

        // Top Browser Toolbar
        LinearLayout topBar = new LinearLayout(this);
        topBar.setOrientation(LinearLayout.HORIZONTAL);
        topBar.setGravity(Gravity.CENTER_VERTICAL);
        topBar.setBackgroundColor(Color.parseColor("#191919"));
        int pad = dp(8);
        topBar.setPadding(pad, pad, pad, pad);

        Button closeBtn = makeNavButton("X", Color.parseColor("#CCCCCC"));
        closeBtn.setOnClickListener(v -> finishWithResult("closed"));

        Button backBtn = makeNavButton("<", Color.parseColor("#CCCCCC"));
        backBtn.setOnClickListener(v -> {
            if (webView != null && webView.canGoBack()) webView.goBack();
        });

        Button fwdBtn = makeNavButton(">", Color.parseColor("#CCCCCC"));
        fwdBtn.setOnClickListener(v -> {
            if (webView != null && webView.canGoForward()) webView.goForward();
        });

        urlInput = new EditText(this);
        urlInput.setSingleLine(true);
        urlInput.setEllipsize(TextUtils.TruncateAt.END);
        urlInput.setHint("Paste URL or browse...");
        urlInput.setHintTextColor(Color.parseColor("#888888"));
        urlInput.setTextColor(Color.WHITE);
        urlInput.setTextSize(TypedValue.COMPLEX_UNIT_SP, 13);
        urlInput.setImeOptions(EditorInfo.IME_ACTION_GO);
        urlInput.setPadding(dp(10), dp(8), dp(10), dp(8));
        GradientDrawable inputBg = new GradientDrawable();
        inputBg.setColor(Color.parseColor("#121212"));
        inputBg.setCornerRadius(dp(10));
        inputBg.setStroke(dp(1), Color.parseColor("#292929"));
        urlInput.setBackground(inputBg);

        LinearLayout.LayoutParams inputParams = new LinearLayout.LayoutParams(
            0,
            dp(40),
            1.0f
        );
        inputParams.setMargins(dp(4), 0, dp(4), 0);
        urlInput.setLayoutParams(inputParams);

        urlInput.setOnEditorActionListener((v, actionId, event) -> {
            if (actionId == EditorInfo.IME_ACTION_GO ||
                (event != null && event.getKeyCode() == KeyEvent.KEYCODE_ENTER)) {
                loadEnteredUrl(urlInput.getText().toString());
                return true;
            }
            return false;
        });

        Button reloadBtn = makeNavButton("R", Color.parseColor("#FFD21F"));
        reloadBtn.setOnClickListener(v -> {
            if (webView != null) {
                String current = webView.getUrl();
                String typed = urlInput.getText().toString().trim();
                if (!typed.isEmpty() && current != null && !typed.equals(current)) {
                    loadEnteredUrl(typed);
                } else {
                    webView.reload();
                }
            }
        });

        topBar.addView(closeBtn);
        topBar.addView(backBtn);
        topBar.addView(fwdBtn);
        topBar.addView(urlInput);
        topBar.addView(reloadBtn);

        progressBar = new ProgressBar(this, null, android.R.attr.progressBarStyleHorizontal);
        progressBar.setMax(100);
        progressBar.setLayoutParams(new LinearLayout.LayoutParams(
            LinearLayout.LayoutParams.MATCH_PARENT,
            dp(3)
        ));
        progressBar.setVisibility(View.GONE);

        // Main WebView
        webView = new WebView(this);
        LinearLayout.LayoutParams webParams = new LinearLayout.LayoutParams(
            LinearLayout.LayoutParams.MATCH_PARENT,
            0,
            1.0f
        );
        webView.setLayoutParams(webParams);

        configureWebView();

        // Sticky Bottom Download Action Bar
        LinearLayout bottomBar = new LinearLayout(this);
        bottomBar.setOrientation(LinearLayout.HORIZONTAL);
        bottomBar.setGravity(Gravity.CENTER_VERTICAL);
        bottomBar.setBackgroundColor(Color.parseColor("#191919"));
        bottomBar.setPadding(dp(12), dp(10), dp(12), dp(10));

        mediaStatusText = new TextView(this);
        mediaStatusText.setText("Browse to any video and tap Download");
        mediaStatusText.setTextColor(Color.parseColor("#CCCCCC"));
        mediaStatusText.setTextSize(TypedValue.COMPLEX_UNIT_SP, 12);
        mediaStatusText.setMaxLines(2);
        mediaStatusText.setEllipsize(TextUtils.TruncateAt.END);
        mediaStatusText.setLayoutParams(new LinearLayout.LayoutParams(
            0,
            LinearLayout.LayoutParams.WRAP_CONTENT,
            1.0f
        ));

        downloadBtn = new Button(this);
        downloadBtn.setText("Download Video");
        downloadBtn.setAllCaps(false);
        downloadBtn.setTypeface(Typeface.DEFAULT_BOLD);
        downloadBtn.setTextColor(Color.parseColor("#121212"));
        downloadBtn.setTextSize(TypedValue.COMPLEX_UNIT_SP, 13);
        downloadBtn.setPadding(dp(16), dp(8), dp(16), dp(8));
        GradientDrawable btnBg = new GradientDrawable();
        btnBg.setColor(Color.parseColor("#FFD21F"));
        btnBg.setCornerRadius(dp(12));
        downloadBtn.setBackground(btnBg);
        LinearLayout.LayoutParams btnParams = new LinearLayout.LayoutParams(
            LinearLayout.LayoutParams.WRAP_CONTENT,
            dp(44)
        );
        btnParams.setMarginStart(dp(10));
        downloadBtn.setLayoutParams(btnParams);
        downloadBtn.setOnClickListener(v -> finishWithResult("inspect"));

        bottomBar.addView(mediaStatusText);
        bottomBar.addView(downloadBtn);

        root.addView(topBar);
        root.addView(progressBar);
        root.addView(webView);
        root.addView(bottomBar);

        setContentView(root);

        String initialUrl = getIntent().getStringExtra(EXTRA_INITIAL_URL);
        if (initialUrl == null || initialUrl.trim().isEmpty()) {
            initialUrl = "https://m.facebook.com";
        }
        loadEnteredUrl(initialUrl);
    }

    private Button makeNavButton(String label, int color) {
        Button btn = new Button(this);
        btn.setText(label);
        btn.setTextColor(color);
        btn.setTextSize(TypedValue.COMPLEX_UNIT_SP, 14);
        btn.setTypeface(Typeface.DEFAULT_BOLD);
        btn.setBackgroundColor(Color.TRANSPARENT);
        btn.setPadding(0, 0, 0, 0);
        btn.setLayoutParams(new LinearLayout.LayoutParams(dp(36), dp(40)));
        return btn;
    }

    private int dp(int value) {
        return (int) TypedValue.applyDimension(
            TypedValue.COMPLEX_UNIT_DIP,
            value,
            getResources().getDisplayMetrics()
        );
    }

    private void configureWebView() {
        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setLoadWithOverviewMode(true);
        settings.setUseWideViewPort(true);
        settings.setSupportZoom(true);
        settings.setBuiltInZoomControls(true);
        settings.setDisplayZoomControls(false);
        settings.setUserAgentString(MOBILE_CHROME_UA);

        CookieManager cookies = CookieManager.getInstance();
        cookies.setAcceptCookie(true);
        cookies.setAcceptThirdPartyCookies(webView, true);

        webView.addJavascriptInterface(new MediaBridge(), "FlashDownSniffer");

        webView.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onProgressChanged(WebView view, int newProgress) {
                if (progressBar == null) return;
                if (newProgress < 100) {
                    progressBar.setVisibility(View.VISIBLE);
                    progressBar.setProgress(newProgress);
                } else {
                    progressBar.setVisibility(View.GONE);
                }
            }
        });

        webView.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                String url = request.getUrl() != null ? request.getUrl().toString() : "";
                if (url.startsWith("http://") || url.startsWith("https://")) {
                    return false;
                }
                if (url.startsWith("intent://")) {
                    try {
                        Intent parsed = Intent.parseUri(url, Intent.URI_INTENT_SCHEME);
                        String fallback = parsed.getStringExtra("browser_fallback_url");
                        if (fallback != null && fallback.startsWith("http")) {
                            view.loadUrl(fallback);
                        }
                    } catch (Exception ignored) {
                    }
                }
                return true;
            }

            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                String url = request.getUrl() != null ? request.getUrl().toString() : "";
                if (url.startsWith("http") && MEDIA_URL_PATTERN.matcher(url).matches()) {
                    recordMediaUrl(url);
                }
                return super.shouldInterceptRequest(view, request);
            }

            @Override
            public void onPageStarted(WebView view, String url, Bitmap favicon) {
                super.onPageStarted(view, url, favicon);
                if (urlInput != null && url != null && url.startsWith("http")) {
                    urlInput.setText(url);
                }
            }

            @Override
            public void onPageFinished(WebView view, String url) {
                super.onPageFinished(view, url);
                if (urlInput != null && url != null && url.startsWith("http")) {
                    urlInput.setText(url);
                }
                injectDomSniffer();
            }
        });
    }

    private void injectDomSniffer() {
        if (webView == null) return;
        String js = "(function(){" +
            "try{" +
            "var found=[];" +
            "document.querySelectorAll('video,video source').forEach(function(el){" +
            "  var s=el.currentSrc||el.src;" +
            "  if(s && s.indexOf('http')===0 && s.indexOf('blob:')!==0) found.push(s);" +
            "});" +
            "var og=document.querySelector('meta[property=\"og:video\"],meta[property=\"og:video:secure_url\"]');" +
            "if(og && og.content && og.content.indexOf('http')===0) found.push(og.content);" +
            "if(found.length && window.FlashDownSniffer){window.FlashDownSniffer.onMediaFound(found.join('|'));}" +
            "}catch(e){}" +
            "})();";
        webView.evaluateJavascript(js, null);
    }

    private void recordMediaUrl(String url) {
        if (url == null || !url.startsWith("http")) return;
        synchronized (detectedMediaUrls) {
            if (detectedMediaUrls.size() >= 10) return;
            detectedMediaUrls.add(url);
        }
        runOnUiThread(this::updateMediaBanner);
    }

    private void updateMediaBanner() {
        int count;
        synchronized (detectedMediaUrls) {
            count = detectedMediaUrls.size();
        }
        if (mediaStatusText != null) {
            if (count > 0) {
                mediaStatusText.setText(count + " video stream(s) ready");
                mediaStatusText.setTextColor(Color.parseColor("#FFD21F"));
            } else {
                mediaStatusText.setText("Browse to any video and tap Download");
                mediaStatusText.setTextColor(Color.parseColor("#CCCCCC"));
            }
        }
    }

    private void loadEnteredUrl(String raw) {
        String trimmed = raw == null ? "" : raw.trim();
        if (trimmed.isEmpty()) return;
        String target;
        if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
            target = trimmed;
        } else if (!trimmed.contains(" ") && trimmed.contains(".")) {
            target = "https://" + trimmed;
        } else {
            target = "https://www.google.com/search?q=" + Uri.encode(trimmed);
        }
        synchronized (detectedMediaUrls) {
            detectedMediaUrls.clear();
        }
        updateMediaBanner();
        if (urlInput != null) urlInput.setText(target);
        if (webView != null) webView.loadUrl(target);
    }

    private void finishWithResult(String action) {
        Intent data = new Intent();
        data.putExtra(EXTRA_ACTION, action);
        if (webView != null) {
            data.putExtra(EXTRA_PAGE_URL, webView.getUrl());
            data.putExtra(EXTRA_PAGE_TITLE, webView.getTitle());
        }
        ArrayList<String> list;
        synchronized (detectedMediaUrls) {
            list = new ArrayList<>(detectedMediaUrls);
        }
        data.putStringArrayListExtra(EXTRA_DETECTED_MEDIA, list);
        setResult(Activity.RESULT_OK, data);
        finish();
    }

    @Override
    public void onBackPressed() {
        if (webView != null && webView.canGoBack()) {
            webView.goBack();
        } else {
            finishWithResult("closed");
        }
    }

    @Override
    protected void onDestroy() {
        if (webView != null) {
            webView.destroy();
            webView = null;
        }
        super.onDestroy();
    }

    private class MediaBridge {
        @JavascriptInterface
        public void onMediaFound(String joinedUrls) {
            if (joinedUrls == null || joinedUrls.isEmpty()) return;
            for (String u : joinedUrls.split("\\|")) {
                recordMediaUrl(u.trim());
            }
        }
    }
}
