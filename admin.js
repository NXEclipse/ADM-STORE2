const $=s=>document.querySelector(s);let cfg={};try{cfg=JSON.parse(localStorage.admCfg||"{}")}catch(e){}
let data=null,ed=null,face="out";const prev={};
const say=(m,c)=>{$("#status").textContent=m;$("#status").style.color=c||"var(--ink)"};
const b64e=s=>btoa(unescape(encodeURIComponent(s))),b64d=s=>decodeURIComponent(escape(atob(s.replace(/\n/g,""))));
const url=p=>`https://api.github.com/repos/${cfg.owner}/${cfg.repo}/contents/${p}`;
async function gh(p,body){const r=await fetch(body?url(p):url(p)+"?ref="+cfg.branch+"&t="+Date.now(),{method:body?"PUT":"GET",headers:{Authorization:"Bearer "+cfg.token,Accept:"application/vnd.github+json"},body:body?JSON.stringify({...body,branch:cfg.branch}):undefined});
if(!r.ok)throw new Error(r.status==401?"Wrong token — check it and try again":r.status==404?"Repository not found — check the username and repo name":"Error "+r.status);return r.json()}
["owner","repo","branch","token"].forEach(k=>{if(cfg[k])$("#"+k).value=cfg[k]});
const raw=p=>fetch("https://api.github.com"+p,{headers:{Authorization:"Bearer "+cfg.token,Accept:"application/vnd.github+json"}});
$("#go").onclick=async()=>{["owner","repo","branch","token"].forEach(k=>cfg[k]=$("#"+k).value.trim());try{localStorage.admCfg=JSON.stringify(cfg)}catch(e){}
say("Checking...");try{const R=`/repos/${cfg.owner}/${cfg.repo}`;
let r=await raw("/user");if(r.status==401)throw new Error("Step 1 failed: the token is wrong or expired. Make a new token and paste it again.");
r=await raw(R);if(!r.ok)throw new Error(`Step 2 failed: the token can't see "${cfg.owner}/${cfg.repo}". Check spelling, then edit the token: Repository access → Only select repositories → ADM-STORE.`);
const repo=await r.json();r=await raw(`${R}/branches/${cfg.branch}`);if(!r.ok)throw new Error(`Step 3 failed: branch "${cfg.branch}" doesn't exist. Type: ${repo.default_branch}`);
r=await raw(`${R}/contents/data/products.json?ref=${cfg.branch}&t=${Date.now()}`);if(r.status==404)throw new Error("Step 4 failed: data/products.json is missing from the repo. Upload the data folder.");
if(!r.ok)throw new Error("Step 4 failed: error "+r.status+". The token needs Contents: Read and write.");
const j=await r.json();data=JSON.parse(b64d(j.content));$("#login").classList.add("hidden");$("#app").classList.remove("hidden");loadC();list();say("")}catch(e){say(e.message,"var(--red)")}};
async function saveAll(msg){say("Saving...");try{const j=await gh("data/products.json");await gh("data/products.json",{message:msg,content:b64e(JSON.stringify(data,null,1)),sha:j.sha});say("Saved ✓ — it will appear on the website in about a minute","var(--green)")}catch(e){say(e.message,"var(--red)")}}
const ck=["phone","whatsapp","waIntl","address_ar","address_en"];
function loadC(){ck.forEach(k=>$("#c_"+k).value=(data.contact||{})[k]||"")}
$("#saveC").onclick=()=>{data.contact=data.contact||{};ck.forEach(k=>data.contact[k]=$("#c_"+k).value.trim());saveAll("Update contact")};
const src=p=>prev[p]||(p?"./"+p:"");
function list(){$("#list").innerHTML="";data.products.forEach((p,i)=>{const d=document.createElement("div");d.className="item";d.innerHTML=`<img src="${src(p.image)}" alt=""><b></b><button class="ghost">Edit</button><button class="ghost">Delete</button>`;d.querySelector("b").textContent=p.name;
const [e,x]=d.querySelectorAll("button");e.onclick=()=>edit(p);x.onclick=()=>{if(confirm("Delete "+p.name+"?")){data.products.splice(i,1);list();saveAll("Delete "+p.name)}};$("#list").appendChild(d)})}
const fk=["name","category","desc_ar","desc_en"];
function edit(p){ed=JSON.parse(JSON.stringify(p||{id:"p"+Date.now(),name:"",category:"mfp",desc_ar:"",desc_en:"",specs_ar:[],specs_en:[],image:"",inside:"",hotspots:[]}));
fk.forEach(k=>$("#f_"+k).value=ed[k]||"");$("#f_specs_ar").value=(ed.specs_ar||[]).join("\n");$("#f_specs_en").value=(ed.specs_en||[]).join("\n");
$("#upOut").value=$("#upIn").value=$("#upGlb").value="";$("#form").classList.remove("hidden");showHs("out");$("#form").scrollIntoView({behavior:"smooth"})}
$("#add").onclick=()=>edit();$("#cancel").onclick=()=>$("#form").classList.add("hidden");
function shrink(file){return new Promise((ok,no)=>{const im=new Image();im.onload=()=>{const s=Math.min(1,1400/Math.max(im.width,im.height)),c=document.createElement("canvas");c.width=im.width*s;c.height=im.height*s;
const g=c.getContext("2d");g.fillStyle="#fff";g.fillRect(0,0,c.width,c.height);g.drawImage(im,0,0,c.width,c.height);ok(c.toDataURL("image/jpeg",.86))};im.onerror=no;im.src=URL.createObjectURL(file)})}
async function up(file,key){say("Uploading image...");try{const d=await shrink(file),path=`images/${ed.id}-${key}-${Date.now()}.jpg`;await gh(path,{message:"Upload "+path,content:d.split(",")[1]});prev[path]=d;ed[key]=path;showHs(key=="inside"?"in":"out");say("Image uploaded ✓ — now press Save product","var(--green)")}catch(e){say(e.message,"var(--red)")}}
$("#upOut").onchange=e=>e.target.files[0]&&up(e.target.files[0],"image");$("#upIn").onchange=e=>e.target.files[0]&&up(e.target.files[0],"inside");
function showHs(f){face=f;const is3=f=="3d",amv=$("#amv");$("#hOut").className=f=="out"?"":"ghost";$("#hIn").className=f=="in"?"":"ghost";$("#h3d").className=is3?"":"ghost";
$("#hsImg").hidden=is3;amv.hidden=!is3;if(is3){if(ed.model)amv.src=src(ed.model);else{amv.removeAttribute("src");say("Upload a .glb 3D model first","var(--red)")}}else $("#hsImg").src=src(f=="in"?ed.inside:ed.image);
$("#hsWrap").querySelectorAll(".dot").forEach(d=>d.remove());ed.hotspots.forEach((h,i)=>{if((h.face||"out")!=f)return;const d=document.createElement("button");d.className="dot";d.textContent=i+1;d.title=h.label_en;
d.onclick=e=>{e.stopPropagation();if(confirm("Delete point "+(i+1)+"?\n"+h.label_en)){ed.hotspots.splice(i,1);showHs(f)}};
if(is3){d.slot="hotspot-"+i;d.dataset.position=h.pos;d.dataset.normal=h.normal;amv.appendChild(d)}else{d.style.left=h.x+"%";d.style.top=h.y+"%";$("#hsWrap").appendChild(d)}})}
$("#h3d").onclick=()=>showHs("3d");
$("#amv").addEventListener("dblclick",e=>{if(e.target.closest&&e.target.closest(".dot"))return;const hit=$("#amv").positionAndNormalFromPoint(e.clientX,e.clientY);if(!hit){say("Double-click on the printer itself","var(--red)");return}
const en=prompt("What is this? (English, e.g. Power button)");if(!en)return;const ar=prompt("Same in Arabic (e.g. زرار التشغيل)")||en;ed.hotspots.push({face:"3d",pos:hit.position.toString(),normal:hit.normal.toString(),label_en:en,label_ar:ar});showHs("3d")});
$("#upGlb").onchange=async e=>{const f=e.target.files[0];if(!f)return;if(f.size>25e6){say("3D file too big (max 25 MB)","var(--red)");return}say("Uploading 3D model...");
try{const d=await new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(f)}),path=`models/${ed.id}-${Date.now()}.glb`;
await gh(path,{message:"Upload "+path,content:d.split(",")[1]});prev[path]=URL.createObjectURL(f);ed.model=path;showHs("3d");say("3D model uploaded ✓ — now press Save product","var(--green)")}catch(err){say(err.message,"var(--red)")}};
$("#hOut").onclick=()=>showHs("out");$("#hIn").onclick=()=>showHs("in");
$("#hsImg").onclick=e=>{const r=e.target.getBoundingClientRect(),x=+((e.clientX-r.left)/r.width*100).toFixed(1),y=+((e.clientY-r.top)/r.height*100).toFixed(1);
const en=prompt("What is this? (English, e.g. Power button)");if(!en)return;const ar=prompt("Same in Arabic (e.g. زرار التشغيل)")||en;ed.hotspots.push({x,y,face,label_ar:ar,label_en:en});showHs(face)};
$("#saveP").onclick=()=>{fk.forEach(k=>ed[k]=$("#f_"+k).value.trim());["ar","en"].forEach(l=>ed["specs_"+l]=$("#f_specs_"+l).value.split("\n").map(s=>s.trim()).filter(Boolean));
if(!ed.name||!ed.image){say("Enter the machine name and upload its photo first","var(--red)");return}const i=data.products.findIndex(p=>p.id==ed.id);i<0?data.products.push(ed):data.products[i]=ed;
$("#form").classList.add("hidden");list();saveAll("Save "+ed.name)};
