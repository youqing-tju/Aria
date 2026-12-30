// A local split action. Changing flavor and filling the glass are independent.
AriaParts.install(function sodaBar(kit) {
  "use strict";
  const { box, line, path, text, oval, gradient, clamp, mix, scale, tau, ease }=kit;
  const ink="#412b42",paper="#fffae0",cherry="#ab3447",pale="#fbd895";
  const fruit=["Peach","Melon","Berry"],juice=[[250,132,58],[89,199,135],[203,91,177]];
  const rgb=(v,lift=0)=>"rgb("+v.map(x=>Math.round(clamp(mix(x,lift<0?0:255,Math.abs(lift)),0,255))).join(",")+")";
  function counter(g) {
    box(g,4,6,374,227,24,ink);
    box(g,4,3,374,224,24,"#f9e5b8",ink,2);
    g.save();g.clip();
    for(let i=0;i<12;i++)line(g,28*i-24,179,28*i+78,32,"#fff7da7a",10);
    box(g,0,172,384,60,0,"#ffd3c6");
    for(let j=0;j<3;j++)for(let i=0;i<=9;i++)box(g,i*42-(j%2)*21,174+j*21,21,21,0,"#ec8b83");
    line(g,0,173,382,173,ink,2);
    for(let i=0;i<11;i++) {
      const x=i*34+4;
      box(g,x,-7,34,43,[0,0,17,17],0,i%2?"#d8c08d":"#a53447",3);
      box(g,x,-10,34,43,[0,0,17,17],i%2?paper:"#dd4e5a",ink,1.4);
      line(g,x+9,8,x+9,22,"#fffdd480",3);
    }
    g.restore();
  }
  function glass(g,t,color,dots) {
    oval(g,89,208,63,10,"#742f3649");
    const outline="M34 70H145L132 193Q131 207 115 207H65Q49 207 48 194Z";
    path(g,outline,"#dff6f2e0",ink,2.7);
    g.save();g.clip(new Path2D(outline));
    const y=198-104*t;
    if(t>.001) {
      box(g,34,y,111,204-y,1,gradient(g,37,y,60,200,rgb(color,.32),rgb(color),rgb(color,-.22)));
      oval(g,87,y,54,5,rgb(color,.5));
    }
    for(let i=0;i<3;i++) {
      g.save();
      const a=t*(i%2?-.28:.36);
      g.translate(69+i*21,180-(i%2)*19-t*(71-14*i));
      g.rotate(.27+i*.45+a);
      box(g,-15,-15,30,30,7,"#fcffeb99","#ffffffd1",1.9);
      path(g,"M-9 4V-7H-4",null,"#fffef2e6",2.1);
      g.restore();
    }
    g.globalAlpha=clamp(t*3);
    for(let i=0;i<dots;i++) {
      const x=60+i*47%62+Math.sin(t*5.1+i*7)*4;
      const f=(.1+(i*31%79)/102+t*(.57+(i%4)*.073))%1;
      const cy=mix(193,y+6,f),s=1.8+i%4*.75;
      oval(g,x,cy,s,s,"#fff3cc56",paper,1.1);
    }
    g.restore();
    path(g,"M42 79L54 188Q54 196 61 197",null,"#ffffffaf",5);
    line(g,137,85,131,135,"#fffde3bc",3);
    oval(g,89.5,70,55.5,6,"#d3eeeeaa",ink,2);
    path(g,"M101 139L115 56L151 44",null,ink,10);
    path(g,"M101 139L115 56L151 44",null,"#ef5663",7);
    for(let j=0;j<7;j++)line(g,102+1.83*j,132-j*11,105+1.83*j,128-j*11,paper,3);
    if(t>.45){
      g.save();g.globalAlpha=ease((t-.45)/.43);
      for(let j=0;j<9;j++) {
        const s=5+j%3;
        oval(g,46+10.5*j,y+1-3*Math.cos(j*4),s,s-1,paper);
      }
      g.restore();
    }
    oval(g,49,71,20,20,rgb(color,-.1),ink,2);
    oval(g,49,71,16,16,rgb(color,.47),paper,1);
    for(let j=0;j<8;j++)line(g,49,71,49+15*Math.sin(tau*j/8),71+15*Math.cos(tau*j/8),paper,1.65);
    line(g,62,195,116,195,"#ffffdad9",3);
  }
  function face(g,n,t,shade,motion,focus,dots) {
    counter(g);
    glass(g,clamp(t),shade,dots);
    const h=clamp(motion),f=n%3;
    g.save();
    g.globalAlpha=1-ease(h*2);
    text(g,"SODA  BAR",256,74,15,cherry,800,"center","monospace");
    text(g,fruit[f],256,106,31,ink,800,"center","Georgia,serif");
    for(const s of [-1,1]) {
      g.save();g.translate(256+77*s,90);g.rotate(.18*s);
      path(g,"M0 -14L3 -4L9 0L3 4L0 14L-3 4L-9 0L-3 -4Z",cherry);
      g.restore();
    }
    g.restore();
    if(h>.01) {
      g.save();
      g.beginPath();g.rect(161,148-112*h,198,112*h);g.clip();
      box(g,166,39,191,113,9,paper,ink,2);
      for(let i=0;i<3;i++) {
        const y=59+36*i;
        if(i===focus)box(g,170,y-16,183,32,6,pale,ink,1.8);
        oval(g,189,y,9,9,rgb(juice[i]),ink,1.3);
        text(g,fruit[i],209,y+1,16,ink,700,"left");
        if(i===f){g.save();g.translate(328,y);path(g,"M-6 0L-1 5L7 -5",null,ink,2.7);g.restore();}
      }
      g.restore();
    }
    box(g,166,157,191,52,15,ink);
    box(g,165,152,191,51,14,cherry,ink,2);
    text(g,n>=3?"Empty":"Pour",229,178,19,paper,780);
    line(g,294,153,294,202,ink,2.5);
    g.save();g.translate(325,177);g.rotate(h*Math.PI);
    path(g,"M-9 -4L0 5L9 -4",null,paper,3.6);
    g.restore();
  }
  return {
    id:"soda-bar",width:382,height:238,initial:3,
    parameter:{name:"Bubbles",min:5,max:30,start:15,unit:""},
    normalize:v=>Math.round(scale(v,0,5)),
    setup(io) {
      const action=io.control("button","Empty",[163,151,131,56,13]);
      const toggle=io.control("button","Flavor",[295,151,62,56,13],{"aria-haspopup":"menu","aria-controls":"juices"});
      const menu=io.doc.createElement("div");
      menu.id="juices";menu.setAttribute("role","menu");menu.setAttribute("aria-label","Soda flavor");
      io.root.append(menu);
      const say=io.status(),css=io.doc.createElement("style");
      css.textContent="@media(forced-colors:active){.vis{inset:2% 1% auto;text-align:center;font:600 13px system-ui}.hit[aria-checked=true]{border:3px double ButtonText;text-decoration:underline}#juices .hit{font-size:12px}}";
      io.root.append(css);
      const syrup=juice[io.value%3].map(c=>io.track(c,3,.87));
      const height=io.track(+(io.value>=3),1.75,.81),lift=io.track(0,3.2,.84);
      let hot=-1,open=false;
      const focus=b=>b.focus({preventScroll:true});
      const buttons=fruit.map((name,i)=>{
        const b=io.control("button",name,[166,41+i*36,191,35,7],{role:"menuitemradio",tabindex:-1},menu);
        io.listen(b,"focus",()=>{hot=i;io.invalidate();});
        io.listen(b,"click",()=>{
          if(!open)return;
          close(true);io.commit(i+(io.value>=3?3:0),"menu");
        });
        return b;
      });
      function reveal(i) {
        open=true;menu.hidden=false;toggle.setAttribute("aria-expanded","true");
        lift.to(1);focus(buttons[i]);
      }
      function close(back=false) {
        if(back)focus(toggle);
        open=false;hot=-1;menu.hidden=true;toggle.setAttribute("aria-expanded","false");
        lift.to(0);io.invalidate();
      }
      function act(via) {
        if(open)close();
        io.commit((io.value+3)%6,via);
      }
      const flip=()=>open?close(true):reveal(io.value%3);
      io.bind(action,{release(){act("pointer");},activate(){act("activate");}});
      io.bind(toggle,{release:flip,activate:flip});
      io.listen(io.root,"keydown",e=>{
        if(io.dragging||e.defaultPrevented)return;
        if(e.key==="Tab"){if(open)close();return;}
        if(open&&e.key==="Escape")close(true);
        else if(e.target!==action&&["ArrowDown","ArrowUp"].includes(e.key)){
          const n=e.key==="ArrowDown"?1:-1;
          reveal(open?(hot+n+3)%3:n>0?0:2);
        }
        else if(open&&e.key==="Home")focus(buttons[0]);
        else if(open&&e.key==="End")focus(buttons[2]);
        else if(open&&/^[pmb]$/i.test(e.key))focus(buttons[fruit.findIndex(s=>s[0]===e.key.toUpperCase())]);
        else return;
        e.preventDefault();
      });
      for(const event of ["focusin","pointerdown"])io.listen(io.doc,event,e=>{
        if(open&&(!e.composedPath().includes(io.host)||e.composedPath().includes(action)))close();
      },true);
      const dismiss=()=>{if(open)close();};
      return {
        sync(n,old,via) {
          const how=via?"to":"seek",f=n%3;
          action.textContent=n>=3?"Empty":"Pour";
          action.setAttribute("aria-label",action.textContent);
          buttons.forEach((b,i)=>b.setAttribute("aria-checked",String(f===i)));
          if(!via){close();lift.seek(0);}
          height[how](+(n>=3));
          syrup.forEach((t,i)=>t[how](juice[f][i]));
          say(fruit[f]+" soda, "+(n>=3?"full":"empty"));
        },
        blur:dismiss,suspend:dismiss,cancel:dismiss,
        draw(g){face(g,io.value,height.x,syrup.map(t=>t.x),lift.x,hot,Math.round(io.parameter));}
      };
    }
  };
});
