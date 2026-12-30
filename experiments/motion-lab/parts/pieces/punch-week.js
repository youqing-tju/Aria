// One drag paints a contiguous row. Revisiting a cell applies the same state.
AriaParts.install(function punchWeek(kit) {
  "use strict";
  const { box, line, oval, text, path, gradient, clamp, ease, scale, tau }=kit;
  const names=["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"];
  const mint="#7cbea0",stock="#fff1ba",ink="#163b3a",oxide="#ab382b",type="ui-monospace,monospace";
  const center=i=>42+i*49;
  const has=(bits,i)=>!!(bits&(1<<i));
  const count=v=>names.filter((d,i)=>has(v,i)).length;
  function hole(g,x,t,selected) {
    g.save();g.translate(x,97);
    const p=clamp(t),r=15.7*ease(p);
    oval(g,0,1,17,17,"#d5a967",ink,1.5);
    oval(g,0,-1,16.5,16.5,"#fff6cd",ink,1.45);
    if(r>0) {
      oval(g,0,0,r,r,gradient(g,0,-15,0,13,"#0d2a2f","#143934","#22735a"));
      if(p>.55)path(g,"M-7 0L-2 5L8 -6",null,stock,2.8);
    }
    if(p<.999 && p>.01) {
      const size=15.4*(1-p*p);
      g.save();g.translate(8*p,-p*27);g.rotate(p*2.3);
      oval(g,0,0,size,size*(1-p*.55),stock,"#90653e",1.1);
      line(g,-size*.53,1,size*.5,1,"#bc915d",1);
      g.restore();
    }else if(!selected&&p<=.01)line(g,-4,0,4,0,"#a38358",1.8);
    g.restore();
  }
  function face(g,tracks,v,tear,die) {
    box(g,3,9,373,187,21,"#193c38");
    box(g,3,4,373,184,20,gradient(g,0,0,0,181,"#9ed7b5",mint,"#599980"),ink,1.9);
    box(g,10,11,359,167,16,null,"#c3f2c2",1.4);
    box(g,16,20,347,119,4,"#9b6741");
    box(g,15,17,347,119,4,stock,ink,1.8);
    box(g,15,17,347,31,4,ink);
    text(g,"WEEK  PASS",26,33,16,stock,800,"left",type);
    text(g,"0"+count(v)+" / 07",346,33,15,stock,800,"right",type);
    for(let i=0;i<7;i++){
      const x=center(i),on=has(v,i);
      if(i>0)for(let k=0;k<11;k++)line(g,x-24.5,51+k*7.5,x-24.5,54+k*7.5,"#b18c5d",1.3);
      text(g,names[i].slice(0,3).toUpperCase(),x,65,16,i>4?oxide:ink,800,"center",type);
      hole(g,x,tracks[i].x,on);
      if(on)line(g,x-10,121,x+10,121,oxide,3.5);
    }
    for(let j=0;j<tear;j++){
      const x=22+(j+.5)*333/tear;
      oval(g,x,135,3,3,"#9b6741");
    }
    text(g,"←  PAINT  →",29,159,13,ink,800,"left",type);
    const x=clamp(die,0,6)*49+42;
    line(g,170,159,345,159,"#2b5a50",2.6);
    for(let i=0;i<7;i++)oval(g,170+i*29,159,3.5,3.5,has(v,i)?stock:ink,ink,1);
    if(die!==null)path(g,"M"+(x-6)+" 42h12l-6 7Z","#f27b54");
  }
  return {
    id:"punch-week",width:380,height:201,initial:21,
    parameter:{name:"Perforations",min:12,max:38,start:25,unit:""},
    normalize:v=>Math.round(scale(v,0,127)),
    setup(io) {
      const tracks=names.map((_,i)=>io.track(+has(io.value,i),3.07,.86));
      const die=io.track(0,4,.82),say=io.status(),style=io.doc.createElement("style");
      style.textContent="@media(forced-colors:active){.vis{inset:7% 3% auto;font:600 13px system-ui;white-space:normal}.hit{font-size:11px;white-space:nowrap}.hit span{display:none}.hit[aria-checked=true]{border:3px double ButtonText;text-decoration:underline}}";
      io.root.append(style);
      let shown=io.value,last=0,mark,origin=0;
      function set(v,method){
        shown=v;
        tracks.forEach((track,i)=>track[method](+has(v,i)));
      }
      function fill(i){
        let next=shown;
        for(let j=Math.min(last,i);j<=Math.max(last,i);j++) {
          next=mark?next|(1<<j):next&~(1<<j);
        }
        last=i;die.to(i);set(next,"to");
      }
      const point=p=>p.x>=17&&p.x<360&&p.y>=44&&p.y<=138?Math.floor((p.x-17)/49):-1;
      function cancel(){set(io.value,"to");die.seek(origin);}
      const boxes=names.map((name,i)=>{
        const item=io.control("button",name,[19+i*49,49,45,81,7],{role:"checkbox"});
        const suffix=io.doc.createElement("span");
        suffix.textContent=name.slice(3);
        item.replaceChildren(name.slice(0,3),suffix);
        item.style.touchAction="pan-y";
        io.bind(item,{
          outside:true,
          start(){
            origin=die.target;
            last=i;mark=!has(io.value,i);fill(i);
          },
          move(p){const j=point(p);if(j>=0&&j!==last)fill(j);},
          release(p){
            const j=point(p);
            if(j<0){cancel();return;}
            fill(j);
            io.commit(shown,"paint");
          },
          cancel,
          activate(){io.commit(io.value^(1<<i),"activate");}
        });
        return item;
      });
      return {
        sync(n,old,via){
          die.seek(0);
          set(n,via?"to":"seek");
          boxes.forEach((el,i)=>el.setAttribute("aria-checked",String(has(n,i))));
          say(count(n)+" of 7 days selected");
        },
        draw(g){face(g,tracks,shown,Math.round(io.parameter),io.dragging?die.x:null);}
      };
    }
  };
});
