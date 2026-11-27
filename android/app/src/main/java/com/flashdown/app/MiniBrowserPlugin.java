package com.flashdown.app;

import android.content.Intent;
import androidx.activity.result.ActivityResult;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.util.ArrayList;

@CapacitorPlugin(name = "MiniBrowser")
public class MiniBrowserPlugin extends Plugin {
    @PluginMethod
    public void open(PluginCall call) {
        String url = call.getString("url", "https://m.facebook.com");
        Intent intent = new Intent(getContext(), MiniBrowserActivity.class);
        intent.putExtra(MiniBrowserActivity.EXTRA_INITIAL_URL, url);
        startActivityForResult(call, intent, "handleBrowserResult");
    }

    @ActivityCallback
    private void handleBrowserResult(PluginCall call, ActivityResult result) {
        if (call == null) return;
        Intent data = result.getData();
        JSObject ret = new JSObject();
        if (data == null) {
            ret.put("action", "closed");
            call.resolve(ret);
            return;
        }

        String action = data.getStringExtra(MiniBrowserActivity.EXTRA_ACTION);
        String pageUrl = data.getStringExtra(MiniBrowserActivity.EXTRA_PAGE_URL);
        String pageTitle = data.getStringExtra(MiniBrowserActivity.EXTRA_PAGE_TITLE);
        ArrayList<String> mediaList = data.getStringArrayListExtra(MiniBrowserActivity.EXTRA_DETECTED_MEDIA);

        ret.put("action", action != null ? action : "closed");
        if (pageUrl != null) ret.put("pageUrl", pageUrl);
        if (pageTitle != null) ret.put("pageTitle", pageTitle);

        JSArray arr = new JSArray();
        if (mediaList != null) {
            for (String m : mediaList) {
                arr.put(m);
            }
        }
        ret.put("detectedMediaUrls", arr);
        call.resolve(ret);
    }
}
