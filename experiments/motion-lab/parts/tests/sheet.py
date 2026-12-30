"""Exercise the contact sheet and the single live mount from real file URLs."""
import argparse
from pathlib import Path

from playwright.sync_api import expect, sync_playwright
from check import CASES, PARTS, assert_fit, axe, clear, gesture, select, watch


def posters(page):
    page.wait_for_function("""() => {
      const root=document.getElementById('parts').getBoundingClientRect();
      const cards=[...document.querySelectorAll('#parts button')].filter(b=>{
        const r=b.getBoundingClientRect();
        return r.bottom>root.top && r.top<root.bottom && r.right>root.left && r.left<root.right;
      });
      return cards.length && cards.every(card=>{
        const img=card.querySelector('img');
        return img.complete && img.naturalWidth>0 && img.naturalHeight>0;
      });
    }""")
    assert page.locator("#parts canvas").count()==0
    assert page.evaluate("""() => {
      const nav=document.getElementById('parts');
      return nav.scrollWidth<=nav.clientWidth+1 && document.documentElement.scrollWidth<=innerWidth+1 &&
        [...nav.children].every(b=>b.scrollWidth<=b.clientWidth+1);
    }""")


def gallery(page):
    expect(page.locator("#sheet-toggle")).to_have_attribute("aria-pressed","true")
    expect(page.locator("#article")).to_be_hidden()
    page.wait_for_function("location.hash==='#sheet'")
    posters(page)


def exercise(page, entry, scan, keys):
    page.goto(entry+"#sheet")
    gallery(page)
    count=page.locator("#parts button").count()
    assert count==len(CASES)
    assert page.locator("#mount [data-part]").count()==0
    if count>12:
        assert page.locator("#parts img[src]").count()<count, "Every poster was built at startup"
    page.click("#dark")
    page.fill("#query","style:pixel")
    assert page.locator("#parts [data-id=pocket-plot]").count()==1
    gallery(page)
    assert page.locator("#mount [data-part]").count()==0
    page.fill("#query","no-such-surface-812")
    expect(page.locator("#empty")).to_be_visible()
    page.click("#clear")
    gallery(page)
    assert page.locator("#parts button").count()==count
    for width in (320,390,562,872,1280):
        page.set_viewport_size({"width":width,"height":810})
        posters(page)
    page.click("#refine")
    page.select_option("#filter-use","time")
    page.select_option("#sort","name")
    page.click("#refine")
    gallery(page)
    page.locator("#parts [data-id=split-time]").click()
    expect(page.locator("#title")).to_be_focused()
    page.go_back()
    gallery(page)
    page.go_forward()
    expect(page.locator("#mount [data-part=split-time]")).to_be_visible()
    page.click("#refine")
    page.click("#filters button")
    page.click("#refine")
    select(page,"gator-tag")
    field=page.get_by_role("textbox",name="Tag text",exact=True)
    field.fill("LIME")
    page.click("#sheet-toggle")
    gallery(page)
    draws=page.evaluate("PartDesk.current.draws")
    page.wait_for_timeout(260)
    assert page.evaluate("!PartDesk.current.running && PartDesk.current.draws")==draws
    assert page.locator("#mount [data-part]").count()==1
    page.locator("#sheet-toggle").press("Escape")
    expect(field).to_be_visible()
    expect(field).to_have_value("LIME")
    page.click("#sheet-toggle")
    gallery(page)
    page.click("#dark")
    axe(page,scan,"contact sheet")
    page.check("#quiet")
    for key in keys:
        page.locator('#parts [data-id="'+key+'"]').click()
        expect(page.locator("#mount [data-part]")).to_have_count(1)
        expect(page.locator("#title")).to_be_focused()
        assert_fit(page)
        clear(page)
        gesture(page,key,"keyboard")
        page.click("#sheet-toggle")
        gallery(page)
    page.locator("#parts button").last.scroll_into_view_if_needed()
    posters(page)
    if len(keys)==count:
        assert page.evaluate("""() => [...document.querySelectorAll('#parts img')].every(img=>
          img.naturalWidth && img.src.startsWith("data:image/png"))""")
    print("PASS",len(keys),"live keyboard round trips,",count,"parts, lazy sheet, dark, fit, history, pause and draft",flush=True)


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--entry",type=Path,default=PARTS/"index.html")
    parser.add_argument("--engine",choices=["chromium","firefox","webkit"],default="chromium")
    parser.add_argument("--executable")
    parser.add_argument("--axe",type=Path)
    parser.add_argument("--only",help="Comma-separated IDs to activate after the sheet checks")
    args=parser.parse_args()
    keys=args.only.split(",") if args.only else list(CASES)
    issues=[]
    with sync_playwright() as pw:
        browser=getattr(pw,args.engine).launch(executable_path=args.executable)
        print("Engine",args.engine,browser.version,flush=True)
        context=browser.new_context(viewport={"width":1040,"height":715})
        watch(context,issues)
        exercise(context.new_page(),args.entry.resolve().as_uri(),args.axe,keys)
        context.close()
        browser.close()
    assert not issues,issues
    print("PASS no unexpected network or page errors",flush=True)


if __name__=="__main__":
    main()
