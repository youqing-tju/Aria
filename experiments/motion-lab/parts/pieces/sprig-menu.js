// A small menu with two entry paths. Press and slide, or open first and choose.
AriaParts.install(function sprigMenu(kit) {
  "use strict";
  const { oval, box, path, line, text, gradient, mix, clamp, tau, ease, scale }=kit;
  const labels=["Note","Pin","Timer"], points=[[65,100],[180,54],[295,100]];
  const inks=["#85cbe2","#ffc251","#ff9486"];
  const leaf="#225644", cream="#fff6d8", ink="#1d4035", moss="#629458";
  const grip=[114,163,132,69,27];
  const target=i=>[points[i][0]-50,points[i][1]-45,100,90,38];
  function pick(p) {
    return points.findIndex(([x,y])=>Math.hypot(x-p.x,y-p.y)<51);
  }
  function blade(g,x,y,turn,s,color) {
    g.save();
    g.translate(x,y);
    g.rotate(turn);
    g.scale(s,s);
    path(g,"M0 0Q-27 -19 -5 -45Q16 -29 0 0Z",color,leaf,1.4);
    // A tapered vein narrows into the leaf, including on the smallest buds.
    path(g,"M0 0Q-9 -19 -5 -35Q-6 -19 0 0Z",leaf);
    g.restore();
  }
  function icon(g,i) {
    if(i===0) {
      box(g,-9,-11,18,22,2,cream,ink,2);
      for(const y of [-5,0,5]) line(g,-4,y,y===5?0:5,y,ink,1.7);
    } else if(i===1) {
      path(g,"M-9 -10H9L6 -6V0L10 4H-10L-6 0V-6Z",ink);
      line(g,0,3,0,12,ink,2.3);
    } else {
      oval(g,0,1,10,10,cream,ink,2.6);
      line(g,-3,-12,3,-12,ink,2.4);
      path(g,"M0 -5V1L5 3",null,ink,1.8);
    }
  }
  function flower(g,i,t,highlight,selected,curve) {
    const x=mix(130+i*50,points[i][0],t),y=mix(118+(i%2?-26:0),points[i][1],t);
    const bend=(i-1)*curve;
    const stalk=new Path2D();
    stalk.moveTo(180,192);
    stalk.quadraticCurveTo(180+bend,126-10*t,x,y);
    path(g,stalk,null,leaf,5.1);
    path(g,stalk,null,"#89b864",2.2);
    if(i!==1) blade(g,170+(i-1)*(23+t*17),154-t*13,(i-1)*1.18,1.1,moss);
    g.save();
    g.translate(x,y);
    g.rotate((1-t)*(i-1)*.48);
    const size=.37+.62*t+(highlight ? .075 : 0);
    g.scale(size,size);
    for(let j=0;j<7;j++) {
      g.rotate(tau/7);
      oval(g,0,-25,19,18,inks[i]);
      oval(g,-5,-34,4,2,"#fff7d977");
    }
    oval(g,0,0,31,31,highlight?cream:inks[i],highlight||selected?ink:"#fff6da95",highlight?3.8:1.6);
    if(t<.4) {
      oval(g,0,0,14,14,selected?ink:cream);
    } else {
      g.globalAlpha=ease((t-.4)/.4);
      g.translate(0,-10);
      icon(g,i);
      text(g,labels[i],0,23,15,ink,750);
    }
    g.restore();
  }
  function draw(g,tracks,v,active,hot,bend) {
    box(g,3,3,354,231,33,gradient(g,0,0,230,230,"#fffbdc","#fcf1c7","#e0e8af"),"#747b48",1.7);
    g.save();
    g.clip();
    for(let j=0;j<45;j++) {
      const r=1+(j%4)*.18;
      oval(g,10+j*79%344,12+j*23%224,r,r,"#bdaa6255");
    }
    for(const sign of [-1,1]) {
      for(let i=0;i<5;i++) {
        blade(g,180+sign*(168-17*i),240,-sign*(.45+.16*i),2.2-i*.24,i%2?"#aac37a":"#729854");
      }
    }
    const h=clamp(tracks[1].x,0,1.08);
    if(h<.44) {
      g.globalAlpha=1-ease(h/.44);
      text(g,"Quick tools",180,42,25,ink,700,"center","Georgia,serif");
      g.globalAlpha=1;
    }
    tracks.forEach((a,i)=>flower(g,i,clamp(a.x,0,1.08),active&&hot===i,v===i,bend));
    box(g,119,175,122,55,23,"#732e21");
    box(g,118,168,124,56,23,gradient(g,114,163,229,210,"#ca6539","#892d22"),ink,2.4);
    oval(g,149,196,17,17,cream);
    text(g,labels[v],200,196,16,"#fffce1",750);
    g.translate(149,196);
    g.rotate(h*Math.PI/4);
    line(g,-7,0,7,0,ink,2.6);
    line(g,0,-7,0,7,ink,2.6);
    g.restore();
  }
  return {
    id:"sprig-menu",width:360,height:238,initial:0,
    parameter:{name:"Stem bend",min:12,max:70,start:40,unit:"px"},
    normalize:v=>Math.round(scale(v,0,2)),
    setup(io) {
      const trigger=io.control("button","Quick tools",grip,{"aria-controls":"sprigs","aria-haspopup":"menu"});
      trigger.style.touchAction="none";
      const menu=io.doc.createElement("div");
      menu.id="sprigs";
      menu.setAttribute("role","menu");
      menu.setAttribute("aria-label","Tool");
      menu.setAttribute("aria-orientation","horizontal");
      io.root.append(menu);
      const tracks=labels.map((_,i)=>io.track(0,[2.55,3.12,2.29][i],.68));
      let open=false,hot=-1,wasOpen=false;
      const focus=b=>b.focus({preventScroll:true});
      const elements=labels.map((name,i)=>{
        const el=io.control("button",name,target(i),{role:"menuitemradio",tabindex:-1},menu);
        io.listen(el,"click",()=>{if(open) choose(i,"menu");});
        io.listen(el,"focus",()=>{hot=i;io.invalidate();});
        return el;
      });
      const say=io.status();
      function toggle(on,at=-1) {
        open=on;
        hot=on?at:-1;
        trigger.setAttribute("aria-expanded",String(on));
        menu.hidden=!on;
        for(const track of tracks) track.to(+on);
        if(on&&at>=0) focus(elements[at]);
        io.invalidate();
      }
      function choose(i,via) {
        focus(trigger);
        toggle(false);
        io.commit(i,via);
      }
      function close() {if(open) toggle(false);}
      io.bind(trigger,{
        outside:true,
        start(){wasOpen=open;toggle(true);},
        move(p){const next=pick(p);if(hot!==next) {hot=next;io.invalidate();}},
        release(p){
          const i=pick(p);
          if(i>=0) choose(i,"slide");
          else if(p.inside&&!wasOpen) toggle(true,io.value);
          else close();
        },
        cancel(){if(wasOpen) toggle(true,io.value);else close();},
        activate(){toggle(!open,io.value);}
      });
      io.listen(io.root,"keydown",e=>{
        if(e.defaultPrevented||io.dragging) return;
        const k=e.key;
        if(k==="Tab") {close();return;}
        if(k==="Escape"&&open) {
          focus(trigger);
          close();
        } else if(["ArrowRight","ArrowDown","ArrowLeft","ArrowUp"].includes(k)) {
          const step=k==="ArrowRight"||k==="ArrowDown"?1:-1;
          toggle(true,open?(hot+step+3)%3:step>0?0:2);
        } else if(open && (k==="Home"||k==="End")) focus(elements[k==="Home"?0:2]);
        else if(open && k.length===1&&/^[npt]$/i.test(k)) focus(elements[labels.findIndex(s=>s[0]===k.toUpperCase())]);
        else return;
        e.preventDefault();
      });
      for(const event of ["pointerdown","focusin"]) io.listen(io.doc,event,e=>{
        if(open&&!e.composedPath().includes(io.host)) close();
      },true);
      return {
        sync(v,old,via) {
          if(!via) {
            toggle(false);
            tracks.forEach(a=>a.seek(0));
          }
          elements.forEach((el,i)=>el.setAttribute("aria-checked",String(v===i)));
          say(labels[v]+" tool");
        },
        cancel:close,blur:close,suspend:close,
        draw(g){draw(g,tracks,io.value,open,hot,io.parameter);}
      };
    }
  };
});
