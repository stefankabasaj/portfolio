"""Final HTML pass used by split.py, plus the CSP sync after a build.

finalize(html): images on the hidden pages (On court, Off court, Contact) get data-dsrc instead of src,
so the first visit to the home page does not download them; the page script sets them when the page
opens or in the background a few seconds after load.

Usage after a build: python3 tools/finish_build.py   (syncs the CSP hashes in vercel.json)
"""
import re

IMG_SRC = re.compile(r'(<img\b[^>]*?)\ssrc="((?:img|static)/[^"]+)"')


def finalize(html):
    # The personal name is the page's H1; section titles are H2.
    html = re.sub(r'<h1 class="stack-head sp-hero">([\s\S]*?)</h1>',
                  r'<h2 class="stack-head sp-hero">\1</h2>', html)
    a = html.find('<div id="page-on" hidden>')
    c = html.find('<div id="page-contact" hidden>')
    b = html.find("<script", c) if c > 0 else -1
    if a > 0 and b > a:
        html = html[:a] + IMG_SRC.sub(r'\1 data-dsrc="\2"', html[a:b]) + html[b:]
    return html


def main():
    import sync_csp
    sync_csp.main()


if __name__ == "__main__":
    main()
