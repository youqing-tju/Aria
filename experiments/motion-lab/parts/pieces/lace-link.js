// Two lengths of woven tape. Close the seam to move both margins together.
AriaParts.install(function laceLink(kit) {
  "use strict";
  const { box, line, text, path, oval, mix, clamp, scale, gradient, ease }=kit;
  const ink="#472e39", thread="#b13739", oat="#fff0d0", plum="#762542";
  const face="Georgia,serif";
  const unpack=n=>({a:n%4,b:n<16?Math.floor(n/4):n-16,linked:n>=16});
  const pack=(a,b,linked)=>linked?16+a:a+b*4;
  const mm=n=>(n+1)*2;
  const centers=[87,281];

  function base(doc) {
    const c=doc.createElement("canvas");
    c.width=736;
    c.height=448;
    const g=c.getContext("2d");
    g.scale(2,2);
    box(g,5,8,358,212,29,"#381735");
    box(g,5,3,358,212,29,gradient(g,0,0,0,211,"#773649","#9e3e4d","#6d2b48"));
    g.save();
    g.clip();
    for(let i=-225;i<365;i+=4) {
      line(g,i,0,i+225,225,"#32082b30",1.4);
      line(g,i,225,i+225,0,"#fff8b916",1);
    }
    g.restore();
    g.setLineDash([3,4]);
    box(g,12,10,344,198,24,null,"#f8d79e",1.5);
    g.setLineDash([]);
    for(let j=0;j<2;j++) {
      const x=centers[j];
      box(g,x-63,22,126,124,13,"#4d2039");
      box(g,x-62,19,124,124,13,oat);
      g.setLineDash([2,3]);
      box(g,x-57,24,114,114,9,null,"#c8905d",1.4);
      g.setLineDash([]);
      text(g,j?"RIGHT":"LEFT",x,39,12,plum,800,"center","monospace");
      box(g,x-43,49,86,36,5,"#e0b786","#ac7856");
      box(g,x-41,51,82,32,4,"#ffecc6");
      for(let i=0;i<2;i++) {
        const xx=x+(i?27:-27);
        box(g,xx-24,91,48,41,10,"#c4895e");
        box(g,xx-24,89,48,40,10,"#ffdda2",ink,1.3);
        line(g,xx-7,109,xx+7,109,ink,2.7);
        if(i) line(g,xx,102,xx,116,ink,2.7);
      }
      for(let i=0;i<4;i++) {
        const xx=x+(j?-72:72), yy=39+28*i;
        oval(g,xx,yy,7.2,7.2,"#a46938","#5a2236",1.5);
        oval(g,xx,yy-1,6.4,6.4,"#f1c067","#fff1b9",.8);
        oval(g,xx,yy,3.6,3.6,"#531937");
      }
    }
    return c;
  }
  function numbers(g,x,t) {
    g.save();
    g.beginPath();
    g.rect(x-40,52,80,30);
    g.clip();
    for(let i=0;i<4;i++) {
      const y=66+(i-t)*31;
      text(g,String(mm(i)),x-10,y,25,ink,700,"center",face);
      text(g,"mm",x+14,y+3,12,plum,600);
      for(const d of [-1,1]) line(g,x+d*34,y,x+d*29,y,"#85584a",1.2);
    }
    g.restore();
  }
  function seam(g,t,slack) {
    // Each half remains attached to a brass eye. The central crossing is drawn last.
    for(let i=0;i<3;i++) {
      const p=ease((t*1.48-i*.24)), h=39+i*28;
      for(const sign of (i%2?[-1,1]:[1,-1])) {
        const x=184+sign*25;
        const u=mix(x-sign*6,184-sign*25,p);
        const y=h+mix(12,28,p);
        const sag=(1-p)*slack*.32;
        const strand=new Path2D();
        strand.moveTo(x,h);
        strand.quadraticCurveTo((x+u)*.5-sign*sag,(h+y)*.5+sag,u,y);
        path(g,strand,null,"#40142992",6.6);
        path(g,strand,null,sign>0?"#ffc783":"#fff1be",4.4);
        g.save();
        g.setLineDash([1.1,3.4]);
        path(g,strand,null,"#b3504299",1.8);
        g.restore();
      }
      if(p>.55) {
        const r=(p-.55)*4;
        oval(g,184,h+14,r+1.9,r+3,thread,"#ff8761",1);
        line(g,183,h+11,185,h+16,"#ffd592",1.3);
      }
    }
  }
  function draw(g,plate,l,r,t,slack,value) {
    g.drawImage(plate,0,0,368,224);
    numbers(g,87,l);
    numbers(g,281,r);
    const {a,b}=unpack(value);
    for(const [i,n] of [a,b].entries()) {
      if(n===0||n===3) box(g,centers[i]+(n===0?-27:27)-24,89,48,43,10,"#fff0d09e");
    }
    seam(g,clamp(t),slack);
    box(g,77,158,214,43,20,"#43152c");
    box(g,77,154,214,43,20,gradient(g,0,154,0,197,"#fff6da","#f4ce95"),"#f9e3b3",1.4);
    g.save();
    g.setLineDash([2,3]);
    box(g,82,159,204,33,16,null,"#bc7051",1.2);
    g.restore();
    const d=mix(12,5,clamp(t));
    for(const sign of [-1,1]) {
      oval(g,120+d*sign,176,8,5,null,plum,2.7);
    }
    text(g,"Link margins",201,176,18,ink,700,"center",face);
  }
  return {
    id:"lace-link",width:368,height:224,initial:9,
    parameter:{name:"Loose ends",min:8,max:40,start:26,unit:""},
    normalize:v=>Math.round(scale(v,0,19)),
    setup(io) {
      const plate=base(io.doc);
      const start=unpack(io.value);
      const left=io.track(start.a,4.2,.87), right=io.track(start.b,4.2,.87);
      const knot=io.track(+start.linked,2.15,.9), say=io.status();
      const toggle=io.control("button","Link margins",[76,151,216,51,23]);
      const flip=via=>{
        const {a,b,linked}=unpack(io.value);
        io.commit(pack(a,b,!linked),via);
      };
      io.bind(toggle,{release(){flip("pointer");},activate(){flip("activate");}});
      const controls=centers.flatMap((x,j)=>[-1,1].map(sign=>{
        const name=(sign<0?"Decrease ":"Increase ")+(j?"right":"left")+" margin";
        const el=io.control("button",name,[x+sign*27-26,87,52,47,11]);
        const change=via=>{
          const {a,b,linked}=unpack(io.value);
          const n=clamp((j?b:a)+sign,0,3);
          io.commit(pack(linked||!j?n:a,j?n:b,linked),via);
        };
        io.bind(el,{release(){change("pointer");},activate(){change("activate");}});
        return {el,j,sign};
      }));
      return {
        sync(v,old,via) {
          const {a,b,linked}=unpack(v);
          toggle.setAttribute("aria-pressed",String(linked));
          controls.forEach(({el,j,sign})=>{
            const n=j?b:a;
            el.setAttribute("aria-disabled",String(n===(sign<0?0:3)));
          });
          say("Left "+mm(a)+" mm, right "+mm(b)+" mm, "+(linked?"linked":"independent"));
          const mode=via?"to":"seek";
          left[mode](a);
          right[mode](b);
          knot[mode](+linked);
        },
        draw(g){draw(g,plate,left.x,right.x,knot.x,io.parameter,io.value);}
      };
    }
  };
});
