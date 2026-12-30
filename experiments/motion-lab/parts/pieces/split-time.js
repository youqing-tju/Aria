// A full day of local wall times on four independent, reversible split leaves.
AriaParts.install(function splitTime(kit) {
  "use strict";
  const { box, line, oval, text, clamp, gradient }=kit;
  const ink="#132225", ivory="#fff1cf", mint="#9bdfc4";
  const mono="'Courier New',monospace";
  const pad=n=>String(n).padStart(2,"0");
  const digits=s=>s.replace(":","");
  function shift(s,delta) {
    const mins=(Number(s.slice(0,2))*60+Number(s.slice(3))+delta+1440)%1440;
    return pad(Math.floor(mins/60))+":"+pad(mins%60);
  }
  function half(g,ch,side,height,shade) {
    if(height<.007) return;
    g.save();
    g.scale(1,height);
    const y=side<0?-38:0;
    g.beginPath();
    g.rect(-31,y,62,38);
    g.clip();
    box(g,-31,-38,62,76,6,gradient(g,0,-38,0,38,"#394147","#1d2225",[.50,"#1c2122"],"#313438","#232b2d"));
    text(g,ch,0,3,64,ivory,700,"center",mono);
    if(shade>0) {
      g.globalAlpha=shade;
      box(g,-31,y,62,38,0,"#0a1013");
    }
    g.restore();
  }
  function face(g,x,{lo,hi,t},shade) {
    g.save();
    g.translate(x,83);
    const k=clamp(t.x), f=Math.cos(Math.PI*k);
    box(g,-33,-40,66,81,7,"#050e12");
    if(k===0||k===1||lo===hi) {
      const digit=k<.5?lo:hi;
      half(g,digit,-1,1,0);
      half(g,digit,1,1,0);
    } else {
      half(g,hi,-1,1,Math.max(0,f)*.3);
      half(g,lo,1,1,Math.max(0,-f)*.3);
      half(g,f>0?lo:hi,f>0?-1:1,Math.abs(f),(1-Math.abs(f))*shade);
      line(g,-28,-38*f,28,-38*f,"#bbc6cda6",1.3);
    }
    line(g,-31,0,31,0,"#030c10",2.1);
    for(const d of [-1,1]) {
      box(g,d*29-2.4,-6,4.8,12,1.4,"#818482","#141c1b");
      line(g,d*29-1,-4,d*29+1,-4,ivory,1);
    }
    g.restore();
  }
  function paint(g,leaves,shade) {
    box(g,4,8,356,178,18,"#142125");
    box(g,4,3,356,178,18,gradient(g,0,3,0,181,"#376060","#203c40","#214247"),ink,2);
    box(g,9,8,346,166,14,null,"#719d8d",1.1);
    text(g,"SPLIT   /   LOCAL",23,24,13,ivory,700,"left",mono);
    text(g,"24 H",339,25,13,mint,700,"right",mono);
    for(let i=0;i<5;i++) line(g,243+i*8,20,239+i*8,28,ivory,1.4);
    box(g,19,37,326,92,10,ink);
    leaves.forEach((slot,i)=>face(g,[63,135,229,301][i],slot,shade));
    for(const y of [72,94]) oval(g,182,y,3.7,3.7,"#ffb656");
    for(const side of [-1,1]) {
      const x=side<0?102:262;
      box(g,x-77,137,154,35,6,"#0d1e24");
      box(g,x-77,134,154,34,6,side<0?ivory:mint);
      text(g,side<0?"- 5 min":"+ 5 min",x,152,16,ink,700,"center",mono);
    }
  }
  return {
    id:"split-time",width:364,height:190,initial:"23:55",
    parameter:{name:"Leaf shadow",min:15,max:85,start:54,unit:"%"},
    normalize(s) {
      if(typeof s!=="string"||!/^([01][0-9]|2[0-3]):[0-5][0-9]$/.test(s)) throw new TypeError("Expected a 24-hour HH:MM string");
      return s;
    },
    setup(io) {
      const say=io.status();
      const leaves=[...digits(io.value)].map((ch,i)=>({lo:ch,hi:ch,t:io.track(0,2.05+i*.28,.97)}));
      for(const side of [-1,1]) {
        const b=io.control("button",side<0?"- 5 min":"+ 5 min",[side<0?24:184,131,156,44,7]);
        const change=via=>io.commit(shift(io.value,side*5),via);
        io.bind(b,{release(){change("pointer");},activate(){change("activate");}});
        io.listen(b,"keydown",e=>{
          const jump=e.shiftKey?60:1;
          const choices={ArrowLeft:shift(io.value,-jump),ArrowRight:shift(io.value,jump),Home:"00:00",End:"23:59"};
          if(!Object.hasOwn(choices,e.key)||io.dragging) return;
          e.preventDefault();
          io.commit(choices[e.key],"keyboard");
        });
      }
      return {
        sync(v,old,via) {
          say("Local time "+v);
          const forward=shift(old,5)===v||shift(old,1)===v||shift(old,60)===v;
          leaves.forEach((leaf,i)=>{
            const ch=digits(v)[i], t=leaf.t;
            if(!via) {
              leaf.lo=leaf.hi=ch;
              t.seek(0);
            } else if(ch===digits(old)[i]) {
              return;
            } else if(t.x===t.target && !t.v) {
              const old=leaf[t.target?"hi":"lo"];
              leaf.lo=forward?old:ch;
              leaf.hi=forward?ch:old;
              t.seek(forward?0:1);
              t.to(forward?1:0);
            } else if(ch===leaf.lo||ch===leaf.hi) {
              t.to(+(ch===leaf.hi));
            } else {
              // Keep the dominant half and replace the face behind it.
              const hideHigh=t.x<=.5;
              leaf[hideHigh?"hi":"lo"]=ch;
              t.to(+hideHigh);
            }
          });
        },
        draw(g){paint(g,leaves,io.parameter/100);}
      };
    }
  };
});
