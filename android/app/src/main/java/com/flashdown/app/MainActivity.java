package com.flashdown.app;

import android.content.ClipData;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.WebView;
import com.getcapacitor.BridgeActivity;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;

public class MainActivity extends BridgeActivity {
    private String pendingShareText = null;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        registerPlugin(MiniBrowserPlugin.class);
        super.onCreate(savedInstanceState);
        captureShareIntent(getIntent());
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        captureShareIntent(intent);
        scheduleDispatchShare(0);
    }

    @Override
    public void onResume() {
        super.onResume();
        if (pendingShareText != null) {
            scheduleDispatchShare(0);
        }
    }

    private void captureShareIntent(Intent intent) {
        if (intent == null) return;
        String action = intent.getAction();

        if (Intent.ACTION_SEND.equals(action) || Intent.ACTION_SEND_MULTIPLE.equals(action)) {
            String text = intent.getStringExtra(Intent.EXTRA_TEXT);
            if (text == null || text.trim().isEmpty()) {
                text = intent.getStringExtra(Intent.EXTRA_SUBJECT);
            }
            if ((text == null || text.trim().isEmpty()) && intent.getClipData() != null) {
                ClipData clipData = intent.getClipData();
                if (clipData.getItemCount() > 0 && clipData.getItemAt(0).getText() != null) {
                    text = clipData.getItemAt(0).getText().toString();
                }
            }
            if (text != null && !text.trim().isEmpty()) {
                pendingShareText = text.trim();
            }
        } else if (Intent.ACTION_VIEW.equals(action)) {
            Uri data = intent.getData();
            if (data != null) {
                String uriStr = data.toString();
                if (uriStr.startsWith("http://") || uriStr.startsWith("https://")) {
                    pendingShareText = uriStr;
                }
            }
        }
    }

    private void scheduleDispatchShare(final int attempt) {
        if (pendingShareText == null || getBridge() == null) return;
        final WebView webView = getBridge().getWebView();
        if (webView == null) return;

        webView.postDelayed(() -> {
            if (pendingShareText == null) return;
            String currentUrl = webView.getUrl();
            boolean ready =
                currentUrl != null &&
                currentUrl.startsWith("https://localhost") &&
                webView.getProgress() >= 100;

            if (!ready && attempt < 15) {
                scheduleDispatchShare(attempt + 1);
                return;
            }

            String textToSend = pendingShareText;
            pendingShareText = null;
            String encoded = URLEncoder.encode(textToSend, StandardCharsets.UTF_8).replace("+", "%20");
            String targetPath = "/share-target?text=" + encoded;
            String js = "window.location.assign('" + targetPath + "');";
            webView.evaluateJavascript(js, null);
        }, attempt == 0 ? 400 : 250);
    }
}
