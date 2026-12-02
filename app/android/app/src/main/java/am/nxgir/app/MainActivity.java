package am.nxgir.app;

import android.os.Bundle;
import android.webkit.WebView;
import androidx.activity.OnBackPressedCallback;
import com.getcapacitor.BridgeActivity;

// The app: the published site in a WebView
// (app/README.md).
public class MainActivity extends BridgeActivity {

  @Override
  public void onCreate(Bundle state) {
    super.onCreate(state);
    // Back goes to the page before, as in a
    // browser; on the first page it leaves the app
    // (kept open behind, as Android does itself)
    getOnBackPressedDispatcher().addCallback(
        this, new OnBackPressedCallback(true) {
          @Override
          public void handleOnBackPressed() {
            WebView web = getBridge().getWebView();
            if (web.canGoBack()) {
              web.goBack();
            } else {
              moveTaskToBack(true);
            }
          }
        });
  }
}
