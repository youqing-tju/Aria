// The stroke has a fixed hand. Scrubbing backwards unthreads the same marks.
AriaParts.install(function graphite(kit) {
  "use strict";
  const { path, line, oval, text, box, gradient, clamp, ease, mix }=kit;
  const ink="#25364c", blue="#1546ab", red="#c24036";
  const X=85, span=211;

  function pencil(g,x,y,angle,reverse) {
    g.save();
    g.translate(x,y);
    g.rotate(angle);
    g.scale(.92,.92);
    if(reverse) {
      g.translate(0,-7);
      box(g,-10,-6,44,19,4,"#ef9084",ink,1.4);
      box(g,16,-6,18,19,3,"#7d9acd",ink,1.4);
      path(g,"M-7 6H16V12H-7Q-10 10 -7 6","#cb5958");
      line(g,-5,-2,10,-2,"#fbdbbd",1.6);
      line(g,20,1,29,1,"#bed2eb",2);
    } else {
      path(g,"M0 0L17 -7H74Q78 -7 78 -3V3Q78 7 74 7H17Z","#fbcb4a",ink,1.5);
      path(g,"M17 1H63V6H17Z","#de863d");
      path(g,"M0 0L17 -7Q14 -4 18 -2L16 1L18 4L17 7Z","#fae2ae",ink,1);
      path(g,"M0 0L7 -2L7 2Z",ink);
      line(g,21,-3,62,-3,"#fff5a8",1.8);
      box(g,65,-7,13,14,3,"#de695d",ink,1);
      box(g,59,-8,9,16,1.5,"#c0cbce",ink,1);
      line(g,62,-6,62,6,ink,.7);
    }
    g.restore();
  }

  function sheet(g) {
    const outline="M16 38L347 34L349 133L342 130L336 136L329 131L321 136L313 131L305 136L298 132L286 135L278 130L267 134L259 131L249 136L241 131L230 137L217 134L210 137L200 134L188 137L177 133L161 137L149 135L141 138L124 135L112 138L94 135L86 138L76 134L62 138L47 134L37 138L30 134L19 138Z";
    g.save();
    g.translate(2,6);
    path(g,outline,"#3d2f4128");
    g.restore();
    path(g,outline,gradient(g,18,38,288,129,"#fffae7","#fff7df","#fffdf2"),"#565447",1.2);
    for(let i=0;i<7;i++) line(g,18,48+13*i,347,44+13*i,"#6596bc54",.8);
    line(g,71,38,73,134,"#ca736a9e",1);
    line(g,74,38,76,134,"#ca736a73",.65);
    path(g,"M31 82L32 59Q46 57 58 58L58 83L31 84M30 81Q29 69 34 58L56 60",null,ink,1.5);
    path(g,"M226 30L304 24L307 45L231 51Z","#f4ce67b8");
    for(let i=0;i<6;i++) line(g,233+i*12,33-i,239+i*12,46-i,"#9861353b",1.2);
    text(g,"TODAY   /   01",91,55,10,"#5a6678",700,"left","'Courier New',monospace");
    g.save();
    g.translate(92,83);
    g.rotate(-.015);
    text(g,"Read 20 pages",0,0,28,ink,"italic 700","left","Georgia,serif");
    g.restore();
  }

  function paint(g, t, speed, mask, pressure, jitter, erasing) {
    sheet(g);
    const u=clamp(t), x=X+span*u;
    const tick=ease((u-.55)*2.6);
    if(tick>0) {
      g.save();
      g.setLineDash([44*tick,60]);
      path(g,"M35 68L45 78Q56 58 67 52",null,blue,4);
      path(g,"M35 69Q41 74 44 78Q53 65 66 52",null,blue,1.7);
      g.restore();
    }
    g.save();
    g.beginPath();
    g.rect(X-1,65,Math.max(0,span*u+1),33);
    g.clip();
    for(let j=0;u>0 && j<3;j++) {
      g.beginPath();
      for(let i=0;i<=span;i+=2) {
        const y=86-4*i/span+j-1+jitter*.085*(Math.sin(.14*i+.82*j)+.3*Math.sin(.45*i+j));
        g.lineTo(X+i,y);
      }
      g.strokeStyle=j===0?blue:"#204fa7c0";
      g.lineWidth=j===0?2.3:1;
      g.stroke();
    }
    g.restore();
    text(g,mask?"DONE":"OPEN",45,112,11,mask?blue:ink,800,"center","'Courier New',monospace");
    if(mask) path(g,"M27 120Q42 116 61 119",null,red,1.6);
    if(erasing && u>.01 && u<.99) {
      for(let i=0;i<9;i++) {
        const p=(1-u+i*.07)*12%1;
        box(g,x+4+28*p,88+i%3*4-13*Math.sin(p*3.14),3,2,1,i%2?red:"#677694");
      }
    }
    const lift=clamp(Math.abs(speed)*.6+pressure);
    const tipY=mix(117,86-4*u,lift);
    const tipX=mix(erasing?267:92,x,lift);
    g.save();
    g.translate(tipX+2,tipY+5);
    g.rotate(-.1-.46*lift);
    oval(g,erasing?11:38,0,erasing?26:40,4,"#373c5925");
    g.restore();
    pencil(g,tipX,tipY,-.07-.56*lift,erasing);
  }
  return {
    id:"pencil-task",width:366,height:165,initial:false,
    parameter:{name:"Wobble",min:0,max:20,start:11,unit:""},
    normalize(value) {
      if (typeof value!=="boolean") throw new TypeError("Expected a task flag");
      return value;
    },
    setup(io) {
      const t=io.track(+io.value,2.75,.92), pressure=io.track(0,4.5);
      const task=io.control("button","Read 20 pages",[16,33,334,105,5],{role:"checkbox"});
      task.style.touchAction="pan-y";
      let moved=false, erasing=io.value;
      function preview(p) {
        moved ||= Math.abs(p.dx)>5;
        if (!moved||io.reduced) return;
        const v=clamp((p.x-X)/span);
        if (Math.abs(t.x-v)>.005) erasing=v<t.x;
        t.seek(v);
      }
      io.bind(task,{
        start(){moved=false;erasing=io.value;pressure.to(1);},
        move:preview,
        release(p) {
          pressure.to(0);
          io.commit(moved||Math.abs(p.dx)>5 ? p.x>=X+span*.5 : !io.value);
        },
        cancel() { pressure.to(0); t.to(+io.value); },
        activate() { io.commit(!io.value,"activate"); }
      });
      return {
        sync(v,old,via) {
          task.setAttribute("aria-checked",String(v));
          task.textContent=v?"Read 20 pages · done":"Read 20 pages";
          if (via) t.to(+v);
          else t.seek(+v);
        },
        draw(g) {
          const rubbing=io.dragging ? erasing : Math.abs(t.v)>.1 ? t.v<0 : io.value;
          paint(g,t.x,t.v,io.value,clamp(pressure.x),io.parameter,rubbing);
        }
      };
    }
  };
});
