package am.nxgir.app;

import android.graphics.Color;
import android.os.Bundle;
import android.view.ViewGroup.MarginLayoutParams;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import androidx.activity.EdgeToEdge;
import androidx.activity.OnBackPressedCallback;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.WebViewListener;
import java.util.Locale;

// The app: the published site in a WebView
// (app/README.md).
public class MainActivity extends BridgeActivity {

  // the status bar and gesture bar, in CSS pixels
  private float top = 0, bottom = 0;

  // Run in the page, once loaded: tell the app the
  // page's color, now and when the theme or the
  // paper changes (page())
  private static final String WATCH =
      "(function () {"
          + "function f() {"
          + "var c = getComputedStyle(document.body)"
          + ".backgroundColor.match(/[\\d.]+/g);"
          + "if (!c) return;"
          + "nxgirApp.page(+c[0], +c[1], +c[2]);"
          + "}"
          + "f();"
          + "new MutationObserver(function () {"
          + "setTimeout(f, 300);"
          + "}).observe(document.documentElement,"
          + "{attributes: true, attributeFilter:"
          + " ['data-theme', 'data-paper']});"
          + "})();";

  @Override
  public void onCreate(Bundle state) {
    super.onCreate(state);
    // under the bars on every Android, not only 15;
    // after super.onCreate(), which sets the theme
    // without a title bar: called before, the window
    // is made with the start screen's theme and
    // keeps its title bar
    EdgeToEdge.enable(this);
    WebView web = getBridge().getWebView();
    backButton(web);
    web.addJavascriptInterface(this, "nxgirApp");
    ViewCompat.setOnApplyWindowInsetsListener(
        web, (v, all) -> insets(web, all));
    getBridge().addWebViewListener(
        new WebViewListener() {
          @Override
          public void onPageLoaded(WebView w) {
            sendInsets(w);
            w.evaluateJavascript(WATCH, null);
          }
        });
  }

  // Back goes to the page before, as in a
  // browser; on the first page it leaves the app
  // (kept open behind, as Android does itself)
  private void backButton(WebView web) {
    getOnBackPressedDispatcher().addCallback(
        this, new OnBackPressedCallback(true) {
          @Override
          public void handleOnBackPressed() {
            if (web.canGoBack()) {
              web.goBack();
            } else {
              moveTaskToBack(true);
            }
          }
        });
  }

  // Android 15 draws the app under the status bar
  // and the gesture bar: the page leaves room for
  // them itself (--app-top, --app-bottom in
  // style.css), so its paper runs to the edges. The
  // keyboard and a camera cutout at the sides (on
  // its side) shrink the page instead.
  private WindowInsetsCompat insets(
      WebView web, WindowInsetsCompat all) {
    int bars = WindowInsetsCompat.Type.systemBars()
        | WindowInsetsCompat.Type.displayCutout();
    Insets i = all.getInsets(bars);
    Insets ime = all.getInsets(
        WindowInsetsCompat.Type.ime());
    float d = getResources()
        .getDisplayMetrics().density;
    top = i.top / d;
    bottom = ime.bottom > 0 ? 0 : i.bottom / d;
    MarginLayoutParams m =
        (MarginLayoutParams) web.getLayoutParams();
    m.leftMargin = i.left;
    m.rightMargin = i.right;
    m.bottomMargin = ime.bottom;
    web.setLayoutParams(m);
    sendInsets(web);
    return WindowInsetsCompat.CONSUMED;
  }

  private void sendInsets(WebView web) {
    String js = String.format(
        Locale.ROOT,
        "(function (s) {"
            + "s.setProperty('--app-top', '%.1fpx');"
            + "s.setProperty('--app-bottom', '%.1fpx');"
            + "})(document.documentElement.style);",
        top, bottom);
    web.post(() -> web.evaluateJavascript(js, null));
  }

  // from the page (WATCH), its color: the status
  // bar's icons dark on a light page, light on a
  // dark one; the window behind the page (seen at a
  // side cutout) of the same color
  @JavascriptInterface
  public void page(int r, int g, int b) {
    boolean light =
        0.299 * r + 0.587 * g + 0.114 * b > 128;
    runOnUiThread(() -> {
      var w = getWindow();
      var c = WindowCompat.getInsetsController(
          w, w.getDecorView());
      c.setAppearanceLightStatusBars(light);
      c.setAppearanceLightNavigationBars(light);
      w.getDecorView().setBackgroundColor(
          Color.rgb(r, g, b));
    });
  }
}
