// An edit stack lives on two silent spools. A constant length crosses the window per edit.
AriaParts.install(function editReels(kit) {
  "use strict";
  const { box, oval, line, text, path, gradient, clamp, tau, scale }=kit;
  const ink="#252447", paper="#fff0c5", orange="#ff7545", pink="#df4775";
  const mono="'Courier New',monospace";
  const titles=["Blank card","Add sky","Add sun","Add hills","Add frame"];
  const hub=13;
  const winding=units=>Math.sqrt(hub*hub+units*(34*34-hub*hub));

  function spool(g,x,r,turn) {
    g.save();
    g.translate(x,105);
    const disc=(s,color,edge,width)=>oval(g,0,0,s,s,color,edge,width);
    disc(r,"#663b39","#17132a",2);
    for(let j=18;j<r;j+=3) disc(j,null,"#342740",.8);
    disc(r,null,"#ef9676",.9);
    disc(12.7,paper,"#12152a",1.7);
    g.rotate(turn);
    for(let i=0;i<6;i++) {
      g.rotate(tau/6);
      box(g,-1.7,-10,3.4,6,1,ink);
    }
    disc(4.4,ink);
    line(g,0,8.4,0,11.4,orange,2.2);
    g.restore();
  }

  function proof(g,level) {
    g.save();
    g.translate(189,104);
    box(g,-33,-30,66,60,4,paper,ink,1);
    g.beginPath();
    g.roundRect(-28,-25,56,50,1);
    g.clip();
    const layer=(i,draw)=>{
      g.globalAlpha=clamp(level-i+1);
      if (level>i-1) draw();
      g.globalAlpha=1;
    };
    layer(1,()=>box(g,-28,-25,56,50,0,gradient(g,0,-25,0,25,"#9c83dc","#ffc78a")));
    layer(2,()=>oval(g,9,-8,10,10,"#ffe48c"));
    layer(3,()=>{
      path(g,"M-28 -8L-3 7L12 3L28 12V25H-28Z","#88526e");
      path(g,"M-28 21L-14 10L-7 12L6 7L19 -2L28 -4V25H-28Z","#35365a");
    });
    layer(4,()=>box(g,-25,-22,50,44,1,null,paper,1.7));
    g.restore();
  }

  function button(g,side,value,depth) {
    const x=side<0?36:193;
    const blocked=side<0?value===0:value===4;
    const c=blocked?"#756e6c":ink;
    box(g,x,160,149,48,8,"#11132b");
    g.save();
    g.translate(x,156+clamp(depth)*5);
    box(g,0,5,149,42,7,blocked?"#ada293":"#ceaa83");
    box(g,0,0,149,41,6,blocked?"#d6ccbe":paper,ink,1.4);
    text(g,side<0?"UNDO":"REDO",85,21,16,c,700,"center",mono);
    g.translate(38,20);
    g.scale(side,1);
    path(g,"M-13 -7L-3 0L-13 7ZM-3 -7L7 0L-3 7Z",c);
    g.restore();
  }

  function paint(g,t,value,depth,turns) {
    const p=clamp(t/4), a=winding(1-p), b=winding(p);
    box(g,4,9,370,212,19,"#341f38");
    box(g,4,3,370,211,18,orange,ink,2.7);
    box(g,8,7,361,203,15,null,"#ffd196",1.5);
    for (const x of [20,358]) for(const y of [20,196]) {
      oval(g,x,y,5,5,"#ffe5ab",ink,1.8);
      line(g,x-2,y-2,x+2,y+2,ink,1.4);
    }
    box(g,35,15,308,134,12,paper,ink,2);
    text(g,"EDIT  "+String(value+1).padStart(2,"0"),52,35,15,ink,800,"left",mono);
    text(g,titles[value],327,35,14,ink,700,"right",mono);
    for(let i=0;i<3;i++) {
      const x=145+12*i;
      path(g,"M"+x+" 26 h9l-7 17h-9Z",[pink,orange,"#edba42"][i]);
    }
    box(g,36,49,306,7,0,pink);
    box(g,36,56,306,6,0,ink);
    box(g,44,66,290,77,23,gradient(g,50,60,300,145,"#322b47","#1f213c","#494057"),ink,2);
    const angle=tau*turns/(34-hub);
    // The packed annulus loses precisely the area gained by its opposite number.
    // A filled common tangent keeps the band flush as the radii change.
    const nx=(a-b)/194, ny=Math.sqrt(1-nx*nx);
    const tape=new Path2D();
    tape.moveTo(92+(a-1.3)*nx,105+(a-1.3)*ny);
    tape.lineTo(286+(b-1.3)*nx,105+(b-1.3)*ny);
    tape.lineTo(286+(b+1.3)*nx,105+(b+1.3)*ny);
    tape.lineTo(92+(a+1.3)*nx,105+(a+1.3)*ny);
    tape.closePath();
    path(g,tape,"#e49765");
    spool(g,92,a,angle*(34-a));
    spool(g,286,b,angle*(b-hub));
    proof(g,t);
    button(g,-1,value,depth[0].x);
    button(g,1,value,depth[1].x);
  }
  return {
    id:"edit-reels",width:378,height:225,initial:2,
    parameter:{name:"Full rotations",min:1,max:5,start:2,unit:""},
    normalize:v=>Math.round(scale(v,0,4)),
    setup(io) {
      const ribbon=io.track(io.value,2.7,.94);
      const depth=[io.track(0,5.8),io.track(0,5.8)];
      const announce=io.status();
      const buttons=[-1,1].map((d,i)=>{
        const el=io.control("button",d<0?"Undo":"Redo",[36+157*i,155,149,53,9]);
        const run = via=>{
          depth[i].to(0);
          depth[i].kick(21);
          io.commit(io.value+d,via);
        };
        io.bind(el,{
          start(){depth[i].to(1);},
          move(p){depth[i].to(+p.inside);},
          release(){run("pointer");},
          cancel(){depth[i].to(0);},
          activate(){run("activate");}
        });
        return el;
      });
      return {
        sync(v,old,via) {
          buttons[0].setAttribute("aria-disabled",String(v===0));
          buttons[1].setAttribute("aria-disabled",String(v===4));
          announce(titles[v]+", edit "+(v+1)+" of 5");
          if(via) ribbon.to(v);
          else ribbon.seek(v);
        },
        draw(g){paint(g,ribbon.x,io.value,depth,io.parameter);}
      };
    }
  };
});
