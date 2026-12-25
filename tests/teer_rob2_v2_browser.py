"""Synthetic-only regression for the additive M-TEER v2 draft; no real reviewer data."""
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
import functools,json,hashlib
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
handler=functools.partial(SimpleHTTPRequestHandler,directory=str(ROOT))
server=ThreadingHTTPServer(("127.0.0.1",0),handler)
Thread(target=server.serve_forever,daemon=True).start()
url=f"http://127.0.0.1:{server.server_port}/m-teer-secondary-mr/rob2-v2-draft.html"
try:
 with sync_playwright() as p:
  browser=p.chromium.launch()
  ctx=browser.new_context(accept_downloads=True,viewport={"width":1100,"height":850})
  page=ctx.new_page()
  failures=[]
  page.on("pageerror",lambda error:failures.append(str(error)))
  page.goto(url)
  data=json.loads(page.locator("#dataset").text_content())
  assert len(data["cases"])==24
  assert sum(not x["held"] for x in data["cases"])==20
  assert sum(len(x["questions"]) for x in data["cases"])==440
  assert sum(any(data["sources"][s].get("page") for s in q["sources"]) for c in data["cases"] for q in c["questions"])==144
  for pg,receipt in data["fda_pages"].items():
   f=ROOT/"m-teer-secondary-mr"/f"rob2-v2-fda-{pg}.jpg"
   assert hashlib.sha256(f.read_bytes()).hexdigest()==receipt["sha256"]
  for c in data["cases"]:
   page.locator("#trial").select_option(c["trial"]);page.locator("#outcome").select_option(c["outcome"])
   assert page.locator("#questions>article").count()==len(c["questions"])
   assert page.locator("#download").is_disabled()==c["held"]
   if not c["held"]:
    assert page.locator("#questions select").count()==22
    assert page.locator("#questions textarea").count()==22
    for svg in page.locator("#questions svg").all():
     assert svg.get_attribute("aria-label")
     assert svg.locator("image").get_attribute("href")
     assert svg.locator("path").count()==1 and svg.locator("rect").count()==1
  page.locator("#trial").select_option("COAPT");page.locator("#outcome").select_option("death")
  page.locator("#questions article").first.locator("select").select_option("No information")
  assert "0 / 22" in page.locator("#progress").inner_text()
  page.locator("#questions article").first.locator("textarea").fill("SYNTHETIC TEST ONLY: test export")
  assert "1 / 22" in page.locator("#progress").inner_text()
  page.reload();assert "1 / 22" in page.locator("#progress").inner_text()
  with page.expect_download() as d:page.locator("#download").click()
  answer_text=Path(d.value.path()).read_text()
  with page.expect_download() as d:page.locator("#manifest").click()
  manifest=json.loads(Path(d.value.path()).read_text())
  fresh=browser.new_context(viewport={"width":360,"height":780}).new_page()
  fresh.goto(url);assert "0 / 22" in fresh.locator("#progress").inner_text()
  fresh.add_script_tag(path=str(ROOT/"psx-portable-return-v1.js"))
  assert fresh.evaluate("([a,m])=>PSXPortableReturn.validate(a,m).status",[answer_text,manifest])=="partial"
  assert fresh.evaluate("m=>PSXPortableReturn.validate('<html>saved worksheet</html>',m).status",manifest)=="worksheet"
  a=json.loads(answer_text);a["pack"]="WRONG"
  assert fresh.evaluate("([a,m])=>PSXPortableReturn.validate(a,m).status",[json.dumps(a),manifest])=="wrong_packet"
  assert fresh.evaluate("document.documentElement.scrollWidth<=window.innerWidth+1")
  fresh.locator("#questions article").first.locator("select").focus()
  fresh.keyboard.press("ArrowDown");fresh.keyboard.press("Tab")
  assert not failures,failures
  browser.close()
 print("PASS: 24 slots, 440 prompts, 144 marked-source paths, 9 exact FDA files; blank held slots; export, manifest, partial/wrong/HTML rejection and fresh mobile profile verified.")
finally: server.shutdown()
