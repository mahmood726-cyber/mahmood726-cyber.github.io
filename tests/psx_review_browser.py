"""Synthetic browser regression for the versioned PSX pack and legacy compatibility.
Run with: python -m playwright install chromium && python tests/psx_review_browser.py
Uses a loopback HTTP server and synthetic QA values only; no real reviewer data.
"""
from pathlib import Path
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
import functools
import json
import tempfile
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
server = ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(SimpleHTTPRequestHandler, directory=str(ROOT)))
thread = Thread(target=server.serve_forever, daemon=True)
thread.start()
url = f"http://127.0.0.1:{server.server_port}"

def downloaded(page, selector):
    with page.expect_download() as event:
        page.locator(selector).click()
    download = event.value
    return json.loads(Path(download.path()).read_text())

try:
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        context = browser.new_context(accept_downloads=True, viewport={"width": 360, "height": 800}, permissions=["clipboard-read", "clipboard-write"])
        page = context.new_page()
        page.goto(url + "/af-ablation-anticoagulation/odin-context-v2.html")
        assert page.locator("[data-field-id]").count() == 22
        assert page.locator("[data-note]").count() == 22
        assert page.locator("[data-answer]").evaluate_all("(xs)=>xs.every(x=>x.value==='')")
        assert page.locator("figure svg image").count() == 8
        assert page.locator("figure svg").evaluate_all("(xs)=>xs.every(x=>!/<a|href=|\\]\\(https/.test(x.getAttribute('aria-label')))")
        assert page.locator("#table2-context svg").evaluate("(e)=>e.getBoundingClientRect().width > 200")
        page.locator("#table2-context [data-zoom-source]").click()
        assert page.locator("#table2-context .image-region").evaluate("(e)=>e.scrollWidth>e.clientWidth")
        page.locator("#table2-context [data-zoom-source]").click()
        assert page.locator("#result-copy").input_value().find("15.2% versus 10.9%; P = 0.4545") >= 0
        page.locator("[data-copy-source=result-copy]").click()
        assert "15.2% versus 10.9%" in page.evaluate("navigator.clipboard.readText()")
        a = page.locator("[data-field-id=on_n] [data-answer]")
        n = page.locator("[data-field-id=on_n] [data-note]")
        a.fill("SYNTHETIC_QA_99"); n.fill("SYNTHETIC_QA_NOTE")
        page.reload()
        assert a.input_value() == "SYNTHETIC_QA_99"
        assert n.input_value() == "SYNTHETIC_QA_NOTE"
        out = downloaded(page, "button[type=submit]")
        assert out["answers"]["on_n"] == "SYNTHETIC_QA_99"
        assert out["discrepancy_notes"]["on_n"] == "SYNTHETIC_QA_NOTE"
        assert out["source_locations"]["on_n"].startswith("PDF p. 9")
        assert json.loads(page.locator("#review-json").input_value()) == out
        page.locator("[data-field-id=on_n] [data-clear-question]").click()
        assert a.input_value() == "" and n.input_value() == ""
        n.fill("SYNTHETIC_NOTES_ONLY")
        out = downloaded(page, "button[type=submit]")
        assert out["answers"] == {} and out["discrepancy_notes"]["on_n"] == "SYNTHETIC_NOTES_ONLY"
        page.locator("[data-field-id=on_n] [data-clear-question]").click()
        page.set_viewport_size({"width":1280,"height":900})
        assert page.locator("#table2-context svg").evaluate("(e)=>e.getBoundingClientRect().width>800")
        print("PASS: ODIn v2 screenshot regions, source text copy, note/answer export and restore, notes-only, clear, mobile/desktop enlargement.")
        for review, count in [("af-ablation-anticoagulation",5),("finerenone-cv-review",10),("short-course-rr-tb",8),("vivax-recurrence-prevention",9),("m-teer-secondary-mr",4)]:
            page.goto(url + "/" + review + "/index.html")
            assert page.locator("[data-proof-id] textarea").count() == count, review
        page.goto(url + "/af-ablation-anticoagulation/index.html")
        row=page.locator("[data-proof-id]").first
        field=row.get_attribute("data-proof-id")
        row.locator("textarea").fill("SYNTHETIC_SHARED")
        page.reload()
        assert row.locator("textarea").input_value()=="SYNTHETIC_SHARED"
        with page.expect_download() as event:
            row.locator("xpath=ancestor::form[1]").locator("button[type=submit]").click()
        out=json.loads(Path(event.value.path()).read_text())
        assert out["decisions"] == []
        assert out["discrepancy_notes"] == [{"field_id":field,"note":"SYNTHETIC_SHARED"}]
        row.locator("textarea").fill("")
        print("PASS: 36 common notes across five review entry points; compatible notes-only export.")
        page.goto(url+"/af-ablation-anticoagulation/risk-of-bias.html")
        original=page.locator(".card").first.locator("textarea").first
        assert "Discrepancy notes" not in (original.get_attribute("aria-label") or ""), "old first textarea altered"
        page.goto(url+"/vivax-recurrence-prevention/risk-of-bias.html")
        rating=page.locator("[data-psx-rating]").first
        assert rating.locator("[data-psx-discrepancy]").count()==1
        rating.locator("[data-psx-discrepancy]").fill("SYNTHETIC_RATING_NOTE")
        with page.expect_download() as event:
            rating.locator("[data-psx-field=download]").click()
        out=json.loads(Path(event.value.path()).read_text())
        assert out["review"] is None and out["notes_only"] and out["discrepancy_note"]=="SYNTHETIC_RATING_NOTE"
        rating.locator("[data-psx-field=clear]").click()
        print("PASS: rating notes-only export without a confirmed rating; original textarea unaffected.")
        page.goto(url+"/finerenone-cv-review/screening.html")
        assert page.locator("textarea[aria-label^='Discrepancy notes for ']").count()==36
        note=page.locator("textarea[aria-label^='Discrepancy notes for ']").first
        note.fill("SYNTHETIC_LEGACY_NOTE")
        with page.expect_download() as event:
            page.get_by_role("button",name="Download discrepancy notes / show copy fallback").click()
        out=json.loads(Path(event.value.path()).read_text())
        assert out["schema"]=="psx-discrepancy-notes-v1" and out["notes"][0]["note"]=="SYNTHETIC_LEGACY_NOTE"
        assert "decisions" not in out
        note.fill("")
        print("PASS: legacy screening note sidecar and independent export.")
        for review,page_name in [("af-ablation-anticoagulation","screening.html"),("af-ablation-anticoagulation","extraction.html"),("finerenone-cv-review","extraction.html"),("short-course-rr-tb","screening.html"),("short-course-rr-tb","extraction.html"),("vivax-recurrence-prevention","screening.html"),("vivax-recurrence-prevention","extraction.html"),("m-teer-secondary-mr","visual-source-review.html"),("hf14-iv-iron-review","screening.html"),("hf14-iv-iron-review","fulltext-screening.html"),("hf14-iv-iron-review","harms-evidence.html"),("hf14-iv-iron-review","confirm-hf-evidence.html"),("hf14-iv-iron-review","evidence.html")]:
            page.goto(url+"/"+review+"/"+page_name)
            count=page.locator("textarea[aria-label^='Discrepancy notes for ']").count()
            assert count>0, (review,page_name)
            print("NOTES", review, page_name, count)
        page.goto(url+"/finerenone-cv-review/screening.html")
        assert page.locator("button[aria-label^='Copy displayed source text for evidence field ']").count()>0
        print("PASS: portfolio legacy pages and source-copy controls.")
        context.close()
        browser.close()
finally:
    server.shutdown()
