// One continuous sign path. A dim return trail can reverse before the bright tip lands.
AriaParts.install(function tracerSteps(kit) {
  "use strict";
  const { line, box, path, text, oval, gradient, radial, ease, clamp, mix, scale, tau }=kit;
  const colors=["#61efda","#5ccffb","#ff96dd","#ffb472"];
  const bg="#201428",paper="#ffeedb",mono="ui-monospace, monospace";
  const names=["Draft","Ink","Proof","Done"], xs=[48,142,236,330];
  const ys=[114,70,114,70];
  function point(p) {
    const i=Math.min(Math.floor(p),2),t=p-i;
    return [mix(xs[i],xs[i+1],t),mix(ys[i],ys[i+1],ease(t))];
  }
  function tube(g,from,to,tint,power) {
    if(from===to)return;
    const steps=Math.ceil(Math.abs(to-from)*26),track=new Path2D();
    track.moveTo(...point(from));
    for(let i=1;i<=steps;i++)track.lineTo(...point(mix(from,to,i/steps)));
    path(g,track,null,tint+"14",13+power);
    path(g,track,null,tint+"44",7+power*.35);
    path(g,track,null,tint,5);
    path(g,track,null,"#fff2f4",1.45);
  }
  function node(g,i,t,action,selected,spread) {
    const x=xs[i],y=ys[i],color=colors[i],lit=t>=i-.04;
    const near=ease(1-Math.abs(i-t));
    const r=15+near*4-action*3;
    if(near>0) {
      g.save();g.globalAlpha=near;
      oval(g,x,y,43,43,radial(g,x,y,34+spread,color+"9d",color+"36",color+"00"));
      g.restore();
    }
    oval(g,x,y+3,r+4,r+4,"#0c0b18");
    oval(g,x,y,r+2,r+2,bg,lit?color:"#8d8097",lit?3:1.6);
    oval(g,x,y,r-2,r-2,lit?color:"#372942");
    if(t-i>.3) {
      g.save();
      g.translate(x,y);
      path(g,"M-7 0L-2 5L8 -6",null,bg,3);
      g.restore();
    } else text(g,i+1,x,y+1,16,lit?bg:paper,800,"center",mono);
    const titleY=i%2?116:160;
    if(i===selected) {
      box(g,x-37,titleY-14,74,28,14,color);
      text(g,names[i],x,titleY+1,16,bg,800);
    }else text(g,names[i],x,titleY+1,16,paper,700);
  }
  function sign(g,selected,light,echo,pressure,power) {
    box(g,3,5,372,199,26,"#13111c");
    box(g,3,2,372,198,25,gradient(g,3,2,297,198,"#37203d","#1c1b31","#2d1836"),"#160e25",2);
    g.save();
    g.clip();
    for(let j=0;j<=10;j++){
      const y=11+j*20;
      line(g,0,y,380,y,"#100d1c66",1.8);
      for(let i=0;i<=6;i++)line(g,i*64+(j%2)*32,y,i*64+(j%2)*32,y+20,"#100d1c77",1.8);
    }
    g.restore();
    box(g,11,10,356,181,18,null,"#7e4a75",1.2);
    box(g,15,14,348,174,15,null,"#c3728b88",1.5);
    text(g,"P R I N T   C L U B",31,36,13,"#ffb2d1",800,"left",mono);
    text(g,"0"+(selected+1)+" / 04",349,36,14,paper,800,"right",mono);
    const backing=new Path2D();
    backing.moveTo(...point(0));
    for(let i=1;i<=78;i++)backing.lineTo(...point(i/26));
    path(g,backing,null,"#0b0913",11);
    path(g,backing,null,"#625470",5);
    path(g,backing,null,"#9781a7",1.4);
    tube(g,0,light,colors[0],power);
    if(Math.abs(echo-light)>.012)tube(g,echo,light,colors[2],power);
    const [x,y]=point(light);
    oval(g,x,y,6,6,paper,colors[2],2);
    for(let i=0;i<4;i++)node(g,i,light,pressure[i].x,selected,power);
  }
  return {
    id:"tracer-steps",width:378,height:207,initial:0,
    parameter:{name:"Halo spread",min:0,max:12,start:7,unit:"px"},
    normalize:v=>Math.round(scale(v,0,3)),
    setup(io) {
      const head=io.track(io.value,1.93,.93),tail=io.track(io.value,1.56,.98);
      const pressure=names.map(()=>io.track(0,4.5,.74));
      const note=io.status(),style=io.doc.createElement("style");
      style.textContent="@media(forced-colors:active){.hit[aria-current=step]{border:4px double ButtonText;text-decoration:underline}.vis{inset:5% 4% auto;font:600 14px system-ui}}";
      io.root.append(style);
      const select=(i,via)=>{
        io.commit(i,via);
        controls[i].focus({preventScroll:true});
      };
      const controls=names.map((name,i)=>{
        const el=io.control("button",name,[xs[i]-40,ys[i]-25,80,89,16]);
        io.bind(el,{
          start(){pressure[i].to(1);},
          move(p){pressure[i].to(+p.inside);},
          release(){pressure[i].to(0);select(i,"pointer");},
          cancel(){pressure[i].to(0);},
          activate(){select(i,"activate");}
        });
        io.listen(el,"keydown",e=>{
          const targets={ArrowRight:Math.min(3,i+1),ArrowLeft:Math.max(0,i-1),Home:0,End:3};
          if(io.dragging||!Object.hasOwn(targets,e.key))return;
          e.preventDefault();
          select(targets[e.key],"keyboard");
        });
        return el;
      });
      return {
        sync(n,old,via) {
          controls.forEach((el,i)=>{
            if(i===n)el.setAttribute("aria-current","step");else el.removeAttribute("aria-current");
          });
          for(const t of [head,tail])t[via?"to":"seek"](n);
          if(!via)pressure.forEach(t=>t.seek(0));
          note("Step "+(n+1)+" of 4, "+names[n]);
        },
        draw(g){sign(g,io.value,clamp(head.x,0,3),clamp(tail.x,0,3),pressure,io.parameter);}
      };
    }
  };
});
