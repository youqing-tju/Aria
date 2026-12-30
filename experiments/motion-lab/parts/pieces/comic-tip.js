// Contextual print notes. A speech balloon keeps its tail attached at both edges.
AriaParts.install(function comicTip(kit) {
  "use strict";
  const { text, box, path, clamp, scale, oval, ease }=kit;
  const ink="#221732", ivory="#fff9e8", gold="#ffd429", sky="#58d5f8";
  const words=["Bleed","Ink","Fold"];
  const hints=[["Extend the color","past the cut line."],["Let each layer dry","before the next."],["Score the sheet","before creasing."]];
  const center=i=>67+115*i;
  function dots(doc) {
    const c=doc.createElement("canvas");
    c.width=728;
    c.height=394;
    const g=c.getContext("2d");
    g.scale(2,2);
    box(g,4,4,355,184,14,gold,ink,3.2);
    g.clip();
    for(let i=0;i<40;i++) for(let j=0;j<22;j++) {
      const r=.4+1.8*Math.abs((i-18)/20);
      oval(g,i*9+(j%2)*4.5,j*9,r,r,"#dc58288f");
    }
    const flash=new Path2D();
    for(let i=0;i<32;i++) {
      const a=i*Math.PI/16, r=i%2?.64:1;
      flash.lineTo(182+175*r*Math.cos(a),73+79*r*Math.sin(a));
    }
    flash.closePath();
    path(g,flash,"#fff1b3");
    return c;
  }
  function balloon(g,slot,k,heading,reach,tension) {
    if(k<.015) return;
    const origin=center(slot), anchor=clamp(origin,127,237), offset=origin-anchor;
    const pulse=Math.sin(clamp(k)*Math.PI);
    g.save();
    g.translate(origin,118+reach*pulse);
    g.scale(.66+.34*k,k);
    g.translate(-offset,-117);
    const tail=clamp(offset-tension*18,-84,84);
    const outline=new Path2D();
    outline.moveTo(-74,14);
    outline.bezierCurveTo(-124,14,-128,86,-78,89);
    outline.lineTo(tail-12,89);
    outline.quadraticCurveTo(tail-10,103,offset,112);
    outline.quadraticCurveTo(tail+10,104,tail+15,89);
    outline.lineTo(74,89);
    outline.bezierCurveTo(125,89,124,14,74,14);
    outline.closePath();
    g.save();
    g.translate(4,4);
    path(g,outline,ink,ink,3.3);
    g.restore();
    path(g,outline,ivory,ink,3.3);
    g.globalAlpha*=ease((k-.46)/.37);
    const lines=hints[heading];
    for(let i=0;i<2;i++) text(g,lines[i],0,41+i*22,17,ink,750);
    g.restore();
  }
  function tile(g,i,pressed) {
    const x=center(i);
    g.save();
    g.translate(x,145+(pressed?4:0));
    box(g,-51,-24,102,54,9,ink,ink,2.8);
    box(g,-52,-28,102,54,9,pressed?ink:[ivory,sky,"#fa8470"][i],ink,3);
    const c=pressed?ivory:ink;
    oval(g,-29,-1,11,11,c);
    text(g,"?",-29,0,16,pressed?ink:ivory,900);
    text(g,words[i],12,0,16,c,800);
    g.restore();
  }
  return {
    id:"comic-tip",width:364,height:197,initial:0,
    parameter:{name:"Kick",min:0,max:14,start:8,unit:"px"},
    normalize:v=>Math.round(scale(v,0,3)),
    setup(io) {
      const plate=dots(io.doc), announce=io.status();
      const size=io.track(0,3.3,.56), slot=io.track(1,3.8,.82);
      let last=1;
      const buttons=words.map((name,i)=>{
        const b=io.control("button",name+" hint",[center(i)-53,115,106,64,9]);
        const open=via=>io.commit(io.value===i+1?0:i+1,via);
        io.bind(b,{release(){open("pointer");},activate(){open("activate");}});
        return b;
      });
      io.listen(io.doc,"pointerdown",e=>{
        if(io.value && !io.dragging && !e.composedPath().includes(io.host)) io.commit(0,"outside");
      });
      io.listen(io.root,"keydown",e=>{
        if(e.key==="Escape"&&!e.defaultPrevented&&io.value) {
          e.preventDefault();
          io.commit(0,"keyboard");
        }
      });
      return {
        sync(v,old,via) {
          buttons.forEach((b,i)=>b.setAttribute("aria-expanded",String(i===v-1)));
          if(v) {
            last=v-1;
            if(!via||size.x<.02) slot.seek(last);
            else slot.to(last);
          }
          size[via?"to":"seek"](+!!v);
          announce(v?words[last]+". "+hints[last].join(" "):"");
        },
        draw(g) {
          g.drawImage(plate,0,0,364,197);
          const k=clamp(size.x,0,1.055);
          if(k<.38) {
            g.globalAlpha=1-ease(k/.38);
            text(g,"Print club",182,50,24,ink,900);
            text(g,"Pick a hint",182,77,15,ink,650);
            g.globalAlpha=1;
          }
          balloon(g,clamp(slot.x,0,2),k,last,io.parameter,slot.v/22);
          buttons.forEach((_,i)=>tile(g,i,io.value===i+1));
        }
      };
    }
  };
});
