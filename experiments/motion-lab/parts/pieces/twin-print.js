// A fluted print with two original places in the same coordinates.
AriaParts.install(function headland(kit) {
  "use strict";
  const { box, line, oval, path, gradient, radial, text, clamp, ease, mix } = kit;
  function panorama(doc, dark) {
    const plate = doc.createElement("canvas");
    plate.width = 904;
    plate.height = 348;
    const g = plate.getContext("2d");
    g.scale(3, 3);
    g.lineCap = g.lineJoin = "round";
    const ink = dark ? "#10163b" : "#102e38";
    const sky = dark ? ["#12215d", "#365598", "#9d91c5", "#f0ad9b"] :
      ["#f16742", "#ff9b54", "#ffd88e", "#fff3bf"];
    g.fillStyle = gradient(g, 0, 0, 0, 105, ...sky);
    g.fillRect(0, 0, 302, 116);
    if (dark) {
      for (let i = 1; i <= 78; i++) {
        const x = (i * 71.5) % 303, y = (i * i * .113 + 29 * i) % 64;
        if (Math.hypot(x - 226, y - 32) < 20) continue;
        const s = i % 9 ? .55 : 1.1;
        oval(g, x, y, s, s, i % 3 ? "#faf6cb" : "#c3e3fc");
        if (i % 9 === 0) line(g, x, y-2.4, x, y+2.4, "#ffecd0", .65);
      }
      oval(g, 224, 34, 41, 41, radial(g, 224, 34, 41, "#bc9dff6b", "#cdccff00"));
      path(g, "M230 16 A18 18 0 1 0 242 42 Q226 48 221 34 Q218 22 230 16Z", "#fff7cc");
      path(g, "M38 31 L94 13 L76 21Z", gradient(g, 38, 31, 94, 13, "#fffef1", "#eaf8ff00"));
    } else {
      oval(g, 72, 50, 55, 55, radial(g, 72, 50, 55, "#fffddb", "#fff19200"));
      oval(g, 72, 50, 25.5, 25.5, "#fffbd2");
      path(g, "M-3 38H19Q27 27 40 34Q47 33 52 39H71L44 42H0ZM163 28H194Q202 17 215 22Q225 8 244 22Q256 20 262 27H300V31H183Z", "#ffe19f");
      for (const [x,y,s] of [[150,31,1],[165,26,.72],[134,25,.48]]) {
        g.save();
        g.translate(x, y);
        g.scale(s,s);
        path(g, "M-8 -2Q-3 -3 0 1Q3 -4 9 -4Q3 -2 0 4Q-3 0 -8 -2", ink);
        g.restore();
      }
    }
    path(g, "M-5 43L18 48L34 58L51 56L61 62L80 67L93 64L129 73L164 69L187 59L199 61L230 54L251 59L290 39L310 42V95H-4Z",
      dark ? "#5b5493" : "#d76c54");
    path(g, "M-4 54Q26 60 59 76L92 79L133 71L172 69L196 73L247 60L289 64L310 57V89H-4Z",
      dark ? "#343d78" : "#77495b");
    g.fillStyle = gradient(g, 0, 77, 0, 114, ...(dark ? ["#ac9bd4","#4f6597","#19355a"] : ["#ffe59c","#f7a571","#3d8187"]));
    g.fillRect(0,76,302,40);
    for (let i = 0; i < 39; i++) {
      const x = i % 3 ? (51*i + i*i*.14)%300 : (dark ? 224 : 72) + Math.sin(i)*8;
      line(g,x,78+(i*13.76)%33,x+2+i%15,78+(i*13.76)%33,i%3 ? "#fffbd84d" : "#fff7be", i%4 ? .65 : 1.4);
    }
    path(g,"M-2 64L37 72L54 86L80 89L90 97L130 99L150 119H-2ZM302 60L272 78L256 80L210 92L182 98L165 107L119 115V122H302Z",ink);
    for (const [x,y,h] of [[14,71,22],[31,76,19],[42,80,12],[254,85,20],[263,80,27],[272,81,13],[281,77,37],[291,73,26]]) {
      g.save();
      g.translate(x,y);
      g.scale(h/24,h/24);
      path(g,"M0 -24L-4 -12H-2L-6 -5H-3L-7 2H7L3 -5H6L2 -12H4Z",ink);
      g.restore();
    }
    g.save();
    g.translate(184,94);
    if (dark) path(g,"M-1 -48 L-125 -62 L-122 -23Z",gradient(g,-108,0,0,0,"#ffdc7b00","#ffe389bc"));
    path(g, "M-6 -41H6L10 4H-10Z",dark ? "#c6cde8" : "#fff9d7");
    path(g, "M-7 -34H7L8 -24H-8ZM-9 -13H9L10 -5H-10Z", dark ? "#9a526e" : "#df453e");
    path(g, "M1 -41H6L10 3H1Z","#33214c45");
    box(g,-6,-52,12,10,1,dark ? "#ffe686" : ink,ink,1);
    path(g, "M-8 -52L0 -58L8 -52Z",ink);
    line(g,-9,-42,9,-42,ink,2.3);
    box(g,-2,-20,3,5,.6,ink);
    if (dark) oval(g,-4,-47,15,15,radial(g,-4,-47,15,"#fff6abbd","#ffb92a00"));
    g.restore();
    path(g,"M151 116L154 103L172 97L180 94L204 96L220 92L239 105L255 117Z",ink);
    return plate;
  }

  function paint(g, plates, value, t, pitch, down) {
    const p = clamp(t);
    const h = 2 * clamp(down);
    g.translate(0,h);
    box(g,6,10-h,316,160,34,"#513c2854");
    box(g,6,8-h,316,157,34,"#ba997e");
    box(g,6,5,316,156,34,gradient(g,8,4,294,171,"#fcf9e9","#e8dfcd","#fffdf2"),"#fffced",1.3);
    box(g,12,11,304,118,28,"#342f43","#9f8976",1.2);
    g.save();
    g.beginPath();
    g.roundRect(14,13,300,114,26);
    g.clip();
    g.translate(14,13);
    g.drawImage(plates[0],0,0,300,114);
    // Each facet brings in its own sliver from the second plate. Tilt bias travels across the print.
    for (let x=0; x<300; x+=pitch) {
      const f = ease(1.64*p - .64*x/300);
      const w = pitch*f;
      if (f>0) {
        g.drawImage(plates[1],x*904/300,0,Math.min(w+.25,300-x)*904/300,348,
          x,0,Math.min(w+.25,300-x),114);
      }
      g.fillStyle=gradient(g,x,0,x+pitch,0,"#040c232c","#ffffff13","#fffeee04","#06122409","#16203817");
      g.fillRect(x,0,pitch,114);
      line(g,x+.65,0,x+.65,114,"#fffce82a",.65);
    }
    const shine = mix(-120,405,p);
    g.fillStyle=gradient(g,shine-46,0,shine+38,25,"#fff0","#fff7","#fff2","#fff0");
    g.fillRect(0,0,300,114);
    box(g,1,1,298,112,25,null,"#fff9e452",1.8);
    g.restore();
    text(g,"DAY",42,144,11,value ? "#76685e" : "#19273c",800);
    text(g,"NIGHT",281,144,11,value ? "#19273c" : "#76685e",800);
    box(g,74,141,175,6,3,"#b9ab9e");
    box(g,75,142,173,4,2,"#77695e");
    const x = mix(94,229,clamp(t,-.025,1.025));
    box(g,x-20,137,40,16,8,"#77543380");
    box(g,x-20,135,40,16,8,gradient(g,0,135,0,151,"#fffef1","#d3c5ac"),"#9a876f",.85);
    for(let i=-2; i<=2; i++) line(g,x+i*4,140,x+i*4,146,"#927e67",1.6);
  }
  return {
    id: "twin-print", width: 328, height: 172, initial: false,
    parameter: { name: "Rib spacing", min: 3, max: 12, start: 6, unit: " px" },
    normalize(value) {
      if (typeof value !== "boolean") throw new TypeError("Expected a boolean");
      return value;
    },
    setup(io) {
      const plates = [panorama(io.doc, false), panorama(io.doc, true)];
      const t = io.track(+io.value, 2.55, .91), down = io.track(0, 5.5);
      const button = io.control("button","Night mode",[6,5,316,159,32],{role:"switch"});
      button.style.touchAction="pan-y";
      const cancel = () => { down.to(0); t.to(+io.value); };
      let origin, moved;
      io.bind(button,{
        start() { origin=t.x; moved=false; down.to(1); },
        move(p) {
          moved ||= Math.abs(p.dx) > 4;
          if (moved && !io.reduced) t.seek(clamp(origin+p.dx/145));
        },
        release(p) {
          down.to(0);
          io.commit(moved || Math.abs(p.dx)>4 ? origin+p.dx/145>=.5 : !io.value);
        },
        activate() { io.commit(!io.value,"activate"); },
        cancel
      });
      io.listen(button,"keydown",e=>{
        if (!["ArrowLeft","ArrowRight"].includes(e.key)) return;
        e.preventDefault();
        io.abort();
        io.commit(e.key==="ArrowRight","keyboard");
      });
      return {
        sync(value, old, via) {
          button.setAttribute("aria-checked",String(value));
          button.textContent=value ? "Night mode on" : "Night mode off";
          if (via) t.to(+value);
          else t.seek(+value);
        },
        draw(g) { paint(g, plates, io.value, t.x, io.parameter, down.x); }
      };
    }
  };
});
