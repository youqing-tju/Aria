// Four drawn glyphs with fixed ink thickness and variable counter widths.
AriaParts.install(function typeStretch(kit) {
  "use strict";
  const { box, line, text, path, oval, mix, clamp, scale }=kit;
  const ink="#16181c",stock="#f4eece",acid="#ec4924",cyan="#95e4e7";
  const mono="ui-monospace,monospace",low=60,high=140,start=153,span=191,gap=6;
  const u=n=>(n-low)/(high-low);
  const width=n=>Math.round(scale(n,low,high));
  function glyph(g,i,w,t) {
    const h=90,r=Math.min(w*.44,21);
    if(i===0||i===1){
      const bowl=new Path2D(),cap=i===0?h:56;
      // Use the same sampled corners for both contours. This keeps the outer O
      // stable when the renderer switches between short and long paint sequences.
      function contour(inset,radius) {
        const left=inset,top=inset,right=w-inset,bottom=cap-inset;
        const quarter=(x,y,q)=>{
          for(let j=0;j<=8;j++) {
            const angle=(q+j/8)*Math.PI/2;
            bowl.lineTo(x+radius*Math.cos(angle),y+radius*Math.sin(angle));
          }
        };
        bowl.moveTo(left+(i===0?radius:0),top);
        quarter(right-radius,top+radius,-1);
        quarter(right-radius,bottom-radius,0);
        if(i===0) {
          quarter(left+radius,bottom-radius,1);
          quarter(left+radius,top+radius,2);
        } else bowl.lineTo(left,bottom);
        bowl.closePath();
      }
      contour(0,r);
      contour(t,Math.max(1,r-t));
      g.fillStyle=ink;g.fill(bowl,"evenodd");
      if(i===1)box(g,0,cap-1,t,h-cap+1,0,ink);
    } else if(i===2) {
      box(g,0,0,t,h,0,ink);
      for(const y of [0,(h-t)/2,h-t])box(g,t-1,y,(y===0||y===h-t?w:w*.83)-t+1,t,0,ink);
    } else {
      box(g,0,0,t,h,0,ink);
      box(g,w-t,0,t,h,0,ink);
      const slash=new Path2D();
      slash.moveTo(0,0);
      slash.lineTo(t+.25,0);
      slash.lineTo(w,h);
      slash.lineTo(w-t-.25,h);
      path(g,slash,ink);
    }
  }
  function paint(g,edge,forms,reading,weight) {
    box(g,5,8,370,188,5,"#402e28");
    box(g,3,3,370,188,5,stock,ink,2);
    box(g,3,3,370,35,[5,5,0,0],acid,ink,1.8);
    for(let i=0;i<5;i++)box(g,16+i*5,12,2+(i%2),16,0,ink);
    text(g,"WIDTH",54,21,16,ink,900,"left",mono);
    text(g,reading+"%",357,21,19,ink,900,"right",mono);
    const h=start+span*clamp(edge);
    for(let i=0;i<21;i++){
      const x=start+span*i/20;
      line(g,x,158,x,i%5?163:168,ink,i%5?1:1.7);
    }
    for(let j=0;j<3;j++)text(g,60+40*j,start+span*j/2,179,12,ink,650,"center",mono);
    for(const y of [51,96,141])line(g,12,y,363,y,"#bf7d63",.85);
    for(let j=0;j<11;j++){
      const x=h+19+j*17;
      if(x<360)for(let y=54;y<=139;y+=8)oval(g,x,y,1.6,1.6,"#c5523b");
    }
    const proportions=forms.map(a=>1+.75*clamp(a.x));
    const sum=proportions.reduce((a,b)=>a+b);
    let x=17;
    for(let i=0;i<4;i++){
      const w=(h-28-gap*3)*proportions[i]/sum;
      g.save();
      g.translate(x,51);
      glyph(g,i,w,Math.min(weight,(w-4)/2));
      g.restore();
      x+=w+gap;
    }
    const y=96;
    box(g,h-4,43,8,106,0,cyan,ink,1.6);
    box(g,h-9,y-17,19,34,3,cyan,ink,1.7);
    for(const s of [-1,0,1])line(g,h+s*4,y-7,h+s*4,y+7,ink,1.6);
    text(g,"← DRAG →",16,171,14,ink,850,"left",mono);
  }
  return {
    id:"type-stretch",width:378,height:200,initial:92,
    parameter:{name:"Ink width",min:5,max:14,start:10,unit:"px"},
    normalize:width,
    setup(io) {
      const input=io.control("range","Type width",[11,41,354,115,4],{min:low,max:high,step:1});
      const edge=io.track(u(io.value),3.62,.78);
      const forms=[1.57,1.94,2.74,3.85].map(speed=>io.track(u(io.value),speed,.69));
      const caption=io.doc.createElement("span"),css=io.doc.createElement("style");
      caption.setAttribute("aria-hidden","true");
      css.textContent="span{display:none}@media(forced-colors:active){span{display:block;position:absolute;inset:4% 2% auto;font:600 14px/1.3 system-ui;text-align:center;pointer-events:none}}";
      io.root.append(caption,css);
      let current=io.value,offset=0;
      function show(next,direct=false) {
        current=width(next);
        input.value=String(current);
        input.setAttribute("aria-valuetext",current+" percent width");
        caption.textContent="Width "+current+"%";
        edge[direct?"seek":"to"](u(current));
        forms.forEach(f=>f.to(u(current)));
      }
      function preview(p){show(mix(low,high,(p.x-start-offset)/span),true);}
      io.bind(input,{
        outside:true,
        start(p){
          const dist=p.x-start-clamp(edge.x)*span;
          offset=Math.abs(dist)<14?dist:0;
          preview(p);
        },
        move:preview,
        release(p){preview(p);io.commit(current);},
        cancel(){show(io.value);}
      });
      io.listen(input,"touchstart",e=>{if(io.dragging&&e.cancelable)e.preventDefault();},{passive:false});
      io.listen(input,"input",()=>{
        if(io.dragging)show(current,true);else io.commit(input.valueAsNumber,"input");
      });
      return {
        sync(n,old,via){
          show(n);
          if(!via)for(const t of [edge,...forms])t.seek(u(n));
        },
        draw(g){paint(g,edge.x,forms,current,io.parameter);}
      };
    }
  };
});
