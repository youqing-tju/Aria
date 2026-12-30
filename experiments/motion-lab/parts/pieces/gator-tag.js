// A tiny local tag press. Only a validated, explicitly printed word leaves the field.
AriaParts.install(function gatorTag(kit) {
  "use strict";
  const { box, oval, text, path, clamp, gradient }=kit;
  const ink="#233831", tooth="#fff8df", mint="#85db90", pink="#fa896f";
  const hint="Use 2 to 5 letters, A to Z";
  const draft="MINT";
  const valid=v=>typeof v==="string"&&/^[A-Z]{2,5}$/.test(v);

  function eye(g,x,y,look,closed,lift) {
    oval(g,x,y,31,31,"#479554",ink,3);
    oval(g,x,y-1,26,26,tooth,ink,2);
    const blink=clamp(closed);
    g.save();
    g.translate(x,y+2);
    g.scale(1,Math.max(.035,1-blink));
    const px=look*9, py=6+lift;
    oval(g,px,py,10.6,13,ink);
    oval(g,px-2.9,py-5,3.6,3.6,"#fff");
    g.restore();
    if(blink>.6) path(g,"M"+(x-12)+" "+y+" q12 -9 24 0",null,ink,3.2);
  }
  function slip(g,word,progress) {
    if(!word||progress<.02) return;
    g.save();
    g.translate(180,169+42*progress);
    g.rotate((1-progress)*.09);
    box(g,-79,-43,158,65,5,"#613f2a");
    box(g,-80,-45,158,65,5,tooth,ink,2.4);
    for(const d of [-1,1]) {
      oval(g,d*63,-3,6,6,"#f5bd78",ink,1.5);
      oval(g,d*63,-3,2,2,ink);
    }
    text(g,word,0,-2,24,ink,900,"center","monospace");
    g.restore();
  }
  function head(g,word,look,p,blip,delay,error,power) {
    const hop=(blip-delay)*11;
    slip(g,word,p);
    g.save();
    g.translate(0,-hop);
    box(g,6,56,348,134,38,"#386346",ink,3);
    box(g,11,60,338,119,36,"#427c48");
    for(const x of [108,211]) eye(g,x,40,look,blip,delay);
    box(g,6,52,348,127,36,gradient(g,86,54,95,183,mint,"#6cc776","#5abc71"),ink,3);
    for(let i=0;i<4;i++) {
      oval(g,56+i*10,73-(i%2)*7,3,3,"#3a984f");
      oval(g,278+i*10,74-(i%2)*7,3,3,"#3a984f");
    }
    for(const d of [-1,1]) {
      oval(g,160+d*11,71,4,6,ink);
      oval(g,180+d*133,84,17,7,pink);
    }
    const bite=clamp(blip)*power*.12;
    box(g,20,85+bite,320,79-bite*2,24,"#803e39",ink,2.7);
    for(let i=0;i<7;i++) for(const d of [1,-1]) {
      const x=54+i*42,y=d===1?86+bite:163-bite;
      const t=new Path2D();
      t.moveTo(x-10,y);
      t.lineTo(x+10,y);
      t.quadraticCurveTo(x+2,y+d*24,x-10,y);
      path(g,t,tooth,ink,1.5);
    }
    box(g,220,105,102,44,14,ink);
    box(g,220,101+bite*.5,102,43,13,"#ffce58",ink,2);
    text(g,"Print",271,124+bite*.5,18,ink,750);
    g.restore();
    if(!word||error) {
      const color=error?"#a12c30":"#564538";
      box(g,54,197,252,34,17,error?"#fff0dc":"#ffecbe",color,1.3);
      text(g,hint,180,214,15,color,700);
    }
  }
  return {
    id:"gator-tag",width:360,height:240,initial:"",
    parameter:{name:"Chomp",min:5,max:45,start:31,unit:""},
    normalize:v=>{
      if(v===""||valid(v)) return v;
      throw new TypeError("Expected an empty tag or two to five capital letters");
    },
    setup(io) {
      const style=io.doc.createElement("style");
      style.textContent=":host{container-type:inline-size}.tag{position:absolute;border:2px solid #233831;background:#fff8df;color:#233831;font:800 19px monospace;font-size:clamp(16px,6cqw,25px);text-align:center;text-transform:uppercase;letter-spacing:.08em;padding:0 5px;outline-offset:2px}.tag:focus-visible{outline:3px solid #175ecd;box-shadow:0 0 0 6px #fff}.tag[aria-invalid=true]{border:3px solid #af151c}.help{position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden}@media(forced-colors:active){.help{clip-path:none;inset:7% 1% auto;width:auto;height:auto;text-align:center}.vis{inset:77% 0 auto}}";
      const field=io.doc.createElement("input"), help=io.doc.createElement("span");
      help.id="guidance";
      help.className="help";
      help.textContent=hint;
      field.className="tag";
      field.type="text";
      field.autocomplete="off";
      field.spellcheck=false;
      field.setAttribute("aria-label","Tag text");
      field.setAttribute("aria-describedby",help.id);
      io.place(field,[39,102,169,44,11]);
      io.root.append(style,help,field);
      const print=io.control("button","Print",[218,99,106,52,14]);
      const say=io.status(), look=io.track(0,3.8,.76), paper=io.track(0,2.65,.6);
      const lids=io.track(0,3.75,.77), jaw=io.track(0,3.05,.84);
      let error=false, fresh=false;
      function report(bad) {
        error=bad;
        field.setAttribute("aria-invalid",String(bad));
        say(bad?hint:io.value?"Printed "+io.value:"");
      }
      function follow() {
        const x=field.selectionEnd??field.value.length;
        look.to(clamp((x-2.5)/3,-1,1));
      }
      function run(via) {
        const word=field.value.trim();
        if(!/^[A-Za-z]{2,5}$/.test(word)) {
          report(true);
          field.focus({preventScroll:true});
          lids.kick(48);
          io.invalidate();
          return;
        }
        io.commit(word.toUpperCase(),via);
      }
      io.listen(field,"input",()=>{
        report(false);
        fresh=true;
        paper.to(0);
        follow();
        io.invalidate();
      });
      io.listen(field,"click",follow);
      io.listen(field,"keyup",e=>{if(e.key==="ArrowLeft"||e.key==="ArrowRight") follow();});
      io.listen(field,"keydown",e=>{
        if(e.isComposing) return;
        if(e.key==="Enter") {e.preventDefault();run("keyboard");}
        if(e.key==="Escape") {
          e.preventDefault();
          field.value=io.value||draft;
          report(false);
          fresh=false;
          look.to(0);
          paper.to(+!!io.value);
          io.invalidate();
        }
      });
      io.bind(print,{release(){run("pointer");},activate(){run("activate");}});
      return {
        sync(v,old,via) {
          report(false);
          field.value=v||draft;
          fresh=false;
          if(via) {
            lids.seek(0);
            jaw.seek(0);
            lids.kick(63);
            jaw.kick(53);
            look.to(0);
            paper.seek(0);
            paper.to(1);
          } else {
            look.seek(0);
            paper.seek(+!!v);
            lids.seek(0);
            jaw.seek(0);
          }
        },
        draw(g) {
          head(g,fresh?"":io.value,look.x,paper.x,lids.x,jaw.x,error,io.parameter);
          // A canvas-only poster needs the field as well. The opaque input covers
          // this print in a live mount. An unconfirmed draft never enters the bitmap.
          box(g,40,103,167,42,10,tooth,ink,1.5);
          if(!fresh) text(g,io.value||draft,123,124,22,ink,800,"center","monospace");
        }
      };
    }
  };
});
