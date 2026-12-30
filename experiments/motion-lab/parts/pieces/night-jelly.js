// A single pulse travels around the bell as a two-line notice unfolds.
AriaParts.install(function nightJelly(kit) {
  "use strict";
  const { box, oval, text, path, line, gradient, radial, clamp, mix, ease, tau }=kit;
  const news=["Sketch saved","Rin joined the board"];
  const aqua="#94f7ed", blue="#8eaaff", paper="#f0fbff";
  const body="M-42 -2 C-41 -32 -22 -46 0 -46 C22 -46 41 -32 42 -2 Q42 8 34 6 C27 5 26 9 18 8 S7 12 0 10 C-10 8 -12 10 -19 8 S-30 5 -35 6 Q-43 5 -42 -2Z";

  function jelly(g,t,lag,glow) {
    const swing=t-lag, lift=Math.sin(t*Math.PI);
    g.save();
    g.translate(mix(77,64,t),mix(78,70,t)-lift*10);
    g.rotate(swing*.48);
    const size=1-t*.14;
    g.scale(size*(1+.11*lift),size*(1-.13*lift));
    const radius=72+glow*.28;
    oval(g,0,-6,radius,radius,radial(g,0,-6,radius,"#17d8fe70","#3951e342","#12114600"));
    for(let i=-3;i<=3;i++) {
      const x=i*9.4, h=52+13*Math.cos(i*2.4), tail=new Path2D();
      const u=x*1.04+6*Math.sin(1.8*i+lag*4)-swing*44;
      tail.moveTo(x,2);
      tail.bezierCurveTo(x-2,19,u+12,24,u+3,36);
      tail.bezierCurveTo(u-7,46,u-6,h-3,u,h);
      path(g,tail,null,gradient(g,0,2,0,h,blue,i%2?"#d999fa":"#6aeaea","#8c80f955"),i%2?2:3.8);
      oval(g,u,h,1.8,1.8,i%2?"#f4ccff":aqua);
    }
    oval(g,0,3,39,10,"#95dcff88",blue,1);
    path(g,body,gradient(g,-21,-40,13,11,"#b5ffff","#52cee8","#5848c7de","#c299fff5"),"#c5ffff",1.4);
    for(let i=-2;i<=2;i++) {
      const rib=new Path2D();
      rib.moveTo(0,-45);
      rib.quadraticCurveTo(19*i,-36,17*i,4);
      path(g,rib,null,"#efffff52",1.1);
    }
    path(g,"M-32 -21 Q-25 -36 -9 -37",null,"#eaffffbf",3.1);
    oval(g,12,-31,4,2.6,"#f2f4ff92");
    for(const s of [-1,1]) {
      oval(g,s*13,-12,2.6,3.5,"#102257");
      oval(g,s*13-.5,-13,1,1,paper);
      oval(g,s*22,-7,4.7,2.3,"#ffb3dfbd");
    }
    path(g,"M-4 -9 Q0 -4 4 -9",null,"#151642",1.9);
    for(let n=0;n<19;n++) {
      const a=tau*n/19, x=39*Math.cos(a), y=3+7*Math.sin(a);
      const ray=(.5+.5*Math.cos(a-t*tau))**5;
      const r=1.2+ray*(1+glow/60);
      oval(g,x,y,r+3,r+3,radial(g,x,y,r+3,"#9bfeffcf","#9bfeff00"));
      oval(g,x,y,r,r,n%3?aqua:paper);
    }
    g.restore();
  }
  function draw(g,open,tail,power) {
    const t=clamp(open), lag=clamp(tail), x=mix(145,125,t), y=mix(71,40,t);
    box(g,3,9,352,162,32,"#111330");
    box(g,3,5,352,155,31,gradient(g,30,155,282,0,"#342969","#0d2248","#101733"),"#6276ad",1.6);
    g.save();
    g.clip();
    for(let i=1;i<=31;i++) {
      const px=(i*103)%347+5, py=(i*47)%147+10;
      const r=1+i%4*.36;
      if(px<116||py<24||py>139) oval(g,px,py-5*t,r,r,null,"#a6f5ff5c",.85);
    }
    jelly(g,t,lag,power);
    text(g,"2 updates",x,y,22,paper,650,"left");
    g.save();
    g.translate(314,y);
    g.rotate(t*Math.PI);
    oval(g,0,0,17,17,"#97edff15","#91dcee64",1);
    path(g,"M-6 -2.5 L0 3 L6 -2.5",null,aqua,2.4);
    g.restore();
    if(t<.44) {
      g.globalAlpha=1-ease(t/.44);
      text(g,"Pull down to see",x,99-t*44,15,"#c8defb",450,"left");
      g.globalAlpha=1;
    }
    if(t>.22) {
      const h=83*ease((t-.22)/.78);
      g.beginPath();
      g.rect(120,63,211,h);
      g.clip();
      for(let i=0;i<2;i++) {
        const cy=86+34*i+(1-t)*9;
        line(g,125,cy-18,329,cy-18,"#739aca66",1);
        oval(g,131,cy,4.2,4.2,i?"#f5b5ff":aqua);
        text(g,news[i],145,cy,15,paper,500,"left");
      }
    }
    g.restore();
  }
  return {
    id:"night-jelly",width:358,height:170,initial:false,
    parameter:{name:"Glow",min:0,max:100,start:68,unit:"%"},
    normalize:Boolean,
    setup(io) {
      const reveal=io.track(+io.value,2.9,.86), fins=io.track(+io.value,1.95,.62);
      const button=io.control("button","2 updates",[3,5,352,155,31],{"aria-controls":"notices"});
      const panel=io.doc.createElement("ul");
      panel.id="notices";
      panel.className="vis";
      for(const message of news) {
        const li=io.doc.createElement("li");
        li.textContent=message;
        panel.append(li);
      }
      const fallback=io.doc.createElement("style");
      fallback.textContent="@media(forced-colors:active){.hit[aria-expanded=true]{height:36%!important}#notices{inset:38% 0 0;margin:0;padding:0;list-style:none;font:14px system-ui}}";
      io.root.append(panel,fallback);
      button.style.touchAction="pan-x";
      let y, distance, pulled;
      const drag=p=>{
        distance=p.y-y;
        pulled ||= Math.abs(distance)>=5;
        if (!pulled) return;
        const k=clamp(+io.value+distance/74);
        reveal.seek(k);
        fins.to(k);
      };
      io.bind(button,{
        start(p){y=p.y; distance=0; pulled=false;},
        move:drag,
        release(p){
          drag(p);
          io.commit(pulled?reveal.x>.5:!io.value);
        },
        cancel(){reveal.to(+io.value); fins.to(+io.value);},
        activate(){io.commit(!io.value,"activate");}
      });
      io.listen(button,"keydown",e=>{
        if(e.key==="Escape" && !e.defaultPrevented && io.value) {
          e.preventDefault();
          io.commit(false,"keyboard");
        }
      });
      return {
        sync(v,old,via) {
          button.setAttribute("aria-expanded",String(v));
          panel.hidden=!v;
          for(const track of [reveal,fins]) {
            if(via) track.to(+v);
            else track.seek(+v);
          }
        },
        draw(g){draw(g,reveal.x,fins.x,io.parameter);}
      };
    }
  };
});
