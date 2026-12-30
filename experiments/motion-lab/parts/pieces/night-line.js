// A three-stop grip pulls a miniature itinerary over a two-plane dusk landscape.
AriaParts.install(function nightLine(kit) {
  "use strict";
  const {box,oval,text,clamp,line,gradient,radial,scale}=kit;
  const sky="#1a1943", ice="#acffec", fog="#ffe6cd", lilac="#b1b5fd", pink="#ff709f";
  const rows=[["Viaduct","21:08","6 min"],["Old market","21:19","17 min"],["South pier","21:32","30 min"]];
  const yFor=n=>181-65*n;
  const bounds=n=>[14,yFor(n),340,49,18];
  const mono="monospace";
  function city(doc,layer) {
    const c=doc.createElement("canvas");
    c.width=976;
    c.height=332;
    const g=c.getContext("2d");
    g.scale(2,2);
    const paint=layer?"#19163f":"#74468b";
    for(let i=0,x=0;x<488;i++) {
      const w=15+(i*13+5*layer)%24;
      const h=24+(i*43+layer*71)%78;
      const y=166-h;
      box(g,x,y,w,h,0,paint);
      if(i%3===1) {
        box(g,x+w*.22,y-8,w*.56,9,0,paint);
        line(g,x+w/2,y,x+w/2,y-24,paint,2);
        oval(g,x+w/2,y-24,1.7,1.7,pink);
      }
      for(let row=0;row<(h-9)/9;row++) {
        for(let col=0;col<(w-7)/7;col++) {
          if((i*11+col*19+row*13)%5>1) continue;
          box(g,x+4+7*col,y+6+9*row,3.5,4,.5,(i+col+row)%4?lilac:fog);
        }
      }
      x+=w+2+(i*7)%5;
    }
    return c;
  }
  function night(g,layers,t,drift) {
    box(g,3,3,362,230,27,gradient(g,0,2,0,172,"#19194b","#5d42a1","#ed719d","#ffbe85"),sky,2);
    g.save();
    g.clip();
    for(let i=0;i<21;i++) {
      const s=.5+i%3*.38;
      oval(g,i*137%356+6,i*47%78+8,s,s,i%2?fog:lilac);
    }
    const x=243-t*drift*.35, y=81-t*16;
    oval(g,x,y,68,68,radial(g,x,y,68,"#ffad94","#f8949768","#fd808400"));
    oval(g,x,y,37,37,gradient(g,0,y-37,0,y+37,"#fff0af","#ff9873"));
    for(let i=0;i<2;i++) {
      const dx=(i?-3:-58)+(i?-1:.52)*t*drift;
      g.drawImage(layers[i],dx,i?12:0,488,166);
    }
    box(g,0,166,368,72,0,sky);
    for(let i=0;i<8;i++) line(g,0,169+i*9,368,169+i*9,"#514690",1);
    g.save();
    g.translate(22+t*drift*1.7,127);
    for(let i=0;i<2;i++) {
      const x=77*i;
      box(g,x+1,1,74,29,7,"#241744",sky,2);
      box(g,x,0,74,24,6,ice,sky,2);
      box(g,x,17,74,4,0,pink);
      for(let j=0;j<4;j++) box(g,x+5+16*j,5,13,9,2,"#353266");
      for(const u of [14,54]) oval(g,x+u,27,4,4,sky,lilac,1);
    }
    oval(g,149,15,3,3,fog);
    g.restore();
    box(g,23,19,92,22,11,"#191c45bf","#d3caff85");
    text(g,"LAST TRAM",69,31,11,ice,800,"center",mono);
    g.restore();
  }
  function drawer(g,t) {
    g.save();
    g.beginPath();
    g.roundRect(3,3,362,230,26);
    g.clip();
    g.translate(14,yFor(t));
    box(g,0,0,340,225,18,"#151538","#9dbbfa",1.6);
    box(g,145,7,50,4,2,lilac);
    text(g,"Night line",19,29,18,"#fffbff",750,"left");
    text(g,"N / 03",263,30,14,ice,650,"right",mono);
    for(let i=0;i<3;i++) {
      const active=Math.round(t)===i;
      oval(g,287+i*13,30,active?4:3,active?4:3,active?ice:"#685e9a");
    }
    for(let i=0;i<3;i++) {
      const cy=62+40*i;
      if(i<2) line(g,24,cy,24,cy+40,pink,2);
      oval(g,24,cy,5,5,sky,pink,2.5);
      text(g,rows[i][0],40,cy,16,"#fffbff",550,"left");
      text(g,rows[i][1],228,cy,15,ice,600,"right",mono);
      text(g,rows[i][2],316,cy,14,lilac,600,"right",mono);
    }
    g.restore();
  }
  return {
    id:"night-line",width:368,height:236,initial:0,
    parameter:{name:"Parallax",min:0,max:48,start:26,unit:"px"},
    normalize:v=>Math.round(scale(v,0,2)),
    setup(io) {
      const layers=[city(io.doc,0),city(io.doc,1)];
      const grip=io.track(io.value,2.7,.81), landscape=io.track(io.value,2.12,.79);
      const handle=io.control("button","Night line",bounds(io.value),{"aria-controls":"itinerary"});
      const list=io.doc.createElement("ol");
      list.className="vis";
      list.id="itinerary";
      const items=rows.map(row=>{
        const li=io.doc.createElement("li");
        li.textContent=row.join(", ");
        list.append(li);
        return li;
      });
      const say=io.status(), help=io.doc.createElement("style");
      help.textContent="@media(forced-colors:active){#itinerary{inset:auto 2% 1%;list-style:none;text-align:center;font-size:13px;margin:0;padding:0}.vis:not(#itinerary){inset:1% 0 auto}}";
      io.root.append(list,help);
      handle.style.touchAction="none";
      let y,origin,moving;
      const preview=p=>{
        moving ||= Math.abs(y-p.y)>5;
        if(!moving) return;
        grip.seek(clamp(origin+(y-p.y)/65,0,2));
        landscape.to(grip.x);
      };
      const cancel=()=>{grip.to(io.value);landscape.to(io.value);};
      const cycle=()=> (io.value+1)%3;
      io.bind(handle,{
        outside:true,
        start(p){y=p.y;origin=grip.x;moving=false;},
        move:preview,
        release(p){
          preview(p);
          if(p.x<14||p.x>354||p.y<0||p.y>234||(!moving&&!p.inside)) cancel();
          else io.commit(moving?grip.x:cycle());
        },
        cancel,
        activate(){io.commit(cycle(),"activate");}
      });
      io.listen(handle,"keydown",e=>{
        const keys={ArrowUp:io.value+1,ArrowDown:io.value-1,Home:0,End:2,Escape:0};
        if(e.defaultPrevented||io.dragging||!Object.hasOwn(keys,e.key)) return;
        e.preventDefault();
        io.commit(keys[e.key],"keyboard");
      });
      return {
        sync(v,old,via) {
          const n=[0,2,3][v];
          items.forEach((li,i)=>li.hidden=i>=n);
          list.hidden=!n;
          handle.setAttribute("aria-expanded",String(!!n));
          say(["Collapsed","Next two stops","All three stops"][v]);
          for(const track of [grip,landscape]) track[via?"to":"seek"](v);
        },
        draw(g) {
          const t=clamp(grip.x,0,2);
          io.place(handle,bounds(t));
          night(g,layers,clamp(landscape.x,0,2),io.parameter);
          drawer(g,t);
        }
      };
    }
  };
});
