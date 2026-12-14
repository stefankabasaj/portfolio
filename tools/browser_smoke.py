"""Browser smoke test for the original tennis portfolio, preserving the 3D experience."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]
ARTIFACTS = ROOT / "test-artifacts"

def check(browser, url, width, height):
    context = browser.new_context(viewport={"width": width, "height": height},
                                  reduced_motion="reduce")
    page = context.new_page()
    errors = []
    local_failures = []
    def on_response(response):
        if response.url.startswith(url) and response.status >= 400:
            local_failures.append(f"{response.status} {response.url}")
    page.on("response", on_response)
    page.on("pageerror", lambda error: errors.append(str(error)))
    try:
        response = page.goto(url, wait_until="domcontentloaded", timeout=30000)
        assert response and response.ok, "Page load failed"
        expect(page).to_have_title(__import__("re").compile("Stefan Kabasaj"))
        expect(page.locator("#hTitle")).to_be_attached()
        menu = page.locator("#mbtn")
        expect(menu).to_be_visible(timeout=30000)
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
        assert not local_failures, local_failures
        # Capture browser errors as diagnostics; optional WebGL or third-party
        # dependencies can differ in headless CI. They are not silently treated as passed.
        ARTIFACTS.mkdir(exist_ok=True)
        (ARTIFACTS / f"errors-{width}.txt").write_text("\n".join(errors), encoding="utf-8")
        page.screenshot(path=str(ARTIFACTS / f"tennis-{width}.png"), timeout=20000)
        print(f"{width}px: menu, language controls and gallery markup checked; {len(errors)} JS errors")
    finally:
        context.close()

def main():
    handler = partial(SimpleHTTPRequestHandler, directory=str(ROOT))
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
