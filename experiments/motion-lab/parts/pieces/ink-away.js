// A reversible ink wash. The mask is a pure function of distance, including the flecks.
AriaParts.install(function inkAway(kit) {
  "use strict";
  const { box, line, path, text, oval, gradient, clamp, tau }=kit;
  const soot="#162725",paper="#fff5d6",red="#b93b24",jade="#417063",serif="Georgia,serif";
  function mountain(g,x,y,k,ink,shade) {
    g.save();
    g.translate(x,y);
    g.scale(k,k);
    path(g,"M-79 12Q-47 -5 -28 -33L-22 -30L-3 -62L16 -42L21 -45L48 -13L80 12Z",ink);
    path(g,"M-3 -62L14 -14L23 -25L41 12H60L21 -45L16 -42Z",shade);
    for(let i=0;i<13;i++){
      const u=-50+i*6;
      line(g,u+6,-3-Math.sin(i*.22)*17,u,7,shade,1.3);
    }
    g.restore();
  }
  function face(g,hidden) {
    box(g,6,12,364,139,16,hidden?soot:paper);
    g.save();
    g.clip();
    const fg=hidden?paper:soot;
    for(let j=0;j<210;j++) {
      const x=j*97%370,y=(j*j*67)%145;
      box(g,x,y,1+(j%3),1,0,hidden?"#ffe8a914":"#45331b1a");
    }
    oval(g,78,59,26,26,hidden?"#ffc884":red);
    mountain(g,31,124,1.21,hidden?"#56796a":"#86a093",hidden?"#416659":"#6b9183");
    mountain(g,91,139,1.17,hidden?"#aac8b0":jade,hidden?"#6b9887":"#254f45");
    mountain(g,38,151,1.16,hidden?"#778e7f":"#1e3834",hidden?"#446757":"#234942");
    for(let i=0;i<3;i++) {
      g.save();g.translate(108+14*i,49-7*i+i*i*5);
      path(g,"M-7 -3Q-2 -4 0 1Q4 -3 9 -2Q4 -2 0 4Q-4 -2 -7 -3Z",fg);
      g.restore();
    }
    text(g,hidden?"Hidden":"Draft saved",175,56,26,fg,700,"left",serif);
    text(g,hidden?"Bring it back":"On this device",176,84,16,fg,500,"left");
    text(g,hidden?"RESTORE  →":"←  DISMISS",176,120,15,hidden?"#ffd88c":"#a23624",750,"left","monospace");
    box(g,322,99,28,33,4,hidden?"#ffd08a":red);
    if(hidden) path(g,"M341 121C346 113 338 108 331 113M331 108L328 114L335 116",null,soot,2.5);
    else path(g,"M331 111L341 121M341 111L331 121",null,paper,2.5);
    g.restore();
  }
  function sweep(g,amount,rough) {
    const t=clamp(amount);
    box(g,7,17,363,139,17,"#4a453973");
    face(g,t===1);
    if(t<=0||t>=1)return;
    const x=423-498*t, lift=Math.sin(t*Math.PI);
    const bristle=i=>x+Math.cos(i*13.52)*rough+Math.sin(i*1.25)*rough*.5;
    const mask=new Path2D();
    mask.moveTo(377,10);
    for(let i=0;i<=48;i++)mask.lineTo(bristle(i),10+i*3);
    mask.lineTo(377,154);
    mask.closePath();
    g.save();
    g.clip(mask);
    face(g,true);
    g.restore();
    g.save();
    g.beginPath();g.roundRect(6,12,364,139,16);g.clip();
    for(let j=0;j<22;j++){
      const y=24+j*5.6;
      line(g,bristle(2*j)-j%5*4,y,x+11,y,soot,1+j%3);
      if(j%2)oval(g,x-17-(j*7%28),y,j%3+.85,1.15,soot);
    }
    g.restore();
    g.save();
    g.translate(x,88-lift*12);
    g.rotate(.64);
    path(g,"M0 -19C-17 -9 -15 16 0 36C-2 23 17 -2 9 -19Z",soot,"#a68a59",1);
    box(g,-8,-84,16,68,6,gradient(g,-9,0,9,0,"#481f1a","#e96b37","#9b3122","#50211b"),soot,1.3);
    for(let i=0;i<3;i++)box(g,-9,-22-i*5,18,4,1,i===1?"#d69342":"#f3cb71",soot,.8);
    g.restore();
  }
  return {
    id:"ink-away",width:376,height:169,initial:false,
    parameter:{name:"Dry edge",min:2,max:19,start:12,unit:"px"},
    normalize(v){if(typeof v!=="boolean")throw new TypeError("Expected a visibility flag");return v;},
    setup(io) {
      const button=io.control("button","Dismiss notice",[6,12,364,140,16]);
      button.style.touchAction="pan-y";
      const wash=io.track(+io.value,1.93,.9),say=io.status();
      const css=io.doc.createElement("style");
      css.textContent="@media(forced-colors:active){.vis{inset:18% 6% auto;font:14px system-ui;pointer-events:none}}";
      io.root.append(css);
      let moved,origin;
      const cancel=()=>wash.to(+io.value);
      function move(p) {
        moved ||= Math.abs(p.dx)>6;
        if(moved) wash.seek(clamp(origin-p.dx/182));
      }
      io.bind(button,{
        outside:true,
        start(){moved=false;origin=clamp(wash.x);},move,
        release(p){
          move(p);
          if(p.y<0||p.y>169||(!moved&&!p.inside))cancel();
          else if(!moved)io.commit(!io.value);
          else if((io.value?p.dx:-p.dx)>=82)io.commit(!io.value,"swipe");
          else cancel();
        },
        cancel,activate(){io.commit(!io.value,"activate");}
      });
      io.listen(button,"keydown",e=>{
        if(io.dragging||!["ArrowLeft","ArrowRight"].includes(e.key))return;
        e.preventDefault();
        io.commit(e.key==="ArrowLeft","keyboard");
      });
      return {
        sync(n,old,via) {
          const action=n?"Restore notice":"Dismiss notice";
          button.textContent=action;
          button.setAttribute("aria-label",action);
          say(n?"Notice hidden":"Draft saved on this device");
          wash[via?"to":"seek"](+n);
        },
        draw(g){sweep(g,wash.x,io.parameter);}
      };
    }
  };
});
