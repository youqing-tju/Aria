// The hatch and the water have independent springs. The surface rests between dives.
AriaParts.install(function diveBell(kit) {
  "use strict";
  const { line, box, path, text, oval, gradient, radial, clamp, ease, mix, tau }=kit;
  const brass=["#824833","#ce824e","#fff1be","#e8af5f","#9e572d"];
  const ink="#172b3e",milk="#fff6dc",coral="#ff7751",foam="#aeffef",mono="ui-monospace, monospace";
  const slot=76;
  function fish(g,x,y,r,dir,color) {
    g.save();
    g.translate(x,y);g.scale(r*dir,r);
    path(g,"M-10 0L-20 -7L-18 7Z",color);
    path(g,"M-15 0Q1 -16 16 0Q0 17 -15 0",color);
    oval(g,7,-1,1.7,1.7,ink);
    path(g,"M-6 -6L-1 0L-6 5L-4 0Z","#fff1be");
    g.restore();
  }
  function water(g,y,phase,amp,fill) {
    const surf=new Path2D();
    const at=x=>y+Math.sin(x*.041+phase)*amp+Math.sin(x*.077-phase)*amp*.28;
    surf.moveTo(-90,at(-90));
    for(let x=-87;x<=90;x+=3) surf.lineTo(x,at(x));
    surf.lineTo(90,101);
    surf.lineTo(-90,101);
    surf.closePath();
    path(g,surf,fill,"#c6fff2bd",1.6);
    return {at,surf};
  }
  function view(g,depth,wave,amp) {
    const d=clamp(depth),t=clamp(wave);
    const y=mix(26,-115,t),phase=5.5*t;
    g.save();
    g.translate(102,108);
    oval(g,0,0,81,81,gradient(g,0,-83,0,35,"#58c0ce","#dbebd3","#ffc585"));
    g.clip();
    g.save();
    g.translate(0,-79*d);
    oval(g,31,-27,19,19,"#ffdd77");
    path(g,"M-67 -15Q-61 -23 -52 -22Q-46 -41 -30 -27Q-16 -33 -10 -15Z",milk);
    path(g,"M-89 6L-58 -6L-36 3L-20 -4L19 23L65 1L86 9V49H-90Z","#609692");
    g.restore();
    const {at}=water(g,y-5,phase+.9,amp*.65,"#66cfc1");
    g.save();
    g.translate(-14+26*t,at(-14)-2);
    g.rotate(Math.cos(phase-.6)*.09);
    path(g,"M-33 -7H36L24 7H-21Z",ink);
    line(g,0,-7,0,-57,ink,2.5);
    path(g,"M-3 -52V-11H-26Z",milk);
    path(g,"M4 -45L29 -11H4Z",coral);
    path(g,"M0 -58L-15 -55L0 -51Z",ink);
    g.restore();
    const {surf}=water(g,y+5,phase+2.3,amp,gradient(g,0,-85,0,79,"#46cfc0","#147789","#16416f","#0a2e50"));
    g.save();
    g.clip(surf);
    for(let i=0;i<4;i++){
      g.save();
      g.translate(i*36-47+d*31,0);
      path(g,"M-21 -132H4L-42 89H-106Z",gradient(g,0,-80,0,57,"#c2ffe64d","#c2ffe600"));
      g.restore();
    }
    if(d>.06) {
      g.save();
      g.translate(0,126*(1-d));
      for(let i=0;i<7;i++){
        const x=i*24-73;
        g.save();
        g.translate(x,81);
        g.scale(i%2?-1:1,.46+(i*7%5)*.18);
        path(g,"M0 4C23 -12 -13 -39 4 -54C-20 -40 11 -27 -7 4Z",i%2?"#168481":"#247068");
        g.restore();
      }
      fish(g,98-d*127,13,1.36,-1,"#ffc664");
      fish(g,146-d*124,26,.82,-1,coral);
      fish(g,-100+d*137,-13,.89,1,"#ffeaa3");
      fish(g,-77+d*81,-27,.59,1,coral);
      for(let j=0;j<8;j++) {
        const x=-53+j*93%108+Math.cos(d*6+j)*6,py=32-j*29%90-26*d,r=2+(j%3)*1.8;
        oval(g,x,py,r,r,"#c7fff725",foam,.9);
        oval(g,x-.39*r,py-.3*r,.24*r,.24*r,milk);
      }
      g.restore();
    }
    g.restore();
    oval(g,-24,-34,131,131,radial(g,0,0,82,"#11264200",[.83,"#11264200"],"#1126426d"));
    path(g,"M-66 -32Q-54 -65 -9 -73Q-43 -64 -66 -32Z","#fffde0a8");
    g.restore();
  }
  function panel(g,n,a,b,swell) {
    box(g,5,17,354,188,37,"#0d202e");
    box(g,6,10,352,188,34,gradient(g,0,0,0,193,"#2b6570","#143649"),ink,2);
    box(g,13,17,337,174,27,null,"#659490",1.3);
    oval(g,103,111,98,98,"#0b2634");
    oval(g,102,108,98,98,gradient(g,35,21,156,178,...brass),ink,2.2);
    oval(g,102,108,87,87,"#3f342a","#ffe8ab",1.4);
    for(let i=0;i<12;i++) {
      const x=102+92*Math.cos(i*tau/12),y=108+92*Math.sin(i*tau/12);
      oval(g,x,y,3.25,3.25,"#835938","#ffe6ad",.9);
      line(g,x-1.4,y-1.3,x+1.4,y+1.3,ink,1);
    }
    view(g,a,b,swell);
    text(g,"DIVE",217,46,17,milk,800,"left",mono);
    text(g,"MODE",217,66,17,milk,800,"left",mono);
    line(g,216,84,265,84,"#78aca9",1.4);
    text(g,n?"ON":"OFF",216,114,25,n?foam:milk,750,"left",mono);
    for(let i=0;i<4;i++) box(g,217+i*13,143,9,12,2,i<=Math.round(clamp(a)*3)?"#ffcc68":"#6e9193");
    box(g,282,41,54,133,25,"#0c2135","#afc5b8",1.6);
    box(g,301,55,16,106,8,gradient(g,297,64,317,64,"#071a25","#385365"),ink);
    const y=69+clamp(a)*slot;
    box(g,287,y-18,44,48,14,ink);
    box(g,287,y-23,44,46,13,gradient(g,286,y-23,286,y+24,...brass),ink,1.7);
    for(let i=-1;i<=1;i++) line(g,296,y+i*6,322,y+i*6,"#6e3923",2);
  }
  return {
    id:"dive-bell",width:364,height:216,initial:false,
    parameter:{name:"Swell",min:2,max:14,start:7,unit:"px"},
    normalize(v){if(typeof v!=="boolean") throw new TypeError("Expected a switch value");return v;},
    setup(io) {
      const lever=io.control("button","Dive mode",[9,13,346,184,27],{role:"switch"});
      lever.style.touchAction="none";
      const indicator=io.doc.createElement("span"),css=io.doc.createElement("style");
      indicator.setAttribute("aria-hidden","true");
      css.textContent="span{display:none}@media(forced-colors:active){span{display:block;position:absolute;inset:64% 4% auto;text-align:center;font:700 16px system-ui;pointer-events:none}}";
      io.root.append(css,indicator);
      const depth=io.track(+io.value,3.25,.74), wave=io.track(+io.value,1.68,.65);
      let y,base,moved;
      const preview=p=>{
        moved ||= Math.abs(p.y-y)>5;
        if(!moved)return;
        const next=clamp(base+(p.y-y)/slot);
        depth.seek(next);
        wave.to(next);
      };
      const cancel=()=>{depth.to(+io.value);wave.to(+io.value);};
      io.bind(lever,{
        start(p){y=p.y;base=clamp(depth.x);moved=false;},move:preview,
        release(p){preview(p);io.commit(moved?depth.x>=.5:!io.value);},
        cancel,activate(){io.commit(!io.value,"activate");}
      });
      io.listen(lever,"keydown",e=>{
        const values={ArrowUp:false,Home:false,ArrowDown:true,End:true};
        if(!Object.hasOwn(values,e.key)||io.dragging) return;
        e.preventDefault();
        io.commit(values[e.key],"keyboard");
      });
      return {
        sync(n,old,via) {
          lever.setAttribute("aria-checked",String(n));
          indicator.textContent=n?"On":"Off";
          for(const t of [depth,wave])t[via?"to":"seek"](+n);
        },
        draw(g){panel(g,io.value,depth.x,wave.x,io.parameter);}
      };
    }
  };
});
