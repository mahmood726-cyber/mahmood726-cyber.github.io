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
            assert page.get_by_text("This HTML is the worksheet.",exact=False).count()>0, review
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
        assert set(out)=={"review_route","exported_utc","status","decisions","discrepancy_notes","notes_version"}
        assert event.value.suggested_filename=="psx-source-decisions.json"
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
        assert set(out)=={"version","page","question_id","review","discrepancy_note","notes_only"}
        assert json.loads(rating.locator("[data-psx-return-json]").input_value())==out
        page.evaluate("()=>{URL.createObjectURL=()=>{throw Error('synthetic blocked download')};}")
        rating.locator("[data-psx-field=download]").click()
        assert rating.locator("[data-psx-return-json]").is_visible()
        assert "Download unavailable" in rating.locator("[data-psx-field=status]").inner_text()
        rating.locator("[data-psx-field=clear]").click()
        assert not rating.locator("[data-psx-return-json]").is_visible()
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
        assert set(out)=={"schema","review_route","exported_utc","status","notes"}
        assert page.get_by_text("Saving or forwarding this HTML",exact=False).count()>0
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
        # Portable-return regression on invented two-question fixture.
        fixture="/tests/fixtures/psx-portable-worksheet.html"
        manifest_path=ROOT/"tests"/"fixtures"/"psx-portable-manifest.json"
        page.set_viewport_size({"width":360,"height":800})
        page.goto(url+fixture)
        assert page.get_by_text("This HTML is the worksheet.",exact=False).is_visible()
        assert page.get_by_role("button",name="Download answers JSON",exact=True).is_visible()
        assert page.get_by_role("button",name="Download notes only (not decisions)").is_visible()
        assert page.evaluate("document.documentElement.scrollWidth<=window.innerWidth+2")
        page.get_by_label("Synthetic answer A").select_option("Yes")
        page.get_by_label("Synthetic answer B").fill("42")
        page.get_by_label("Synthetic note A").fill("SYNTHETIC portable note")
        page.get_by_role("button",name="Download answers JSON",exact=True).focus()
        with page.expect_download() as event:
            page.keyboard.press("Enter")
        answer_download=event.value
        assert answer_download.suggested_filename=="SYNTHETIC-TRIAL-v2-answers.json"
        answer_path=answer_download.path()
        answer_raw=Path(answer_path).read_text()
        answer=json.loads(answer_raw)
        assert answer["answers"]=={"A":"Yes","B":"42"} and answer["discrepancy_notes"]=={"A":"SYNTHETIC portable note"}
        assert "Nothing has been sent or received" in page.locator("#review-status").inner_text()
        assert page.locator("#review-json").input_value()==answer_raw
        with page.expect_download() as event:
            page.get_by_role("button",name="Download notes only (not decisions)").click()
        notes_download=event.value
        notes_raw=Path(notes_download.path()).read_text()
        assert notes_download.suggested_filename=="SYNTHETIC-TRIAL-v2-notes-only.json"
        assert json.loads(notes_raw)["answers"]=={}
        # The original form's download failure keeps copyable exact JSON available.
        page.evaluate("()=>{URL.createObjectURL=()=>{throw Error('synthetic blocked download')};}")
        page.get_by_role("button",name="Download answers JSON",exact=True).click()
        assert page.locator("#review-json").is_visible()
        assert json.loads(page.locator("#review-json").input_value())["answers"]==answer["answers"]
        assert "Download unavailable" in page.locator("#review-status").inner_text()
        # A fresh browser profile has no original tab answers but imports the exported file locally.
        fresh=browser.new_context(accept_downloads=True,viewport={"width":360,"height":800})
        receiver=fresh.new_page()
        receiver.goto(url+fixture)
        assert receiver.get_by_label("Synthetic answer A").input_value()==""
        assert receiver.get_by_label("Synthetic answer B").input_value()==""
        receiver.goto(url+"/psx-review-playbook/portable-return-check.html")
        receiver.locator("#manifest-file").set_input_files(str(manifest_path))
        receiver.wait_for_function("document.getElementById('manifest-text').value.length>0")
        receiver.locator("#answer-file").set_input_files({"name":"synthetic-answers.json","mimeType":"application/json","buffer":answer_raw.encode("utf-8")})
        receiver.wait_for_function("document.getElementById('answer-text').value.length>0")
        receiver.get_by_role("button",name="Validate returned JSON locally").focus()
        receiver.keyboard.press("Enter")
        assert "Structurally complete" in receiver.locator("#result").inner_text()
        assert receiver.evaluate("document.documentElement.scrollWidth<=window.innerWidth+2")
        assert "Nothing was sent or recorded" in receiver.locator("#result").inner_text()
        with receiver.expect_download() as event:
            receiver.get_by_role("button",name="Download structural receipt (no raw answers)").click()
        receipt=json.loads(Path(event.value.path()).read_text())
        assert receipt["structurally_complete"] and receipt["answer_count"]==2 and receipt["note_count"]==1
        assert not receipt["received_by_team"] and not receipt["scientifically_verified"]
        assert "answers" not in receipt and "discrepancy_notes" not in receipt
        # A saved worksheet is classified as HTML, even if the on-screen progress banner says complete.
        receiver.locator("#answer-file").set_input_files({"name":"saved-worksheet.html","mimeType":"text/html","buffer":b'<!doctype html><html><body>2/2 complete</body></html>'})
        receiver.wait_for_function("document.getElementById('answer-text').value.includes('2/2 complete')")
        receiver.get_by_role("button",name="Validate returned JSON locally").click()
        assert "HTML worksheet, not returned answers" in receiver.locator("#result").inner_text()
        cases=[
          (json.dumps(dict(answer,pack="OTHER-TRIAL")), "Wrong packet"),
          (json.dumps(dict(answer,pack_version="3")), "Wrong packet"),
          (json.dumps(dict(answer,source_sha256="b"*64)), "Wrong packet"),
          (json.dumps(dict(answer,answers=dict(answer["answers"],UNKNOWN="Yes"))), "Invalid return"),
          (answer_raw[:-6], "Invalid return"),
          (json.dumps(dict(answer,answers={"A":"Yes"},source_locations={"A":"fixture A"})), "Partial return"),
          (json.dumps(dict(answer,answers={"A":"Probably","B":"42"})), "Invalid return"),
          (json.dumps(dict(answer,source_locations={"A":"wrong","B":"fixture B"})), "Invalid return"),
          (json.dumps(dict(answer,answers={"A":"Yes","B":"-1"})), "Invalid return"),
          (json.dumps(dict(answer,schema="legacy")), "Unsupported export schema"),
          (notes_raw, "Notes only"),
        ]
        for raw,expected in cases:
            receiver.locator("#answer-text").fill(raw)
            receiver.get_by_role("button",name="Validate returned JSON locally").click()
            assert expected in receiver.locator("#result").inner_text(), (expected,receiver.locator("#result").inner_text())
        for duplicate in [answer_raw.replace('"A": "Yes"','"A": "Yes", "A": "No"'), answer_raw.replace('"A": "Yes"',r'"A": "Yes", "\u0041": "No"')]:
            receiver.locator("#answer-text").fill(duplicate)
            receiver.get_by_role("button",name="Validate returned JSON locally").click()
            assert "Invalid return" in receiver.locator("#result").inner_text()
            assert "Duplicate JSON key: A" in receiver.locator("#detail").inner_text()
        for payload,expected in [(json.dumps(dict(answer,pack="OTHER-TRIAL")), "Wrong packet"),(json.dumps(dict(answer,answers={"A":"Yes"},source_locations={"A":"fixture A"})), "Partial return")]:
            receiver.locator("#answer-file").set_input_files({"name":"synthetic-other.json","mimeType":"application/json","buffer":payload.encode("utf-8")})
            receiver.wait_for_function("v=>document.getElementById('answer-text').value===v",arg=payload)
            receiver.get_by_role("button",name="Validate returned JSON locally").click()
            assert expected in receiver.locator("#result").inner_text()
        receiver.locator("#answer-text").fill(answer_raw)
        invalid_manifest=json.loads(manifest_path.read_text())
        invalid_manifest["fields"].append(invalid_manifest["fields"][0])
        receiver.locator("#manifest-text").fill(json.dumps(invalid_manifest))
        receiver.get_by_role("button",name="Validate returned JSON locally").click()
        assert "Invalid or missing issued manifest" in receiver.locator("#result").inner_text()
        receiver.get_by_role("button",name="Clear entered data").click()
        assert receiver.locator("#answer-text").input_value()=="" and receiver.locator("#manifest-text").input_value()==""
        fresh.close()
        # Lack of storage does not claim a persisted draft; the on-page export still works.
        denied=browser.new_context(accept_downloads=True,viewport={"width":360,"height":800})
        no_storage=denied.new_page()
        no_storage.add_init_script("Object.defineProperty(window,'sessionStorage',{get(){throw Error('synthetic unavailable storage')}})")
        no_storage.goto(url+fixture)
        no_storage.get_by_label("Synthetic answer A").select_option("No")
        assert "Browser storage unavailable" in no_storage.locator("#review-status").inner_text()
        denied.close()
        print("PASS: portable-return fresh-profile file validation, exact separate notes export, wrong/HTML/unknown/duplicate/partial/truncated/value/schema/source rejection, structural receipt, copy fallback, mobile keyboard and unavailable storage.")
        # v1.4 reviewer start and source-access note path; no real reviewer data.
        for width in (360, 1280):
            page.set_viewport_size({"width": width, "height": 900})
            page.goto(url+"/psx-review-playbook/reviewer-start.html")
            assert page.get_by_role("heading",name="Check the evidence, not the software").is_visible()
            assert page.get_by_text("There is no programming",exact=False).is_visible()
            assert page.get_by_text("Supplied original crop:",exact=False).is_visible()
            assert page.evaluate("document.documentElement.scrollWidth<=window.innerWidth+2")
            page.get_by_role("link",name="Try an invented practice worksheet").focus()
            page.keyboard.press("Enter")
            page.wait_for_url("**/tests/fixtures/psx-portable-worksheet.html")
            assert page.get_by_role("link",name="Start guide (no coding required)").is_visible()
            assert page.locator("[data-field-id]").filter(has_text="record the source-access route").count()==2
            route_note="SYNTHETIC: supplied original crop; source report not reopened"
            page.get_by_label("Synthetic answer A").select_option("Yes")
            page.get_by_label("Synthetic answer B").fill("42")
            page.get_by_label("Synthetic note A").fill(route_note)
            page.reload()
            assert page.get_by_label("Synthetic note A").input_value()==route_note
            with page.expect_download() as event:
                page.get_by_role("button",name="Download answers JSON",exact=True).click()
            out=json.loads(Path(event.value.path()).read_text())
            assert event.value.suggested_filename=="SYNTHETIC-TRIAL-v2-answers.json"
            assert out["answers"]=={"A":"Yes","B":"42"}
            assert out["discrepancy_notes"]=={"A":route_note}
            assert set(out)=={"schema","pack","pack_version","source_sha256","exported_at","status","answers","discrepancy_notes","source_locations"}
            page.locator("[data-field-id=A] [data-clear-question]").click()
            page.locator("[data-field-id=B] [data-clear-question]").click()
            page.goto(url+"/af-ablation-anticoagulation/index.html")
            assert page.get_by_role("link",name="Start guide (no coding required)").first.is_visible()
            row=page.locator("[data-proof-id]").first
            assert row.get_by_text("If relevant, note how you accessed this field",exact=False).is_visible()
            row.locator("textarea").fill(route_note)
            with page.expect_download() as event:
                row.locator("xpath=ancestor::form[1]").locator("button[type=submit]").click()
            out=json.loads(Path(event.value.path()).read_text())
            assert event.value.suggested_filename=="psx-source-decisions.json"
            assert out["decisions"]==[]
            assert out["discrepancy_notes"]==[{"field_id":row.get_attribute("data-proof-id"),"note":route_note}]
            row.locator("textarea").fill("")
        print("PASS: v1.4 no-code guide, keyboard entry, mobile/desktop, access-route note and unchanged legacy/portable exports.")
        # Synthetic release-gate cases. These are declared QA verdicts, not pixel detection.
        page.goto(url+"/tests/fixtures/psx-release-gate-fixture.html")
        page.wait_for_function("Array.from(document.images).length===2 && Array.from(document.images).every(i=>i.complete && i.naturalWidth>0)")
        cases=json.loads(page.locator("#results").inner_text())
        assert cases["complete"]["ready_for_additional_release_checks"]
        clipped=cases["all_images_present_but_bad_crop"]
        assert not clipped["source_marks"]["complete"]
        assert clipped["calculated_exhibits"]["complete"] and clipped["judgments"]["complete"]
        assert any("clipped" in x for x in clipped["source_marks"]["holds"])
        assert any("misplaced" in x for x in clipped["source_marks"]["holds"])
        assert not clipped["ready_for_additional_release_checks"]
        grade=cases["all_crops_pass_but_missing_grade"]
        assert grade["source_marks"]["complete"] and grade["calculated_exhibits"]["complete"]
        assert not grade["judgments"]["complete"] and not grade["ready_for_additional_release_checks"]
        assert any("analysis input" in x for x in grade["judgments"]["holds"])
        assert any("clinical threshold" in x for x in grade["judgments"]["holds"])
        assert any("judgement receipts" in x for x in grade["judgments"]["holds"])
        replay=cases["all_crops_and_ratings_pass_but_missing_replay"]
        assert replay["source_marks"]["complete"] and replay["judgments"]["complete"]
        assert not replay["calculated_exhibits"]["complete"] and not replay["ready_for_additional_release_checks"]
        print("PASS: independent source exactness/context, calculated exhibit replay, and RoB/GRADE judgement gates; images alone cannot clear a gate.")
        context.close()
        browser.close()
finally:
    server.shutdown()
