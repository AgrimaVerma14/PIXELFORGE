(() => {
  "use strict";
  const $ = (s, root=document) => root.querySelector(s);
  const $$ = (s, root=document) => [...root.querySelectorAll(s)];
  const STORAGE_KEY = "pixelforge-v1";
  const starterPalette = ["#F06B54","#F2D66C","#7D9278","#C9B9E9","#292722"];
  let palette = [...starterPalette];
  let vault = loadVault();
  let toastTimer;

  function loadVault(){ try{return JSON.parse(localStorage.getItem(STORAGE_KEY)||"[]")}catch{return []} }
  function persist(){ localStorage.setItem(STORAGE_KEY, JSON.stringify(vault)); }
  function notify(message){ const el=$("#toast"); el.textContent=message; el.classList.add("show"); clearTimeout(toastTimer); toastTimer=setTimeout(()=>el.classList.remove("show"),2200); }
  function escapeHTML(value){return String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
  function saveAsset(type,title,data){vault.unshift({id:Date.now()+Math.random(),type,title:title||"Untitled",data,created:new Date().toISOString()});persist();renderVault();notify("Saved to your asset vault.");}
  function hexRGB(hex){const n=parseInt(hex.slice(1),16);return [(n>>16)&255,(n>>8)&255,n&255]}
  function rgbHex(r,g,b){return "#"+[r,g,b].map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,"0")).join("").toUpperCase()}
  function contrast(hex){const [r,g,b]=hexRGB(hex);return (r*299+g*587+b*114)/1000>155?"#25231f":"#fff"}
  function randomPalette(){
    const mood=$("#paletteMood").value;
    const sets={
      warm:["#F4A261","#E76F51","#E9C46A","#9C6644","#6B705C"],
      cool:["#A8DADC","#457B9D","#1D3557","#CDEAC0","#E8F1F2"],
      earth:["#DDBEA9","#A5A58D","#6B705C","#CB997E","#EDDCD2"],
      pop:["#FF5D73","#F9C80E","#00B8A9","#5E60CE","#252422"],
      pastel:["#F6BDCB","#CDE7BE","#C9D6EA","#F7E6A6","#D8C6E8"],
      mono:["#252525","#555555","#858585","#B8B8B8","#E5E5E5"]
    };
    if(mood==="random"){const h=Math.floor(Math.random()*360);return [0,35,70,180,220].map((d,i)=>hslHex((h+d)%360, [68,55,48,40,32][i], [58,68,48,78,35][i]));}
    return [...sets[mood]];
  }
  function hslHex(h,s,l){s/=100;l/=100;const k=n=>(n+h/30)%12;const a=s*Math.min(l,1-l);const f=n=>l-a*Math.max(-1,Math.min(k(n)-3,Math.min(9-k(n),1)));return rgbHex(255*f(0),255*f(8),255*f(4))}
  function renderPalette(){const wrap=$("#paletteSwatches");wrap.innerHTML="";palette.forEach((c,i)=>{const b=document.createElement("button");b.className="swatch";b.style.background=c;b.innerHTML=`<span>${c.toUpperCase()}</span>`;b.title="Click to copy "+c;b.addEventListener("click",()=>copyText(c.toUpperCase()));wrap.appendChild(b)});}
  async function copyText(text){try{await navigator.clipboard.writeText(text);notify("Copied "+text)}catch{const t=document.createElement("textarea");t.value=text;document.body.append(t);t.select();document.execCommand("copy");t.remove();notify("Copied "+text)}}
  $("#generatePalette").addEventListener("click",()=>{palette=randomPalette();renderPalette();});
  $("#savePalette").addEventListener("click",()=>saveAsset("palette",$("#paletteName").value.trim()||"Untitled palette",{colors:palette,name:$("#paletteName").value}));
  $("#customColor").addEventListener("input",e=>{$("#customHex").textContent=e.target.value.toUpperCase();$("#customPreview").style.background=e.target.value;});
  $("#addCustomColor").addEventListener("click",()=>{palette=[...palette.slice(1),$("#customColor").value];renderPalette();notify("Color added to your palette.")});
  renderPalette();$("#customPreview").style.background=$("#customColor").value;

  // Extract a representative palette from a local image using canvas pixel sampling.
  $("#colorImage").addEventListener("change",e=>{
    const file=e.target.files?.[0];if(!file)return;
    if(!file.type.startsWith("image/")){notify("Please choose an image file.");return;}
    const img=new Image(),url=URL.createObjectURL(file);
    img.onload=()=>{try{
      const c=document.createElement("canvas"),ctx=c.getContext("2d",{willReadFrequently:true});c.width=70;c.height=70;ctx.drawImage(img,0,0,70,70);
      const d=ctx.getImageData(0,0,70,70).data, bins=new Map();
      for(let i=0;i<d.length;i+=16){if(d[i+3]<150)continue;const r=Math.round(d[i]/32)*32,g=Math.round(d[i+1]/32)*32,b=Math.round(d[i+2]/32)*32,k=rgbHex(r,g,b);bins.set(k,(bins.get(k)||0)+1);}
      const colors=[...bins].sort((a,b)=>b[1]-a[1]).map(x=>x[0]).filter((v,i,a)=>a.findIndex(x=>colorDistance(v,x)<48)===i).slice(0,5);
      if(colors.length){palette=colors.length===5?colors:[...colors,...starterPalette].slice(0,5);renderPalette();$("#extractedColors").innerHTML=colors.map(col=>`<button style="background:${col}" title="${col}" data-copy="${col}">${col.slice(1)}</button>`).join("");$$("[data-copy]",$("#extractedColors")).forEach(b=>b.addEventListener("click",()=>copyText(b.dataset.copy)));notify("Color story extracted.");}
    }catch{notify("Couldn't read that image. Try another one.")}finally{URL.revokeObjectURL(url)}};
    img.onerror=()=>{URL.revokeObjectURL(url);notify("Couldn't open that image.")};img.src=url;
  });
  function colorDistance(a,b){const x=hexRGB(a),y=hexRGB(b);return Math.hypot(x[0]-y[0],x[1]-y[1],x[2]-y[2])}

  // Navigation
  function showView(name){const target=$("#view-"+name);if(!target)return;$$(".view").forEach(v=>v.classList.toggle("active",v===target));$$(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.view===name));$("#pageCrumb").textContent=({home:"Overview",color:"Color lab",type:"Type studio",mood:"Moodboards",brief:"Brief maker",canvas:"Social canvas",mockup:"Mockup room",vault:"Asset vault"})[name]||name;$("#sidebar").classList.remove("open");window.scrollTo({top:0,behavior:"smooth"});if(name==="vault")renderVault();}
  $$("[data-view]").forEach(b=>b.addEventListener("click",()=>showView(b.dataset.view)));
  $("#mobileMenu").addEventListener("click",()=>$("#sidebar").classList.toggle("open"));
  $("#themeToggle").addEventListener("click",()=>{document.body.classList.toggle("dark-mode");localStorage.setItem("pixelforge-theme",document.body.classList.contains("dark-mode")?"dark":"light")});
  if(localStorage.getItem("pixelforge-theme")==="dark")document.body.classList.add("dark-mode");

  // Typography specimen
  const typeEls=["typeText","typeFont","typeWeight","typeSize","typeSpacing","typeColor","typeBg"];
  function updateType(){const text=$("#typeText").value||"Type something wonderful.";const p=$("#typePreview");p.textContent=text;p.style.fontFamily=$("#typeFont").value;p.style.fontWeight=$("#typeWeight").value;p.style.fontSize=$("#typeSize").value+"px";p.style.letterSpacing=$("#typeSpacing").value+"px";p.style.color=$("#typeColor").value;p.style.background=$("#typeBg").value;$("#typeSizeOut").textContent=$("#typeSize").value+"px";$("#typeSpacingOut").textContent=$("#typeSpacing").value+"px";}
  typeEls.forEach(id=>$("#"+id).addEventListener("input",updateType));updateType();
  $("#resetType").addEventListener("click",()=>{$("#typeText").value="Good things take shape.";$("#typeFont").value="Space Grotesk";$("#typeWeight").value="700";$("#typeSize").value=64;$("#typeSpacing").value=-2;$("#typeColor").value="#25231f";$("#typeBg").value="#f1dfc7";updateType()});
  $$(".font-pairings button").forEach(b=>b.addEventListener("click",()=>{$("#typeFont").value=b.dataset.heading;updateType();notify(b.dataset.heading+" selected for your specimen.")}));
  $("#saveType").addEventListener("click",()=>saveAsset("type",($("#typeText").value||"Type specimen").slice(0,30),{text:$("#typeText").value,font:$("#typeFont").value,weight:$("#typeWeight").value,size:$("#typeSize").value,spacing:$("#typeSpacing").value,color:$("#typeColor").value,bg:$("#typeBg").value}));

  // Moodboard: add local images, notes and draggable tiles.
  function makeDraggable(tile){tile.draggable=true;tile.addEventListener("dragstart",e=>{e.dataTransfer.setData("text/plain","");window.dragTile=tile;tile.style.opacity=".45"});tile.addEventListener("dragend",()=>{tile.style.opacity="1";window.dragTile=null});tile.addEventListener("dragover",e=>e.preventDefault());tile.addEventListener("drop",e=>{e.preventDefault();if(window.dragTile&&window.dragTile!==tile){const parent=tile.parentNode;const children=[...parent.children];const a=children.indexOf(window.dragTile),b=children.indexOf(tile);if(a<b)parent.insertBefore(window.dragTile,tile.nextSibling);else parent.insertBefore(window.dragTile,tile);}});}
  $$(".mood-tile").forEach(makeDraggable);
  $("#moodImages").addEventListener("change",e=>{[...e.target.files].slice(0,8).forEach(file=>{if(!file.type.startsWith("image/"))return;const url=URL.createObjectURL(file),tile=document.createElement("div");tile.className="mood-tile";tile.style.background=`center/cover no-repeat url("${url}")`;tile.innerHTML=`<span style="background:#25231f99;color:white;padding:4px">IMAGE / ${$("#moodboard").children.length+1}</span>`;$("#moodboard").append(tile);makeDraggable(tile)});e.target.value="";});
  $("#addNote").addEventListener("click",()=>{const tile=document.createElement("div");tile.className="mood-tile mood-note";tile.contentEditable="true";tile.innerHTML="<span>NEW NOTE</span><p>Write a thought, a texture, a tiny direction...</p>";$("#moodboard").append(tile);makeDraggable(tile);notify("Note added to your board.")});
  $("#saveBoard").addEventListener("click",()=>{const tiles=[...$("#moodboard").children].map(t=>({text:t.innerText,background:t.style.background||"",className:t.className}));saveAsset("board",$("#boardTitle").value,{tiles,title:$("#boardTitle").value});});

  // Brief maker
  $("#briefForm").addEventListener("submit",e=>{e.preventDefault();const v={name:$("#briefName").value.trim(),type:$("#briefType").value,audience:$("#briefAudience").value.trim()||"To be defined",mood:$("#briefMood").value.trim()||"Open to exploration",goal:$("#briefGoal").value.trim()||"Create a memorable and effective visual direction.",must:$("#briefMust").value.trim()||"No fixed constraints yet."};const output=$("#briefOutput");output.innerHTML=`<span class="panel-kicker">YOUR CREATIVE NORTH STAR</span><div class="generated-brief"><span class="panel-kicker">${escapeHTML(v.type.toUpperCase())} / CREATIVE BRIEF</span><h3>${escapeHTML(v.name)}</h3><h4>THE AUDIENCE</h4><p>${escapeHTML(v.audience)}</p><h4>THE FEELING</h4><p>${escapeHTML(v.mood)}</p><h4>THE OBJECTIVE</h4><p>${escapeHTML(v.goal)}</p><h4>NON-NEGOTIABLES</h4><p>${escapeHTML(v.must)}</p><h4>CREATIVE PROMPT</h4><p>Explore a visual language that feels ${escapeHTML(v.mood.toLowerCase())}. Make it recognizable to ${escapeHTML(v.audience.toLowerCase())}, while keeping the central objective in focus. Look for one unexpected detail that makes the work feel ownable.</p></div><div class="brief-actions"><button class="outline-button" id="copyBrief">Copy brief</button><button class="dark-button small" id="saveBrief">Save brief ↗</button></div>`;const data={...v,prompt:`Explore a visual language that feels ${v.mood}. Make it recognizable to ${v.audience}, while keeping the central objective in focus. Look for one unexpected detail that makes the work feel ownable.`};$("#copyBrief").addEventListener("click",()=>copyText(`${v.name}\n${v.type}\n\nAudience: ${v.audience}\nFeeling: ${v.mood}\nObjective: ${v.goal}\nMust-haves: ${v.must}\n\nCreative prompt: ${data.prompt}`));$("#saveBrief").addEventListener("click",()=>saveAsset("brief",v.name,data));});

  // Social canvas editor and PNG export.
  const canvasInputs=["canvasFormat","canvasHeadline","canvasSub","canvasEyebrow","canvasBg","canvasAccent","canvasText","canvasStyle"];
  function updateCanvas(){const art=$("#canvasArt"),format=$("#canvasFormat").value;art.className="canvas-art"+(format!=="square"?" format-"+format:"")+" style-"+$("#canvasStyle").value;$("#previewHeadline").textContent=$("#canvasHeadline").value.replace(/<br\s*\/?>/gi,"\n");$("#previewSub").textContent=$("#canvasSub").value;$("#previewEyebrow").textContent=$("#canvasEyebrow").value;art.style.background=$("#canvasBg").value;$("#previewHeadline").style.color=$("#canvasText").value;$("#previewEyebrow").style.color=$("#canvasText").value;$("#previewSub").style.color=$("#canvasText").value;$("#previewHeadline").style.textShadow=$("#canvasStyle").value==="retro"?"3px 3px 0 "+$("#canvasAccent").value:"none";$$(".deco-a").forEach(el=>el.style.background=$("#canvasAccent").value);$$(".deco-b").forEach(el=>el.style.background=$("#canvasText").value);}
  canvasInputs.forEach(id=>$("#"+id).addEventListener("input",updateCanvas));updateCanvas();
  function canvasDimensions(){const f=$("#canvasFormat").value;return f==="story"?[1080,1920]:f==="landscape"?[1200,628]:f==="poster"?[1080,1350]:[1080,1080]}
  function drawCanvas(){const [w,h]=canvasDimensions(),c=document.createElement("canvas");c.width=w;c.height=h;const ctx=c.getContext("2d"),bg=$("#canvasBg").value,accent=$("#canvasAccent").value,ink=$("#canvasText").value,style=$("#canvasStyle").value;
    ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
    if(style!=="minimal"){ctx.fillStyle=accent;ctx.beginPath();ctx.arc(w*.92,h*.08,Math.min(w,h)*.22,0,Math.PI*2);ctx.fill();ctx.fillStyle=ink;ctx.beginPath();ctx.ellipse(w*.78,h*.68,w*.11,h*.07,-.4,0,Math.PI*2);ctx.fill();}
    if(style==="retro"){ctx.strokeStyle=accent;ctx.lineWidth=24;ctx.strokeRect(18,18,w-36,h-36)}
    const margin=w*.085;ctx.fillStyle=ink;ctx.textAlign="left";ctx.font=`500 ${Math.round(w*.018)}px monospace`;ctx.fillText($("#canvasEyebrow").value.toUpperCase(),margin,h*.19);
    const headline=$("#canvasHeadline").value.replace(/<br\s*\/?>/gi,"\n").split("\n");const fontSize=Math.round(w*(h/w>1.3?.105:.12));ctx.font=`800 ${fontSize}px Arial`;ctx.textBaseline="top";let y=h*.34;headline.slice(0,3).forEach(line=>{ctx.fillText(line.toUpperCase(),margin,y,w*.83);y+=fontSize*.84});
    ctx.font=`400 ${Math.round(w*.025)}px Arial`;wrapText(ctx,$("#canvasSub").value,margin,Math.min(h*.79,y+fontSize*.3),w*.48,Math.round(w*.04));
    ctx.font=`400 ${Math.round(w*.012)}px monospace`;ctx.fillText("PIXELFORGE STUDIO",margin,h*.94);ctx.textAlign="right";ctx.fillText("✳ 001",w-margin,h*.94);return c;
  }
  function wrapText(ctx,text,x,y,maxWidth,lineHeight){const words=text.split(" ");let line="";for(let n=0;n<words.length;n++){const test=line+words[n]+" ";if(ctx.measureText(test).width>maxWidth&&n>0){ctx.fillText(line,x,y);line=words[n]+" ";y+=lineHeight}else line=test}ctx.fillText(line,x,y)}
  $("#exportCanvas").addEventListener("click",()=>{try{const c=drawCanvas(),a=document.createElement("a");a.download="pixelforge-design.png";a.href=c.toDataURL("image/png");a.click();$("#canvasStatus").textContent="PNG exported successfully.";notify("Your PNG is ready.")}catch{notify("Export failed. Try again.")}});
  $("#saveCanvas").addEventListener("click",()=>{const c=drawCanvas();saveAsset("design",$("#canvasHeadline").value.replace(/<br>/gi," ").slice(0,28),{headline:$("#canvasHeadline").value,sub:$("#canvasSub").value,bg:$("#canvasBg").value,accent:$("#canvasAccent").value,text:$("#canvasText").value,format:$("#canvasFormat").value,style:$("#canvasStyle").value,preview:c.toDataURL("image/png")});});

  // Mockup room
  function updateMockup(){const obj=$("#mockObject"),type=$("#mockType").value;obj.className="mock-object "+({poster:"poster-object",card:"card-object",shirt:"shirt-object",phone:"phone-object"}[type]);obj.style.background=$("#mockBg").value;obj.style.color=$("#mockInk").value;$("#mockArtText").textContent=$("#mockText").value.replace(/<br\s*\/?>/gi,"\n");}
  ["mockType","mockText","mockBg","mockInk"].forEach(id=>$("#"+id).addEventListener("input",updateMockup));updateMockup();
  $("#saveMockup").addEventListener("click",()=>saveAsset("mockup",$("#mockType").selectedOptions[0].text,{type:$("#mockType").value,text:$("#mockText").value,bg:$("#mockBg").value,ink:$("#mockInk").value}));

  // Asset vault
  function renderVault(filter="all"){const grid=$("#vaultGrid"),items=vault.filter(x=>filter==="all"||x.type===filter);if(!items.length){grid.innerHTML='<div class="empty-vault"><strong>Your vault is waiting.</strong>Save a palette, type specimen, brief or design and it will show up here.</div>';return}
    grid.innerHTML=items.map(item=>{let preview="",title=escapeHTML(item.title);const d=item.data||{};
      if(item.type==="palette")preview=`<div class="vault-preview palette-preview">${(d.colors||[]).map(c=>`<i style="background:${c}"></i>`).join("")}</div>`;
      else if(item.type==="type")preview=`<div class="vault-preview type-preview-small" style="background:${d.bg||"#eee"};color:${d.color||"#222"};font-family:${escapeHTML(d.font||"sans-serif")}">${escapeHTML(d.text||"Aa")}</div>`;
      else if(item.type==="design"&&d.preview)preview=`<div class="vault-preview"><img src="${d.preview}" alt="" style="width:100%;height:100%;object-fit:contain;background:#e9e2d7"></div>`;
      else if(item.type==="design")preview=`<div class="vault-preview design-preview" style="background:${d.bg||"#ddd"};color:${d.text||"#222"}">${escapeHTML((d.headline||"DESIGN").replace(/<br>/gi,"\n"))}</div>`;
      else if(item.type==="brief")preview=`<div class="vault-preview brief-preview" style="background:#e9e2d7">CREATIVE BRIEF<br><br>${title}<br>— — — — —<br>Audience / Feeling / Objective</div>`;
      else if(item.type==="mockup")preview=`<div class="vault-preview" style="background:#d9c9b6"><div style="width:65px;height:90px;background:${d.bg||"#eee"};color:${d.ink||"#222"};display:grid;place-items:center;text-align:center;font-weight:800;font-size:13px;white-space:pre-line">${escapeHTML((d.text||"").replace(/<br>/gi,"\n"))}</div></div>`;
      else preview=`<div class="vault-preview" style="background:#d1c5e9;font:700 25px var(--display)">✳</div>`;
      return `<article class="vault-card" data-id="${item.id}">${preview}<div class="vault-meta"><span>${escapeHTML(item.type)}</span><span>${new Date(item.created).toLocaleDateString()}</span></div><h3>${title}</h3><div class="vault-card-actions"><button data-action="open" data-id="${item.id}">Open details</button><button data-action="delete" data-id="${item.id}">Delete</button></div></article>`;
    }).join("");
    $$("[data-action]",grid).forEach(btn=>btn.addEventListener("click",()=>{const item=vault.find(x=>String(x.id)===btn.dataset.id);if(!item)return;if(btn.dataset.action==="delete"){vault=vault.filter(x=>x.id!==item.id);persist();renderVault(filter);notify("Asset deleted.")}else{const d=item.data||{};if(item.type==="palette"){palette=d.colors||palette;renderPalette();showView("color")}else if(item.type==="type"){showView("type");$("#typeText").value=d.text||"";$("#typeFont").value=d.font||"Space Grotesk";$("#typeWeight").value=d.weight||"700";$("#typeSize").value=d.size||64;$("#typeSpacing").value=d.spacing||0;$("#typeColor").value=d.color||"#222";$("#typeBg").value=d.bg||"#eee";updateType()}else if(item.type==="design"){showView("canvas");$("#canvasHeadline").value=d.headline||"DESIGN";$("#canvasSub").value=d.sub||"";$("#canvasBg").value=d.bg||"#eee";$("#canvasAccent").value=d.accent||"#f06b54";$("#canvasText").value=d.text||"#222";$("#canvasFormat").value=d.format||"square";$("#canvasStyle").value=d.style||"bold";updateCanvas()}else if(item.type==="brief"){showView("brief");notify("Brief details are saved in your vault.")}else{notify("Saved "+item.type+" details are in your vault.")}}}));
  }
  $("#vaultFilters").addEventListener("click",e=>{const b=e.target.closest("[data-filter]");if(!b)return;$$(".filter").forEach(x=>x.classList.toggle("active",x===b));renderVault(b.dataset.filter)});
  $("#clearVault").addEventListener("click",()=>{if(!vault.length){notify("Your vault is already empty.");return}if(confirm("Delete all saved assets from this browser?")){vault=[];persist();renderVault();notify("Vault cleared.")}});
  renderVault();

  // Keyboard shortcuts and initial state.
  document.addEventListener("keydown",e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="s"){e.preventDefault();notify("Use the Save button in the current tool to keep your work.")}if(e.key==="Escape")$("#sidebar").classList.remove("open")});
})();