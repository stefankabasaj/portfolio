"""Browser smoke test for the original tennis portfolio, preserving the 3D experience."""
import json
import re
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]
ARTIFACTS = ROOT / "test-artifacts"

class SecurityHandler(SimpleHTTPRequestHandler):
    def end_headers(self):
        config = json.loads((ROOT / "vercel.json").read_text())
        for rule in config["headers"]:
            if rule["source"] == "/(.*)":
                for header in rule["headers"]:
                    # HSTS is meaningful only over HTTPS; test CSP on localhost.
                    if header["key"].lower() != "strict-transport-security":
                        self.send_header(header["key"], header["value"])
        super().end_headers()

METRIC_OBSERVER = r'''(() => {
  const metrics = {lcp_ms: null, layout_shift_sum: 0, long_task_count: 0, long_task_ms: 0};
  window.__portfolioMetrics = metrics;
  const observers = [];
  const observe = (type, callback) => {
    if (!PerformanceObserver.supportedEntryTypes.includes(type)) return;
    const observer = new PerformanceObserver(list => callback(list.getEntries()));
    observer.observe({type, buffered: true});
    observers.push(observer);
  };
  observe("largest-contentful-paint", entries => {
    for (const entry of entries) metrics.lcp_ms = Math.round(entry.startTime);
  });
  observe("layout-shift", entries => {
    for (const entry of entries) if (!entry.hadRecentInput) metrics.layout_shift_sum += entry.value;
  });
  observe("longtask", entries => {
    for (const entry of entries) {
      metrics.long_task_count++;
      metrics.long_task_ms += Math.round(entry.duration);
    }
  });
})();'''

def check(browser, url, width, height):
    context = browser.new_context(viewport={"width": width, "height": height},
                                  reduced_motion="reduce")
    context.add_init_script(METRIC_OBSERVER)
    context.add_init_script("""window.__cspViolations = []; document.addEventListener(\'securitypolicyviolation\', e => window.__cspViolations.push(e.violatedDirective));""")
    page = context.new_page()
    errors = []
    local_failures = []
    loaded_scripts = set()
    def on_response(response):
        if response.url.startswith(url) and response.ok and re.search(r"/static/[0-9a-f]{40}\.js$", response.url):
            loaded_scripts.add(response.url.rsplit("/", 1)[-1])
        if response.url.startswith(url) and response.status >= 400:
            local_failures.append(f"{response.status} {response.url}")
    page.on("response", on_response)
    page.on("pageerror", lambda error: errors.append(str(error)))
    try:
        response = page.goto(url, wait_until="domcontentloaded", timeout=30000)
        assert response and response.ok, "Page load failed"
        expect(page).to_have_title(re.compile("Stefan Kabasaj"))
        expect(page.locator("#hTitle")).to_be_attached()
        menu = page.locator("#mbtn")
        expect(menu).to_be_visible(timeout=30000)
        initial_metrics = page.evaluate("""() => ({...window.__portfolioMetrics,
            navigation: performance.getEntriesByType("navigation").map(e => ({
                response_start_ms: Math.round(e.responseStart),
                dom_content_loaded_ms: Math.round(e.domContentLoadedEventEnd),
                transfer_bytes: e.transferSize
            })),
            document_width: document.documentElement.scrollWidth,
            viewport_width: innerWidth})""")
        menu.click(timeout=30000)
        expect(menu).to_have_attribute("aria-expanded", "true")
        expect(page.locator("#nav")).to_have_attribute("aria-hidden", "false")
        for lang in ("ES", "FR", "EN"):
            button = page.locator("#l" + lang)
            button.click()
            expect(button).to_have_attribute("aria-pressed", "true")
        # Language selection can leave the menu open or close it; reopen when needed.
        if menu.get_attribute("aria-expanded") != "true":
            menu.click()
        page.locator("#nav a[href='#on']").click()
        expect(page.locator("#oc-gallery")).to_be_attached()
        expect(page.locator("#oc-gallery .sl-in").first).to_be_attached()
        # Exercise the actual lazy-loader, including CSP and script execution.
        expected_scripts = set(re.findall(r'type="text/x-kab-lazy" data-src="static/([0-9a-f]{40}\.js)"',
                                         (ROOT / "index.html").read_text(encoding="utf-8")))
        page.wait_for_function("typeof window.__lazy3D === 'function'", timeout=30000)
        page.evaluate("() => window.__lazy3D()")
        page.wait_for_function("typeof window.THREE === 'object' && typeof window.KabRig !== 'undefined' && typeof window.ANIM !== 'undefined' && !!window.__KAB_BODY && !!window.__KAB_BODY2", timeout=30000)
        assert expected_scripts <= loaded_scripts, f"Missing deferred scripts: {expected_scripts - loaded_scripts}"
        assert not local_failures, local_failures
        # Record lab observations and fail on uncaught JS errors.
        ARTIFACTS.mkdir(exist_ok=True)
        (ARTIFACTS / f"errors-{width}.txt").write_text("\n".join(errors), encoding="utf-8")
        page.screenshot(path=str(ARTIFACTS / f"tennis-{width}.png"), timeout=20000)
        (ARTIFACTS / f"metrics-{width}.json").write_text(json.dumps({
            "viewport": width, "initial": initial_metrics,
            "after_interaction": page.evaluate("window.__portfolioMetrics"),
            "js_errors": errors,
            "deferred_scripts_loaded": sorted(loaded_scripts),
        }, indent=2), encoding="utf-8")
        print(f"{width}px: menu, language controls and gallery markup checked; {len(errors)} JS errors")
        assert not errors, f"Uncaught browser errors: {errors}"
        violations = page.evaluate("window.__cspViolations")
        assert not violations, f"CSP violations: {violations}"
    finally:
        context.close()

def main():
    handler = partial(SecurityHandler, directory=str(ROOT))
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server:
        thread = Thread(target=server.serve_forever, daemon=True)
        thread.start()
        try:
            with sync_playwright() as p:
                browser = p.chromium.launch()
                try:
                    for width, height in ((390, 844), (1440, 900)):
                        check(browser, f"http://127.0.0.1:{server.server_port}/", width, height)
                finally:
                    browser.close()
        finally:
            server.shutdown()
            thread.join()

if __name__ == "__main__":
    main()
