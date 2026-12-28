"""Cinematic public demo visual browser test, no private API or remote service."""
import os, pathlib, threading, http.server, functools, time
from playwright.sync_api import sync_playwright
ROOT=pathlib.Path(__file__).resolve().parents[1]
OUT=ROOT/"preview-screenshots";OUT.mkdir(exist_ok=True)
handler=functools.partial(http.server.SimpleHTTPRequestHandler,directory=str(ROOT/"pages"))
server=http.server.ThreadingHTTPServer(("127.0.0.1",0),handler)
threading.Thread(target=server.serve_forever,daemon=True).start()
url=f"http://127.0.0.1:{server.server_port}"
try:
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path=os.environ.get("CHROMIUM_BIN"),headless=True,args=["--no-sandbox"])
        for name,width,height in [("desktop",1440,1000),("iphone",390,844)]:
            page=browser.new_page(viewport={"width":width,"height":height},device_scale_factor=1,has_touch=name=="iphone",is_mobile=name=="iphone")
            requests=[];page.on("request",lambda req:requests.append(req.url))
            page.goto(url)
            page.get_by_role("heading",name="The Last Meridian",exact=True).first.wait_for()
            assert page.get_by_role("heading",name="Continue watching",exact=True).count()==1
            assert page.locator(".card .poster img").count()>=12
            page.wait_for_function("Array.from(document.querySelectorAll('img')).every(i=>i.complete&&i.naturalWidth>0)")
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"),"horizontal document overflow"
            page.screenshot(path=str(OUT/(name+".png")),full_page=True,animations="disabled")
            page.get_by_role("button",name="Details Beneath the Quiet",exact=True).first.click()
            page.locator("#demo-sheet").wait_for();assert "Beneath the Quiet"==page.locator("#demo-title").inner_text()
            page.screenshot(path=str(OUT/(name+"-detail.png")),animations="disabled")
            page.locator("#demo-close").click()
            page.locator("#connect-open").click();page.locator("#connect-dialog").wait_for()
            page.locator("#server").fill("http://example.invalid");page.get_by_role("button",name="Open my server").click()
            assert "HTTPS" in page.locator("#connect-error").inner_text()
            assert all(r.startswith(url+"/") and "/api/" not in r for r in requests),requests
            page.close()
        browser.close()
    print("PASS: desktop/mobile preview render, art loads, detail and connect validation, no private requests")
finally:
    server.shutdown()
