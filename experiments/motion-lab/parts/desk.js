(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const api = AriaParts;
  const { pieces, guidance } = PartCatalog;
  const prefs = matchMedia("(prefers-reduced-motion: reduce)");
  const dimensions = {
    visual:"Visual craft & creativity", motion:"Motion & rhythm",
    interaction:"Interaction", performance:"Performance & stability"
  };
  const facetNames = {style:"Style", interaction:"Input", motion:"Motion", use:"Use", technology:"Rendering"};
  const filters = {};
  const saved = new Map();
  const lab = "https://github.com/youqing-tju/Aria/blob/research/motion-lab/experiments/motion-lab/";
  const records = new Map(pieces.map(row => [row.id,row]));
  const pretty = s => s.replaceAll("-"," ").replace(/^\w/, l=>l.toUpperCase());
  const names = row => Object.values(row.tags).flat();
  const haystack = row => [row.name,row.id,row.kind,row.style,row.action,row.summary,row.creator,
    row.reference.name,row.reference.creator,row.reference.url,row.reference.source??"",row.motion,
    row.contract,row.relationship,row.license,...names(row)].join(" ").toLowerCase();
  const index = new Map(pieces.map(row=>[row.id,haystack(row)]));
  let live, row, matches=pieces, tab="how";
  const params = new Map();
  const cards = new Map();
  const element = (tag, content, cls) => {
    const el=document.createElement(tag);
    if(content!=null) el.textContent=content;
    if(cls) el.className=cls;
    return el;
  };
  const notes=$("notes");
  const paragraph = (...children) => { const p=element("p"); p.append(...children); notes.append(p); };
  const heading = label => notes.append(element("h3",label));
  const link = (label,url) => {
    const el=element("a",label);
    el.href=url;
    el.target="_blank";
    el.rel="noopener noreferrer";
    return el;
  };
  const command = (title,action) => {
    const b=element("button",title);
    b.type="button";
    b.addEventListener("click",action);
    return b;
  };
  const rating = (row,k) => PartReviews[row.id]?.[k]?.score ?? null;
  const label = (row,value) => row.labels?.[Number(value)] ?? String(value)+(row.unit??"");
  function saveFile(name, content, type) {
    const url=URL.createObjectURL(new Blob([content],{type}));
    const a=element("a");
    a.href=url;
    a.download=name;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),1500);
    $("notice").textContent="Download requested for "+name+".";
  }
  function script() {
    return "/*\n"+PartNotice+"\n*/\n"+api.source(row.id);
  }
  function exportPart() {
    const mountOptions={value:live.value,parameter:Number($("parameter").value),rate:Number($("rate").value),
      reduced:$("quiet").checked && !prefs.matches};
    const single=[
      "<!doctype html><html lang=\"en\"><meta charset=\"utf-8\">",
      "<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">",
      "<title>"+row.name+" · Aria Parts</title>",
      "<style>body{margin:0;display:grid;place-items:center;min-height:100svh;background:"+row.surface[0]+"}",
      "main{width:min(94vw,"+api.describe(row.id).width+"px)}</style>",
      "<main id=\"part\" aria-label=\""+row.name+"\"></main><script>",
      script(),
      'AriaParts.mount(document.getElementById("part"), "'+row.id+'", '+JSON.stringify(mountOptions)+");",
      "<"+"/script></html>\n"
    ].join("\n");
    saveFile(row.id+".html",single,"text/html");
  }
  function showValue() {
    $("value").textContent=label(row,live.value);
  }
  function design() {
    heading("Mechanism");
    paragraph(row.motion);
    heading("Keyboard & cancellation");
    paragraph(row.keys);
    heading("Reduced motion");
    paragraph(row.still);
    const group=element("div",null,"tags");
    for(const [key,list] of Object.entries(row.tags)) for(const tag of list) {
      const b=command(pretty(tag),()=>{
        filters[key].value=tag;
        $("filters").hidden=false;
        $("refine").setAttribute("aria-expanded","true");
        filter();
        filters[key].focus();
      });
      b.title="Filter by "+key+" · "+pretty(tag);
      b.setAttribute("aria-label",b.title);
      group.append(b);
    }
    notes.append(group);
  }
  function credit() {
    const ref=row.reference;
    heading("Implementation");
    paragraph(row.creator+" · "+pretty(row.relationship)+" · "+row.license+". All visible artwork is drawn locally. ",
      link("Part source",lab+"parts/pieces/"+row.id+".js"));
    heading(ref.relation);
    paragraph(link(ref.name,ref.url)," · "+ref.creator, ...(ref.source ? [" · ",link("Project source",ref.source)]:[]));
    paragraph(ref.note);
    paragraph(ref.verification+" · "+ref.checked+". "+ref.scope,...(ref.terms?[" ",link("Terms",ref.terms)]:[]));
    const p=guidance.patterns[row.pattern];
    heading("Interaction reference");
    paragraph(link(p.title,p.url)," · "+guidance.creator+". ",link("Reviewed source",p.source)," · ",
      link(guidance.license,guidance.terms),". "+guidance.notice);
  }
  function reuse() {
    heading("Value & handoff");
    paragraph(row.contract);
    paragraph("Save part downloads an independent HTML control in its current state. For an existing page, download the script below, add it once and mount it in a container of your choice.");
    const snippet=[
      '<div id="part"></div>',
      '<script src="'+row.id+'.js"><'+'/script>',
      '<script>',
      'const host = document.getElementById("part");',
      'const item = AriaParts.mount(host, "'+row.id+'", {',
      '  value: '+JSON.stringify(live.value)+', parameter: '+$("parameter").value+',',
      '  onChange({ value }) { console.log(value); }',
      '});',
      '// item.set(value) silently syncs an external edit.',
      '// item.configure({ reduced: true }) changes presentation.',
      '// item.destroy() removes this instance.',
      '<'+'/script>'
    ];
    notes.append(element("pre",snippet.join("\n")));
    paragraph(command("Download JS",()=>saveFile(row.id+".js",script(),"text/javascript")),
      "  ",link("Source file",lab+"parts/pieces/"+row.id+".js")," · ",link("Host guide",lab+"parts/README.md"));
    paragraph("The script includes the shared runtime and MIT notice. To combine parts in a checkout, load runtime.js once, then each piece file. Your application decides what to store.");
  }
  function review() {
    const record=PartReviews[row.id];
    paragraph("Provisional editorial judgments and a local browser sample. Each scale is independent. ",
      link("Scale anchors",lab+"RUBRIC.md"));
    const grid=element("div",null,"review-grid");
    for(const [key,title] of Object.entries(dimensions)) {
      const section=element("section");
      const entry=record?.[key];
      section.append(element("h4",title),element("div",entry?.score==null?"Unknown":entry.score+" / 10","score"),
        element("p",entry?.note??"Awaiting evidence."));
      grid.append(section);
    }
    notes.append(grid);
    if(record?.trials) {
      heading("Browser evidence");
      paragraph(record.engine+" · "+record.protocol+". Times in milliseconds. First draw starts at input dispatch. The samples exclude presentation to a physical display.");
      const table=element("table");
      const labels=["Trial","First draw","Draw P95","Gap P95","Draws"];
      const header=table.createTHead().insertRow();
      for(const name of labels) header.append(element("th",name));
      const body=table.createTBody();
      record.trials.forEach((trial,i)=>{
        const tr=body.insertRow();
        for(const v of [i+1,...trial]) tr.insertCell().textContent=String(v);
      });
      notes.append(table);
    }
    heading("Independent checks");
    for(const [k,t] of Object.entries({behavior:"Functionality",accessibility:"Accessibility",integration:"Integration",rights:"Rights"})) {
      paragraph(element("strong",t+" · "),record?.checks?.[k]??"Unknown");
    }
    paragraph(link("Methods & limitations",lab+"parts/EVIDENCE.md"));
  }
  function showTab(id) {
    tab=id;
    for(const b of $("tabs").children) {
      b.setAttribute("aria-selected",String(b.id===id));
      b.tabIndex=b.id===id?0:-1;
    }
    notes.setAttribute("aria-labelledby",id);
    notes.replaceChildren();
    ({how:design,review,use:reuse,credits:credit})[id]();
  }

  function colors(el,r) {
    el.style.setProperty("--a",r.surface[0]);
    el.style.setProperty("--b",r.surface[1]);
    el.style.setProperty("--ink",r.ink);
  }
  function createCard(r) {
    const card=command(null,()=>select(r.id,true));
    card.dataset.id=r.id;
    const tile=element("span",null,"thumb");
    colors(tile,r);
    const poster=element("img");
    poster.alt="";
    tile.append(poster);
    const info=element("span",r.name,"meta");
    info.append(element("small",r.style+" · "+r.kind),
      element("span",String(r.no).padStart(2,"0"),"sheet-number"),element("span",r.summary,"pickline"));
    card.append(tile,info);
    cards.set(r.id,card);
    return card;
  }
  function renderTile(card) {
    const image=card.querySelector("img");
    if(!image.hasAttribute("src")) image.src=api.poster(card.dataset.id);
  }
  const observer=window.IntersectionObserver && new IntersectionObserver(entries=>{
    for(const entry of entries) if(entry.isIntersecting) {
      renderTile(entry.target);
      observer.unobserve(entry.target);
    }
  },{root:$("parts"),rootMargin:"60px"});
  function reflect(r) {
    for(const card of cards.values()) {
      if(card.dataset.id===r.id) card.setAttribute("aria-current","true");
      else card.removeAttribute("aria-current");
    }
  }
  // Replacing history on every keystroke or facet can exceed browser write limits.
  // Show the result immediately, then record the settled filter selection once.
  // Both views use the same buttons and cached still images. A directly opened
  // contact sheet has no live mount. An existing one is paused to keep its draft.
  let browsing=false;
  function sheetMode(on) {
    if(browsing===on) return;
    browsing=on;
    document.body.classList.toggle("gallery",on);
    $("sheet-toggle").setAttribute("aria-pressed",String(on));
    $("sheet-toggle").title=on?"Return to workbench":"Contact sheet";
    $("collection").textContent=on?"Contact sheet":"Collection";
    $("article").hidden=on || !matches.length;
    $("skip").textContent=on?"Skip to part selection":"Skip to live part";
    if(on) live?.pause(true);
    else live?.pause(false);
    document.title=on?"Contact sheet · Aria Parts":(row?.name??"Collection")+" · Aria Parts";
  }
  function reveal(card) {
    if(!card?.isConnected) return;
    const nav=$("parts"), a=card.getBoundingClientRect(), b=nav.getBoundingClientRect();
    if(a.left<b.left || a.right>b.right) nav.scrollLeft+=a.left-b.left;
    if(a.top<b.top || a.bottom>b.bottom) nav.scrollTop+=a.top-b.top;
  }
  function browse(write=false) {
    if(write) flushRoute();
    sheetMode(true);
    if(write && location.hash!=="#sheet") location.hash="sheet";
    reveal(cards.get(row?.id));
  }
  function exitSheet() {
    const shown=matches.includes(row)?row:matches[0];
    if(shown) select(shown.id,true);
    else {
      sheetMode(false);
      clear(row?.id);
      if(row) location.hash="part/"+row.id;
    }
  }

  let pendingRoute;
  function discardRoute() {
    if(!pendingRoute) return;
    clearTimeout(pendingRoute.timer);
    pendingRoute=null;
  }
  function flushRoute() {
    if(!pendingRoute) return;
    const {id,previous}=pendingRoute;
    discardRoute();
    if(live && row.id===id && location.hash===previous && previous!=="#part/"+id) {
      history.replaceState(null,"","#part/"+id);
    }
  }
  function select(id, write=false) {
    if(!records.has(id)) return;
    const chosen=records.get(id), fromSheet=browsing;
    if(fromSheet) sheetMode(false);
    if(write) flushRoute();
    if(write && location.hash!=="#part/"+id) location.hash="part/"+id;
    if(row===chosen && live) {
      reveal(cards.get(id));
      if(fromSheet) $("title").focus();
      return;
    }
    live?.destroy();
    row=chosen;
    const spec=api.describe(row.id);
    const parameter=spec.parameter;
    reflect(row);
    $("title").textContent=row.name;
    document.title=row.name+" · Aria Parts";
    $("eyebrow").textContent="No. "+String(row.no).padStart(2,"0")+"  /  "+row.kind;
    $("description").textContent=row.summary;
    $("action").textContent=row.action;
    $("style").textContent=row.style;
    $("notice").textContent="";
    colors($("stage"),row);
    $("mount").style.setProperty("--size",Math.round(spec.width*Math.min(1.31,308/spec.height))+"px");
    $("parameter-name").textContent=parameter.name;
    Object.assign($("parameter"),{min:parameter.min,max:parameter.max,step:parameter.step??1,
      value:params.get(id)??parameter.start});
    $("setting").textContent=$("parameter").value+parameter.unit;
    live=api.mount($("mount"),id,{
      value:saved.get(id), parameter:Number($("parameter").value), rate:Number($("rate").value),
      reduced:$("quiet").checked,
      onDraw:window.observePartDraw,
      onChange({value}) {
        saved.set(id,value);
        showValue();
        if(tab==="use") showTab(tab);
      }
    });
    showValue();
    showTab(tab);
    reveal(cards.get(id));
    if(fromSheet) $("title").focus();
  }
  function step(direction) {
    const i=matches.indexOf(row);
    select(matches[(i+direction+matches.length)%matches.length].id,true);
  }
  function filter(wanted) {
    discardRoute();
    const words=$("query").value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    const order=$("sort").value, axis=$("axis").value;
    $("threshold-row").hidden=!axis;
    const current=Object.entries(filters).filter(([,el])=>el.value);
    $("refine").classList.toggle("active",!!axis||current.length>0||order!=="no");
    matches=pieces.filter(r=>{
      if(axis && (rating(r,axis)??-1)<Number($("threshold").value)) return false;
      if(current.some(([key,select])=>!r.tags[key].includes(select.value))) return false;
      return words.every(word=>{
        const [key,tag]=word.split(":");
        if(Object.hasOwn(filters,key) && tag) return r.tags[key].includes(tag);
        return index.get(r.id).includes(word);
      });
    });
    if(order==="name") matches.sort((a,b)=>a.name.localeCompare(b.name,"en"));
    else if(order!=="no") matches.sort((a,b)=>(rating(b,order)??-1)-(rating(a,order)??-1));
    $("count").textContent=matches.length===pieces.length ? pieces.length+" parts" : matches.length+" / "+pieces.length;
    $("previous").disabled=$("next").disabled=matches.length<2;
    $("parts").replaceChildren(...matches.map(r=>cards.get(r.id)??createCard(r)));
    observer?.disconnect();
    for(const card of $("parts").children) {
      if(observer) observer.observe(card);
      else renderTile(card);
    }
    $("empty").hidden=!!matches.length;
    if(browsing) {
      const nav=$("parts");
      nav.scrollTop=nav.scrollLeft=0;
      return;
    }
    $("article").hidden=!matches.length;
    if(!matches.length) {
      live?.destroy();
      live=null;
      return;
    }
    const id=matches.find(r=>r.id===wanted)?.id??matches[0].id;
    select(id);
    if(location.hash && location.hash!=="#part/"+id && !wanted) {
      pendingRoute={id,previous:location.hash,timer:setTimeout(flushRoute,240)};
    }
    reflect(records.get(id));
  }
  function clear(id) {
    $("query").value="";
    for(const el of Object.values(filters)) el.value="";
    $("axis").value="";
    $("sort").value="no";
    $("threshold").value="7";
    filter(id);
  }
  for(const [key,name] of Object.entries(facetNames)) {
    const label=element("label",name);
    const el=element("select");
    el.id="filter-"+key;
    el.add(new Option("Any",""));
    const terms=new Set(pieces.flatMap(r=>r.tags[key]));
    for(const tag of [...terms].sort()) el.add(new Option(pretty(tag),tag));
    label.append(el);
    $("facets").append(label);
    filters[key]=el;
  }
  for(const [key,title] of Object.entries(dimensions)) {
    $("axis").add(new Option(title,key));
    $("sort").add(new Option(title,key));
  }
  for(let i=0;i<=10;i++) $("threshold").add(new Option(String(i),String(i)));
  $("threshold").value="7";
  $("refine").onclick=()=>{
    $("filters").hidden=!$("filters").hidden;
    $("refine").setAttribute("aria-expanded",String(!$("filters").hidden));
  };
  $("filters").onreset=e=>{e.preventDefault();clear();};
  $("filters").onchange=()=>filter();
  $("clear").onclick=()=>{clear();$("query").focus();};
  $("query").oninput=()=>filter();
  $("query").onkeydown=e=>{
    if(e.key==="Enter"&&matches.length) {select(matches[0].id,true);live.focus();}
  };
  document.addEventListener("keydown",e=>{
    const target=e.composedPath()[0];
    if(e.key==="/" && !e.altKey && !e.metaKey && !e.ctrlKey && !target.matches("input,select,textarea")) {
      e.preventDefault();
      $("query").focus();
    }
  });
  function adjust() {
    const val=Number($("parameter").value);
    params.set(row.id,val);
    $("setting").textContent=val+api.describe(row.id).parameter.unit;
    live.configure({parameter:val,rate:Number($("rate").value),reduced:$("quiet").checked});
    if(tab==="use") showTab(tab);
  }
  $("parameter").oninput=adjust;
  $("rate").onchange=adjust;
  let userQuiet=false;
  function policy() {
    $("quiet").checked=userQuiet||prefs.matches;
    $("quiet").disabled=prefs.matches;
    $("rate").disabled=$("quiet").checked;
    live?.configure({reduced:$("quiet").checked});
  }
  $("quiet").onchange=()=>{userQuiet=$("quiet").checked;policy();};
  prefs.addEventListener("change",policy);
  policy();
  $("dark").onclick=()=>$("dark").setAttribute("aria-pressed",String(document.documentElement.classList.toggle("dark")));
  $("previous").onclick=()=>step(-1);
  $("next").onclick=()=>step(1);
  $("reset").onclick=()=>{
    const spec=api.describe(row.id);
    live.cancel();
    live.set(spec.initial);
    saved.delete(row.id);
    $("parameter").value=spec.parameter.start;
    adjust();
    showValue();
  };
  $("export").onclick=exportPart;
  for(const b of $("tabs").children) {
    b.onclick=()=>showTab(b.id);
    b.onkeydown=e=>{
      const tabs=Array.from($("tabs").children), i=tabs.indexOf(b);
      const directions={ArrowRight:(i+1)%tabs.length,ArrowLeft:(i+tabs.length-1)%tabs.length,Home:0,End:tabs.length-1};
      if(!Object.hasOwn(directions,e.key)) return;
      e.preventDefault();
      const next=tabs[directions[e.key]];
      showTab(next.id);
      next.focus();
    };
  }
  $("sheet-toggle").onclick=()=>browsing?exitSheet():browse(true);
  $("skip").onclick=e=>{
    e.preventDefault();
    if(browsing) (cards.get(matches[0]?.id)??$("query")).focus();
    else if(live) $("title").focus();
    else $("query").focus();
  };
  document.addEventListener("keydown",e=>{
    if(e.key==="Escape" && browsing && !e.defaultPrevented && !e.target.matches("input,select")) {
      e.preventDefault();
      exitSheet();
      $("sheet-toggle").focus();
    }
  });
  const hash=()=>location.hash.split("#part/")[1]??pieces[0].id;
  window.addEventListener("hashchange",()=>{
    discardRoute();
    if(location.hash==="#sheet") {
      if(!browsing) browse();
      return;
    }
    const id=hash();
    if(matches.some(r=>r.id===id)) select(id);
    else {
      sheetMode(false);
      clear(records.has(id)?id:undefined);
    }
  });
  window.PartDesk=Object.freeze({get current() {return live;}});
  if(location.hash==="#sheet") {
    sheetMode(true);
    filter();
  } else filter(hash());
})();
