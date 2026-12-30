// Two ordered endpoints travel as a single value. The host owns the actual media.
AriaParts.install(function flightTrim(kit) {
  "use strict";
  const { line, path, box, oval, text, gradient, clamp, tau, mix }=kit;
  const ink="#151b25",bone="#f3eee0",amber="#ffc449",cyan="#8be0ed",mono="ui-monospace,monospace";
  const pitch=27,x0=31;
  const at=n=>x0+pitch*n;
  const label=n=>String(n).padStart(2,"0");
  const encode=([a,b])=>label(a)+"-"+label(b);
  const decode=v=>v.split("-").map(Number);
  function normalize(v) {
    if(typeof v!=="string"||!/^\d\d-\d\d$/.test(v))throw new TypeError("Use two two-digit seconds separated by a hyphen");
    const [a,b]=decode(v);
    if(b>12||a+2>b)throw new RangeError("Select at least two seconds within 0 to 12");
    return v;
  }
  function strip(g,a,b,swing) {
    box(g,15,47,356,84,7,"#0a0d18");
    const sky=gradient(g,0,65,0,115,"#1b87ab","#81daea","#f1facc");
    for(let j=0;j<12;j++) {
      g.save();
      g.translate(at(j)+1,62);
      box(g,0,0,25,54,1,sky);
      g.clip();
      const phase=j*tau/6+swing*(j+1)*.06;
      const high=10*Math.sin(phase);
      oval(g,140-26*j,14,9,9,"#fff2a5");
      path(g,"M-4 46L7 38L17 45L23 39L30 47V60H-4Z","#4094af");
      path(g,"M-3 51L5 47L17 52L31 43V60H-3Z","#1b5777");
      g.translate(12,24+4*Math.cos(phase));
      const wing=new Path2D();
      wing.moveTo(-9,3);
      wing.quadraticCurveTo(-9,high*.6-5,-3,high-5);
      wing.lineTo(1,1);
      wing.lineTo(10,-2);
      wing.lineTo(6,2);
      wing.lineTo(1,4);
      wing.lineTo(-4,6);
      path(g,wing,bone,ink,.85);
      path(g,"M-1 2L-9 6L-6 1Z",ink);
      g.restore();
    }
    for(let x=23;x<365;x+=12) for(const y of [51,120])box(g,x,y,6,6,1.4,"#b7b4a6");
    box(g,15,47,at(a)-15,84,0,"#111827c9");
    box(g,at(b),47,371-at(b),84,0,"#111827c9");
    box(g,at(a),51,Math.max(1,(b-a)*pitch),75,2,null,amber,2.9);
    for(const x of [at(a),at(b)]) {
      box(g,x-9,43,18,92,5,amber,ink,1.5);
      for(let i=0;i<3;i++)line(g,x-5,82+i*6,x+5,82+i*6,ink,2);
      path(g,"M"+(x-5)+" 139h10l-5 6Z",amber);
    }
  }
  function paint(g,a,b,pair,kick,swing) {
    box(g,4,7,378,211,19,"#091118");
    box(g,4,3,378,210,19,gradient(g,3,3,180,212,"#333f52","#1b2330"),"#11131d",2);
    text(g,"FLIGHT  /  12s",22,26,15,cyan,750,"left",mono);
    text(g,label(pair[0])+" – "+label(pair[1])+" s",362,26,17,bone,750,"right",mono);
    strip(g,a,b,swing);
    for(let i=0;i<=12;i++) line(g,at(i),149,at(i),i%3?154:158,i%3?"#9facbb":bone,1.35);
    const span=pair[1]-pair[0];
    text(g,span+" SECONDS",193,185,16,bone,800,"center",mono);
    for(const i of [0,1]) {
      const x=i?260:21,enabled=i?pair[1]<12:pair[0]>0;
      const y=165+clamp(kick[i])*3;
      box(g,x,170,105,34,8,"#0d1620");
      box(g,x,y,105,34,8,enabled?"#c9f0eb":"#4b5362",ink,1.3);
      text(g,i?"Later →":"← Earlier",x+52.5,y+18,16,enabled?ink:"#d5d7db",700);
    }
  }
  return {
    id:"flight-trim",width:386,height:221,initial:"02-09",
    parameter:{name:"Wing offset",min:0,max:7,start:2,unit:""},
    normalize,
    setup(io) {
      const pair=decode(io.value),tracks=pair.map(v=>io.track(v,3.2,.9));
      const push=[0,1].map(()=>io.track(0,4.5,.71));
      const bounds=x=>[at(x)-20,40,40,104,10];
      const label=io.status(),css=io.doc.createElement("style");
      css.textContent="@media(forced-colors:active){.vis{inset:4% 2% auto;font:600 13px system-ui;white-space:normal}input.hit{left:5%!important;width:90%!important;height:17%!important}input.hit:nth-of-type(1){top:26%!important}input.hit:nth-of-type(2){top:49%!important}}";
      io.root.append(css);
      const handles=pair.map((value,i)=>{
        const field=io.control("range",i?"End time":"Start time",bounds(value),{min:0,max:12,step:1});
        let offset=0;
        const move=p=>{
          const n=Math.round((p.x-x0-offset)/pitch);
          pair[i]=i?clamp(n,pair[0]+2,12):clamp(n,0,pair[1]-2);
          render();
          tracks[i].seek(pair[i]);
        };
        io.bind(field,{
          outside:true,
          start(p){offset=p.x-at(pair[i]);},move,
          release(p){move(p);io.commit(encode(pair));},
          cancel:restore
        });
        io.listen(field,"touchstart",e=>{if(io.dragging&&e.cancelable)e.preventDefault();},{passive:false});
        io.listen(field,"input",()=>{
          if(io.dragging){render();return;}
          pair[i]=field.valueAsNumber;
          io.commit(encode(pair),"input");
        });
        return field;
      });
      const steps=["Earlier","Later"].map((name,i)=>{
        const button=io.control("button",name,[i?252:14,160,119,47,10]);
        const move=via=>{
          const sign=i?1:-1;
          if(pair[0]+sign<0||pair[1]+sign>12)return;
          push[i].to(0);
          push[i].kick(31);
          io.commit(encode(pair.map(v=>v+sign)),via);
        };
        io.bind(button,{
          start(){push[i].to(1);},cancel(){push[i].to(0);},
          release(){move("pointer");},activate(){move("activate");}
        });
        return button;
      });
      function render() {
        handles[0].max=String(pair[1]-2);
        handles[1].min=String(pair[0]+2);
        handles.forEach((el,i)=>{
          el.value=String(pair[i]);
          el.setAttribute("aria-valuetext",pair[i]+(pair[i]===1?" second":" seconds"));
        });
        steps.forEach((el,i)=>el.setAttribute("aria-disabled",String(i?pair[1]===12:pair[0]===0)));
      }
      function restore(){
        const v=decode(io.value);
        pair.splice(0,2,...v);
        render();tracks.forEach((t,i)=>t.to(v[i]));
      }
      return {
        sync(n,old,via) {
          restore();
          if(!via){tracks.forEach((t,i)=>t.seek(pair[i]));push.forEach(t=>t.seek(0));}
          label("Start "+pair[0]+" s, end "+pair[1]+" s");
        },
        draw(g) {
          const a=clamp(tracks[0].x,0,10),b=clamp(tracks[1].x,a+2,12);
          io.place(handles[0],bounds(a));io.place(handles[1],bounds(b));
          paint(g,a,b,pair,push.map(t=>t.x),io.parameter);
        }
      };
    }
  };
});
