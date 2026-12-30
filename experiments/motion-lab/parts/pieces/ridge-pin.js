// A small, fictional profile. A pinned sample stays fixed while the probe travels.
AriaParts.install(function ridgePin(kit) {
  "use strict";
  const { box, line, path, oval, text, gradient, clamp, mix }=kit;
  const profile=[410,475,530,498,650,716,605,747,879,792,836];
  const green="#173f40",mint="#cce6cb",stock="#fff8d7",orange="#bb421f",mono="ui-monospace,monospace";
  const x=i=>31+32*i;
  const y=i=>{
    const n=clamp(i,0,10),j=Math.min(Math.floor(n),9);
    return 151-(mix(profile[j],profile[j+1],n-j)-400)*.18;
  };
  const km=i=>(i/2).toFixed(1);
  const addr=(i,j)=>i+"@"+j;
  const split=v=>v.split("@").map(Number);
  function normalize(v) {
    if(typeof v!=="string"||!/^(?:[0-9]|10)@(?:[0-9]|10)$/.test(v))throw new TypeError("Use probe@pin with indices from 0 to 10");
    return v;
  }
  function flag(g,i) {
    const l=x(i),b=y(i);
    const tipY=Math.max(49,b-34),reach=l>342?-18:18;
    line(g,l,b,l,tipY,green,3);
    const tip=new Path2D();
    tip.moveTo(l,tipY);tip.lineTo(l+reach,tipY+5);tip.lineTo(l,tipY+10);tip.closePath();
    path(g,tip,orange,green,1.4);
    oval(g,l,b,4,4,stock,green,2);
  }
  function chart(g,p,q,spacing) {
    g.save();
    box(g,12,46,358,126,8,gradient(g,20,48,20,154,"#c4dcca","#f3ecb9"));
    g.clip();
    oval(g,235,78,20,20,"#fff7ce");
    for(let i=0;i<3;i++){
      const ridge=new Path2D();
      ridge.moveTo(3,172);
      for(let n=0;n<=40;n++){
        const h=97+13*i+Math.sin(n*.39+i*2)*14+Math.cos(n*.96+i)*8;
        ridge.lineTo(n*10,h);
      }
      ridge.lineTo(396,172);
      path(g,ridge,["#aac6b3","#82ada2","#5d948d"][i]);
    }
    const shape=new Path2D(),edge=new Path2D();
    shape.moveTo(10,175);
    shape.lineTo(10,161);
    edge.moveTo(10,161);
    for(let j=0;j<=10;j++){
      shape.lineTo(x(j),y(j));
      edge.lineTo(x(j),y(j));
    }
    shape.lineTo(374,90);shape.lineTo(374,177);shape.closePath();
    edge.lineTo(374,90);
    path(g,shape,green);
    g.save();g.clip(shape);
    for(let i=0;i<146;i+=spacing) {
      const c=new Path2D();
      c.moveTo(8,156+i);
      for(let j=0;j<=10;j++)c.lineTo(x(j),y(j)+i*(1+.3*Math.cos(j*.51+i*.014)));
      c.lineTo(374,90+i);
      path(g,c,null,"#6ca49696",1.2);
    }
    g.restore();
    const a=x(Math.min(p,q)),b=x(Math.max(p,q));
    if(a<b)box(g,a,46,b-a,126,0,"#fbea873d");
    g.save();g.setLineDash([4,4]);
    for(const mark of [p,q])line(g,x(mark),47,x(mark),169,"#fff4cca6",1.4);
    g.restore();
    path(g,edge,null,stock,2);
    if(a<b) {
      g.save();g.beginPath();g.rect(a,47,b-a,128);g.clip();
      path(g,edge,null,"#ffac5e",4);g.restore();
    }
    for(let k=0;k<=10;k++)oval(g,x(k),y(k),2.5,2.5,stock,green,1.2);
    flag(g,q);
    oval(g,x(p),y(p),8.7,8.7,orange,stock,2.8);
    oval(g,x(p),y(p),2.3,2.3,stock);
    g.restore();
  }
  function surface(g,p,q,selection,anchor,spacing) {
    box(g,3,7,377,220,17,"#826e48");
    box(g,3,3,377,218,17,stock,green,2);
    text(g,km(selection)+" km",20,27,19,green,750,"left",mono);
    text(g,profile[selection]+" m",180,27,19,green,750,"center",mono);
    const diff=profile[selection]-profile[anchor];
    text(g,"Δ "+(diff>0?"+":"")+diff+" m",360,27,17,orange,800,"right",mono);
    chart(g,p,q,spacing);
    text(g,"Flag  "+km(anchor)+" km",23,196,16,green,750,"left",mono);
    box(g,231,180,137,33,11,selection===anchor?mint:green);
    text(g,selection===anchor?"Pinned":"Pin here",300,197,16,selection===anchor?green:stock,730);
  }
  return {
    id:"ridge-pin",width:384,height:232,initial:"5@2",
    parameter:{name:"Contour gap",min:5,max:18,start:10,unit:"px"},
    normalize,
    setup(io) {
      let [active,fixed]=split(io.value);
      const probe=io.track(active,3.7,.79),flag=io.track(fixed,2.63,.85);
      const input=io.control("range","Probe position",[12,41,358,132,8],{min:0,max:10,step:1});
      const pin=io.control("button","Pin here",[227,175,145,43,11]);
      const status=io.status(),css=io.doc.createElement("style");
      css.textContent="@media(forced-colors:active){.vis{inset:5% 3% auto;white-space:normal;font:600 13px/1.2 system-ui}.hit[type=range]{height:25%!important;top:41%!important}}";
      io.root.append(css);
      function show(i,direct=false) {
        active=clamp(Math.round(i),0,10);
        input.value=String(active);
        input.setAttribute("aria-valuetext",km(active)+" km, "+profile[active]+" m");
        probe[direct?"seek":"to"](active);
        pin.setAttribute("aria-disabled",String(fixed===active));
        if(!io.dragging)status(km(active)+" km, "+profile[active]+" m. Flag "+km(fixed)+" km. Difference "+(profile[active]-profile[fixed])+" m.");
      }
      function preview(p){show((p.x-31)/32,true);}
      const cancel=()=>show(split(io.value)[0]);
      io.bind(input,{
        outside:true,start:preview,move:preview,
        release(p){preview(p);io.commit(addr(active,fixed));},cancel
      });
      io.listen(input,"touchstart",e=>{if(io.dragging&&e.cancelable)e.preventDefault();},{passive:false});
      io.listen(input,"input",()=>{
        if(io.dragging)show(active,true);
        else io.commit(addr(input.valueAsNumber,fixed),"input");
      });
      io.bind(pin,{
        release(){io.commit(addr(active,active));},
        activate(){io.commit(addr(active,active),"activate");}
      });
      return {
        sync(v,old,via) {
          const pair=split(v);
          fixed=pair[1];
          flag[via?"to":"seek"](fixed);
          show(pair[0],!via);
        },
        draw(g){surface(g,clamp(probe.x,0,10),clamp(flag.x,0,10),active,fixed,io.parameter);}
      };
    }
  };
});
