// The type label changes only while the index card is behind the wooden lip.
AriaParts.install(function fieldStack(kit) {
  "use strict";
  const { box, line, text, path, oval, gradient, clamp, ease, scale }=kit;
  const ink="#292f27", sheet="#fff2c8", olive="#315849", wine="#99462f";
  const main=["Now","Next","Later"], tasks=["Count finches","Chart the tide","Press a fern"];
  const place=["LOW MEADOW","NORTH INLET","FOREST PATH"];
  const time=["08:20","11:45","15:30"];
  const tone=["#e99069","#8ccbc5","#e9bf5c"];
  const serif="Georgia,serif";
  function specimen(g,i) {
    g.save();
    g.translate(274,47);
    oval(g,0,0,38,38,tone[i],ink,1.2);
    g.save();
    g.clip();
    if(i===0) {
      line(g,-43,26,49,14,ink,3);
      for(const x of [-7,5]) line(g,x,9,x+2,21,ink,2);
      path(g,"M-34 13L-27 8Q-16 8 -8 -9Q-2 -31 15 -23Q24 -21 20 -8Q25 9 8 13Q-3 17 -13 11L-31 19Z",sheet,ink,1.6);
      path(g,"M-23 10Q-11 -10 6 -5Q0 7 -23 10Z",olive,ink,1.4);
      path(g,"M20 -16L31 -11L20 -9Z",ink);
      oval(g,12,-15,2.6,2.6,ink);
    } else if(i===1) {
      oval(g,10,-17,10,10,sheet);
      path(g,"M-40 3L-13 -19L-3 -1L6 -9L28 8H-40Z",olive);
      for(let j=0;j<5;j++) {
        const y=-3+8*j;
        const d=new Path2D();
        d.moveTo(-40,y);
        for(let x=-40;x<40;x+=20) d.quadraticCurveTo(x+10,y+8,x+20,y);
        d.lineTo(50,50);
        d.lineTo(-40,50);
        path(g,d,j%2?olive:"#428480",sheet,1.8);
      }
    } else {
      g.rotate(.47);
      line(g,0,34,0,-31,olive,2.3);
      for(let j=0;j<6;j++) for(const sign of [-1,1]) {
        g.save();
        g.translate(0,21-j*8);
        g.scale(sign*(1-j*.11),1);
        path(g,"M0 0Q3 -14 24 -15Q17 -2 0 0Z",olive,ink,1);
        g.restore();
      }
    }
    g.restore();
    g.restore();
  }
  function label(g,i,t,angle) {
    const p=ease(t);
    g.save();
    g.translate(180,57+140*(1-p));
    g.rotate((i-1)*Math.sin(Math.PI*p)*angle*Math.PI/180);
    g.translate(-166,0);
    box(g,0,0,332,149,11,sheet,"#644633",2);
    for(let y=19;y<129;y+=23) line(g,7,y,322,y,"#9fb9a991",1);
    line(g,34,1,34,126,"#db9d82",1.45);
    for(const y of [27,71]) oval(g,16,y,5,5,"#573728","#d2b585",1.25);
    text(g,"0"+(i+1)+"  /  "+place[i],45,19,12,wine,750,"left","monospace");
    text(g,tasks[i],45,46,23,ink,700,"left",serif);
    text(g,time[i],46,77,16,olive,750,"left","monospace");
    specimen(g,i);
    g.restore();
  }
  function paint(g,slot,a,b,tab,sway) {
    box(g,8,33,344,173,13,"#5d3626",ink,2);
    for(let i=0;i<3;i++) {
      const t=ease(1-Math.abs(tab-i));
      const x=16+i*111,y=17-t*12;
      box(g,x,y,106,64,13,tone[i],ink,1.9);
      text(g,main[i],x+53,y+23,17,ink,750);
      if(t) line(g,x+53-14*t,y+37,x+53+14*t,y+37,ink,2.8);
    }
    box(g,9,55,342,124,9,"#855934",ink,1.9);
    box(g,18,61,324,85,9,"#edd4a1");
    box(g,21,65,318,89,8,"#eac189");
    // The stamped divider stays put as the loose record drops behind the rail.
    for(let i=0;i<2;i++) box(g,29+i*4,72+i*4,302-i*8,102,6,null,"#bb854f",1);
    for(let i=0;i<2;i++) {
      const x=109+i*142;
      line(g,x-52,114,x+50,114,"#be8e55",1);
      for(const sign of [-1,1]) for(let n=0;n<4;n++) {
        const a=x+sign*(n+1)*8;
        line(g,a,114,a-sign*7,106,"#be8e55",1.1);
        line(g,a,114,a-sign*7,122,"#be8e55",1.1);
      }
    }
    oval(g,180,114,29,29,null,"#b07747",1.5);
    oval(g,188,103,6,6,"#bb854f");
    path(g,"M156 123L172 103L188 123L195 114L203 123Z","#b07747");
    line(g,166,129,194,129,"#b07747",1.6);
    g.save();
    g.beginPath();
    g.rect(6,53,348,117);
    g.clip();
    label(g,slot<.5?a:b,clamp((Math.abs(slot-.5)-.02)/.48),sway);
    g.restore();
    box(g,4,156,352,58,10,"#573523",ink,2);
    box(g,4,154,352,54,9,gradient(g,0,154,0,208,"#c2854e","#a76339","#804127"),"#613621",2);
    for(let j=0;j<7;j++) {
      const grain=new Path2D(), y=160+j*7;
      grain.moveTo(14,y);
      grain.bezierCurveTo(132,y+9,198,y-8,344,y+2);
      grain.lineTo(344,y+3);
      grain.bezierCurveTo(198,y-6,132,y+10,14,y+.4);
      grain.closePath();
      path(g,grain,"#42241149");
    }
    box(g,85,165,190,33,3,"#59371e");
    box(g,85,162,190,33,3,gradient(g,100,162,246,184,"#c3933d","#ffefa9","#dda543"),ink);
    box(g,104,167,152,23,2,sheet,"#654423");
    text(g,"FIELD NOTES",180,179,14,ink,700,"center","monospace");
    for(const x of [94,266]) oval(g,x,179,3,3,"#83512c",ink,.8);
  }
  return {
    id:"field-stack",width:360,height:219,initial:0,
    parameter:{name:"Card swing",min:0,max:14,start:7,unit:"°"},
    normalize:v=>Math.round(scale(v,0,2)),
    setup(io) {
      const group=io.doc.createElement("div");
      group.setAttribute("role","tablist");
      group.setAttribute("aria-label","Task horizon");
      io.root.append(group);
      const slot=io.track(0,1.82,.94), tab=io.track(io.value,3.4,.85);
      let front=io.value, rear=io.value;
      function show(i,animate=true) {
        if(!animate) {
          front=rear=i;
          slot.seek(0);
          tab.seek(i);
          return;
        }
        tab.to(i);
        if(slot.x<.5) {
          if(i===front) slot.to(0);
          else {rear=i;slot.to(1);}
        } else if(i===rear) slot.to(1);
        else {front=i;slot.to(0);}
        io.invalidate();
      }
      const index=p=>clamp(Math.floor((p.x-13)/111),0,2);
      const inside=p=>p.x>=12&&p.x<=348&&p.y>=1&&p.y<=60;
      const panels=[];
      const tabs=main.map((name,i)=>{
        const panel=io.doc.createElement("div");
        panel.className="vis";
        panel.setAttribute("role","tabpanel");
        panel.id="card"+i;
        panel.setAttribute("aria-labelledby","tab"+i);
        panel.tabIndex=0;
        panel.textContent=tasks[i]+", "+place[i]+", "+time[i];
        io.root.append(panel);
        panels.push(panel);
        const b=io.control("button",name,[15+i*111,4,108,52,9],{role:"tab",id:"tab"+i,"aria-controls":panel.id},group);
        b.style.touchAction="pan-y";
        const go=(j,via)=>{
          io.commit(j,via);
          tabs[j].focus({preventScroll:true});
        };
        io.bind(b,{
          outside:true,
          start(){show(i);},
          move(p){show(inside(p)?index(p):io.value);},
          release(p){
            if(inside(p)) go(index(p),"pointer");
            else {show(io.value);tabs[io.value].focus({preventScroll:true});}
          },
          cancel(){show(io.value);tabs[io.value].focus({preventScroll:true});},
          activate(){go(i,"activate");}
        });
        io.listen(b,"keydown",e=>{
          const keys={ArrowLeft:(i+2)%3,ArrowRight:(i+1)%3,Home:0,End:2};
          if(!Object.hasOwn(keys,e.key)||io.dragging) return;
          e.preventDefault();
          go(keys[e.key],"keyboard");
        });
        return b;
      });
      const css=io.doc.createElement("style");
      css.textContent="[role=tabpanel]:focus-visible{inset:30% 6% auto;width:auto;height:auto;clip-path:none;background:Canvas;color:CanvasText;padding:12px;outline:2px solid #15589a}@media(forced-colors:active){.vis{inset:40% 8% auto}}";
      io.root.append(css);
      return {
        sync(v,old,via) {
          tabs.forEach((b,i)=>{
            b.setAttribute("aria-selected",String(i===v));
            b.tabIndex=i===v?0:-1;
            panels[i].hidden=i!==v;
          });
          show(v,!!via);
        },
        draw(g){paint(g,slot.x,front,rear,clamp(tab.x,0,2),io.parameter);}
      };
    }
  };
});
