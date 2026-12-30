// Album covers keep their identity as a narrow index becomes a contact sheet.
AriaParts.install(function bauhausBox(kit) {
  "use strict";
  const { box, path, line, text, oval, mix, clamp, scale, ease }=kit;
  const ink="#181a21", cream="#f7f0dd", red="#d83328", blue="#234ab4", gold="#f5bb18";
  const names=["Orbit","Flight","Stairs","Echo"];
  const paper=[red,blue,gold,ink], pigment=[ink,cream,ink,gold];
  const list=i=>[14,64+i*43,332,40];
  const grid=i=>[14+i%2*168,64+Math.floor(i/2)*86,164,83];
  function bounds(i,t,arc) {
    const a=list(i), b=grid(i);
    // Resolve horizontal separation before using the entire row height.
    const across=ease(t*2), up=ease(t*2-1);
    const r=a.map((v,j)=>mix(v,b[j],j%2?up:across));
    const inset=4*t*(1-t)*arc;
    r[0]+=inset;
    r[2]-=2*inset;
    return r;
  }
  function mark(g,i,x,y,size,phase) {
    g.save();
    g.translate(x,y);
    g.scale(size/32,size/32);
    const c=pigment[i];
    if(i===0) {
      g.rotate(phase*Math.PI/2);
      oval(g,0,0,14,14,cream);
      oval(g,-4,2,9,9,c);
      oval(g,8,-5,4,4,blue);
    } else if(i===1) {
      g.rotate(-phase*Math.PI/2);
      path(g,"M-14 -13 H12 L-14 13Z",gold);
      path(g,"M14 13 H-10 L14 -11Z",c);
      oval(g,-6,-6,3.7,3.7,ink);
    } else if(i===2) {
      for(let j=0;j<3;j++) {
        const h=10+j*8;
        box(g,-14+j*10,13-h,8,h,0,j===2?red:c);
      }
      line(g,-13,-3,-3,-13,blue,2.8);
    } else {
      g.rotate(-.5*phase);
      for(let j=0;j<3;j++) {
        const p=new Path2D();
        p.arc(j*6-6,0,11,-Math.PI*.5,Math.PI*.5);
        path(g,p,null,[red,c,cream][j],3.6);
      }
    }
    g.restore();
  }
  function tile(g,i,rect,t,amount) {
    const [x,y,w,h]=rect;
    g.save();
    g.translate(x,y);
    box(g,0,0,w,h,0,cream);
    box(g,0,0,w,h,0,paper[i]);
    g.clip();
    const grow=ease(t*2-1);
    mark(g,i,mix(22,38,grow),h/2,mix(30,64,grow),t);
    text(g,names[i],mix(49,78,grow),h*.5,17,i===2?ink:cream,750,"left");
    if(t<.31) {
      g.globalAlpha=1-ease((t-.02)/.29);
      text(g,"0"+(i+1),w-43,h/2,14,i===2?ink:cream,700,"right","monospace");
    }
    g.globalAlpha=1;
    if(amount>0) {
      const x=w-17, cy=mix(h/2,15,t);
      oval(g,x,cy,9*amount,9*amount,cream);
      if(amount>.4) path(g,"M"+(x-4)+" "+cy+" l3 3 l5 -6",null,ink,2);
      box(g,3,3,w-6,h-6,0,null,cream,1.8*amount);
    }
    g.restore();
  }
  function header(g,active) {
    box(g,5,7,350,235,8,ink);
    box(g,5,3,350,235,8,cream,ink,2);
    oval(g,26,32,10,10,red);
    path(g,"M40 42 L51 21 L62 42Z",blue);
    box(g,66,22,20,20,0,gold);
    text(g,"Forms",98,32,23,ink,850,"left");
    box(g,214,12,132,41,4,active?ink:cream,ink,1.8);
    const c=active?cream:ink;
    for(let i=0;i<4;i++) box(g,227+i%2*10,24+Math.floor(i/2)*10,8,8,0,c);
    text(g,"Grid view",292,33,15,c,700);
  }
  return {
    id:"bauhaus-box",width:360,height:246,initial:0,
    parameter:{name:"Inset",min:0,max:12,start:6,unit:"px"},
    normalize:v=>Math.round(scale(v,0,7)),
    setup(io) {
      const mode=io.control("button","Grid view",[212,9,136,47,6]);
      const toggle=via=>io.commit(io.value^4,via);
      io.bind(mode,{release(){toggle("pointer");},activate(){toggle("activate");}});
      const say=io.status();
      const faces=names.map((name,i)=>{
        const button=io.control("button",name,list(i));
        const pick=via=>io.commit((io.value&4)+i,via);
        io.bind(button,{release(){pick("pointer");},activate(){pick("activate");}});
        io.listen(button,"keydown",e=>{
          const k=e.key;
          const row=io.value>=4?2:1;
          const jump={ArrowLeft:-1,ArrowRight:1,ArrowDown:row,ArrowUp:-row};
          if(!Object.hasOwn(jump,k)||io.dragging) return;
          e.preventDefault();
          const j=(i+jump[k]+4)%4;
          faces[j].button.focus({preventScroll:true});
          io.commit((io.value&4)+j,"keyboard");
        });
        return {button,layout:io.track(0,2.45-Math.floor(i/2)*.31,.89),check:io.track(0,4.5,.73)};
      });
      return {
        sync(v,old,via) {
          const name=via?"to":"seek", tiled=v>=4;
          mode.setAttribute("aria-pressed",String(tiled));
          faces.forEach(({button,layout,check},i)=>{
            button.setAttribute("aria-pressed",String(v%4===i));
            layout[name](+tiled);
            check[name](+(v%4===i));
          });
          say(names[v%4]+" selected in "+(tiled?"grid":"list")+" view");
        },
        draw(g) {
          header(g,io.value>=4);
          faces.forEach(({button,layout,check},i)=>{
            const t=clamp(layout.x), r=bounds(i,t,io.parameter);
            io.place(button,[...r,1]);
            tile(g,i,r,t,clamp(check.x));
          });
        }
      };
    }
  };
});
