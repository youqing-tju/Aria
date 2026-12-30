// A finite reaction key. Two coaxial drops split and rejoin between notches.
AriaParts.install(function mercuryDrop(kit) {
  "use strict";
  const { box, clamp, scale, line, text, path, oval, gradient, radial }=kit;
  const ink="#211d37", light="#f2f2ff";
  const at=n=>53+82*n;
  const levels=["Off","One","Two","Three"];
  const glint="M0 -1 C.1 -.23 .22 -.1 1 0 C.22 .1 .1 .23 0 1 C-.1 .23 -.22 .1 -1 0 C-.22 -.1 -.1 -.23 0 -1Z";

  // The field falls monotonically above the rail. Solve the top half by bisection
  // and reflect it below the axis. A gap between two lobes stays transparent.
  function profile(a,b,volume) {
    const groups=[];
    let span;
    const r1=(28-volume*.17)**2, r2=28**2-r1;
    const lo=Math.floor(Math.min(a,b)-30), hi=Math.ceil(Math.max(a,b)+30);
    for(let x=lo;x<=hi;x+=.75) {
      const d1=(x-a)**2+.02, d2=(x-b)**2+.02;
      if(r1/d1+r2/d2<1) {
        span=null;
        continue;
      }
      let low=0, high=29;
      for(let i=0;i<9;i++) {
        const y=(high+low)/2, q=y*y;
        if(r1/(d1+q)+r2/(d2+q)>1) low=y;
        else high=y;
      }
      if(!span) groups.push(span=[]);
      span.push([x,low]);
    }
    return groups;
  }
  function ribbon(span,top,bottom) {
    const shape=new Path2D();
    for(const [x,r] of span) shape.lineTo(x,top*r);
    for(let i=span.length-1;i>=0;i--) shape.lineTo(span[i][0],bottom*span[i][1]);
    shape.closePath();
    return shape;
  }
  function silver(g,a,b,volume) {
    const chrome=gradient(g,0,-28,0,28,
      "#fffef7",[.13,"#afa7ff"],[.32,"#57539e"],[.45,"#343966"],
      [.51,"#fff9ed"],[.58,"#9afaff"],[.77,"#b29eee"],[.92,"#5a498d"],"#ffcdfd");
    for(const span of profile(a,b,volume)) {
      if(span.length<2) continue;
      const outline=ribbon(span,-1,1);
      g.save();
      g.translate(0,4);
      path(g,outline,"#0d0e2e");
      g.restore();
      path(g,outline,chrome,"#ffffffc4",1.1);
      path(g,ribbon(span,-.96,-.71),"#f1eeffc0");
      path(g,ribbon(span,-.1,.045),"#fffdfaab");
      path(g,ribbon(span,.72,.91),"#fcd4ff57");
      g.save();
      g.clip(outline);
      const x=span[0][0]+(span.at(-1)[0]-span[0][0])*.35;
      oval(g,x,-15,13,9,radial(g,x,-15,13,"#fff","#fff9","#ffffff00"));
      oval(g,x-2,-16,5,2.4,"#fff");
      g.restore();
    }
  }
  function spark(g,x,y,r,ink) {
    g.save();
    g.translate(x,y);
    g.scale(r,r);
    path(g,glint,ink);
    g.restore();
  }
  function draw(g,a,b,value,volume) {
    box(g,4,11,344,152,33,ink);
    box(g,4,4,344,152,33,gradient(g,40,0,355,173,"#ecefff","#c9c7ff","#dfa6e7"),ink,2);
    box(g,8,8,336,141,29,null,"#ffffffb8",1.5);
    text(g,"Boost",28,33,20,ink,800,"left");
    for(let i=0;i<3;i++) spark(g,114+20*i,33,i<value?10:5,i<value?"#603994":"#8674ac");
    text(g,value?value+" / 3":"Off",320,33,17,ink,750,"right");
    box(g,16,52,320,79,34,"#faf7ff");
    box(g,16,49,320,79,34,gradient(g,0,49,0,128,"#131326","#37315d","#242037"),ink,1.5);
    line(g,at(0),88,at(3),88,"#a89dd34d",2);
    for(let i=0;i<4;i++) {
      const x=at(i);
      oval(g,x,88,13,13,"#1d1a35","#676291",1.4);
      if(i) spark(g,x,88,7,i<=value?"#a7ffea":"#9282c3");
      else line(g,x-4,88,x+4,88,light,1.8);
      line(g,x-7,141,x+7,141,i===value?ink:"#9c83bb",i===value?4:2);
    }
    g.translate(0,88);
    silver(g,at(a),at(b),volume);
    spark(g,at(a)+14,-16,6,light);
  }
  return {
    id:"mercury-drop",width:352,height:168,initial:0,
    parameter:{name:"Satellite size",min:5,max:50,start:26,unit:""},
    normalize:v=>Math.round(scale(v,0,3)),
    setup(io) {
      const lead=io.track(io.value,5.1,.79), lag=io.track(io.value,1.29,.88);
      const announce=io.status();
      const button=io.control("button","Boost",[4,4,344,153,33],
        {"aria-description":"Press to cycle between off and three. Left and right arrows change by one."});
      button.style.touchAction="pan-y";
      let moving=false;
      const position=p=>clamp((p.x-at(0))/82,0,3);
      const propose=p=>{
        moving ||= Math.abs(p.dx)>5;
        if(!moving) return;
        lead.seek(position(p));
        lag.to(lead.x);
      };
      const cycle=()=> (io.value+1)%4;
      io.bind(button,{
        start(){moving=false;},
        move:propose,
        release(p){propose(p);io.commit(moving?lead.x:cycle());},
        cancel(){lead.to(io.value);lag.to(io.value);},
        activate(){io.commit(cycle(),"activate");}
      });
      io.listen(button,"keydown",e=>{
        const keys={ArrowLeft:io.value-1,ArrowRight:io.value+1,Home:0,End:3};
        if(!Object.hasOwn(keys,e.key)||io.dragging) return;
        e.preventDefault();
        io.commit(keys[e.key],"keyboard");
      });
      return {
        sync(v,old,via) {
          const method=via?"to":"seek";
          lead[method](v);
          lag[method](v);
          announce("Boost "+levels[v]);
        },
        draw(g){draw(g,clamp(lead.x,-.09,3.09),clamp(lag.x,-.09,3.09),io.dragging&&moving?Math.round(lead.x):io.value,io.parameter);}
      };
    }
  };
});
