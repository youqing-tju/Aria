// The aperture encodes exposed area. The horizontal rail keeps precision at small values.
AriaParts.install(function irisFader(kit) {
  "use strict";
  const { box, oval, line, text, gradient, radial, clamp, mix, scale, tau } = kit;
  const left = 174, right = 334, travel = right-left;
  const metal = ["#b1b6b8","#e0dfdb","#858989","#b1b2ac","#747778"];
  const type = "ui-monospace, 'Courier New', monospace";

  // Resolve the fixed knurling once. Only the blades have to be redrawn on a scrub.
  function knurl(doc) {
    const surface=doc.createElement("canvas");
    surface.width=surface.height=420;
    const g=surface.getContext("2d");
    g.scale(3,3);
    g.lineCap=g.lineJoin="round";
    g.translate(70,70);
    const disk = (r,fill,edge,w) => oval(g,0,0,r,r,fill,edge,w);
    disk(67,"#151617","#505355",1.5);
    disk(61,gradient(g,-27,-58,40,63,...metal),"#101213",2);
    disk(56,radial(g,-24,-35,85,"#43474a","#16181a","#282828"));
    for(let i=0;i<96;i++) {
      g.save();
      g.rotate(i*tau/96);
      line(g,0,57,0,60,i%2 ? "#2f343a9e" : "#d9d8cf9e",1.25);
      g.restore();
    }
    disk(49,"#090b0f","#4b4c4e",1.2);
    return surface;
  }

  function aperture(g, amount, blades, ring) {
    g.drawImage(ring,12,13,140,140);
    g.save();
    g.translate(82,83);
    const disk = (r,fill,edge,w) => oval(g,0,0,r,r,fill,edge,w);
    disk(46,radial(g,-10,-12,60,"#fffde4","#ffd467","#f2771f"));
    const n = blades, a = tau/n, R = 46.4;
    // For a regular polygon with fixed blade count the exposed area scales with r squared.
    const r = Math.sqrt(amount)*42;
    const seam = Math.acos((r/R)*Math.cos(a/2))-a/2;
    g.rotate(-.35+amount*.44);
    for(let i=0;i<n;i++) {
      g.save();
      g.rotate(a*i);
      const start = -seam;
      g.beginPath();
      g.moveTo(r,0);
      g.lineTo(R*Math.cos(start),R*Math.sin(start));
      g.arc(0,0,R,start,start+a);
      g.lineTo(r*Math.cos(a),r*Math.sin(a));
      g.closePath();
      const lit = .5+.5*Math.sin(i*a+amount*.44);
      const v = Math.round(59+lit*21);
      const shade = "rgb("+v+","+(v+3)+","+(v+8)+")";
      g.fillStyle=gradient(g,0,16,38,-14,"#17191f",shade,"#282a31");
      g.fill();
      g.strokeStyle="#0b0e10";
      g.lineWidth=.8;
      g.stroke();
      line(g,r+1,.5,R*Math.cos(start),R*Math.sin(start)+1,"#ffffff35",.5);
      g.restore();
    }
    if(amount>.005) disk(r*1.45,radial(g,0,0,r*1.45,"#fff9cd48","#ffb42c3d","#de831500"));
    disk(46.4,null,"#0b0d0f",2.2);
    g.restore();
  }

  function draw(g, level, reading, press, blades, ring) {
    const p=clamp(level), y=107;
    box(g,5,8,360,155,25,"#00000048");
    box(g,5,7,360,151,25,"#080b10");
    box(g,5,3,360,151,25,gradient(g,0,5,74,146,"#515457","#2d3034","#202327"),"#71767a",1);
    box(g,8,6,354,145,22,null,"#16181a",1);
    for(const X of [25,344]) for(const Y of [23,134]) {
      oval(g,X,Y,4,4,"#16181a","#777",.8);
      line(g,X-1.6,Y-1.6,X+1.6,Y+1.6,"#92928e",1);
    }
    aperture(g,p,blades,ring);
    text(g,"L I G H T",167,43,12,"#f4efe4",700,"left",type);
    text(g,String(reading).padStart(3,"0")+"%",341,43,24,"#ffc765",700,"right",type);
    for(let i=0;i<=32;i++) {
      const x = left+i*travel/32;
      const lit=i<=32*p && p>0;
      box(g,x-1,67-(i%4 ? 0 : 3),2.4,i%4 ? 7 : 10,.9,lit?"#ffb044":"#858887");
    }
    box(g,left-8,y-7,travel+16,14,7,"#111216","#474b4e",1);
    box(g,left-5,y-3,travel+10,5,2.5,"#050709");
    box(g,left-3,y-2.8,p*travel+4,4.8,2.4,"#faa03c");
    const x=mix(left,right,p), k=clamp(press);
    g.save();
    g.translate(x,y+k*2);
    box(g,-12, -18,26,43,6,"#0008");
    box(g,-14, -22,28,43,5,gradient(g,0,-22,0,21,...metal),"#101115",1);
    box(g,-11,-18,22,33,3,gradient(g,0,-18,0,15,"#393b3a","#242526","#454649"));
    for(let i=-2;i<3;i++) line(g,-8,i*5-1,8,i*5-1,i?"#777a78":"#ffbc52",i?1.1:3);
    g.restore();
  }

  return {
    id:"iris-fader", width:370, height:166, initial:32,
    parameter:{name:"Blade count",min:5,max:12,start:8,unit:""},
    normalize:v=>Math.round(scale(v,0,100)),
    setup(io) {
      const ring=knurl(io.doc);
      const knob=io.track(io.value/100,4.6,.94), press=io.track(0,5);
      const input=io.control("range","Light level",[151,56,205,83,16],
        {min:0,max:100,step:1});
      let reading=io.value;
      function propose(level) {
        reading=Math.round(clamp(level,0,100));
        input.value=String(reading);
        input.setAttribute("aria-valuetext",reading+" percent");
      }
      function preview(p) {
        propose((p.x-left)/travel*100);
        knob.seek(reading/100);
      }
      io.bind(input,{
        outside:true,
        start(p) { press.to(1); preview(p); },
        move:preview,
        release(p) {
          preview(p);
          press.to(0);
          io.commit(reading);
        },
        cancel() {
          propose(io.value);
          press.to(0);
          knob.to(reading/100);
        }
      });
      // Firefox may also dispatch a second native range input on touchend.
      // Capture only an active pointer gesture. Native keyboard and AT input stay available.
      io.listen(input,"touchstart",e=>{
        if (io.dragging && e.cancelable) e.preventDefault();
      }, {passive:false});
      io.listen(input,"input",()=>{
        if(io.dragging) { propose(reading); return; }
        io.commit(input.valueAsNumber,"input");
      });
      return {
        sync(value,old,via) {
          propose(value);
          if(via) knob.to(value/100);
          else knob.seek(value/100);
        },
        draw(g) { draw(g,knob.x,reading,press.x,Math.round(io.parameter),ring); }
      };
    }
  };
});
