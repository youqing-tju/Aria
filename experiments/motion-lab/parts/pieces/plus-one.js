// A head count is a group portrait. Each arrival displaces the whole group.
AriaParts.install(function plusOne(kit) {
  "use strict";
  const { box, oval, line, text, gradient, radial, path, clamp, mix, scale } = kit;
  const colors = [
    ["#fff5be","#ffd275","#e68b3e"], ["#ddffde","#95d5ad","#479889"],
    ["#ffe1d6","#ffab93","#df6f64"], ["#ebe6ff","#b5aae9","#7b75bc"],
    ["#ffe3eb","#efadca","#dc739b"]
  ];

  function head(g, i, x, size, glance, squeeze, lift) {
    if (size < .013) return;
    const tones = colors[i], sign = i%2 ? 1 : -1;
    g.save();
    g.translate(x,99-lift);
    g.rotate(sign*(.04+i*.012)+glance*.06);
    g.scale(size * squeeze, size / squeeze);
    const warm = radial(g,-9,-37,42,...tones);
    const ear = s => {
      g.save();
      g.translate(s*12,-38);
      g.rotate(s*.29);
      oval(g,0,0,7,i===1 ? 17 : 9,warm);
      if (i===1) oval(g,0,-3,3.2,9,"#67af8a");
      g.restore();
    };
    if (i===1 || i===4) { ear(-1); ear(1); }
    if (i===0) {
      path(g,"M0 -37 Q-4 -55 11 -53 Q12 -41 0 -37", "#52a277");
      path(g,"M0 -38 Q-15 -40 -12 -50 Q-4 -49 0 -38","#8cba61");
    }
    path(g,"M-25 -13 C-27 -29 -19 -44 -2 -44 C15 -46 26 -31 25 -14 C25 -3 16 2 0 2 C-17 2 -24 -2 -25 -13",warm);
    oval(g,-11,-36,5,2.4,"#ffffff61");
    if (i===3) {
      path(g,"M-14 -40 Q-14 -52 -3 -50 L11 -47 Q16 -45 16 -39 Q2 -43 -14 -40", "#874879");
      oval(g,10,-49,4.3,4.3,"#fff2aa");
    }
    g.translate(4*glance,-19+Math.min(2,glance*glance));
    for (const s of [-1,1]) {
      oval(g,s*13,5,4,2.5,"#e75d5b68");
      if (i===2) path(g,s<0 ? "M-11 0Q-8 -5 -5 0" : "M5 0Q8 -5 11 0",null,"#482c48",2.2);
      else {
        oval(g,8*s,-1,2.3,3.4,"#35283a");
        oval(g,8*s-.45,-2.5,.7,.8,"#fff");
      }
    }
    if (i===1) oval(g,0,4,1.6,2.1,"#453244");
    else path(g,"M-3 3Q0 7 3 3",null,"#47303c",1.5);
    g.restore();
  }

  function cap(g, side, press, disabled) {
    const x = 176+side*132;
    const y = 83+4*clamp(press,-.15,1);
    const on = side>0;
    oval(g,x,92,28,27,"#70422831");
    oval(g,x,89,27.5,27.5,disabled?"#cbb9b1":on?"#666598":"#b29483");
    oval(g,x,y,27.5,27.5,radial(g,x-10,y-14,46,
      ...(disabled ? ["#f4eae1","#d9ccc3"] : on ? ["#ede4ff","#b7a9eb","#8e83cc"] : ["#fffef5","#fff3df","#d6b79c"])));
    path(g,"M"+(x-17)+" "+(y-16)+" q5 -6 15 -7",null,"#ffffff89",2.6);
    const ink=disabled ? "#8f7a70" : on ? "#372a59" : "#67483c";
    line(g,x-9,y+1,x+9,y+1,ink,4.1);
    if (on) line(g,x,y-8,x,y+10,ink,4.1);
  }

  function paint(g, faces, attention, press, value, softness) {
    box(g,6,34,340,126,54,"#87442a27");
    box(g,5,29,342,126,52,"#c69778");
    box(g,5,23,342,126,52,gradient(g,0,26,0,145,"#fffcf1","#fee7c6","#f4cba9"),"#fff7e8",1.8);
    box(g,73,41,206,78,36,"#fff4d5");
    box(g,73,39,206,77,36,gradient(g,0,39,0,116,"#b98068","#dda583","#fbd4b5"),"#ffd9b4",1.5);
    oval(g,176,102,90,11,radial(g,176,102,94,"#5d2d2a57","#58271100"));
    const widths = faces.map(t=>clamp(t.x,0,1.15));
    const count = widths.reduce((a,b)=>a+b,0);
    const pitch = Math.min(50,156/Math.max(1,count-1));
    const squish = clamp(softness/100,0,1);
    let run = 0;
    for(let i=0;i<faces.length;i++) {
      const x = 176+(run+.5*widths[i]-.5*count)*pitch;
      const size = Math.min(1.15,widths[i])*mix(1.05,.86,clamp((count-3)/2));
      const bulge = clamp((Math.abs(faces[i].v)*.018+Math.abs(attention.v)*.008)*squish,0,.30);
      const jump = Math.max(0,1-widths[i])*26 + Math.abs(attention.x)*squish*(i%2?4:8);
      head(g,i,x,size,clamp(attention.x,-1,1),1+bulge,jump);
      run+=widths[i];
    }
    cap(g,-1,press[0].x,value<=1);
    cap(g,1,press[1].x,value>=5);
    text(g,value+(value===1?" guest":" guests"),176,133,15,"#5b3528",700);
  }

  return {
    id:"plus-one",width:352,height:179,initial:3,
    parameter:{name:"Squash",min:0,max:100,start:72,unit:"%"},
    normalize: v => Math.round(scale(v,1,5)),
    setup(io) {
      const faces = Array.from({length:5},(_,i)=>io.track(+(i<io.value),3.3,.55));
      const attention=io.track(0,3,.63), press=[io.track(0,5),io.track(0,5)];
      const announce=io.status();
      const buttons=[-1,1].map((side,index)=>{
        const button=io.control("button",side<0?"Remove guest":"Add guest",[146+side*132,53,60,64,40]);
        const active = yes => {
          press[index].to(+yes);
          attention.to(yes ? side : 0);
        };
        const apply = via => {
          active(false);
          press[index].kick(12);
          attention.kick(side*20);
          io.commit(io.value+side,via);
        };
        io.bind(button,{
          start() { active(true); },
          move(p) { active(p.inside); },
          release() { apply("pointer"); },
          activate() { apply("activate"); },
          cancel() { active(false); }
        });
        return button;
      });
      return {
        sync(value, old, via) {
          faces.forEach((face,i)=>{
            if(via) face.to(+(i<value));
            else face.seek(+(i<value));
          });
          buttons[0].setAttribute("aria-disabled",String(value===1));
          buttons[1].setAttribute("aria-disabled",String(value===5));
          announce(value+(value===1?" guest":" guests"));
        },
        draw(g) { paint(g,faces,attention,press,io.value,io.parameter); }
      };
    }
  };
});
