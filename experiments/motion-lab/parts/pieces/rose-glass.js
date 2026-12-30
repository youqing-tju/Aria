// The rail is circular. Only the proposed hue is normalized, so the handle can cross north.
AriaParts.install(function roseGlass(kit) {
  "use strict";
  const { box, path, line, text, oval, gradient, radial, clamp, scale, tau }=kit;
  const frame="#17192c",wire="#f7d593",ivory="#fff4cd",mono="ui-monospace,monospace";
  const spin=a=>(a%360+360)%360;
  const hue=n=>15*Math.round(scale(n,0,345)/15);
  const paint=(h,l,s=67)=>"hsl("+spin(h)+" "+s+"% "+l+"%)";
  const rad=a=>tau*spin(a)/360;
  function dome(g,angle,glint) {
    g.save();g.translate(112,114);
    oval(g,0,0,101,101,"#0a0d1b",wire,1.4);
    oval(g,0,0,96,96,"#262536","#997349",1.4);
    for(let i=0;i<24;i++){
      const t=rad(15*i),swing=.115;
      const pane=new Path2D();
      pane.arc(0,0,91,t-Math.PI/2-swing,t-Math.PI/2+swing);
      pane.arc(0,0,75,t-Math.PI/2+swing,t-Math.PI/2-swing,true);
      pane.closePath();
      path(g,pane,paint(i*15,61,75),"#eac68b",.8);
    }
    oval(g,0,0,70,70,radial(g,-15,-15,92,paint(angle,49),paint(angle+120,24),frame),wire,1.6);
    for(let j=0;j<12;j++) {
      g.save();
      g.rotate(j*tau/12);
      const accent=angle+(j%3)*120;
      const inner=gradient(g,-6,-62,3,-23,paint(accent,78),paint(accent+8,53),paint(accent,31));
      path(g,"M0 -67C17 -53 16 -39 0 -20C-16 -39 -17 -53 0 -67Z",inner,wire,1.5);
      path(g,"M0 -64L-7 -49L0 -26.35L8 -49Z",paint(accent,60,76),"#fffada91",.8);
      path(g,"M-7 -49L0 -26.35L0 -48Z","#fff6bc67");
      g.globalAlpha=glint/100;
      path(g,"M0 -64L7 -49L-7 -49Z",ivory);
      g.restore();
    }
    oval(g,0,0,22,22,frame,wire,2);
    oval(g,0,0,16,16,radial(g,-7,-7,22,ivory,paint(angle,62),paint(angle,24)),wire,1.2);
    for(let j=0;j<3;j++){
      // Keep the outlines in screen coordinates. Quantize below a device pixel so
      // identical stops also share the same joined edges on a rotated diamond.
      const turn=rad(angle+j*120),s=Math.sin(turn),c=Math.cos(turn);
      const point=(across,out)=>(out*s+across*c).toFixed(2)+" "+(across*s-out*c).toFixed(2);
      if(!j){
        oval(g,83*s,-83*c,12.5,12.5,null,frame,6);
        oval(g,83*s,-83*c,12.5,12.5,null,ivory,3.2);
        path(g,"M"+point(-7,104)+"L"+point(7,104)+"L"+point(0,97)+"Z",wire,frame,1);
      }else {
        const shape="M"+point(0,94)+"L"+point(6,83)+"L"+point(0,72)+"L"+point(-6,83)+"Z";
        path(g,shape,null,ivory,2.4);
      }
    }
    g.restore();
  }
  function paintPanel(g,angle,reading,glint) {
    box(g,4,8,375,220,21,"#926039");
    box(g,3,3,375,220,21,gradient(g,4,3,314,215,"#30283c","#17192c","#30283c"),frame,2);
    box(g,9,9,363,207,16,null,"#906b49",.9);
    dome(g,angle,glint);
    text(g,"TRIAD",239,33,15,wire,750,"left",mono);
    for(let i=0;i<3;i++){
      const y=51+i*54,a=spin(reading+i*120);
      box(g,230,y,125,43,9,i?frame:"#4c3646",i?"#886d55":ivory,i?1.25:2.2);
      box(g,239,y+8,26,27,5,paint(a,58,72),ivory,1);
      text(g,a+"°",296,y+22,16,ivory,750,"center",mono);
      if(i) path(g,"M329 "+(y+26)+"l7 -8l6 8",null,wire,2);
      else oval(g,335,y+21,4,4,wire);
    }
  }
  return {
    id:"rose-glass",width:382,height:232,initial:210,
    parameter:{name:"Facet glint",min:0,max:80,start:36,unit:"%"},
    normalize:hue,
    setup(io) {
      const knob=io.control("range","Base hue",[10,12,204,204,99],{min:0,max:345,step:15});
      knob.style.touchAction="none";
      const glow=io.track(io.value,2.1,.78);
      const caption=io.doc.createElement("span"),style=io.doc.createElement("style");
      style.textContent="span{display:none}@media(forced-colors:active){span{display:block;position:absolute;inset:9% 4% auto;text-align:center;font:600 13px system-ui}.hit[type=range]{height:28%!important;top:35%!important}button.hit{font-size:11px;line-height:1.1}}";
      caption.setAttribute("aria-hidden","true");
      io.root.append(caption,style);
      let reading=io.value;
      const take=[1,2].map(i=>{
        const b=io.control("button","Use hue",[230,51+54*i,125,43,9]);
        const go=via=>io.commit(spin(io.value+120*i),via);
        io.bind(b,{release(){go("pointer");},activate(){go("activate");}});
        return b;
      });
      function show(v,how="to") {
        reading=hue(v);
        knob.value=String(reading);
        knob.setAttribute("aria-valuetext",reading+" degrees");
        const angles=[reading,spin(reading+120),spin(reading+240)];
        caption.textContent="Triad "+angles.join("°, ")+"°";
        take.forEach((b,i)=>{
          b.textContent="Use "+angles[i+1]+"°";
          b.setAttribute("aria-label",b.textContent);
        });
        const turns=Math.round((glow.x-reading)/360);
        glow[how](reading+turns*360);
      }
      function propose(p) {
        const x=p.x-112,y=p.y-114;
        if(Math.hypot(x,y)<24)return;
        const degrees=spin(Math.round(Math.atan2(x,-y)*24/tau)*15);
        show(degrees,"seek");
      }
      io.bind(knob,{
        outside:true,start:propose,move:propose,
        release(p){
          if(p.x<0||p.x>218||p.y<0||p.y>230)show(io.value);
          else {propose(p);io.commit(reading);}
        },
        cancel(){show(io.value);}
      });
      io.listen(knob,"touchstart",e=>{if(io.dragging&&e.cancelable)e.preventDefault();},{passive:false});
      io.listen(knob,"input",()=>{
        if(io.dragging)show(reading,"seek");else io.commit(knob.valueAsNumber,"input");
      });
      return {
        sync(n,old,via){
          show(n);
          if(!via)glow.seek(n);
        },
        draw(g){paintPanel(g,spin(glow.x),reading,io.parameter);}
      };
    }
  };
});
