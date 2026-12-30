// A studio light study. Colors are illustrative swatches, not measured CCT values.
AriaParts.install(function studioBeam(kit) {
  "use strict";
  const { box, path, line, text, oval, gradient, radial, clamp, mix, scale }=kit;
  const left=32,span=312,min=2200,max=7200;
  const pale="#f7efde",mono="ui-monospace, monospace";
  const cp=[[255,152,66],[255,199,131],[254,231,184],[255,245,221],[228,241,255],[163,205,255]];
  const unit=v=>(v-min)/(max-min);
  const temp=x=>Math.round(scale(x,min,max)/100)*100;
  function color(t,a=1) {
    const x=clamp(t)*5,idx=Math.min(4,Math.floor(x));
    const rgb=cp[idx].map((c,j)=>Math.round(mix(c,cp[idx+1][j],x-idx)));
    return "rgba("+rgb.join(",")+","+clamp(a)+")";
  }
  function ceramics(g,t,x) {
    const cast=mix(1,-1,t)*14;
    oval(g,91+cast,139,46+Math.abs(cast),4,"#100d16a8");
    const glaze=gradient(g,43,124,134,124,"#50494c",[.24,color(t)],[.5,"#f2ddca"],"#493f46");
    path(g,"M46 112H107C105 129 96 133 88 136V139H64V136Q46 132 46 112Z",glaze);
    oval(g,76.5,112,30.5,4.5,"#785f54",color(t,.88),1.4);
    oval(g,76.5,114,22,2,color(t,.5));
    const lit=clamp((x-80)/54);
    const vase=gradient(g,106,0,152,0,"#4a363b",[.16+.7*lit,color(t,.91)],"#493039");
    path(g,"M121 72H138V88C138 99 152 98 152 118Q152 131 141 139H117Q106 133 106 118C106 98 121 99 121 88Z",vase);
    oval(g,129.5,72,8.5,1.7,"#422f33",color(t,.86),1);
    for(let j=0;j<5;j++) {
      const start=118+j*5;
      line(g,start,110,start,129,"#f8dfc439",1.5);
    }
  }
  function room(g,t,read,beam,press) {
    const x=70+61*t,bottom=148,angle=(t-.5)*.27;
    box(g,2,2,372,232,22,gradient(g,0,0,38,210,"#282a36","#171c29","#100f18"),"#5c5b68",1.5);
    g.save();
    g.clip();
    box(g,5,4,196,169,18,radial(g,x,104,116,color(t,.26),color(t,.03),color(t,0)));
    box(g,2,133,372,30,1,gradient(g,0,131,0,150,"#333039","#1d1d2a"));
    const pool=x+angle*90;
    oval(g,pool,139,beam+17,8,radial(g,pool,139,beam+17,color(t,.74),color(t,.5),color(t,0)));
    const cone=new Path2D();
    cone.moveTo(x-18,40);
    cone.lineTo(x+18,40);
    cone.lineTo(pool+beam,139);
    cone.quadraticCurveTo(pool,151,pool-beam,139);
    cone.closePath();
    path(g,cone,gradient(g,x,39,pool,140,color(t,.75),color(t,.27),color(t,.08)));
    g.save();
    g.clip(cone);
    for(let i=0;i<23;i++) oval(g,27+i*43%157,54+i*i*11%81,.85,.85,color(t,i%3?.48:.72));
    g.restore();
    ceramics(g,t,x);
    line(g,96,-3,x,27,"#05080f",3);
    box(g,x-8,16,16,15,5,gradient(g,x-8,0,x+8,0,"#3c383e","#978c75","#3b3642"));
    g.save();
    g.translate(x,39);
    g.rotate(-angle);
    path(g,"M-37 3Q-33 -17 0 -17Q33 -17 37 3Z",gradient(g,-35,0,37,2,"#3e3d47","#bda58b","#6c6668","#454551"));
    oval(g,0,3,37,5,color(t),pale,.9);
    oval(g,0,5,16,3,pale);
    g.restore();
    line(g,201,30,201,122,"#787582",1);
    text(g,"STUDIO",222,45,14,"#d2ccd0",650,"left",mono);
    text(g,read+" K",222,81,29,color(t),620,"left",mono);
    text(g,read<3400?"Warm":read<=5300?"Neutral":"Cool",222,111,17,pale,550,"left");
    line(g,3,bottom,373,bottom,"#0b0d13",2);
    g.restore();
    const y=185,h=left+span*unit(read);
    for(let i=0;i<=50;i++){
      const u=left+span*i/50;
      line(g,u,174,u,i%5?171:166,i%5?"#777685":"#d7d3c7",1.1);
    }
    box(g,left,y-4,span,8,4,gradient(g,left,y,left+span,y,...cp.map((_,i)=>color(i/5))));
    const r=12+3*press;
    oval(g,h,y,r,r,gradient(g,h-9,174,h+9,196,pale,color(unit(read)),"#59545e"),"#100f16",2);
    oval(g,h,y,r-3,r-3,color(unit(read)),"#fff6e999",1.6);
    oval(g,h-3,y-4,4,2,"#fff8dcdf");
    text(g,"2200",left,213,14,"#ffcd95",600,"left",mono);
    text(g,"7200",left+span,213,14,"#bcddff",600,"right",mono);
  }
  return {
    id:"studio-beam",width:376,height:236,initial:4000,
    parameter:{name:"Beam radius",min:38,max:80,start:61,unit:"px"},
    normalize:temp,
    setup(io) {
      const lamp=io.track(unit(io.value),2.02,.69),push=io.track(0,4.9,.8);
      const rail=io.control("range","Color temperature",[10,148,356,82,17],{min,max,step:100});
      const caption=io.doc.createElement("span"),css=io.doc.createElement("style");
      caption.setAttribute("aria-hidden","true");
      css.textContent="span{display:none}@media(forced-colors:active){span{display:block;position:absolute;inset:26% 5% auto;text-align:center;font:600 16px/1.5 system-ui;pointer-events:none}.hit[type=range]{top:56%!important;height:28%!important}}";
      io.root.append(css,caption);
      let current=io.value;
      function show(v) {
        current=temp(v);
        rail.value=String(current);
        caption.textContent="Color temperature · "+current+" K";
        rail.setAttribute("aria-valuetext",current+" kelvin");
        lamp.to(unit(current));
      }
      const preview=p=>show(min+((p.x-left)/span)*(max-min));
      io.bind(rail,{
        outside:true,
        start(p){push.to(1);preview(p);},
        move:preview,
        release(p){preview(p);push.to(0);io.commit(current);},
        cancel(){push.to(0);show(io.value);}
      });
      io.listen(rail,"touchstart",e=>{
        if(io.dragging&&e.cancelable)e.preventDefault();
      },{passive:false});
      io.listen(rail,"input",()=>{
        if(io.dragging)show(current);
        else io.commit(rail.valueAsNumber,"input");
      });
      return {
        sync(n,old,via) {
          show(n);
          if(!via){lamp.seek(unit(n));push.seek(0);}
        },
        draw(g){room(g,clamp(lamp.x),current,io.parameter,clamp(push.x));}
      };
    }
  };
});
