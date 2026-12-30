// A continuous map under a travelling glass bead. Three stops share the same plate.
AriaParts.install(function glassRoute(kit) {
  "use strict";
  const { line, text, path, box, oval, clamp, mix, gradient, radial, tau, scale }=kit;
  const names=["Grove","Cove","Town"], point=i=>72+i*110;
  const ink="#153f44", cream="#fffbed";

  function mapPlate(doc) {
    const art=doc.createElement("canvas");
    art.width=1092;
    art.height=360;
    const g=art.getContext("2d");
    g.scale(3,3);
    g.lineCap=g.lineJoin="round";
    box(g,0,0,364,120,0,"#e7dbab");
    path(g,"M0 0H167Q155 34 123 54Q103 91 157 120H0Z","#a9d4a0");
    for(let i=0;i<8;i++) {
      g.save();
      g.translate(-i*7,i*4);
      path(g,"M-10 41Q46 -21 84 19T135 28Q143 37 129 46T131 100",null,"#599a7278",1);
      g.restore();
    }
    path(g,"M0 104Q34 75 82 98T156 103L188 138H0Z","#69b997");
    path(g,"M155 -17Q178 41 138 59Q119 72 161 94T156 150H215Q251 92 220 54Q187 12 230 -12Z","#fff1c9");
    path(g,"M162 -17Q184 39 147 60Q131 72 168 91T167 150H209Q242 95 214 59Q178 18 221 -12Z",
      gradient(g,135,59,222,67,"#67c5bd","#6abec6","#45a9b2"));
    for(let i=0;i<13;i++) {
      const x=169+Math.sin(i*1.8)*13, y=13+7*i;
      line(g,x,y,x+7+i%4*3,y,"#c6ebdd",1.6);
    }
    for(const [x,y,r] of [[289,5,.3],[342,18,.33],[265,20,.28],[255,85,-.47],[307,92,-.51],[347,70,-.46]]) {
      g.save();
      g.translate(x,y);
      g.rotate(r);
      box(g,-13,-9,26,18,3,"#d3a574");
      box(g,-11,-7,22,14,2,"#f0c89e");
      g.restore();
    }
    path(g,"M250 -5L237 46L267 78L348 36L378 61M249 125L267 78L291 127M320 45L304 -6",null,"#fffae2",6);
    path(g,"M30 127L66 62Q122 93 140 22M335 -5L308 31L311 137",null,cream,4.6);
    path(g,"M-5 69Q69 41 114 76Q147 107 186 71T260 49Q290 65 378 21",null,"#fffbde",5);
    g.setLineDash([2,5]);
    path(g,"M-5 69Q69 41 114 76Q147 107 186 71T260 49Q290 65 378 21",null,"#cf6455",1.6);
    g.setLineDash([]);
    // Small landmarks are legible even on the unmagnified map.
    for(const [x,y,s] of [[33,42,.45],[25,46,.58],[98,23,.6],[112,87,.58],[52,101,.39],[63,65,.85],[81,68,.79],[73,57,.92]]) {
      g.save();
      g.translate(x,y);
      g.scale(s,s);
      line(g,0,-6,0,9,"#824f3d",3.8);
      path(g,"M-11 1L-4 -9H-8L0 -25L9 -9H5L12 1Z","#1b5950",cream,1.7);
      path(g,"M0 -23V0H-9L-3 -9H-6Z","#29876c");
      g.restore();
    }
    g.save();
    g.translate(182,56);
    g.rotate(.14);
    path(g,"M-15 6L16 6L10 13L-9 13Z","#a74c38",cream,1.5);
    path(g,"M-1 -18L-14 3H-1Z",cream,ink,1);
    path(g,"M2 -13L14 3H2Z","#fb9c58",cream,1.2);
    line(g,0,-19,0,6,ink,1.2);
    line(g,-10,16,12,16,cream,1.2);
    g.restore();
    g.save();
    g.translate(292,58);
    box(g,-14,-6,29,18,1,cream,ink,1.4);
    box(g,6,-16,4,7,0,ink);
    path(g,"M-18 -4L-7 -17L8 -17L18 -4Z","#cf5744",ink,1.4);
    box(g,-8,0,6,12,0,"#4d927d");
    box(g,3,-1,7,7,0,"#72bac3",ink,.8);
    g.restore();
    return art;
  }
  function glass(g, plate, x, r, power) {
    const y=57;
    oval(g,x+3,y+6,r+8,r+8,radial(g,x+3,y+6,r+8,"#1c435b40",[.8,"#06353c5c"],"#0c3e4100"));
    // Concentric camera crops compress the rim. The central subject stays undistorted.
    for(let i=8;i>=0;i--) {
      const f=i/8, rr=r*(.75+.25*f);
      const zoom=mix(power,1.005,f*f);
      const src=rr/zoom;
      g.save();
      g.beginPath();
      g.arc(x,y,rr,0,tau);
      g.clip();
      g.drawImage(plate,3*(x-src),3*(y-src),6*src,6*src,x-rr,y-rr,2*rr,2*rr);
      g.restore();
    }
    oval(g,x,y,r,r,radial(g,x,y,r,"#fffffa00",[.67,"#e9ffff11"],[.88,"#70ded03c"],[.95,"#1354777d"],"#fffffff2"),
      "#fcffffd6",1.3);
    oval(g,x,y,r-2,r-2,null,gradient(g,x-r,y-r,x+r,y+r,"#ffffff","#ffffff08","#ffffffbd"),2.4);
    g.beginPath();
    g.arc(x,y,r-6,3.81,4.57);
    g.lineWidth=3.1;
    g.strokeStyle="#fffefaeb";
    g.stroke();
    oval(g,x-r*.74,y-r*.41,2.1,2.1,"#fff");
    g.beginPath();
    g.arc(x,y,r-5,.72,1.34);
    g.strokeStyle="#fff9ee9e";
    g.lineWidth=2;
    g.stroke();
  }

  function paint(g,plate,t,press,power) {
    const x=point(clamp(t,-.11,2.11));
    box(g,4,10,356,152,29,"#46716f68");
    box(g,4,5,356,152,29,"#fffdf4","#eafafe",1.6);
    g.save();
    g.beginPath();
    g.roundRect(9,10,346,105,25);
    g.clip();
    g.drawImage(plate,0,0,364,120);
    g.restore();
    glass(g,plate,x,45+7*clamp(press),power/100);
    box(g,x-41,121,82,29,14,ink);
    for(let i=0;i<3;i++) {
      const gap=Math.abs(x-point(i));
      text(g,names[i],point(i),136,14,ink,700);
      if(gap>74) continue;
      g.save();
      g.beginPath();
      g.roundRect(x-41,121,82,29,14);
      g.clip();
      text(g,names[i],point(i),136,14,cream,700);
      g.restore();
    }
  }
  return {
    id:"glass-route",width:364,height:168,initial:0,
    parameter:{name:"Lens power",min:110,max:175,start:142,unit:"%"},
    normalize:v=>Math.round(scale(v,0,2)),
    setup(io) {
      const art=mapPlate(io.doc), lens=io.track(io.value,3.1,.71), press=io.track(0,4);
      const group=io.doc.createElement("div");
      group.setAttribute("role","radiogroup");
      group.setAttribute("aria-label","Destination");
      io.root.append(group);
      const aim=p=>clamp((p.x-72)/110,0,2);
      const cancel=()=>{
        press.to(0);
        lens.to(io.value);
        if(io.root.activeElement) choices[io.value].focus({preventScroll:true});
      };
      function select(i,via) {
        press.to(0);
        choices[i].focus({preventScroll:true});
        io.commit(i,via);
      }
      const choices=names.map((name,i)=>{
        const el=io.control("button",name,[point(i)-55,10,110,141,20],{role:"radio"},group);
        el.style.touchAction="pan-y";
        io.bind(el,{
          outside:true,
          start(){press.to(1); if(!io.reduced) lens.to(i);},
          move(p){ if(!io.reduced) lens.seek(aim(p)); },
          cancel,
          release(p) {
            if (p.y<0||p.y>168||p.x<5||p.x>359) cancel();
            else select(Math.round(aim(p)),"pointer");
          },
          activate(){select(i,"activate");}
        });
        io.listen(el,"keydown",e=>{
          const keys={ArrowLeft:(i+2)%3,ArrowUp:(i+2)%3,ArrowRight:(i+1)%3,ArrowDown:(i+1)%3,Home:0,End:2};
          if(!Object.hasOwn(keys,e.key)) return;
          e.preventDefault();
          io.abort();
          select(keys[e.key],"keyboard");
        });
        return el;
      });
      return {
        sync(index,old,via) {
          choices.forEach((el,i)=>{
            el.setAttribute("aria-checked",String(i===index));
            el.tabIndex=i===index?0:-1;
          });
          if(via) lens.to(index);
          else lens.seek(index);
        },
        draw(g){paint(g,art,lens.x,press.x,io.parameter);}
      };
    }
  };
});
