// The stationary foot carries four repairable sectors of a single glazed vessel.
AriaParts.install(function goldMend(kit) {
  "use strict";
  const {line,oval,path,text,box,gradient,clamp,ease,scale}=kit;
  const ink="#253932", clay="#fff3d5", brass="#e4b357";
  const serif="Georgia,serif";
  const bowl="M-86 -28 C-82 23 -53 57 0 57 S82 23 86 -28 C86 -48 -86 -48 -86 -28Z";
  const seams=[
    [[0,0],[-16,9],[-21,20],[-34,22],[-41,40],[-52,55],[-68,92]],
    [[0,0],[16,14],[26,11],[40,32],[50,35],[66,54],[75,92]],
    [[0,0],[23,-5],[36,1],[55,-11],[67,-7],[80,-14],[122,-16]],
    [[0,0],[-7,-11],[1,-22],[-12,-33],[-10,-46],[-15,-77]],
    [[0,0],[-14,-10],[-32,-7],[-47,-18],[-58,-12],[-73,-17],[-131,-21]]
  ];
  const corners=[[0,115],[130,105],[132,-89],[-129,-97],[-130,108]];
  const loose=[[0,0,0],[15,8,-.12],[13,-13,.13],[-13,-13,-.09],[-14,9,.14]];
  function split(i) {
    const points=[...seams[i],corners[i],...seams[(i+1)%5].slice().reverse()];
    const region=new Path2D();
    for(const [x,y] of points) region.lineTo(x,y);
    region.closePath();
    return region;
  }
  function glaze(doc) {
    const c=doc.createElement("canvas");
    c.width=400;
    c.height=292;
    const g=c.getContext("2d");
    g.scale(2,2);
    g.translate(100,68);
    const shape=new Path2D(bowl);
    path(g,shape,gradient(g,-85,-30,82,9,"#193536","#366662","#7bb39a","#3f7c70","#163d45"),ink,1.8);
    g.clip(shape);
    for(let i=0;i<256;i++) {
      const x=(i*103)%181-90,y=(i*73)%103-43;
      const r=.21+(i%7)*.09;
      oval(g,x,y,r,r,i%3?"#f9edbb43":"#0c202c70");
    }
    for(const y of [2,8,16]) {
      const arc=new Path2D();
      arc.moveTo(-86,y-17);
      arc.bezierCurveTo(-55,y+18,56,y+18,86,y-15);
      path(g,arc,null,"#123c407a",1.35);
    }
    path(g,"M-72 -10 C-74 -9 -55 25 -46 26 Q-54 14 -59 -8Z","#d3f9dd61");
    oval(g,0,-28,86,14.5,gradient(g,-73,-40,62,-15,"#07242d","#35615a","#17383d"),"#f9d799",2.2);
    path(g,"M-69 -26 C-55 -37 42 -39 63 -27",null,"#c2eac683",1.3);
    return c;
  }
  function gold(g,i,p) {
    if(!p) return;
    const route=seams[i], cut=new Path2D();
    cut.moveTo(0,0);
    const steps=p*(route.length-1);
    for(let j=1;j<route.length&&j<steps+1;j++) {
      const a=route[j-1], b=route[j], k=clamp(steps-j+1);
      cut.lineTo(a[0]+k*(b[0]-a[0]),a[1]+k*(b[1]-a[1]));
    }
    path(g,cut,null,"#674421",3.6);
    path(g,cut,null,gradient(g,-67,-12,60,25,brass,"#fff6a3","#c48836","#ffe68f"),2.6);
    path(g,cut,null,"#fff5bac2",.75);
  }
  function image(g,plate,regions,joins,spread) {
    g.save();
    g.translate(123,85);
    oval(g,3,69,85,11,gradient(g,-82,65,84,65,"#75301000","#59321f46","#75301000"));
    box(g,-33,45,66,20,5,gradient(g,-33,0,33,0,ink,"#6e9b76",ink),ink,1.2);
    line(g,-31,61,31,61,brass,1.6);
    for(let i=0;i<5;i++) {
      const p=i?1-ease(joins[i-1].x/.7):0;
      const [x,y,turn]=loose[i];
      g.save();
      g.translate(p*x*spread,p*y*spread);
      g.rotate(p*turn);
      g.clip(regions[i]);
      g.drawImage(plate,-100,-68,200,146);
      if(p>0) {
        g.clip(new Path2D(bowl));
        path(g,regions[i],null,"#ceac72",3.2);
      }
      g.restore();
    }
    g.clip(new Path2D(bowl));
    joins.forEach((t,i)=>gold(g,i+1,ease((t.x-.66)/.34)));
    gold(g,0,ease((joins[3].x-.79)/.21));
    g.restore();
  }
  function paint(g,plate,regions,joins,n,spread) {
    box(g,4,7,368,182,20,"#66452d");
    box(g,4,4,368,181,20,gradient(g,0,0,332,166,"#fff7df","#f2debd","#ebd2ad"),"#775335",1.35);
    image(g,plate,regions,joins,spread);
    text(g,n===4?"Restored":"Repair",299,32,21,ink,600,"center",serif);
    text(g,n+" / 4",299,57,15,ink,600);
    for(let i=0;i<4;i++) box(g,250+i*25,72,22,5,2,i<n?"#397264":"#c6a881");
    for(let i=0;i<2;i++) {
      const y=85+i*46, disabled=i?n===0:n===4;
      box(g,242,y,114,41,20,disabled?"#d1bf9e":i?clay:ink,disabled?"#a58a62":ink,1.2);
      text(g,i?"Back":"Mend",299,y+21,16,disabled?"#635948":i?ink:clay,650);
    }
  }
  return {
    id:"gold-mend",width:376,height:193,initial:1,
    parameter:{name:"Spread",min:45,max:125,start:91,unit:"%"},
    normalize:v=>Math.round(scale(v,0,4)),
    setup(io) {
      const plate=glaze(io.doc), regions=seams.map((_,i)=>split(i));
      const joins=seams.slice(1).map((_,i)=>io.track(+(i<io.value),2.05,.94));
      const progress=io.doc.createElement("progress");
      progress.className="vis";
      progress.max=4;
      progress.setAttribute("aria-label","Repairs");
      io.root.append(progress);
      const announce=io.status();
      const buttons=["Mend","Back"].map((name,i)=>{
        const b=io.control("button",name,[240,83+i*46,118,45,22]);
        const step=via=>io.commit(io.value+(i?-1:1),via);
        io.bind(b,{release(){step("pointer");},activate(){step("activate");}});
        return b;
      });
      return {
        sync(v,old,via) {
          buttons[0].setAttribute("aria-disabled",String(v===4));
          buttons[1].setAttribute("aria-disabled",String(v===0));
          progress.value=v;
          announce(v+" of 4 repairs");
          joins.forEach((t,i)=>t[via?"to":"seek"](+(i<v)));
        },
        draw(g){paint(g,plate,regions,joins,io.value,io.parameter/100);}
      };
    }
  };
});
