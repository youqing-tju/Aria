// Rock one pad to move an alignment point without lifting to a new key.
AriaParts.install(function nudgePad(kit) {
  "use strict";
  const {box,line,oval,text,path,clamp,gradient,radial,scale}=kit;
  const ink="#23263a", rim="#434358", lcd="#263d3b", pearl="#fff2d7";
  const moves=[["Up",0,-1],["Right",1,0],["Down",0,1],["Left",-1,0],["Center",0,0]];
  const label=n=>"ABCDE"[n%5]+(Math.floor(n/5)+1);
  const next=(n,i)=>{
    if(i===4) return 12;
    const [,a,b]=moves[i];
    return clamp(n%5+a,0,4)+5*clamp(Math.floor(n/5)+b,0,4);
  };
  const shape="M-19 -70Q-23 -70 -23 -65V-24H-66Q-71 -24 -71 -19V19Q-71 24 -66 24H-23V65Q-23 70 -18 70H18Q23 70 23 65V24H66Q71 24 71 19V-19Q71 -24 66 -24H23V-65Q23 -70 18 -70Z";
  function lever(g,n,h,v,power) {
    const dx=clamp(h,-1,1),dy=clamp(v,-1,1);
    g.save();
    g.translate(99,105);
    oval(g,0,4,84,84,"#93919c","#817882",1.3);
    oval(g,0,6,81,81,gradient(g,-77,-68,48,65,"#9b9da8","#dfd3c7","#f5ecdc"),"#f4e9dd",1.2);
    g.translate(0,8);
    path(g,shape,"#282238","#17192e",3.4);
    g.translate(dx*power,-7+dy*power);
    g.transform(1-.055*Math.abs(dx),.052*dx,.04*dy,1-.045*Math.abs(dy),0,0);
    path(g,shape,gradient(g,-25,-70,10,60,"#5c6681","#3f465f","#2a2d43"),ink,1.7);
    path(g,"M-68 9V-18Q-68 -21 -65 -21H-20V-64Q-20 -67 -17 -67H17Q20 -67 20 -64V-21H64",null,"#b8bfdb8c",2.2);
    for(let i=0;i<4;i++) {
      const [,x,y]=moves[i];
      const pressed=x*dx+y*dy>.4;
      path(g,"M-10 -44L0 -56L10 -44Z",pressed?"#ffad77":next(n,i)===n?"#8790a4":pearl);
      for(const j of [32,36]) line(g,-11,-j,11,-j,pressed?"#ec8555":ink,1.65);
      g.rotate(Math.PI/2);
    }
    oval(g,0,0,17,17,radial(g,6,8,25,"#58657e",ink),"#787c8c",1.2);
    oval(g,0,0,7,7,"#f18a69","#fdb196",1.2);
    g.restore();
  }
  function marker(g,x,y) {
    const bee=[
      "  ##  ##  ",
      " #  ##  # ",
      " #  ##  # ",
      "  ######  ",
      " #### # # ",
      "## ## ### ",
      " #######  ",
      "   #  #   "
    ];
    g.save();
    g.translate(Math.round(226+x*26),Math.round(67+y*26));
    box(g,-11,-10,22,20,2,"#cce79f");
    g.fillStyle=lcd;
    bee.forEach((row,r)=>{
      for(let j=0;j<row.length;j++) if(row[j]==="#") g.fillRect(j*2-10,r*2-8,2,2);
    });
    g.restore();
  }
  function screen(g,n,x,y) {
    box(g,195,16,165,183,14,"#fff6dc");
    box(g,195,13,165,183,14,rim,ink,2);
    box(g,204,22,147,164,8,gradient(g,231,21,331,175,"#8aa980","#c2d59d","#a6bf82"),ink,2);
    text(g,"ALIGN",217,39,15,lcd,800,"left","monospace");
    text(g,label(n),337,39,17,lcd,850,"right","monospace");
    for(let i=0;i<=5;i++) {
      const p=i*26;
      line(g,213,54+p,343,54+p,"#586c5361",.85);
      line(g,213+p,54,213+p,184,"#586c5361",.85);
    }
    for(let i=0;i<25;i++) {
      const a=226+26*(i%5), b=67+26*Math.floor(i/5);
      box(g,a-1,b-1,2,2,0,"#6d845f");
      if(n===i) box(g,a-12,b-12,24,24,2,null,lcd,2);
    }
    marker(g,clamp(x,0,4),clamp(y,0,4));
    path(g,"M205 30 Q205 23 212 23H249L205 75Z","#fbffde29");
  }
  function draw(g,n,x,y,ax,ay,power) {
    box(g,3,9,371,205,28,"#967e71",ink,1.8);
    box(g,3,3,371,204,28,gradient(g,22,2,343,207,"#fff6df","#e3dbcd","#cabfb7"),ink,2);
    box(g,8,8,361,194,24,null,"#fff9e9",1.5);
    for(let i=0;i<3;i++) line(g,23+i*6,29,28+i*6,23,["#fc784a","#eeac33","#497479"][i],3.3);
    lever(g,n,ax,ay,power);
    screen(g,n,x,y);
  }
  return {
    id:"nudge-pad",width:378,height:218,initial:12,
    parameter:{name:"Key travel",min:2,max:8,start:5,unit:"px"},
    normalize:v=>Math.round(scale(v,0,24)),
    setup(io) {
      const tilt=[io.track(0,4.75,.68),io.track(0,4.75,.68)];
      const x=io.track(io.value%5,3.6,.76), y=io.track(Math.floor(io.value/5),3.6,.76);
      const say=io.status();
      const hit=p=>{
        const x=p.x-99,y=p.y-105;
        if(Math.abs(x)<23&&Math.abs(y)<23) return 4;
        if(Math.abs(x)<=26&&Math.abs(y)<75) return y<0?0:2;
        if(Math.abs(y)<=26&&Math.abs(x)<75) return x<0?3:1;
        return -1;
      };
      const rock=i=>tilt.forEach((a,j)=>a.to(i<0?0:moves[i][1+j]));
      const act=(i,via)=>{
        rock(-1);
        if(i<0||next(io.value,i)===io.value) return;
        if(i===4) {x.kick(-3);y.kick(-3);}
        else tilt.forEach((a,j)=>a.kick(48*moves[i][j+1]));
        io.commit(next(io.value,i),via);
      };
      const buttons=moves.map(([name,dx,dy],i)=>{
        const b=io.control("button",name,[76+dx*47,82+dy*47,46,46,6]);
        b.style.touchAction="none";
        io.bind(b,{
          outside:true,
          start(){rock(i);},
          move(p){rock(hit(p));},
          release(p){act(hit(p),"pointer");},
          cancel(){rock(-1);},
          activate(){act(i,"activate");}
        });
        io.listen(b,"keydown",e=>{
          const keys={ArrowUp:0,ArrowRight:1,ArrowDown:2,ArrowLeft:3,Home:4};
          if(!Object.hasOwn(keys,e.key)||io.dragging) return;
          e.preventDefault();
          act(keys[e.key],"keyboard");
        });
        return b;
      });
      return {
        sync(v,old,via) {
          buttons.forEach((b,i)=>b.setAttribute("aria-disabled",String(next(v,i)===v)));
          const how=via?"to":"seek";
          x[how](v%5);
          y[how](Math.floor(v/5));
          if(!via) tilt.forEach(a=>a.seek(0));
          say("Alignment "+label(v));
        },
        draw(g){draw(g,io.value,x.x,y.x,tilt[0].x,tilt[1].x,io.parameter);}
      };
    }
  };
});
