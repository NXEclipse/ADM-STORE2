const T={ar:{products:"المنتجات",contact:"تواصل معنا",heroT:"ماكينات تصوير وطابعات ريكو",heroS:"شوف كل ماكينة بشكل ثلاثي الأبعاد، من برّه ومن جوّه، واعرف كل زرار بيعمل إيه.",browse:"تصفح المنتجات",all:"الكل",color:"طابعات ألوان",mono:"أبيض وأسود",mfp:"ماكينات تصوير",view:"عرض ثلاثي الأبعاد",out:"من الخارج",in:"من الداخل",rot:"دوران تلقائي",guide:"دليل الأزرار والأجزاء",ask:"اسأل على واتساب",drag:"اسحب لتدوير الماكينة، واضغط على النقاط الحمراء",noIn:"لم تُضف صورة للداخل بعد",none:"لا توجد نقاط بعد",call:"اتصال",inS:"داخل"},
en:{products:"Products",contact:"Contact us",heroT:"Ricoh copiers and printers",heroS:"See every machine in 3D, outside and inside, and learn what each button does.",browse:"Browse products",all:"All",color:"Color printers",mono:"Black & white",mfp:"Copiers",view:"View in 3D",out:"Outside",in:"Inside",rot:"Auto-rotate",guide:"Buttons and parts guide",ask:"Ask on WhatsApp",drag:"Drag to rotate, tap the red dots",noIn:"No inside photo added yet",none:"No points added yet",call:"Call",inS:"inside"}};
const $=s=>document.querySelector(s),esc=s=>String(s||"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
let lang="ar";try{lang=localStorage.lang||"ar"}catch(e){}
let data={products:[],contact:{}},cat="all",cur=null,rx=-12,ry=-28,auto=false;
const L=(o,k)=>o[k+"_"+lang]||o[k+"_ar"]||o[k+"_en"]||"",t=k=>T[lang][k];
["#d7262b","#1e9a4b","#1f5fc4","#f5a623","#26b5e8","#f2d33b"].forEach((c,i)=>{for(let j=0;j<3;j++){const s=document.createElement("span"),z=40+Math.random()*110;s.className="sq";s.style.cssText=`background:${c};width:${z}px;height:${z}px;left:${Math.random()*95}%;top:${Math.random()*90}%;animation-delay:-${Math.random()*10}s`;$("#hero").prepend(s)}});
function applyLang(){const h=document.documentElement;h.lang=lang;h.dir=lang=="ar"?"rtl":"ltr";$("#lang").textContent=lang=="ar"?"English":"عربي";document.querySelectorAll("[data-t]").forEach(e=>e.textContent=t(e.dataset.t));render();contact();if(cur)fill()}
$("#lang").onclick=()=>{lang=lang=="ar"?"en":"ar";try{localStorage.lang=lang}catch(e){}applyLang()};
function render(){$("#filters").innerHTML=["all","color","mono","mfp"].map(c=>`<button class="${c==cat?"on":""}" data-c="${c}">${t(c)}</button>`).join("");
document.querySelectorAll("#filters button").forEach(b=>b.onclick=()=>{cat=b.dataset.c;render()});
$("#grid").innerHTML=data.products.filter(p=>cat=="all"||p.category==cat).map(p=>`<article class="card"><img src="${esc(p.image)}" alt="${esc(p.name)}" loading="lazy"><div class="b"><span class="tag">${t(p.category)||""}</span><h3>${esc(p.name)}</h3><ul>${(p["specs_"+lang]||[]).slice(0,4).map(s=>`<li>${esc(s)}</li>`).join("")}</ul><button data-id="${esc(p.id)}">${t("view")}</button></div></article>`).join("");
document.querySelectorAll("#grid button").forEach(b=>b.onclick=()=>openV(b.dataset.id))}
function contact(){const c=data.contact||{};$("#cbox").innerHTML=`<a href="tel:${esc(c.phone)}">📞 ${esc(c.phone)}</a><a target="_blank" href="https://wa.me/${esc(c.waIntl)}">💬 ${esc(c.whatsapp)}</a><span>📍 ${esc(L(c,"address"))}</span>`}
function dots(el,face){el.innerHTML="";(cur.hotspots||[]).forEach((h,i)=>{if((h.face||"out")!=face)return;const d=document.createElement("button");d.className="dot";d.textContent=i+1;d.style.left=h.x+"%";d.style.top=h.y+"%";d.onpointerdown=e=>e.stopPropagation();d.onclick=()=>$("#tip").textContent=(i+1)+". "+L(h,"label");el.appendChild(d)})}
function fill(){const p=cur;$("#imgF").src=p.image;$("#imgB").src=p.inside||p.image;document.querySelectorAll(".box i").forEach(i=>i.style.backgroundImage=`url("${p.image}")`);
$("#mName").textContent=p.name;$("#mDesc").textContent=L(p,"desc");$("#mSpecs").innerHTML=(p["specs_"+lang]||[]).map(s=>`<li>${esc(s)}</li>`).join("");
$("#mGuide").innerHTML=(p.hotspots||[]).map((h,i)=>`<li><b>${i+1}</b>${esc(L(h,"label"))}${h.face=="in"?` <small>(${t("inS")})</small>`:""}</li>`).join("")||`<li>${t("none")}</li>`;
const mv=$("#mv");mv.querySelectorAll(".dot").forEach(d=>d.remove());if(p.model){mv.src=p.model;(p.hotspots||[]).forEach((h,i)=>{if(h.face!="3d")return;const d=document.createElement("button");d.className="dot";d.slot="hotspot-"+i;d.dataset.position=h.pos;d.dataset.normal=h.normal;d.textContent=i+1;d.onclick=()=>$("#tip").textContent=(i+1)+". "+L(h,"label");mv.appendChild(d)})}else mv.removeAttribute("src");
dots($("#hsF"),"out");dots($("#hsB"),"in");$("#mWa").href=`https://wa.me/${(data.contact||{}).waIntl}?text=${encodeURIComponent(p.name)}`}
function openV(id){cur=data.products.find(p=>p.id==id);$("#tip").textContent="";fill();setFace("out");$("#modal").classList.add("open")}
function upd(){$("#box").style.transform=`rotateX(${rx}deg) rotateY(${ry}deg)`}
function setFace(f){$("#stage").classList.toggle("has3d",!!(cur.model&&f=="out"));rx=-10;ry=f=="in"?152:-28;$("#vOut").className=f=="out"?"on":"ghost";$("#vIn").className=f=="in"?"on":"ghost";if(f=="in"&&!cur.inside)$("#tip").textContent=t("noIn");upd()}
$("#vOut").onclick=()=>setFace("out");$("#vIn").onclick=()=>setFace("in");$("#vAuto").onclick=()=>{auto=!auto;$("#mv").autoRotate=!$("#mv").autoRotate};
$("#close").onclick=()=>{$("#modal").classList.remove("open");auto=false};
let drag=null;const st=$("#stage");st.onpointerdown=e=>{if(e.target.closest("model-viewer"))return;drag=[e.clientX,e.clientY];auto=false;st.setPointerCapture(e.pointerId)};
st.onpointermove=e=>{if(!drag)return;ry+=(e.clientX-drag[0])*.5;rx=Math.max(-60,Math.min(60,rx-(e.clientY-drag[1])*.3));drag=[e.clientX,e.clientY];upd()};st.onpointerup=()=>drag=null;
(function loop(){if(auto){ry+=.4;upd()}requestAnimationFrame(loop)})();
fetch("data/products.json?v="+Date.now()).then(r=>r.json()).then(d=>{data=d;applyLang()}).catch(()=>applyLang());
