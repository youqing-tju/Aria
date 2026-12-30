"""Exercise the public Parts workbench, including the downloaded standalone controls."""
import argparse
import json
import os
import re
import tempfile
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

PARTS = Path(__file__).resolve().parents[1]
DESKTOP = {"width": 1360, "height": 960}
CURRENT = "PartDesk.current"
INIT = """
window.changes = [];
window.frames = [];
window.observePartDraw = (start, end, count) => {
  frames.push([start, end, count]);
  if (frames.length > 1000) frames.shift();
  window.checkCovers?.();
};
document.addEventListener("partchange", e => changes.push(e.detail));
"""
CASES = {
    "twin-print": ("switch", "Night mode", True),
    "plus-one": ("button", "Add guest", 4),
    "iris-fader": ("slider", "Light level", 33),
    "fold-note": ("button", "Remind me, Tomorrow", 2),
    "pocket-plot": ("checkbox", "Water", 3),
    "pencil-task": ("checkbox", "Read 20 pages", True),
    "glass-route": ("radio", "Cove", 1),
    "edit-reels": ("button", "Redo", 3),
    "night-jelly": ("button", "2 updates", True),
    "lace-link": ("button", "Link margins", 17),
    "mercury-drop": ("button", "Boost", 1),
    "bauhaus-box": ("button", "Grid view", 4),
    "gold-mend": ("button", "Mend", 2),
    "split-time": ("button", "+ 5 min", "00:00"),
    "comic-tip": ("button", "Ink hint", 2),
    "gator-tag": ("button", "Print", "MINT"),
    "night-line": ("button", "Night line", 1),
    "sprig-menu": ("button", "Quick tools", 1),
    "field-stack": ("tab", "Next", 1),
    "nudge-pad": ("button", "Right", 13),
    "frame-hop": ("button", "Next print", 1),
    "dive-bell": ("switch", "Dive mode", True),
    "studio-beam": ("slider", "Color temperature", 4100),
    "ink-away": ("button", "Dismiss notice", True),
    "wool-meter": ("radio", "Great", 4),
    "type-stretch": ("slider", "Type width", 93),
    "flight-trim": ("button", "Later", "03-10"),
    "tracer-steps": ("button", "Done", 3),
    "rose-glass": ("slider", "Base hue", 225),
    "punch-week": ("checkbox", "Tuesday", 23),
    "ridge-pin": ("slider", "Probe position", "6@2"),
    "soda-bar": ("button", "Empty", 0),
}


def settle(page):
    page.wait_for_function("PartDesk.current && !PartDesk.current.running")


def value(page):
    return page.evaluate(CURRENT + ".value")


def assert_still(page):
    settle(page)
    count = page.evaluate(CURRENT + ".draws")
    page.wait_for_timeout(230)
    assert page.evaluate(CURRENT + ".draws") == count, "A settled surface repainted"


def control(page, key):
    role, name, _ = CASES[key]
    return page.get_by_role(role, name=name, exact=True)


def select(page, key):
    page.locator('#parts [data-id="' + key + '"]').click()
    expect(page.locator("#mount [data-part]")).to_have_count(1)
    expect(page.locator("#mount [data-part]")).to_have_attribute("data-part", key)
    page.wait_for_function("location.hash === '#part/' + PartDesk.current.host.dataset.part")
    settle(page)


def clear(page):
    page.click("#reset")
    page.evaluate("changes.length = 0")
    settle(page)


def at(page, x, y):
    canvas = page.locator("#mount canvas").bounding_box()
    key = page.evaluate(CURRENT + ".host.dataset.part")
    size = page.evaluate("k=>AriaParts.describe(k)", key)
    return (canvas["x"] + canvas["width"] * x / size["width"],
            canvas["y"] + canvas["height"] * y / size["height"])


def drag(page, start, end, cancel=False):
    a, b = at(page, *start), at(page, *end)
    page.mouse.move(*a)
    page.mouse.down()
    page.mouse.move(*b, steps=6)
    if cancel:
        page.keyboard.press("Escape")
    page.mouse.up()
    settle(page)


def gesture(page, key, mode="pointer", standalone=False):
    target = control(page, key)
    if mode == "keyboard":
        target.press("ArrowRight" if CASES[key][0]=="slider" else "Space")
    else:
        if key == "rose-glass":
            rect = target.bounding_box()
            pos = {"x": rect["width"]*182/204, "y": rect["height"]*.5}
        elif key == "ridge-pin":
            rect = target.bounding_box()
            pos = {"x": rect["width"]*275/358, "y": rect["height"]*.52}
        elif key == "type-stretch":
            rect = target.bounding_box()
            pos = {"x": rect["width"] * (142 + .75*191)/354, "y": rect["height"]*.46}
        elif key == "studio-beam":
            rect = target.bounding_box()
            pos = {"x": rect["width"] * (22 + .8*312)/356, "y": rect["height"]*.48}
        elif key == "iris-fader":
            rect = target.bounding_box()
            pos = {"x": rect["width"] * (23 + .77*160)/205, "y": rect["height"]*.6}
        else:
            pos = None
        if mode == "touch":
            target.tap(position=pos)
        else:
            target.click(position=pos)
    if key == "sprig-menu":
        pin = page.get_by_role("menuitemradio",name="Pin",exact=True)
        if mode == "keyboard":
            expect(page.get_by_role("menuitemradio",name="Note",exact=True)).to_be_focused()
            page.keyboard.press("ArrowRight")
            expect(pin).to_be_focused()
            page.keyboard.press("Enter")
        else:
            if not standalone:
                settle(page)
            if mode == "touch":
                pin.tap()
            else:
                pin.click()
    if key == "fold-note":
        last = page.get_by_role("menuitemradio", name="Next week")
        if mode == "keyboard":
            expect(page.get_by_role("menuitemradio", name="In an hour")).to_be_focused()
            page.keyboard.press("End")
            expect(last).to_be_focused()
            page.keyboard.press("Enter")
        else:
            if standalone:
                page.wait_for_function("document.querySelector('[data-part]').shadowRoot.querySelector('div[role=menu] button').getBoundingClientRect().height > 40")
            else:
                settle(page)
            if mode == "touch":
                last.tap()
            else:
                last.click()
    if not standalone:
        settle(page)
    new = CASES[key][2]
    if mode != "keyboard":
        new = {"iris-fader":77, "studio-beam":6200, "type-stretch":120,
               "rose-glass":90, "ridge-pin":"8@2"}.get(key,new)
    events = page.evaluate("changes.map(x=>[x.id,x.value])")
    assert events == [[key, new]], (key, mode, events, new)
    if not standalone:
        assert value(page) == new, (key, mode, value(page))


def fast(page, key):
    clear(page)
    if key == "twin-print":
        for _ in range(6):
            control(page, key).press("Space")
        assert value(page) is False
        drag(page, (78, 85), (216, 85), True)
        assert value(page) is False and page.evaluate("changes.length") == 6
        drag(page, (75, 85), (213, 85))
        assert value(page) is True
        drag(page, (220, 85), (48, 85))
        assert value(page) is False
        control(page, key).press("ArrowRight")
        control(page, key).press("ArrowLeft")
        assert value(page) is False
    elif key == "plus-one":
        up = control(page, key)
        down = page.get_by_role("button", name="Remove guest")
        drag(page, (308, 83), (216, 76))
        assert page.evaluate("changes.length") == 0
        drag(page, (308, 83), (310, 76), True)
        assert page.evaluate("changes.length") == 0
        for _ in range(2):
            up.press("Space")
        expect(up).to_have_attribute("aria-disabled", "true")
        page.keyboard.press("Enter")
        assert value(page) == 5 and page.evaluate("changes.length") == 2
        for _ in range(4):
            down.press("Enter")
        expect(down).to_have_attribute("aria-disabled", "true")
        assert value(page) == 1
    elif key == "iris-fader":
        drag(page, (220, 103), (324, 103), True)
        assert value(page) == 32 and page.evaluate("changes.length") == 0
        drag(page, (230, 103), (373, 103))
        assert value(page) == 100
        drag(page, (260, 103), (110, 103))
        assert value(page) == 0
        for k in ["End", "Home", "ArrowRight", "ArrowRight", "ArrowLeft"]:
            control(page, key).press(k)
        assert value(page) == 1
    elif key == "fold-note":
        btn = control(page, key)
        btn.press("ArrowUp")
        expect(page.get_by_role("menuitemradio", name="Next week")).to_be_focused()
        page.keyboard.press("ArrowDown")
        page.keyboard.press("t")
        expect(page.get_by_role("menuitemradio", name="Tomorrow")).to_be_focused()
        page.keyboard.press("Escape")
        expect(btn).to_be_focused()
        expect(page.get_by_role("menu")).to_have_count(0)
        btn.press("Enter")
        page.keyboard.press("Tab")
        expect(page.locator("#reset")).to_be_focused()
        btn.click()
        settle(page)
        page.locator("#description").click()
        expect(btn).to_have_attribute("aria-expanded", "false")
        for _ in range(3):
            btn.press("Space")
            page.keyboard.press("Escape")
        assert page.evaluate("changes.length") == 0 and value(page) == 1
    elif key == "pocket-plot":
        seen = {1}
        checks = [page.get_by_role("checkbox", name=n, exact=True) for n in ["Sunlight","Water","Compost"]]
        mask=1
        for i in [0, 1, 0, 2, 0, 1, 0, 2]:
            checks[i].press("Space")
            mask ^= 1<<i
            assert value(page) == mask
            seen.add(mask)
            for j,btn in enumerate(checks):
                expect(btn).to_have_attribute("aria-checked",str(bool(mask & (1<<j))).lower())
        assert seen == set(range(8)) and mask == 1
        drag(page, (261,62), (96,62))
        assert value(page) == 1 and page.evaluate("changes.length")==8
    elif key == "pencil-task":
        drag(page,(95,85),(268,80),True)
        drag(page,(95,85),(302,145))
        assert not value(page) and page.evaluate("changes.length")==0
        drag(page,(86,86),(292,77))
        assert value(page)
        drag(page,(271,82),(98,82))
        assert not value(page)
        for _ in range(6):
            control(page,key).press("Space")
        assert not value(page) and page.evaluate("changes.length")==8
    elif key == "glass-route":
        drag(page,(74,56),(293,56),True)
        drag(page,(72,56),(293,185))
        assert value(page)==0 and page.evaluate("changes.length")==0
        drag(page,(72,55),(293,56))
        expect(page.get_by_role("radio",name="Town")).to_be_focused()
        assert value(page)==2
        for k,expected in [("ArrowRight",0),("ArrowUp",2),("Home",0),("End",2),("ArrowLeft",1)]:
            page.keyboard.press(k)
            assert value(page)==expected
        assert page.locator('#mount [role=radio][aria-checked=true]').count()==1
        expect(control(page,key)).to_be_focused()
    elif key == "edit-reels":
        expect(page.get_by_role("button",name="Filter by use · Undo",exact=True)).to_have_count(1)
        back=page.get_by_role("button",name="Undo",exact=True)
        forward=control(page,key)
        drag(page,(106,178),(100,120))
        drag(page,(247,178),(247,178),True)
        assert page.evaluate("changes.length")==0
        for _ in range(2):
            forward.press("Space")
        expect(forward).to_have_attribute("aria-disabled","true")
        page.keyboard.press("Space")
        assert page.evaluate("changes.length")==2 and value(page)==4
        for _ in range(4):
            back.press("Space")
        expect(back).to_have_attribute("aria-disabled","true")
        assert value(page)==0
        for _ in range(3):
            forward.press("Enter")
            back.press("Enter")
        assert value(page)==0 and page.evaluate("changes.length")==12
    elif key == "night-jelly":
        btn=control(page,key)
        updates=page.locator("#mount #notices")
        expect(updates).to_be_hidden()
        drag(page,(179,42),(179,131),True)
        drag(page,(189,52),(170,168))
        assert page.evaluate("changes.length")==0
        drag(page,(179,58),(181,123))
        expect(btn).to_have_attribute("aria-expanded","true")
        expect(updates.locator("li")).to_have_count(2)
        expect(updates).to_be_visible()
        drag(page,(185,133),(191,54),True)
        assert value(page)
        drag(page,(170,127),(165,55))
        assert not value(page)
        for _ in range(4):
            btn.press("Enter")
            btn.press("Escape")
        assert not value(page) and page.evaluate("changes.length")==10
        expect(updates).to_be_hidden()
    elif key == "lace-link":
        link=control(page,key)
        def side(hand,d):
            name=("Increase " if d>0 else "Decrease ")+hand+" margin"
            return page.get_by_role("button",name=name,exact=True)
        drag(page,(194,177),(194,111))
        drag(page,(113,109),(113,109),True)
        assert value(page)==9 and page.evaluate("changes.length")==0
        seen=set()
        for a in range(4):
            for b in range(4):
                page.evaluate("v=>{PartDesk.current.set(v)}",a+b*4)
                link.press("Space")
                assert value(page)==16+a
                expect(link).to_have_attribute("aria-pressed","true")
                seen.add(value(page))
                link.press("Space")
                assert value(page)==5*a
                expect(link).to_have_attribute("aria-pressed","false")
        assert seen==set(range(16,20)) and page.evaluate("changes.length")==32
        link.press("Space")
        side("right",1).press("Enter")
        assert value(page)==19 and page.evaluate("changes.length")==33
        for want in (18,17,16,16):
            side("right",-1).press("Enter")
            assert value(page)==want
        expect(side("left",-1)).to_have_attribute("aria-disabled","true")
        side("left",1).press("Space")
        link.press("Space")
        side("right",1).press("Space")
        assert value(page)==9
    elif key == "mercury-drop":
        btn=control(page,key)
        drag(page,(51,88),(300,88),True)
        drag(page,(51,88),(347,166))
        assert value(page)==0 and page.evaluate("changes.length")==0
        drag(page,(50,87),(294,89))
        assert value(page)==3
        drag(page,(300,88),(137,88))
        assert value(page)==1
        for k,want in [("End",3),("ArrowRight",3),("Home",0),("ArrowLeft",0)]:
            btn.press(k)
            assert value(page)==want
        for i in range(12):
            btn.press("Space")
            assert value(page)==(i+1)%4
        assert page.evaluate("changes.length")==16
    elif key == "bauhaus-box":
        toggle=control(page,key)
        covers=[page.get_by_role("button",name=n,exact=True)
                for n in ("Orbit","Flight","Stairs","Echo")]
        drag(page,(269,29),(262,112))
        assert value(page)==0 and page.evaluate("changes.length")==0
        page.evaluate("""() => {
          window.checkedPairs=0;
          window.overlaps=0;
          window.checkCovers=()=>{
            const items=[...PartDesk.current.host.shadowRoot.querySelectorAll('button')].slice(1);
            const boxes=items.map(b=>b.getBoundingClientRect());
            for (let i=1;i<boxes.length;i++) for (let j=0;j<i;j++) {
              const a=boxes[i], b=boxes[j];
              if (a.right>b.left && b.right>a.left && a.bottom>b.top && b.bottom>a.top) overlaps++;
              checkedPairs++;
            }
          };
        }""")
        covers[1].press("Space")
        for _ in range(3):
            toggle.press("Enter")
            toggle.press("Enter")
        assert value(page)==1
        toggle.press("Space")
        assert value(page)==5
        settle(page)
        assert covers[0].bounding_box()["width"] < toggle.bounding_box()["width"]*1.4
        covers[1].focus()
        for k,want in [("ArrowDown",7),("ArrowLeft",6),("ArrowUp",4),("ArrowLeft",7)]:
            page.keyboard.press(k)
            assert value(page)==want
            expect(covers[want%4]).to_be_focused()
        toggle.press("Enter")
        settle(page)
        expect(covers[3]).to_have_attribute("aria-pressed","true")
        assert covers[0].bounding_box()["width"] > toggle.bounding_box()["width"]*2
        covers[2].click()
        assert value(page)==2 and page.evaluate("changes.length")==14
        settle(page)
        assert page.evaluate("checkedPairs>18 && overlaps===0")
        page.evaluate("window.checkCovers=null")
    elif key == "gold-mend":
        add=control(page,key)
        back=page.get_by_role("button",name="Back",exact=True)
        meter=page.get_by_role("progressbar",name="Repairs")
        drag(page,(290,104),(200,128))
        drag(page,(299,148),(299,148),True)
        assert value(page)==1 and page.evaluate("changes.length")==0
        for want in [2,3,4,4]:
            add.press("Enter")
            assert value(page)==want and meter.evaluate("e=>e.value")==want
        expect(add).to_have_attribute("aria-disabled","true")
        for want in [3,2,1,0,0]:
            back.press("Space")
            assert value(page)==want and meter.evaluate("e=>e.value")==want
        expect(back).to_have_attribute("aria-disabled","true")
        assert page.evaluate("changes.length")==7
        for _ in range(4):
            add.press("Enter")
            back.press("Enter")
        assert value(page)==0 and page.evaluate("changes.length")==15
    elif key == "split-time":
        add=control(page,key)
        sub=page.get_by_role("button",name="- 5 min",exact=True)
        drag(page,(266,147),(271,62))
        drag(page,(111,148),(115,141),True)
        assert value(page)=="23:55" and page.evaluate("changes.length")==0
        for _ in range(4):
            add.press("Space")
            assert value(page)=="00:00"
            sub.press("Enter")
            assert value(page)=="23:55"
        for k,want in [("End","23:59"),("ArrowRight","00:00"),("Shift+ArrowLeft","23:00"),
                       ("Home","00:00"),("ArrowLeft","23:59"),("Shift+ArrowRight","00:59")]:
            add.press(k)
            assert value(page)==want
        assert page.evaluate("""() => {
          const field=PartDesk.current;
          field.pause();
          const fmt=n=>String(n).padStart(2,"0");
          for(let m=0;m<1440;m++) {
            const s=fmt(Math.floor(m/60))+":"+fmt(m%60);
            field.set(s);
            if(field.value!==s) return false;
          }
          for(const v of ["", "24:00", "12:60", "1:23", true, 0, null]) {
            try {field.set(v);return false;} catch(e) {if(!(e instanceof TypeError))return false;}
          }
          field.pause(false);
          return field.value==="23:59" && changes.length===14;
        }""")
    elif key == "comic-tip":
        tips=[page.get_by_role("button",name=t+" hint",exact=True) for t in ["Bleed","Ink","Fold"]]
        drag(page,(184,138),(180,62))
        assert value(page)==0 and page.evaluate("changes.length")==0
        for i in [0,2,1,0,1,2]:
            tips[i].press("Space")
            assert value(page)==i+1
            for j,btn in enumerate(tips):
                expect(btn).to_have_attribute("aria-expanded",str(j==i).lower())
        drag(page,(291,144),(175,123),True)
        assert value(page)==3 and page.evaluate("changes.length")==6
        tips[2].press("Escape")
        assert value(page)==0
        tips[0].press("Enter")
        page.locator("#title").click()
        assert value(page)==0
        tips[1].press("Enter")
        tips[1].press("Enter")
        assert value(page)==0 and page.evaluate("changes.length")==11
    elif key == "gator-tag":
        submit=control(page,key)
        field=page.get_by_role("textbox",name="Tag text",exact=True)
        for invalid in ["","A","2-IN","ELEVEN","B C"]:
            field.fill(invalid)
            submit.press("Space")
            expect(field).to_be_focused()
            expect(field).to_have_attribute("aria-invalid","true")
            assert value(page)=="" and page.evaluate("changes.length")==0
        field.press("Escape")
        expect(field).to_have_value("MINT")
        field.fill("bloom")
        field.press("ArrowLeft")
        field.press("Enter")
        assert value(page)=="BLOOM"
        expect(field).to_have_value("BLOOM")
        expect(field).to_have_attribute("aria-invalid","false")
        field.fill("GO")
        drag(page,(271,130),(270,199))
        drag(page,(271,130),(270,120),True)
        assert value(page)=="BLOOM" and page.evaluate("changes.length")==1
        field.press("Escape")
        expect(field).to_have_value("BLOOM")
        field.fill("GO")
        submit.press("Enter")
        submit.press("Enter")
        assert value(page)=="GO" and page.evaluate("changes.length")==2
    elif key == "night-line":
        handle=control(page,key)
        visible=page.locator("#mount #itinerary li:not([hidden])")
        drag(page,(159,205),(169,70),True)
        drag(page,(167,204),(359,84))
        assert value(page)==0 and page.evaluate("changes.length")==0
        drag(page,(162,204),(162,141))
        assert value(page)==1 and visible.count()==2
        drag(page,(185,141),(184,75))
        assert value(page)==2 and visible.count()==3
        drag(page,(175,77),(175,193),True)
        assert value(page)==2
        drag(page,(178,74),(178,199))
        assert value(page)==0 and visible.count()==0
        for k,want in [("End",2),("Home",0),("ArrowDown",0),("ArrowUp",1),
                       ("ArrowUp",2),("ArrowDown",1),("Escape",0)]:
            handle.press(k)
            assert value(page)==want
        assert page.evaluate("changes.length")==9
    elif key == "sprig-menu":
        trigger=control(page,key)
        flowers=[page.get_by_role("menuitemradio",name=n,exact=True)
                 for n in ["Note","Pin","Timer"]]
        drag(page,(178,193),(295,99),True)
        drag(page,(178,193),(156,112))
        assert value(page)==0 and page.evaluate("changes.length")==0
        drag(page,(179,193),(299,97))
        assert value(page)==2
        expect(trigger).to_have_attribute("aria-expanded","false")
        trigger.press("Space")
        expect(flowers[2]).to_be_focused()
        for k,i in [("ArrowRight",0),("ArrowLeft",2),("Home",0),("End",2),("p",1)]:
            page.keyboard.press(k)
            expect(flowers[i]).to_be_focused()
        page.keyboard.press("Escape")
        expect(trigger).to_be_focused()
        trigger.press("ArrowDown")
        expect(flowers[0]).to_be_focused()
        page.keyboard.press("Tab")
        expect(trigger).to_have_attribute("aria-expanded","false")
        trigger.press("Enter")
        page.locator("#title").click()
        expect(trigger).to_have_attribute("aria-expanded","false")
        for _ in range(4):
            trigger.press("Enter")
            page.keyboard.press("Escape")
        assert value(page)==2 and page.evaluate("changes.length")==1
    elif key == "field-stack":
        tabs=[page.get_by_role("tab",name=n,exact=True) for n in ["Now","Next","Later"]]
        drag(page,(57,33),(285,31),True)
        drag(page,(57,33),(181,101))
        assert value(page)==0 and page.evaluate("changes.length")==0
        drag(page,(64,30),(286,30))
        assert value(page)==2
        expect(tabs[2]).to_be_focused()
        for k,i in [("ArrowRight",0),("ArrowLeft",2),("Home",0),("End",2),("ArrowLeft",1)]:
            page.keyboard.press(k)
            expect(tabs[i]).to_be_focused()
            expect(tabs[i]).to_have_attribute("aria-selected","true")
            assert value(page)==i and page.locator("#mount [role=tab][tabindex='0']").count()==1
        expect(page.get_by_role("tabpanel",name="Next")).to_contain_text("Chart the tide")
        page.keyboard.press("Tab")
        expect(page.get_by_role("tabpanel",name="Next")).to_be_focused()
        assert page.evaluate("changes.length")==6
    elif key == "nudge-pad":
        right=control(page,key)
        drag(page,(149,105),(255,59))
        drag(page,(146,106),(102,149),True)
        assert value(page)==12 and page.evaluate("changes.length")==0
        drag(page,(146,105),(100,149))
        assert value(page)==17
        right.press("Home")
        visited={12}
        for row in range(5):
            page.evaluate("v=>PartDesk.current.set(v)",row*5)
            visited.add(value(page))
            for col in range(1,5):
                right.press("ArrowRight")
                visited.add(value(page))
                assert value(page)==5*row+col
            expect(right).to_have_attribute("aria-disabled","true")
            right.press("Space")
        assert visited==set(range(25)) and page.evaluate("changes.length")==22
        for name,want in [("ArrowDown",24),("ArrowUp",19),("ArrowLeft",18),("Home",12)]:
            right.press(name)
            assert value(page)==want
        center=page.get_by_role("button",name="Center",exact=True)
        expect(center).to_have_attribute("aria-disabled","true")
        assert page.evaluate("changes.length")==25
    elif key == "frame-hop":
        button=control(page,key)
        drag(page,(43,101),(305,81))
        drag(page,(43,101),(65,109),True)
        assert value(page)==0 and page.evaluate("changes.length")==0
        for i in range(11):
            button.press("Enter" if i%2 else "Space")
            assert value(page)==(i+1)%4
        assert page.evaluate("changes.map(c=>c.value)")==[1,2,3,0,1,2,3,0,1,2,3]
        expect(page.locator("#mount output")).to_contain_text("Poppies")
        settle(page)
        fast_picture=page.evaluate(CURRENT+".snapshot()")
        page.evaluate("PartDesk.current.set(3)")
        assert fast_picture==page.evaluate(CURRENT+".snapshot()")
    elif key == "dive-bell":
        button=control(page,key)
        drag(page,(308,69),(306,148),True)
        drag(page,(307,69),(356,147))
        drag(page,(311,72),(309,96))
        assert value(page) is False and page.evaluate("changes.length")==0
        drag(page,(308,69),(306,146))
        expect(button).to_have_attribute("aria-checked","true")
        drag(page,(307,145),(306,71))
        assert value(page) is False
        for command,new in [("ArrowUp",False),("ArrowDown",True),("Home",False),("End",True)]:
            button.press(command)
            assert value(page) is new
        for _ in range(6):
            button.press("Space")
        expect(button).to_have_attribute("aria-checked","true")
        assert page.evaluate("changes.length")==11
    elif key == "studio-beam":
        slider=control(page,key)
        drag(page,(144,187),(310,172),True)
        assert value(page)==4000 and page.evaluate("changes.length")==0
        expect(slider).to_have_value("4000")
        drag(page,(144,187),(369,182))
        expect(slider).to_have_attribute("aria-valuetext","7200 kelvin")
        drag(page,(341,185),(7,187))
        assert value(page)==2200
        for command,new in [("ArrowLeft",2200),("ArrowRight",2300),("End",7200),("Home",2200)]:
            slider.press(command)
            assert value(page)==new
        assert page.evaluate("changes.length")==5
        page.evaluate("PartDesk.current.set(3757)")
        expect(slider).to_have_value("3800")
        assert page.evaluate("changes.length")==5
    elif key == "ink-away":
        hide=control(page,key)
        undo=page.get_by_role("button",name="Restore notice",exact=True)
        drag(page,(253,71),(130,85),True)
        drag(page,(230,77),(166,79))
        drag(page,(277,85),(128,183))
        assert value(page) is False and page.evaluate("changes.length")==0
        drag(page,(291,77),(164,81))
        expect(undo).to_be_visible()
        expect(undo).to_have_text("Restore notice")
        drag(page,(126,81),(236,82))
        expect(hide).to_be_visible()
        expect(hide).to_have_text("Dismiss notice")
        hide.press("ArrowLeft")
        expect(undo).to_be_focused()
        undo.press("ArrowLeft")
        undo.press("ArrowRight")
        expect(hide).to_be_focused()
        for _ in range(3):
            hide.press("Enter")
            undo.press("Space")
        assert value(page) is False and page.evaluate("changes.length")==10
    elif key == "wool-meter":
        choices=[page.get_by_role("radio",name=name,exact=True) for name in ("Low","Meh","Okay","Good","Great")]
        drag(page,(188,173),(52,172),True)
        drag(page,(185,174),(324,92))
        assert value(page)==2 and page.evaluate("changes.length")==0
        expect(choices[2]).to_have_attribute("aria-checked","true")
        drag(page,(188,174),(51,172))
        assert value(page)==0
        for k,i in [("ArrowLeft",4),("ArrowRight",0),("End",4),("ArrowUp",3),("Home",0),("ArrowDown",1)]:
            page.keyboard.press(k)
            expect(choices[i]).to_be_focused()
            expect(choices[i]).to_have_attribute("aria-checked","true")
            assert value(page)==i
            assert page.locator("#mount [role=radio][tabindex='0']").count()==1
        assert page.evaluate("changes.length")==7
    elif key == "type-stretch":
        rail=control(page,key)
        drag(page,(229,95),(339,91),True)
        assert value(page)==92 and page.evaluate("changes.length")==0
        drag(page,(229,95),(22,92))
        expect(rail).to_have_value("60")
        drag(page,(153,94),(361,85))
        expect(rail).to_have_attribute("aria-valuetext","140 percent width")
        for k,v in [("ArrowRight",140),("ArrowLeft",139),("Home",60),("End",140),("Home",60)]:
            rail.press(k)
            assert value(page)==v
        assert page.evaluate("changes.length")==6
        page.locator("#parameter").press("End")
        assert value(page)==60 and page.evaluate("changes.length")==6
        page.locator("#reset").click()
    elif key == "flight-trim":
        start=page.get_by_role("slider",name="Start time")
        end=page.get_by_role("slider",name="End time")
        earlier=page.get_by_role("button",name="Earlier",exact=True)
        later=control(page,key)
        drag(page,(85,86),(239,86),True)
        assert value(page)=="02-09" and page.evaluate("changes.length")==0
        start.focus()
        page.keyboard.press("Tab")
        expect(end).to_be_focused()
        drag(page,(85,86),(337,86))
        assert value(page)=="07-09"
        expect(end).to_have_attribute("min","9")
        drag(page,(274,86),(150,87))
        assert value(page)=="07-09" and page.evaluate("changes.length")==1
        end.press("End")
        expect(start).to_have_attribute("max","10")
        assert value(page)=="07-12"
        expect(later).to_have_attribute("aria-disabled","true")
        later.press("Space")
        start.press("Home")
        end.press("Home")
        assert value(page)=="00-02"
        expect(earlier).to_have_attribute("aria-disabled","true")
        for _ in range(10):
            later.press("Enter")
        assert value(page)=="10-12"
        earlier.press("Space")
        assert value(page)=="09-11" and page.evaluate("changes.length")==15
        for bad in ["02-03","10-09","07-13","0-2",None]:
            assert page.evaluate("""v=>{try{PartDesk.current.set(v);return false}
              catch(e){return e instanceof TypeError||e instanceof RangeError}}""",bad),bad
        assert value(page)=="09-11" and page.evaluate("changes.length")==15
    elif key == "tracer-steps":
        nodes=[page.get_by_role("button",name=s,exact=True) for s in ["Draft","Ink","Proof","Done"]]
        drag(page,(239,117),(191,64),True)
        drag(page,(330,71),(170,71))
        assert value(page)==0 and page.evaluate("changes.length")==0
        nodes[0].focus()
        for k,i in [("End",3),("ArrowRight",3),("Home",0),("ArrowLeft",0),
                    ("ArrowRight",1),("End",3),("ArrowLeft",2),("Home",0),("End",3)]:
            page.keyboard.press(k)
            expect(nodes[i]).to_be_focused()
            expect(nodes[i]).to_have_attribute("aria-current","step")
            assert value(page)==i and page.locator("#mount [aria-current=step]").count()==1
        assert page.evaluate("changes.length")==7
    elif key == "rose-glass":
        ring=control(page,key)
        drag(page,(111,33),(29,114),True)
        drag(page,(112,35),(260,117))
        drag(page,(112,113),(114,112))
        assert value(page)==210 and page.evaluate("changes.length")==0
        drag(page,(192,115),(91,34))
        assert value(page)==345
        drag(page,(91,34),(131,34))
        assert value(page)==15
        ring.press("Home")
        ring.press("ArrowLeft")
        assert value(page)==0
        page.get_by_role("button",name="Use 120°",exact=True).click()
        assert value(page)==120
        page.get_by_role("button",name="Use 0°",exact=True).press("Enter")
        assert value(page)==0
        ring.press("End")
        expect(ring).to_have_attribute("aria-valuetext","345 degrees")
        assert value(page)==345 and page.evaluate("changes.length")==6
        # Check all circular stops after a leap, including the three markers.
        drift=page.evaluate("""()=>{
          const dial=PartDesk.current;
          for(let h=0;h<360;h+=15) {
            dial.set(h);
            const reference=dial.snapshot();
            dial.set((h+120)%360);
            dial.set(h);
            if(dial.snapshot()!==reference)return h;
          }
          return null;
        }""")
        assert drift is None, ("Inconsistent geometry at",drift)
        assert value(page)==345 and page.evaluate("changes.length")==6
    elif key == "punch-week":
        drag(page,(89,92),(332,90),True)
        drag(page,(89,92),(251,159))
        assert value(page)==21 and page.evaluate("changes.length")==0
        page.mouse.move(*at(page,91,94))
        page.mouse.down()
        page.mouse.move(*at(page,287,94))
        page.mouse.move(*at(page,138,96))
        assert value(page)==21 and page.evaluate("changes.length")==0
        page.mouse.up()
        assert value(page)==63 and page.evaluate("changes.length")==1
        assert page.locator("#mount [aria-checked=true]").count()==6
        drag(page,(288,92),(139,93))
        assert value(page)==3
        page.get_by_role("checkbox",name="Sunday").press("Enter")
        assert value(page)==67
        for _ in range(4):
            control(page,key).press("Space")
        assert value(page)==67 and page.evaluate("changes.length")==7
        page.evaluate("PartDesk.current.set(127)")
        assert page.locator("#mount [aria-checked=true]").count()==7
        drag(page,(42,92),(337,92))
        assert value(page)==0 and page.evaluate("changes.length")==8
    elif key == "ridge-pin":
        chart=control(page,key)
        pin=page.get_by_role("button",name="Pin here",exact=True)
        drag(page,(191,119),(321,79),True)
        assert value(page)=="5@2" and page.evaluate("changes.length")==0
        pin.click()
        assert value(page)=="5@5"
        expect(pin).to_have_attribute("aria-disabled","true")
        pin.press("Space")
        chart.press("End")
        assert value(page)=="10@5"
        chart.press("Home")
        assert value(page)=="0@5"
        drag(page,(31,101),(380,99))
        assert value(page)=="10@5"
        pin.press("Space")
        assert value(page)=="10@10"
        drag(page,(346,117),(4,89))
        assert value(page)=="0@10"
        assert page.evaluate("changes.length")==6
        expect(page.locator("#mount output")).to_contain_text("Difference -426 m")
    elif key == "soda-bar":
        toggle=page.get_by_role("button",name="Flavor",exact=True)
        choices=[page.get_by_role("menuitemradio",name=s,exact=True) for s in ["Peach","Melon","Berry"]]
        drag(page,(211,171),(68,90))
        drag(page,(320,171),(315,173),True)
        assert value(page)==3 and page.evaluate("changes.length")==0
        toggle.press("ArrowUp")
        expect(choices[2]).to_be_focused()
        for k,i in [("Home",0),("End",2),("ArrowDown",0),("m",1)]:
            page.keyboard.press(k)
            expect(choices[i]).to_be_focused()
        page.keyboard.press("Enter")
        expect(toggle).to_be_focused()
        assert value(page)==4
        control(page,key).click()
        assert value(page)==1
        toggle.click()
        settle(page)
        choices[2].click()
        assert value(page)==2
        page.get_by_role("button",name="Pour",exact=True).press("Space")
        assert value(page)==5 and page.evaluate("changes.length")==4
        toggle.press("Enter")
        expect(choices[2]).to_have_attribute("aria-checked","true")
        page.keyboard.press("Escape")
        expect(toggle).to_be_focused()
        toggle.press("Enter")
        page.keyboard.press("Tab")
        expect(toggle).to_have_attribute("aria-expanded","false")
        toggle.press("Enter")
        page.locator("#title").click()
        expect(toggle).to_have_attribute("aria-expanded","false")
        assert value(page)==5 and page.evaluate("changes.length")==4
    else:
        raise AssertionError("Missing boundary checks " + key)
    assert_still(page)


def assert_fit(page):
    assert page.evaluate("""() => {
      const mount = document.querySelector('#mount');
      const art = mount.querySelector('[data-part]').getBoundingClientRect();
      const save = document.getElementById('export').getBoundingClientRect();
      const name = document.getElementById('title').getBoundingClientRect();
      const r=document.createRange();
      r.selectNodeContents(document.getElementById('title'));
      const text=r.getBoundingClientRect();
      return Math.ceil(document.documentElement.scrollWidth)<=innerWidth+1 && art.x>=0 && art.right<=innerWidth+1 &&
        (name.bottom<=save.top || name.top>=save.bottom || text.right<=save.left+1);
    }"""), (page.viewport_size, page.url)


def axe(page, script, label):
    if not script:
        return
    if not page.evaluate("typeof axe !== 'undefined'"):
        page.add_script_tag(path=str(script))
    result = page.evaluate("""async () => {
      const r=await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}});
      return {violations:r.violations.map(v=>[v.id,v.nodes.map(n=>n.target)]), incomplete:r.incomplete.map(x=>x.id)};
    }""")
    print("axe", label, result, flush=True)
    assert not result["violations"], result


def export(page, key, directory):
    outputs = []
    for action, ext in [("#export", ".html"), ("#notes button", ".js")]:
        if ext == ".js":
            page.click("#use")
        with page.expect_download() as event:
            page.click(action)
        download = event.value
        assert download.suggested_filename == key + ext
        target = directory / download.suggested_filename
        download.save_as(target)
        data = target.read_text(encoding="utf-8")
        assert "MIT License" in data and "Copyright (c) 2026 youqing-tju" in data
        assert "PartCatalog" not in data and "PartDesk" not in data
        assert all('id:"'+other+'"' not in data for other in CASES if other != key)
        outputs.append(target)
    single = page.context.new_page()
    single.set_default_timeout(5000)
    single.goto(outputs[0].as_uri())
    assert single.evaluate("AriaParts.ids()") == [key]
    gesture(single, key, standalone=True)
    single.close()
    page.click("#how")
    return outputs[1]


def compose(page, scripts, directory):
    fixture = directory / "composed.html"
    fixture.write_text('<!doctype html><html lang="en"><title>Host</title><div id="parent"></div>' +
                       "".join('<script src="' + f.name + '"></script>' for f in scripts), encoding="utf-8")
    host = page.context.new_page()
    host.goto(fixture.as_uri())
    assert host.evaluate("AriaParts.ids()") == [s.stem for s in scripts]
    host.evaluate("""() => {
      const parent=document.getElementById('parent');
      parent.style.width='340px';
      window.controls=AriaParts.ids().flatMap(id=>[0,1].map(()=>AriaParts.mount(parent,id)));
      controls.forEach(a=>a.set(a.value));
    }""")
    assert host.locator("[data-part]").count() == len(scripts)*2
    host.locator("[data-part]").first.locator(".hit").first.click()
    host.evaluate("""() => {
      for(const item of controls) item.destroy();
      controls.forEach(a=>a.destroy());
      window.after=controls.map(a=>a.draws);
    }""")
    host.wait_for_timeout(230)
    assert host.evaluate("controls.every((a,i)=>!a.running && a.draws===after[i])")
    assert host.locator("[data-part]").count() == 0
    host.close()


def suspend(page, key):
    clear(page)
    page.select_option("#rate", "0.25")
    btn = control(page, key)
    if CASES[key][0]=="slider":
        btn.press("End")
    else:
        btn.press("Space")
    assert page.evaluate(CURRENT + ".running"), key
    pending = value(page)
    page.evaluate("window.dispatchEvent(new Event('pagehide'))")
    assert_still(page)
    page.evaluate("window.dispatchEvent(new Event('pageshow'))")
    assert_still(page)
    assert pending == value(page)
    page.select_option("#rate", "1")
    page.evaluate("""() => {
      const current = PartDesk.current;
      current.pause();
      current.set(current.value);
      current.configure({rate:.5});
    }""")
    assert_still(page)
    page.evaluate("PartDesk.current.configure({rate:1}); PartDesk.current.pause(false)")
    assert_still(page)


def coverage(page, key, args, tmp):
    select(page, key)
    clear(page)
    default = value(page)
    expected_picture = page.evaluate(CURRENT + ".snapshot()")
    gesture(page, key)
    final_picture = page.evaluate(CURRENT + ".snapshot()")
    assert expected_picture != final_picture
    assert_still(page)
    clear(page)
    page.check("#quiet")
    gesture(page, key)
    assert page.evaluate(CURRENT + ".snapshot() === " + json.dumps(final_picture)), (key, "reduced endpoint")
    assert not page.evaluate(CURRENT + ".running")
    page.uncheck("#quiet")
    clear(page)
    gesture(page, key, "keyboard")
    fast(page, key)
    suspend(page, key)
    clear(page)
    page.locator("#parameter").press("End")
    assert value(page) == default and page.evaluate("changes.length") == 0
    clear(page)
    assert expected_picture == page.evaluate(CURRENT + ".snapshot()")
    page.click("#credits")
    assert_fit(page)
    assert page.locator("#notes a").count() >= 5
    assert page.locator("#notes a").evaluate_all(
        """els=>els.every(a=>a.href.startsWith('https://')&&a.rel.includes('noopener')&&a.target==='_blank')""")
    page.click("#review")
    expect(page.locator("#notes .score")).to_have_count(4)
    assert_fit(page)
    if args.reviewed:
        assert "Unknown" not in page.locator("#notes .score").all_text_contents()
        expect(page.locator("#notes tbody tr")).to_have_count(3)
    axe(page, args.axe, key + " review")
    page.click("#how")
    if key in ("fold-note","sprig-menu","soda-bar"):
        trigger = page.get_by_role("button",name="Flavor",exact=True) if key=="soda-bar" else control(page,key)
        trigger.press("Enter")
        settle(page)
        axe(page,args.axe,key + " open")
        page.keyboard.press("Escape")
        settle(page)
    return export(page, key, tmp)


def search(page, rows):
    def ids():
        return page.locator("#parts button").evaluate_all("els=>els.map(e=>e.dataset.id)")
    page.click("#refine")
    for facet in rows[0]["tags"]:
        select_box = "#filter-" + facet
        for tag in {t for row in rows for t in row["tags"][facet]}:
            page.select_option(select_box, tag)
            assert ids() == [row["id"] for row in rows if tag in row["tags"][facet]], (facet, tag)
        page.select_option(select_box, "")
    for axis in ("visual", "motion", "interaction", "performance"):
        scores = page.evaluate("axis=>Object.fromEntries(PartCatalog.pieces.map(r=>[r.id,PartReviews[r.id]?.[axis]?.score??-1]))",axis)
        page.select_option("#sort", axis)
        expected = sorted(scores, key=lambda k:-scores[k])
        assert ids() == expected
        page.select_option("#axis",axis)
        page.select_option("#threshold","8")
        assert ids() == [k for k in expected if scores[k]>=8]
        page.select_option("#axis","")
    page.click("#filters button")
    page.click("#refine")
    page.fill("#query","Krieg style:paper")
    assert ids()==["fold-note"]
    page.wait_for_function("location.hash==='#part/fold-note'")
    page.fill("#query","missing-reference-fx")
    assert not ids() and page.locator("#mount [data-part]").count()==0
    page.click("#clear")
    assert ids()==[r["id"] for r in rows]
    page.click("#next")
    page.wait_for_function("location.hash==='#part/'+PartDesk.current.host.dataset.part")
    page.go_back()
    page.wait_for_function("""PartDesk.current.host.dataset.part===PartCatalog.pieces[0].id &&
                           (!location.hash || location.hash==='#part/'+PartCatalog.pieces[0].id)""")
    page.click("#next")
    page.click("#previous")
    expect(page.locator("#mount [data-part]")).to_have_count(1)
    assert page.evaluate("Array.from(document.querySelectorAll('#parts canvas')).length===0")
    print("PASS exact tags, all four sorts and cutoffs, credit search, history, empty and single mount", flush=True)


def mobile(browser, entry, keys, issues, axe_script):
    context = browser.new_context(viewport={"width":390,"height":824},has_touch=True)
    watch(context, issues)
    page = context.new_page()
    page.goto(entry)
    page.click("#dark")
    for key in keys:
        select(page,key)
        clear(page)
        gesture(page,key,"touch")
        assert_fit(page)
        for width in [320, 562, 873, 1240]:
            page.set_viewport_size({"width":width,"height":812})
            assert_fit(page)
        page.set_viewport_size({"width":390,"height":824})
    page.emulate_media(reduced_motion="reduce")
    expect(page.locator("#quiet")).to_be_checked()
    expect(page.locator("#quiet")).to_be_disabled()
    clear(page)
    gesture(page,keys[-1],"touch")
    assert page.evaluate(CURRENT+".reduced")
    page.click("#credits")
    axe(page,axe_script,"dark touch")
    context.close()
    print("PASS touch, OS motion preference, dark credits, fitted layouts from 320 to 1240 px", flush=True)


def forced_colors(browser, entry, keys, issues):
    expected = {
        "frame-hop": ("output", "Print 2 of 4, Valley"),
        "dive-bell": ("span", "On"),
        "studio-beam": ("span", "Color temperature · 4100 K"),
        "ink-away": ("output", "Notice hidden"),
        "wool-meter": ("[role=radio][aria-checked=true]", "Great"),
        "type-stretch": ("span", "Width 93%"),
        "flight-trim": ("output", "Start 3 s, end 10 s"),
        "tracer-steps": ("output", "Step 4 of 4, Done"),
        "rose-glass": ("span", "Triad 225°, 345°, 105°"),
        "punch-week": ("output", "4 of 7 days selected"),
        "ridge-pin": ("output", "3.0 km, 605 m. Flag 1.0 km. Difference 75 m."),
        "soda-bar": ("output", "Peach soda, empty"),
    }
    selected = [key for key in keys if key in expected]
    if not selected:
        return
    ctx=browser.new_context(viewport={"width":320,"height":808},
                            forced_colors="active",reduced_motion="reduce")
    watch(ctx,issues)
    page=ctx.new_page()
    page.goto(entry)
    for key in selected:
        select(page,key)
        clear(page)
        gesture(page,key,"keyboard")
        expect(page.locator("#mount canvas")).to_have_css("visibility","hidden")
        selector,label=expected[key]
        caption=page.locator("#mount "+selector)
        expect(caption).to_have_text(label)
        expect(caption).to_be_visible()
        assert caption.evaluate("""el=>{
          const r=el.getBoundingClientRect();
          const host=el.getRootNode().host.getBoundingClientRect();
          return r.x>=host.x-1&&r.right<=host.right+1&&r.y>=host.y-1&&
            r.bottom<=host.bottom+1&&r.height>8&&el.scrollWidth<=el.clientWidth+1;
        }"""), key
    ctx.close()
    print("PASS",len(selected),"forced-color keyboard actions and visible state labels",flush=True)


def watch(context, issues):
    context.add_init_script(INIT)
    context.set_default_timeout(6000)
    context.on("page",lambda p:p.on("pageerror",lambda e: issues.append(str(e))))
    context.on("request",lambda r: issues.append(r.url) if not r.url.startswith(("file:", "blob:", "data:")) else None)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--entry",type=Path,default=PARTS/"index.html")
    parser.add_argument("--engine",choices=["chromium","firefox","webkit"],default="chromium")
    parser.add_argument("--executable")
    parser.add_argument("--axe",type=Path)
    parser.add_argument("--reviewed",action="store_true")
    parser.add_argument("--only",help="Comma-separated part IDs. Filters always cover the entire catalog.")
    args = parser.parse_args()
    entry = args.entry.resolve().as_uri()
    issues = []
    with sync_playwright() as pw, tempfile.TemporaryDirectory() as tmp:
        browser = getattr(pw,args.engine).launch(executable_path=args.executable)
        print("Engine",args.engine,browser.version,flush=True)
        context = browser.new_context(viewport=DESKTOP)
        watch(context, issues)
        page = context.new_page()
        page.goto(entry)
        page.wait_for_selector("#mount [data-part]")
        rows = page.evaluate("PartCatalog.pieces")
        assert set(CASES)==set(r["id"] for r in rows)
        keys=args.only.split(",") if args.only else list(CASES)
        scripts=[]
        for key in keys:
            scripts.append(coverage(page,key,args,Path(tmp)))
            print("PASS",key,"pointer, keys, boundaries, equal reduced pixels, idle, suspension, credits, HTML and JS",flush=True)
        compose(page,scripts,Path(tmp))
        print("PASS",len(keys)*2,"coexisting standalone instances and disposal",flush=True)
        search(page, rows)
        context.close()
        mobile(browser,entry,keys,issues,args.axe)
        if args.engine=="chromium":
            forced_colors(browser,entry,keys,issues)
        browser.close()
    assert not issues,issues
    print("PASS no unexpected network or page errors",flush=True)


if __name__ == "__main__":
    main()
