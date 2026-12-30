// A finite postcard roller. No sensor, file input, global event handler or timer.
AriaParts.install(function frameHop(kit) {
  "use strict";
  const { box, path, line, text, oval, gradient, radial, clamp, scale, ease, tau }=kit;
  const ink="#222d38",bone="#fff3d5",sea="#296177",dark="#192740",red="#e05436";
  const names=["Beacon","Valley","Saturn","Poppies"];
  const ticks="ui-monospace, monospace";
  function photo(g,n) {
    g.save();
    g.beginPath();
    g.rect(0,0,122,122);
    g.clip();
    const washes=[
      ["#82cece","#f3d9a7","#f9c57d"], ["#faf0b2","#c3debd","#9dbaa6"],
      ["#171b48","#6e5288","#eea18b"], ["#f4d175","#f2b448","#e89432"]
    ];
    box(g,0,0,122,122,0,gradient(g,0,0,0,107,...washes[n]));
    if(n===0) {
      oval(g,84,41,22,22,"#f97746");
      box(g,0,75,124,56,0,sea);
      for(let i=0;i<18;i++) line(g,2+(i*23)%114,78+i*2.8,7+(i*23)%114,78+i*2.8,"#ece6c2a3",1.8);
      path(g,"M-8 52L25 69L45 73L63 89L-10 93Z",dark);
      path(g,"M23 72L29 29H42L47 76Z",bone);
      path(g,"M28 38H43L44 46H27ZM25 56H45L46 64H24Z",red);
      box(g,28,20,15,11,1,ink);
      box(g,34,22,6,6,1,"#ffdb72");
      path(g,"M24 20L35 11L47 20ZM24 30H47V33H24Z",red);
      path(g,"M75 21Q79 18 84 22Q86 16 93 16",null,dark,1.6);
    } else if(n===1) {
      oval(g,45,30,20,20,bone);
      path(g,"M-4 75L25 41L41 62L70 18L128 75V100H-4Z","#75a591");
      path(g,"M46 54L70 18L88 36L75 30L71 40L63 36Z",bone);
      path(g,"M-2 48L52 78L129 47V130H-2Z","#307768");
      path(g,"M56 74Q88 85 63 91Q33 100 86 122H4Q8 104 47 94Q76 86 56 74Z","#e9e4a3");
      for(const [x,y,h] of [[8,99,37],[22,91,53],[36,88,24],[94,92,23],[106,102,58],[119,104,40]]) {
        const tree=new Path2D();
        tree.moveTo(x,y-h);tree.lineTo(x-h*.2,y);tree.lineTo(x+h*.2,y);
        path(g,tree,"#184d4d");
        line(g,x,y,x,y+6,"#184d4d",2);
      }
    } else if(n===2) {
      for(let i=0;i<53;i++) oval(g,i*37%122,i*i*9%91,i%6?.7:1,i%6?.7:1,bone);
      g.save();
      g.translate(63,48);
      g.rotate(-.38);
      oval(g,0,0,51,9,null,"#eda381",4);
      oval(g,0,0,28,28,gradient(g,3,-25,0,24,"#ffe4ad","#ed9269","#bd5363"));
      path(g,"M-51 0C-52 13 52 13 51 0",null,bone,3);
      g.restore();
      path(g,"M-9 87L28 101L77 79L96 97L124 84V136H-9Z",dark);
    } else {
      oval(g,88,25,13,13,bone);
      path(g,"M0 49Q53 77 129 40V133H0Z","#638052");
      for(let j=0;j<16;j++) {
        const x=8+j*41%119,y=65+(j*13%61)-j*2,r=7+j*.48;
        line(g,x,y,x+j-16,y+48,"#365842",2.7);
        for(const s of [-1,1]) oval(g,x+s*r*.51,y-r*.23,r*.72,r*.8,j%2?"#d14422":"#ff5b33");
        oval(g,x,y+3,r*.34,r*.29,ink);
      }
    }
    for(let j=0;j<125;j++) box(g,(107*j)%121,j*j%123,1,1,0,"#fff6d944");
    g.restore();
  }
  function card(g,n,x,y,angle,alpha) {
    if(alpha<=0)return;
    g.save();
    g.globalAlpha=alpha;
    g.translate(x,y);
    g.rotate(angle);
    box(g,-69,-80,144,172,3,"#482a2253");
    box(g,-72,-86,144,172,3,"#fff8e7","#b09780",1.3);
    g.translate(-61,-76);
    photo(g,n);
    text(g,"0"+(n+1)+" / "+names[n],61,140,15,ink,750,"center",ticks);
    g.restore();
  }
  function camera(g,n,p,pulse) {
    const metal=gradient(g,5,31,200,144,"#fff5dd","#d3d0c4","#eeeece","#a9aaa3");
    box(g,11,40,211,155,25,"#452e2d4a");
    box(g,16,23,72,28,8,ink);
    box(g,20,17+5*p,64,25,6,"#a83225",ink,1.8);
    box(g,20,16+5*p,64,17,6,gradient(g,20,12,20,36,"#ffba71","#e94022"),ink,1.4);
    box(g,111,14,68,40,11,metal,ink,2);
    box(g,121,20,47,21,5,ink);
    box(g,126,23,37,13,3,gradient(g,128,20,163,36,"#135554","#7ec5ab","#174553"));
    box(g,204,41,23,145,7,ink);
    box(g,4,33,215,155,25,metal,ink,2.5);
    box(g,5,61,213,103,6,"#247573",ink,1.9);
    for(let i=0;i<15;i++) line(g,12+4*i,74,12+4*i,153,i%2?"#134f50":"#398d84",2.7);
    box(g,11,84,58,44,13,"#17383c");
    box(g,10,80+4*p,58,43,12,gradient(g,30,80,30,123,"#ea6240","#a92f24"),ink,1.7);
    text(g,"NEXT",39,102+4*p,15,"#fffef0",800);
    box(g,20,42,36,10,5,ink);
    for(let j=0;j<4;j++) oval(g,26+8*j,47,2.4,2.4,n===j?"#fe9d51":"#707b74");
    text(g,"M  /  04",42,176,11,ink,750,"center",ticks);
    g.save();
    g.translate(142,109);
    const disc=(r,c,stroke,w)=>oval(g,0,0,r,r,c,stroke,w);
    disc(66,"#192f33af");
    disc(63,metal,ink,2.6);
    disc(57,ink);
    for(let j=0;j<52;j++){
      const a=j*tau/52;
      line(g,50*Math.sin(a),50*Math.cos(a),55*Math.sin(a),55*Math.cos(a),"#84938f",1.7);
    }
    disc(46,radial(g,0,0,46,"#122338","#415b60","#202b40","#0e1826"),bone,1);
    disc(37,gradient(g,-18,-36,22,35,"#79c3b8","#153854","#070f19","#3e7775"));
    disc(26*(1-.89*clamp(.45*p+pulse)), "#0b1928","#6caeaa",1.1);
    oval(g,-12,-16,10,6,"#cce5c882");
    oval(g,16,17,4,3,"#90caeaa1");
    g.restore();
  }
  return {
    id:"frame-hop",width:398,height:216,initial:0,
    parameter:{name:"Print tilt",min:0,max:10,start:5,unit:"°"},
    normalize:v=>Math.round(scale(v,0,3)),
    setup(io) {
      const shoot=io.control("button","Next print",[3,15,222,175,20]);
      const say=io.status(),depth=io.track(0,5,.75),feed=io.track(1,1.7,.89),blink=io.track(0,4.1,.64);
      const contrast=io.doc.createElement("style");
      contrast.textContent="@media(forced-colors:active){.vis{inset:35% 2% auto 61%;font:600 14px/1.4 system-ui;white-space:normal;overflow-wrap:anywhere;pointer-events:none}}";
      io.root.append(contrast);
      // Interruption keeps the visible poses, including a partly fed sheet.
      // Keep at most the four most recent visible records. No pixel buffers are retained.
      let pile=[];
      function papers(n) {
        const t=clamp(feed.x),drop=ease(t/.94);
        const sheets=t>=.94?[]:pile.map(([id,x,y,angle,opacity])=>
          [id,x,y+(113-y)*drop,angle+(-.35-angle)*drop,opacity*(1-drop)]);
        sheets.push([n,124+178*t,108-8*Math.sin(t*Math.PI),t,1]);
        return sheets;
      }
      const lift=()=>depth.to(0);
      const advance=via=>{lift();io.commit((io.value+1)%4,via);};
      io.bind(shoot,{
        start(){depth.to(1);},move(p){depth.to(+p.inside);},
        release(){advance("pointer");},cancel:lift,activate(){advance("activate");}
      });
      return {
        sync(n,old,via) {
          say("Print "+(n+1)+" of 4, "+names[n]);
          if(via) {
            pile=papers(old).filter(p=>p[1]>130&&p[4]>.01).slice(-4);
            feed.seek(0);
            feed.to(1);
            blink.seek(0);
            blink.kick(46);
          } else {
            pile=[];
            depth.seek(0);feed.seek(1);blink.seek(0);
          }
        },
        draw(g) {
          const r=io.parameter*Math.PI/180;
          g.save();
          g.beginPath();
          g.rect(217,0,181,216);
          g.clip();
          for(const [id,x,y,a,opacity] of papers(io.value))card(g,id,x,y,a*r,opacity);
          g.restore();
          camera(g,io.value,depth.x,clamp(blink.x));
        }
      };
    }
  };
});
