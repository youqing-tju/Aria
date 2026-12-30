// A reversible radio preview. Only a chosen feeling changes the group value.
AriaParts.install(function woolMeter(kit) {
  "use strict";
  const { box, oval, path, line, text, gradient, radial, scale, clamp, mix, ease, tau }=kit;
  const ink="#4f3340",seam="#ad6157",milk="#fff3d3",ground="#d9bbce";
  const names=["Low","Meh","Okay","Good","Great"];
  const wool=["#a5c0d1","#b9b8df","#efd293","#a7d7c0","#f9a3a0"];
  function stitch(g,start,end,rx,ry,color,count) {
    for(let i=0;i<count;i++) {
      const a=mix(start,end,(i+.22)/count),b=mix(start,end,(i+.72)/count);
      line(g,Math.cos(a)*rx,Math.sin(a)*ry,Math.cos(b)*rx,Math.sin(b)*ry,color,1.5);
    }
  }
  function ear(g,side,v,bounce) {
    g.save();
    g.translate(32*side,-26);
    g.rotate(side*(1.64-1.24*v+bounce*.29));
    oval(g,0,-15,19,31,"#9f686270");
    oval(g,0,-19,18,32,gradient(g,-20,-20,20,-16,"#e19673","#ffc699","#d48364"),seam,1.6);
    oval(g,0,-22,10,20,"#da786d");
    g.translate(0,-19);
    stitch(g,0,tau,14,28,milk,21);
    g.restore();
  }
  function puff(g,level,ears,kick,fuzz) {
    g.save();
    g.translate(104,93-6*clamp(kick,-.52,1));
    g.rotate((level-.5)*.12);
    const k=clamp(kick,-.52,1);
    g.scale(1-.08*k,1+.09*k);
    ear(g,-1,ears,k);
    ear(g,1,ears,k*.72);
    oval(g,0,4,65,47,"#88615f5c");
    oval(g,0,0,65,47,radial(g,-5,-24,78,"#fff4cb","#ffce94","#ec9d79"),seam,1.3);
    for(let i=0;i<64;i++) {
      const a=tau*i/64,x=Math.cos(a)*63,y=Math.sin(a)*46;
      oval(g,x,y,3+fuzz*(.5+.5*Math.cos(7*i)),3.4,i%2?"#ffd29c":"#ffcb91");
    }
    stitch(g,0,tau,58,41,"#b56554",42);
    for(let i=0;i<54;i++) {
      const a=2.4*i,u=Math.sqrt(i/54);
      const x=51*Math.cos(a)*u,y=37*Math.sin(a)*u;
      line(g,x-1,y,x+1.3,y-1,i%2?"#e8916866":"#fffbe490",1.15);
    }
    for(const s of [-1,1]) {
      const x=26*s;
      oval(g,33*s,12,10,5+2*level,"#f69079");
      const smile=ease((level-.59)/.41);
      if(smile<.985) {
        oval(g,x,-4,4.6,6.6*(1-smile),ink);
        if(smile<.4)oval(g,x-1,-6,1.3,1.3,milk);
      }
      if(smile>.02) {
        const eye=new Path2D();
        eye.moveTo(x-7,-3);eye.quadraticCurveTo(x,-3-13*smile,x+7,-3);
        path(g,eye,null,ink,3.5*smile);
      }
      const lift=(1-level)*8;
      line(g,x+7*s,-18+lift*.3,x-5*s,-16-lift,"#965043",2.3);
    }
    oval(g,0,9,18,13,milk);
    path(g,"M-5 4Q0 1 5 4Q1 12 -2 8Z",ink);
    line(g,0,8,0,12,ink,1.7);
    const lips=new Path2D();
    lips.moveTo(-9,17-8*level);
    lips.quadraticCurveTo(-4,8+18*level,0,12);
    lips.quadraticCurveTo(4,8+18*level,9,17-8*level);
    path(g,lips,null,ink,2.3);
    if(level<.24) {
      g.save();g.translate(29,11);g.scale(1-level*4,1-level*4);
      path(g,"M0 -6Q10 6 0 7Q-8 6 0 -6Z","#81b3d1",ink,1.2);g.restore();
    }
    g.restore();
  }
  function paint(g,feel,ears,kick,want,fuzz) {
    box(g,5,8,368,211,31,"#80556b");
    box(g,4,3,369,210,31,gradient(g,35,12,235,204,"#edd4db",ground,"#b996bc"),"#66465b",1.8);
    for(let i=0;i<185;i++){
      const x=18+i*79%341,y=17+i*i*31%187;
      line(g,x,y,x+2,y+1,i%2?"#875f7c33":"#fff9dd66",1.6);
    }
    g.save();
    g.setLineDash([4,5]);
    box(g,11,10,355,196,25,null,"#fff2dd",1.6);
    g.restore();
    puff(g,clamp(feel/4),clamp(ears/4,-.05,1.06),kick,fuzz);
    box(g,196,39,143,92,21,"#ab8094");
    box(g,195,35,143,92,21,milk,"#946271",1.7);
    text(g,"M O O D",267,56,13,"#804651",800,"center","monospace");
    text(g,names[want],267,85,27,ink,700,"center","Georgia,serif");
    for(let i=0;i<5;i++) {
      const r=3.7+2.5*ease(1-Math.abs(i-feel));
      oval(g,227+i*20,108,r,r,wool[i],ink,1.1);
    }
    for(let i=0;i<5;i++) {
      const x=22+i*68,lift=ease(1-Math.abs(i-feel)),y=159-10*lift;
      box(g,x,163,61,36,14,"#86546d");
      box(g,x,y,61,35+6*lift,14,wool[i],ink,i===want?2.6:1.2);
      line(g,x+13,y+4,x+47,y+4,"#fff9eab8",1.6);
      text(g,names[i],x+30.5,y+19,15,"#402537",760);
      if(i===want)line(g,x+21,y+32,x+40,y+32,ink,2.4);
    }
  }
  return {
    id:"wool-meter",width:378,height:224,initial:2,
    parameter:{name:"Fleece",min:0,max:5,start:3,unit:"px"},
    normalize:v=>Math.round(scale(v,0,4)),
    setup(io) {
      const group=io.doc.createElement("div");
      group.setAttribute("role","radiogroup");
      group.setAttribute("aria-label","Mood");
      const css=io.doc.createElement("style");
      css.textContent="@media(forced-colors:active){[aria-checked=true]{border:4px double ButtonText;text-decoration:underline}.hit{font-size:11px}}";
      io.root.append(group,css);
      const face=io.track(io.value,3.35,.9),ears=io.track(io.value,2.21,.59),hop=io.track(0,3,.57);
      let target=io.value;
      const show=i=>{
        if(target===i)return;
        target=i;face.to(i);ears.to(i);hop.kick(clamp(29-hop.v,0,29));
      };
      const index=p=>p.x>=18&&p.x<358&&p.y>=141&&p.y<=209 ? Math.floor((p.x-18)/68):-1;
      const cancel=()=>{show(io.value);buttons[io.value].focus({preventScroll:true});};
      const choose=(i,via)=>{
        io.commit(i,via);
        buttons[i].focus({preventScroll:true});
      };
      const buttons=names.map((name,i)=>{
        const el=io.control("button",name,[19+i*68,145,66,58,12],{role:"radio"},group);
        el.style.touchAction="pan-y";
        io.bind(el,{
          outside:true,
          start(){show(i);},
          move(p){const j=index(p);show(j<0?io.value:j);},
          release(p){const j=index(p);if(j<0)cancel();else choose(j,"pointer");},
          cancel,activate(){choose(i,"activate");}
        });
        io.listen(el,"keydown",e=>{
          const keys={ArrowLeft:(i+4)%5,ArrowUp:(i+4)%5,ArrowRight:(i+1)%5,ArrowDown:(i+1)%5,Home:0,End:4};
          if(io.dragging||!Object.hasOwn(keys,e.key))return;
          e.preventDefault();choose(keys[e.key],"keyboard");
        });
        return el;
      });
      return {
        sync(n,old,via) {
          if(via)show(n);else {target=n;face.seek(n);ears.seek(n);hop.seek(0);}
          buttons.forEach((b,i)=>{b.setAttribute("aria-checked",String(n===i));b.tabIndex=i===n?0:-1;});
        },
        draw(g){paint(g,face.x,ears.x,hop.x,target,io.parameter);}
      };
    }
  };
});
