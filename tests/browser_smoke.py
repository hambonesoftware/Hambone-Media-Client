"""Browser smoke against a temporary/isolated server, with generated media and credentials from caller.
HAMBONE_TEST_URL=https://... HAMBONE_TEST_USERNAME=... HAMBONE_TEST_PASSWORD=... python tests/browser_smoke.py
No TLS bypass. Requires playwright chromium installed. Server must contain a synthetic playable video.
"""
import os,time
from playwright.sync_api import sync_playwright
url=os.environ["HAMBONE_TEST_URL"].rstrip("/")
username=os.environ["HAMBONE_TEST_USERNAME"]
password=os.environ["HAMBONE_TEST_PASSWORD"]
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get("CHROMIUM_BIN"),headless=True,args=["--no-sandbox"])
    page=browser.new_page(viewport={"width":390,"height":844},is_mobile=True,has_touch=True)
    page.goto(url+"/client/")
    page.locator("#username").fill(username);page.locator("#password").fill(password)
    page.get_by_role("button",name="Sign in",exact=True).click();page.locator("#dashboard").wait_for()
    page.locator(".card").first.wait_for()
    items=page.request.get(url+"/api/media").json()["items"]
    title=next(i["title"] for i in items if i["content_type"].startswith("video/"))
    page.get_by_role("button",name="Details "+title,exact=True).first.click()
    page.locator("#detail-play").click()
    video=page.locator("#video")
    def until(predicate,seconds=30):
        end=time.monotonic()+seconds
        while time.monotonic()<end:
            if predicate():return
            time.sleep(.1)
        raise AssertionError(video.evaluate("v=>({ready:v.readyState,t:v.currentTime,error:v.error?.message})"))
    until(lambda:video.evaluate("v=>v.readyState")>=1)
    until(lambda:video.evaluate("v=>v.currentTime")>.4)
    video.evaluate("v=>v.pause()")
    page.get_by_role("button",name="Close",exact=True).click()
    page.get_by_role("button",name="Details "+title,exact=True).first.click()
    page.locator("#detail-favorite").click()
    page.locator("#close-detail").click()
    page.locator("#menu-you > summary").click();page.locator("[data-view=favorites]").click()
    page.get_by_role("heading",name=title,exact=True).wait_for()
    page.locator("#menu-you > summary").click();page.locator("#logout").click();page.get_by_role("button",name="Sign in",exact=True).wait_for()
    assert page.request.get(url+"/api/media").status==401
    browser.close()
print("PASS: mobile viewport local login, actual media playback, favorites and logout")

