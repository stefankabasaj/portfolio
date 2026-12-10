"""Exercise the portfolio in Chromium at desktop and mobile sizes."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import expect, sync_playwright


ROOT = Path(__file__).resolve().parents[1]


def check_page(browser, url, viewport, mobile=False):
    page = browser.new_page(viewport=viewport, reduced_motion="reduce")
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    try:
        response = page.goto(url, wait_until="domcontentloaded")
        assert response and response.ok, "Portfolio did not load"
        expect(page).to_have_title("Stefan Kabasaj — Backend Engineer")
        expect(page.locator("#typed")).to_have_text("Backend engineer.")
        assert page.locator('link[href="./styles.css"]').count() == 1
        assert page.locator('script[src="./site.js"]').count() == 1

        if mobile:
            toggle = page.locator("#navToggle")
            menu = page.locator("#mobileMenu")
            expect(toggle).to_be_visible()
            expect(toggle).to_have_attribute("aria-expanded", "false")
            toggle.click()
            expect(toggle).to_have_attribute("aria-expanded", "true")
            expect(menu).to_have_attribute("aria-hidden", "false")
            page.keyboard.press("Escape")
            expect(toggle).to_have_attribute("aria-expanded", "false")
            toggle.click()
            menu.locator('a[href="#projects"]').first.click()
            expect(toggle).to_have_attribute("aria-expanded", "false")
        else:
            page.locator('#navLinks a[href="#projects"]').click()

        expect(page.locator("#projects")).to_be_in_viewport()
        for repository in ("Courtly", "White-Cat"):
            expect(page.locator(
                f'#projects a[href="https://github.com/stefankabasaj/{repository}"]'
            ).first).to_be_attached()

        page.locator("#logoLink").click()
        expect(page.locator("#logoLink")).to_be_visible()
        assert not errors, f"Browser errors: {errors}"
    finally:
        page.close()


def main():
    handler = partial(SimpleHTTPRequestHandler, directory=str(ROOT))
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server:
        thread = Thread(target=server.serve_forever, daemon=True)
        thread.start()
        try:
            url = f"http://127.0.0.1:{server.server_port}/"
            with sync_playwright() as playwright:
                browser = playwright.chromium.launch()
                try:
                    check_page(browser, url, {"width": 1440, "height": 900})
                    check_page(browser, url, {"width": 390, "height": 844}, mobile=True)
                finally:
                    browser.close()
        finally:
            server.shutdown()
            thread.join()


if __name__ == "__main__":
    main()
