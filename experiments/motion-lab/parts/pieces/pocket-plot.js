// Three independent checks feed one garden. Pixel clusters change on a fixed grid.
AriaParts.install(function pocketPlot(kit) {
  "use strict";
  const { box, line, text, clamp, scale, ease, tau } = kit;
  const night="#22294b", cream="#fff3b3", mint="#86c29b";
  const labels=["Sunlight","Water","Compost"];
  const bits=mask=>labels.map((_,i)=>+(!!(mask & (1<<i))));
  const mono="'Courier New',monospace";

  function garden(g, axes, n) {
    const [sun,water,soil]=axes.map(t=>clamp(t.x));
    const sway=axes.reduce((a,c)=>a+clamp(c.v,-7,7),0)/5;
    const px=(x,y,w,h,c)=>{
      g.fillStyle=c;
      g.fillRect(Math.round(x),Math.round(y),w,h);
    };
    const star=(x,y,c)=>{
      px(x,y-1,1,3,c);
      px(x-1,y,3,1,c);
    };
    const orb=(x,y,r,col)=>{
      for(let k=-r;k<=r;k++) {
        const d=Math.floor(Math.sqrt(r*r-k*k));
        px(x-d,y+k,d*2+1,1,col);
      }
    };
    g.save();
    g.translate(18,19);
    g.scale(4,4);
    g.beginPath();
    g.rect(0,0,39,38);
    g.clip();
    for(let i=0;i<4;i++) {
      const dark=["#38477e","#5764a4","#8988ba","#c696b6"];
      const light=["#7cccd0","#96ded3","#ace6cb","#e9eeb1"];
      px(0,i*6,39,7,dark[i]);
      g.globalAlpha=sun;
      px(0,i*6,39,7,light[i]);
      g.globalAlpha=1;
    }
    g.globalAlpha=1-sun;
    star(18,6,"#ffeebc");
    star(5,13,cream);
    star(32,10,cream);
    orb(30+sun*9,5+sun*8,3,"#fff6cc");
    orb(31+sun*9,4+sun*8,2,"#38477e");
    g.globalAlpha=sun;
    const xSun=7+sun*2,ySun=15-sun*9;
    orb(xSun,ySun,5,"#f5d674");
    orb(xSun,ySun,4,"#fff09a");
    px(xSun-2,ySun-2,3,1,"#fffae1");
    if (sun>.63) for(let i=0;i<8;i++) px(xSun+7*Math.cos(tau*i/8),ySun+7*Math.sin(tau*i/8),1,1,cream);
    g.globalAlpha=1;
    px(22+sun*4,7,8,2,"#ffefd4");
    px(25+sun*4,6,4,2,"#ffefd4");
    px(32+sun*4,8,5,1,"#ffefd4");
    for(let i=0;i<39;i++) {
      const h=16+Math.round(4*Math.sin(.4*i)+6*Math.sin(.13*i));
      px(i,h,1,25,sun>.5?"#649e8c":"#555383");
      px(i,22+Math.round(1.6*Math.sin(.45*i)),1,10,"#34756b");
    }
    px(0,25,39,13,"#549563");
    px(0,26,39,2,"#9ac665");
    for(let i=0;i<26;i++) px((i*7)%39,28+(i*17)%10,2,1,"#3c7755");
    const rise=Math.round(4*water);
    if(rise) {
      px(0,38-rise,39,rise,"#5aadc2");
      px(0,38-rise,39,1,"#9dece4");
      for(let k=0;k<6;k++) px((9*k+3)%39,39-rise+k%2,3,1,"#d4f9d0");
    }
    if(Math.abs(axes[1].v)>.35) for(let i=0;i<9;i++) {
      px(1+(i*19)%38, (i*17+water*28)%27,1,2,"#ecffff");
    }
    const height=Math.round(4+water*6+soil*4);
    const tip=Math.round(19+sway);
    px(18,23-height,3,height+2,night);
    px(19,23-height,1,height+2,"#badf72");
    for(const side of [-1,1]) {
      const x=19+side*4, y=20-(side>0?soil:water)*3;
      const r=2+Math.round((side>0?soil:water)*1.4);
      orb(x,y,r,night);
      orb(x,y,r-1,"#7ece72");
      px(x+(side<0?0:-1),y-1,2,1,"#e0f38d");
      px(x+(side<0?2:-4),y+1,3,1,"#283646");
    }
    const t=23-height;
    const flowering=ease(Math.min(sun,water,soil));
    if(flowering>0) {
      for(let i=0;i<n;i++) {
        const a=tau*i/n+.44*(1-flowering);
        const x=tip+5*flowering*Math.cos(a),y=t+5*flowering*Math.sin(a);
        orb(x,y,Math.round(3*flowering),night);
        orb(x,y,Math.round(2*flowering),i%2?"#ff8381":"#ffb89b");
      }
    }
    orb(tip,t,3,night);
    orb(tip,t,2,flowering>.5?"#ffe36b":"#ace471");
    px(tip-1,t-1,1,1,cream);
    px(12,24,15,9,night);
    px(13,25,13,7,soil>.5?"#e27b4a":"#bc7568");
    px(10,23,19,4,night);
    px(11,24,17,2,"#ffac6c");
    px(12,24,5,1,"#ffe1ac");
    px(24,27,2,5,"#a95446");
    for(const x of [16,22]) px(x,28,1,2,night);
    px(18,30,3,1,night);
    if(flowering>.7) {
      px(17,29,1,1,night);
      px(21,29,1,1,night);
      star(7,19,cream);
      star(31,16,cream);
    }
    g.restore();
  }
  function paint(g,axes,mask,n) {
    box(g,3,6,346,194,17,"#202b3c");
    box(g,3,3,346,190,17,mint,night,3);
    box(g,7,7,338,181,13,"#c5eeae","#f0ffcb",2);
    box(g,13,14,166,162,4,"#59796c",night,3);
    garden(g,axes,n);
    const count=bits(mask).reduce((a,b)=>a+b,0);
    text(g,"CARE",195,26,14,night,800,"left",mono);
    for(let i=0;i<3;i++) box(g,268+22*i,20,17,10,2,i<count?"#397359":"#a4c88b",night,2);
    for(let i=0;i<3;i++) {
      const fill=(mask & (1<<i))!==0;
      const u=clamp(axes[i].x);
      const y=42+46*i+2*u;
      box(g,193,y+3,141,37,6,night);
      box(g,193,y,141,37,6,fill?"#ffeb94":"#f0ffd2",night,2.5);
      box(g,205,y+10,17,17,1,fill?night:"#fffef2",night,2);
      if(u>.02) {
        const steps=[[0,0],[1,1],[2,2],[3,1],[4,0],[5,-1],[6,-2]];
        for(const [x,v] of steps.slice(0,Math.ceil(steps.length*u))) {
          box(g,207+x*2,y+17+v*2,3,3,0,fill?cream:night);
        }
      }
      text(g,labels[i],234,y+19,15,night,700,"left",mono);
    }
    line(g,31,182,106,182,"#729f80",2);
    for(let i=0;i<4;i++) line(g,140+9*i,184,143+9*i,180,night,2);
  }

  return {
    id:"pocket-plot",width:352,height:204,initial:1,
    parameter:{name:"Petals",min:4,max:9,start:7,unit:""},
    normalize:v=>Math.round(scale(v,0,7)),
    setup(io) {
      const axes=bits(io.value).map(x=>io.track(x,2.65,.77));
      const announce=io.status();
      const checks=labels.map((label,i)=>{
        const el=io.control("button",label,[190,40+46*i,148,43,6],{role:"checkbox"});
        io.listen(el,"click",e=>io.commit(io.value^(1<<i),e.detail?"pointer":"activate"));
        return el;
      });
      return {
        sync(mask,old,via) {
          const state=bits(mask);
          state.forEach((bit,i)=>{
            checks[i].setAttribute("aria-checked",String(!!bit));
            checks[i].textContent=(bit?"✓ ":"")+labels[i];
            if(via) axes[i].to(bit);
            else axes[i].seek(bit);
          });
          announce(state.reduce((a,b)=>a+b,0)+" of 3 care tasks done");
        },
        draw(g) { paint(g,axes,io.value,Math.round(io.parameter)); }
      };
    }
  };
});
