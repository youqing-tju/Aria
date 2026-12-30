// One header and three concertina panels. The hit regions follow the projected paper.
AriaParts.install(function foldNote(kit) {
  "use strict";
  const { box, oval, line, text, gradient, path, clamp, ease, mix, scale } = kit;
  const options = ["In an hour", "Tomorrow", "Next week"];
  const ink="#283e39", accent="#bf4836", cream="#fff6d7";
  const slips=["#fff5d5","#f4deb4","#fff3d1"];
  const topY = open => 85-74*open;
  const serif="Georgia, 'Times New Roman', serif";

  function icon(g, i, x, y) {
    g.save();
    g.translate(x,y);
    if(i===0) {
      oval(g,0,0,9,9,null,ink,1.7);
      path(g,"M0 -5V0L4 2",null,ink,1.7);
    } else if(i===1) {
      path(g,"M-8 4A8 8 0 0 1 8 4",accent);
      line(g,-11,4,11,4,ink,1.6);
      for(let i=0;i<5;i++) {
        g.save();
        g.translate(0,4);
        g.rotate((i-2)*.53);
        line(g,0,-10,0,-12,ink,1.3);
        g.restore();
      }
    } else {
      box(g,-9,-7,18,16,2,null,ink,1.5);
      line(g,-9,-2,9,-2,ink,1.3);
      for(const d of [-5,5]) line(g,d,-5,d,-10,ink,2);
      for(const d of [-5,0,5]) oval(g,d,3.5,1.4,1.4,accent);
    }
    g.restore();
  }

  function header(g,value,t,y) {
    for(const d of [10,5]) {
      const h=(1-t)*d;
      box(g,21+h/2,y+h,258-h,76,5,d===10?"#da9870":"#e8d7a5","#846c54",.8);
    }
    box(g,20,y+2,260,75,5,"#55372840");
    box(g,20,y,260,75,5,gradient(g,0,y,0,y+75,"#2d6253","#234c45"),"#17382c",1.1);
    box(g,26,y+6,248,63,2,null,"#bbd5a16b",.85);
    // The stamp is a miniature postal landscape with its own perforated border.
    g.save();
    g.translate(37,y+14);
    g.rotate(-.049);
    box(g,0,0,44,49,1,cream);
    for(let i=0;i<8;i++) {
      const a=i*6+1;
      for(const x of [0,44]) oval(g,x,a,1.4,1.4,"#2b564c");
      if(i<7) for(const v of [0,49]) oval(g,a,v,1.45,1.45,"#2b564c");
    }
    box(g,5,5,34,39,.7,"#e89e60");
    oval(g,25,16,7.5,7.5,"#fff9ce");
    path(g,"M5 26L14 15L28 29L39 22V44H5Z","#c64e3d");
    path(g,"M5 22L25 34L39 27V44H5Z","#1c4946");
    path(g,"M15 44Q13 39 21 36Q24 35 23 32Q28 35 23 38L20 44",cream);
    g.restore();
    text(g,"R E M I N D   M E",97,y+24,10.5,"#dcedca",700,"left");
    text(g,options[value],96,y+47,22,cream,600,"left",serif);
    g.save();
    g.translate(247,y+38);
    g.rotate(.05+Math.PI*t);
    oval(g,0,0,14,14,cream);
    path(g,"M-6 -2L0 4L6 -2",null,ink,2.45);
    g.restore();
  }

  function geometry(t,bend) {
    let y=topY(t)+74, x=23;
    const rows=[];
    for(let i=0;i<3;i++) {
      const a=ease(1.38*t-.19*i);
      const h=52*Math.sin(a*Math.PI*.5);
      const dx= Math.sin(a*Math.PI)*bend*(i%2?-1:1);
      rows.push({x,y,h,dx});
      x+=dx;
      y+=h;
    }
    return rows;
  }
  function paint(g, raw, value, bend, focus) {
    const t=clamp(raw);
    const rows=geometry(t,bend);
    for(let i=2;i>=0;i--) {
      const {x,y,h,dx}=rows[i];
      if(h<.1) continue;
      g.save();
      g.translate(x,y);
      g.transform(1,0,dx/52,h/52,0,0);
      box(g,3,4,254,52,3,"#68463140");
      box(g,0,0,254,52,i===2?4:1,focus===i?"#ffe7a5":slips[i],"#a79473",1);
      if(i<2) {
        g.setLineDash([3,4]);
        line(g,9,51,245,51,"#82684c",1);
        g.setLineDash([]);
      }
      icon(g,i,29,26);
      text(g,options[i],54,26,18,ink,600,"left",serif);
      if(i===value) {
        oval(g,225,26,11,11,accent);
        path(g,"M220 26L224 30L231 22",null,cream,2.25);
      }
      g.globalAlpha=clamp((1-h/52)*.8+.08);
      box(g,0,0,254,52,1,gradient(g,0,0,0,52,...(i%2?["#46342200","#56311d"]:["#442b17","#442b1700"])));
      g.restore();
    }
    header(g,value,t,topY(t));
  }

  return {
    id:"fold-note",width:300,height:254,initial:1,
    parameter:{name:"Paper bend",min:0,max:18,start:11,unit:" px"},
    normalize:v=>Math.round(scale(v,0,2)),
    setup(io) {
      let opened=false, focus=-1;
      const sheet=io.track(0,3.1,.88);
      const trigger=io.control("button","Remind me",[20,85,260,76,6],{
        "aria-haspopup":"menu","aria-controls":"when","aria-expanded":false
      });
      const menu=io.doc.createElement("div");
      menu.id="when";
      menu.setAttribute("role","menu");
      menu.setAttribute("aria-label","Reminder time");
      menu.hidden=true;
      io.root.append(menu);
      function close(returnFocus=false) {
        if(!opened) return;
        opened=false;
        focus=-1;
        trigger.setAttribute("aria-expanded","false");
        if(returnFocus) trigger.focus({preventScroll:true});
        menu.hidden=true;
        sheet.to(0);
      }
      const items=options.map((label,i)=>{
        const el=io.control("button",label,[23,85+i*52,254,52],{role:"menuitemradio",tabindex:-1},menu);
        io.listen(el,"focus",()=>{focus=i;io.invalidate();});
        io.listen(el,"click",e=>{
          if(!opened) return;
          close(true);
          io.commit(i,e.detail?"pointer":"activate");
        });
        return el;
      });
      function open(index) {
        opened=true;
        menu.hidden=false;
        trigger.setAttribute("aria-expanded","true");
        sheet.to(1);
        items[index].focus({preventScroll:true});
      }
      io.listen(trigger,"click",()=>opened?close(true):open(0));
      io.listen(trigger,"keydown",e=>{
        if(!["ArrowDown","ArrowUp"].includes(e.key)) return;
        e.preventDefault();
        open(e.key==="ArrowUp"?items.length-1:0);
      });
      io.listen(menu,"keydown",e=>{
        const where={ArrowDown:(focus+1)%3,ArrowUp:(focus+2)%3,End:2,Home:0};
        if(e.key==="Escape") { e.preventDefault(); close(true); return; }
        if(e.key==="Tab") { close(true); return; }
        const i=Object.hasOwn(where,e.key) ? where[e.key] :
          (e.key.length===1 && !e.ctrlKey && !e.metaKey ? options.findIndex(s=>s[0].toLowerCase()===e.key.toLowerCase()) : -1);
        if(i>=0) { e.preventDefault(); items[i].focus({preventScroll:true}); }
      });
      io.listen(io.doc,"pointerdown",e=>{ if(opened&&!e.composedPath().includes(io.host)) close(); },{capture:true});
      io.listen(io.root,"focusout",e=>{ if(!io.root.contains(e.relatedTarget)) close(); });
      return {
        sync(value) {
          trigger.setAttribute("aria-label","Remind me, "+options[value]);
          trigger.textContent="Remind me, "+options[value];
          items.forEach((el,i)=>el.setAttribute("aria-checked",String(i===value)));
        },
        draw(g) {
          const t=clamp(sheet.x);
          io.place(trigger,[20,topY(t),260,76,6]);
          if(opened) geometry(t,io.parameter).forEach(({x,y,h,dx},i)=>{
            io.place(items[i],[x+dx/2,y,254,h,4]);
            items[i].style.pointerEvents=h<28?"none":"auto";
          });
          paint(g,t,io.value,io.parameter,focus);
        },
        cancel:()=>close(true),suspend:()=>close(),blur:()=>close()
      };
    }
  };
});
