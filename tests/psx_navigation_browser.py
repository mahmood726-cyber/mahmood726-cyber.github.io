"""Browser regression for reviewer-first entry points, including all 12 portfolio links.
Run: python tests/psx_navigation_browser.py
Uses public previews only; no private reviewer data or external submissions.
"""
from pathlib import Path
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from functools import partial
import os
from urllib.parse import urljoin
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
routes = {
    "m-teer-secondary-mr": "#screening-source-example",
    "af-ablation-anticoagulation": "screening.html",
    "short-course-rr-tb": "screening.html",
    "vivax-recurrence-prevention": "screening.html",
    "finerenone-cv-review": "screening.html",
    "hf14-iv-iron-review": "screening.html",
    "rectal-cancer-survival": "https://doi.org/10.17605/OSF.IO/XHSTQ",
    "glp1-cvot-review": "https://doi.org/10.17605/OSF.IO/J5C4P",
    "inspiratory-muscle-training-review": "https://doi.org/10.17605/OSF.IO/G7TVK",
    "coronary-atherectomy-review": "https://doi.org/10.17605/OSF.IO/27HC3",
    "malaria-housing-review": "https://doi.org/10.17605/OSF.IO/AYM8B",
    "malaria-sickle-cell-chemoprevention": "https://doi.org/10.17605/OSF.IO/5VB36",
}
server = ThreadingHTTPServer(("127.0.0.1", 0), partial(SimpleHTTPRequestHandler, directory=str(ROOT)))
Thread(target=server.serve_forever, daemon=True).start()
base = f"http://127.0.0.1:{server.server_port}"
try:
    with sync_playwright() as p:
        executable = os.environ.get("PSX_CHROMIUM_EXECUTABLE")
        browser = p.chromium.launch(headless=True, **({"executable_path": executable} if executable else {}))
        page = browser.new_page()
        for width in [360, 1280]:
            page.set_viewport_size({"width": width, "height": 800 if width == 360 else 900})
            page.goto(base + "/scheduled-meta-analyses/index.html")
            home = page.locator('section[aria-labelledby="review-homes"]')
            assert home.locator('li > a').count() == 12
            for route in routes:
                assert home.locator(f'a[href="/{route}/"]').count() == 1
            for route, destination in routes.items():
                start_url = base + f"/{route}/index.html"
                resp = page.goto(start_url)
                assert resp and resp.ok, route
                panel = page.locator("#ams-review-path")
                assert panel.is_visible() and panel.locator("ol > li").count() == 3, route
                primary = panel.locator("a.ams-review-start")
                assert primary.count() == 1 and primary.get_attribute("href") == destination
                assert primary.bounding_box()["height"] >= 44, route
                if width == 360:
                    box = primary.bounding_box()
                    assert box["y"] + box["height"] <= 800, (route, box)
                assert panel.evaluate("(e)=>e.getBoundingClientRect().left>=0 && e.getBoundingClientRect().right<=innerWidth+1 && e.scrollWidth<=e.clientWidth+1"),route
                assert "notes-only export is not a decision return" in panel.inner_text().lower(),route
                assert "private worksheet" in panel.inner_text().lower(),route
                advanced = page.locator("details.ams-review-more")
                assert advanced.count() >= 1 and advanced.evaluate_all("(ds)=>ds.every(d=>!d.open)"), route
                summary=advanced.first.locator("summary")
                summary.focus();page.keyboard.press("Enter")
                assert advanced.first.get_attribute("open") is not None,route
                page.keyboard.press("Enter")
                assert advanced.first.get_attribute("open") is None,route
                primary.focus()
                assert primary.evaluate("(e)=>document.activeElement===e"),route
                if not destination.startswith("https://"):
                    page.keyboard.press("Enter")
                    page.wait_for_url(urljoin(start_url,destination))
                    assert page.url == urljoin(start_url,destination), route
                print("PASS", width, route)
        browser.close()
finally:
    server.shutdown()
