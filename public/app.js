/* EventFlow AI — MVP app. Sign in → My events → Create → Event plan / Budget /
   Vendors / Workspace. Budget & timeline computed locally; intake, live
   venues/vendors and workspace updates come from the /api serverless routes. */

const TYPES = {
  wedding:{g:"personal",label:"Wedding",emoji:"💍",minHead:250,lead:120,cats:[["Venue",25],["Catering",27],["Photography",10],["Florals & decor",13],["Entertainment (DJ/band)",10],["Staffing & coordination",5],["Contingency",10]]},
  engagement:{g:"personal",label:"Engagement party",emoji:"💐",minHead:90,lead:60,cats:[["Venue",26],["Catering",30],["Bar & drinks",12],["Florals & decor",12],["Photography",10],["Contingency",10]]},
  birthday:{g:"personal",label:"Birthday party",emoji:"🎂",minHead:60,lead:45,cats:[["Venue",22],["Catering",30],["Cake & desserts",10],["Entertainment (DJ/band)",16],["Florals & decor",12],["Contingency",10]]},
  milestone:{g:"personal",label:"Milestone birthday",emoji:"🥳",minHead:90,lead:60,cats:[["Venue",24],["Catering",30],["Bar & drinks",12],["Entertainment (DJ/band)",14],["Cake & desserts",8],["Contingency",12]]},
  babyshower:{g:"personal",label:"Baby shower",emoji:"🍼",minHead:45,lead:45,cats:[["Venue",20],["Catering",30],["Cake & desserts",14],["Florals & decor",16],["Gifts & favors",10],["Contingency",10]]},
  genderreveal:{g:"personal",label:"Gender reveal",emoji:"🎈",minHead:35,lead:30,cats:[["Venue",16],["Catering",30],["Cake & desserts",16],["Florals & decor",18],["Activities & games",10],["Contingency",10]]},
  bridalshower:{g:"personal",label:"Bridal shower",emoji:"🥂",minHead:55,lead:45,cats:[["Venue",22],["Catering",30],["Bar & drinks",12],["Florals & decor",16],["Activities & games",10],["Contingency",10]]},
  anniversary:{g:"personal",label:"Anniversary party",emoji:"❤️",minHead:85,lead:60,cats:[["Venue",26],["Catering",30],["Bar & drinks",12],["Entertainment (DJ/band)",12],["Florals & decor",10],["Contingency",10]]},
  graduation:{g:"personal",label:"Graduation party",emoji:"🎓",minHead:50,lead:45,cats:[["Venue",20],["Catering",32],["Cake & desserts",10],["Entertainment (DJ/band)",14],["Rentals & furniture",12],["Contingency",12]]},
  retirement:{g:"personal",label:"Retirement party",emoji:"🏖️",minHead:80,lead:60,cats:[["Venue",24],["Catering",32],["Bar & drinks",12],["Entertainment (DJ/band)",10],["Gifts & favors",10],["Contingency",12]]},
  familyreunion:{g:"personal",label:"Family reunion",emoji:"👨‍👩‍👧‍👦",minHead:55,lead:75,cats:[["Venue",22],["Catering",34],["Activities & games",16],["Rentals & furniture",14],["Contingency",14]]},
  classreunion:{g:"personal",label:"Class / friends reunion",emoji:"🎟️",minHead:70,lead:90,cats:[["Venue",24],["Catering",30],["Bar & drinks",14],["Entertainment (DJ/band)",12],["Program & hosting",8],["Contingency",12]]},
  dinnerparty:{g:"personal",label:"Dinner party",emoji:"🍽️",minHead:70,lead:21,cats:[["Venue",18],["Catering",40],["Bar & drinks",16],["Florals & decor",12],["Staffing & coordination",6],["Contingency",8]]},
  cocktail:{g:"personal",label:"Cocktail party",emoji:"🍸",minHead:65,lead:30,cats:[["Venue",24],["Catering",22],["Bar & drinks",28],["Entertainment (DJ/band)",12],["Staffing & coordination",6],["Contingency",8]]},
  housewarming:{g:"personal",label:"Housewarming",emoji:"🏡",minHead:35,lead:21,cats:[["Catering",40],["Bar & drinks",22],["Florals & decor",16],["Activities & games",10],["Gifts & favors",4],["Contingency",8]]},
  holiday:{g:"personal",label:"Holiday party",emoji:"🎄",minHead:70,lead:45,cats:[["Venue",22],["Catering",30],["Bar & drinks",16],["Entertainment (DJ/band)",12],["Florals & decor",10],["Contingency",10]]},
  nye:{g:"personal",label:"New Year's Eve party",emoji:"🎆",minHead:95,lead:60,cats:[["Venue",24],["Catering",24],["Bar & drinks",22],["Entertainment (DJ/band)",16],["Contingency",14]]},
  kids:{g:"personal",label:"Kids' birthday",emoji:"🧒",minHead:35,lead:30,cats:[["Venue",20],["Catering",24],["Cake & desserts",12],["Kids entertainment",24],["Activities & games",12],["Contingency",8]]},
  quince:{g:"personal",label:"Quinceañera / Sweet 16",emoji:"👑",minHead:140,lead:120,cats:[["Venue",24],["Catering",28],["Entertainment (DJ/band)",14],["Florals & decor",12],["Photography",10],["Contingency",12]]},
  mitzvah:{g:"personal",label:"Bar / Bat Mitzvah",emoji:"✡️",minHead:160,lead:150,cats:[["Venue",24],["Catering",28],["Entertainment (DJ/band)",16],["Photography",10],["Florals & decor",10],["Contingency",12]]},
  baptism:{g:"personal",label:"Baptism / communion",emoji:"⛪",minHead:60,lead:45,cats:[["Venue",18],["Catering",34],["Cake & desserts",12],["Florals & decor",14],["Gifts & favors",10],["Contingency",12]]},
  memorial:{g:"personal",label:"Celebration of life",emoji:"🕊️",minHead:60,lead:14,cats:[["Venue",22],["Catering",30],["Florals & decor",20],["Program & hosting",14],["Contingency",14]]},
  watchparty:{g:"personal",label:"Game-day / watch party",emoji:"🏈",minHead:40,lead:14,cats:[["Venue",14],["Catering",34],["Bar & drinks",24],["AV & tech",16],["Contingency",12]]},
  bbq:{g:"personal",label:"BBQ / backyard party",emoji:"🔥",minHead:30,lead:14,cats:[["Catering",42],["Bar & drinks",18],["Activities & games",18],["Rentals & furniture",10],["Contingency",12]]},
  picnic:{g:"personal",label:"Picnic / outdoor gathering",emoji:"🧺",minHead:25,lead:14,cats:[["Catering",42],["Activities & games",24],["Rentals & furniture",18],["Transport",6],["Contingency",10]]},
  proposal:{g:"personal",label:"Proposal / surprise",emoji:"💎",minHead:120,lead:30,cats:[["Venue",20],["Florals & decor",26],["Photography",22],["Entertainment (DJ/band)",12],["Catering",10],["Contingency",10]]},
  conference:{g:"business",label:"Corporate conference",emoji:"🏢",minHead:180,lead:150,cats:[["Venue",24],["Catering",20],["AV & tech",20],["Marketing & PR",12],["Program & hosting",8],["Staffing & coordination",8],["Contingency",8]]},
  launch:{g:"business",label:"Product launch",emoji:"🚀",minHead:120,lead:90,cats:[["Venue",22],["Catering",16],["AV & tech",22],["Marketing & PR",18],["Program & hosting",8],["Staffing & coordination",6],["Contingency",8]]},
  gala:{g:"business",label:"Nonprofit gala",emoji:"🎗️",minHead:220,lead:120,cats:[["Venue",24],["Catering",27],["AV & tech",12],["Florals & decor",12],["Program & hosting",10],["Staffing & coordination",7],["Contingency",8]]},
  workshop:{g:"business",label:"Workshop / training",emoji:"📚",minHead:90,lead:45,cats:[["Venue",28],["Catering",20],["AV & tech",18],["Activities & games",16],["Staffing & coordination",8],["Contingency",10]]},
  offsite:{g:"business",label:"Team offsite / retreat",emoji:"🏕️",minHead:160,lead:60,cats:[["Venue",26],["Catering",24],["Activities & games",18],["Transport",12],["AV & tech",10],["Contingency",10]]},
  networking:{g:"business",label:"Networking mixer",emoji:"🤝",minHead:80,lead:30,cats:[["Venue",24],["Catering",22],["Bar & drinks",24],["Program & hosting",12],["Staffing & coordination",8],["Contingency",10]]},
  tradeshow:{g:"business",label:"Trade-show booth",emoji:"🛠️",minHead:300,lead:120,cats:[["Venue",28],["AV & tech",24],["Marketing & PR",20],["Staffing & coordination",14],["Contingency",14]]},
  /* software / product builds — no guests/venues; agile by default */
  appdev:{g:"software",label:"App / software build",emoji:"📱",minHead:0,lead:90,cats:[["Engineering",46],["Design (UX/UI)",14],["QA & testing",12],["Infrastructure & tools",10],["Product & PM",8],["Contingency",10]]},
  webapp:{g:"software",label:"Website / web app",emoji:"🌐",minHead:0,lead:75,cats:[["Engineering",44],["Design (UX/UI)",18],["QA & testing",12],["Infrastructure & hosting",8],["Content",8],["Contingency",10]]},
  feature:{g:"software",label:"Product feature / MVP",emoji:"🧩",minHead:0,lead:60,cats:[["Engineering",50],["Design (UX/UI)",14],["QA & testing",14],["Infrastructure & tools",8],["Product & PM",6],["Contingency",8]]},
  dataproj:{g:"software",label:"Data / AI project",emoji:"🤖",minHead:0,lead:90,cats:[["Engineering / ML",44],["Data & labeling",16],["Infrastructure & compute",14],["QA & evaluation",10],["Product & PM",8],["Contingency",8]]},
};
const isSoft=ev=>((TYPES[ev&&ev.type]||{}).g==="software");
const CAT_KW = {"Venue":"event venue","Catering":"catering","Bar & drinks":"bartending service","Cake & desserts":"bakery cake","Photography":"event photographer","Videography":"videographer","Florals & decor":"florist","Entertainment (DJ/band)":"DJ for events","Kids entertainment":"kids party entertainer","Rentals & furniture":"party rentals","Transport":"party bus limo service","AV & tech":"AV production company","Staffing & coordination":"event staffing","Marketing & PR":"PR agency","Program & hosting":"event emcee host","Gifts & favors":"party favors gift shop","Activities & games":"party games entertainment"};
const PAL=["--c1","--c2","--c3","--c4","--c5","--c6","--c8","--c7"];
// project phases as fractions of the timeline (0 = project start, 1 = event day) + the phase's closing milestone
const PHASES=[
  ["Concept & budgeting",0,0.14,"Budget approved"],
  ["Venue & date",0.10,0.30,"Venue booked"],
  ["Vendors & catering",0.25,0.55,"Key vendors confirmed"],
  ["Invitations & RSVPs",0.45,0.74,"Invitations sent"],
  ["Logistics & headcount",0.66,0.90,"Final headcount locked"],
  ["Final prep & rehearsal",0.86,1.0,"Walkthrough & run‑of‑show"],
];
const SOFTWARE_PHASES=[
  ["Discovery & planning",0,0.14,"Scope & backlog ready"],
  ["Design & architecture",0.10,0.32,"Designs approved"],
  ["Core build",0.28,0.62,"Core features done"],
  ["Secondary build & integration",0.55,0.80,"Feature‑complete"],
  ["QA & hardening",0.74,0.92,"Release candidate"],
  ["Launch prep & release",0.88,1.0,"Production launch"],
];

const $=id=>document.getElementById(id);
const fmt=n=>"$"+Math.round(n).toLocaleString("en-US");
const css=v=>getComputedStyle(document.documentElement).getPropertyValue(v).trim();
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const addDays=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x;};
const daysBetween=(a,b)=>Math.round((b-a)/864e5);
const fmtDate=d=>d.toLocaleDateString("en-US",{month:"short",day:"numeric"});
const longDate=d=>d.toLocaleDateString("en-US",{month:"long",day:"numeric",year:"numeric"});

async function api(path,body){
  const r=await fetch(path,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(body)});
  let d={}; try{d=await r.json();}catch(e){}
  if(!r.ok) throw Object.assign(new Error(d.message||r.statusText),{code:d.error,status:r.status});
  return d;
}
function apiErr(e,what){
  if(e.code==="NO_GEMINI_KEY"||e.code==="NO_LLM_KEY") return "AI needs an API key — add ANTHROPIC_API_KEY (see README).";
  if(e.code==="LLM_ERROR") return `AI service error — ${esc(e.message||"try again")}.`;
  if(e.code==="NO_MAPS_KEY") return `Live ${what} need a Google key — add GOOGLE_MAPS_API_KEY (see README).`;
  if(e.code==="PLACES_ERROR") return `Google Places error — check the key/billing. (${esc(e.message||"")})`;
  return `Couldn't load ${what}. ${esc(e.message||"")}`;
}

/* ---------- engine ---------- */
function computePlan(ev){
  const t=TYPES[ev.type]||TYPES.birthday;
  const perHead=ev.budget/Math.max(ev.guests,1);
  const soft=t.g==="software";
  let status="good",label=soft?"Budgeted":"On budget";
  if(!soft){
    if(perHead<t.minHead*.75){status="crit";label="Under‑funded";}
    else if(perHead<t.minHead){status="warn";label="Tight budget";}
  }
  const totW=t.cats.reduce((a,[,w])=>a+w,0);
  const segs=t.cats.map(([nm,w],i)=>({nm,amount:(ev.alloc&&typeof ev.alloc[nm]==="number")?ev.alloc[nm]:ev.budget*w/totW,color:css(PAL[i%PAL.length])}));
  const allocated=segs.reduce((a,s)=>a+s.amount,0);
  const today=new Date();today.setHours(0,0,0,0);
  const event=ev.date?new Date(ev.date+"T00:00:00"):addDays(today,t.lead);
  const start=addDays(event,-t.lead);
  const span=Math.max(daysBetween(start,event),1);
  const atFrac=f=>addDays(start,Math.round(f*span));
  const phases=(soft?SOFTWARE_PHASES:PHASES).map(([name,a,b,ms])=>{
    const sd=atFrac(a),ed=atFrac(b);
    const status=ed<today?"done":(sd<=today?"now":"up");
    return {name,ms,a,b,start:sd,end:ed,msDate:ed,status};
  });
  const todayFrac=Math.min(Math.max(daysBetween(start,today)/span,0),1);
  const total=phases.length+1; // +event day
  const reached=phases.filter(p=>p.msDate<today).length+(event<today?1:0);
  const nextPhase=phases.find(p=>p.status!=="done");
  const topCats=segs.filter(s=>s.nm!=="Contingency").slice().sort((a,b)=>b.amount-a.amount).slice(0,3).map(s=>s.nm);
  return{t,soft,perHead,status,label,segs,allocated,event,start,span,phases,todayFrac,reached,total,nextPhase,topCats,daysTo:daysBetween(today,event),pct:Math.round(todayFrac*100)};
}
const conic=segs=>{let a=0,p=[];segs.forEach(s=>{const b=a+s.pct*360;p.push(`${s.color} ${a.toFixed(2)}deg ${b.toFixed(2)}deg`);a=b;});return`conic-gradient(${p.join(",")})`;};

/* ---------- state ---------- */
let EVENTS=[
  {id:"e1",name:"Summer Leadership Summit",type:"conference",guests:120,budget:28500,city:"New York, NY",date:"2027-02-05",notes:"Executive offsite, AV-heavy, plated dinner",methodology:"hybrid"},
  {id:"e2",name:"Autumn Donor Gala",type:"gala",guests:260,budget:140000,city:"Chicago, IL",date:"2027-06-20",notes:"Black-tie, live auction",methodology:"waterfall"},
  {id:"e3",name:"Harborline Product Launch",type:"launch",guests:300,budget:180000,city:"Austin, TX",date:"2027-01-15",notes:"Press event, big AV, demo stations",methodology:"scrum"},
];
const METHODS={waterfall:"Waterfall",agile:"Agile",scrum:"Scrum",hybrid:"Hybrid"};
const methodDefault=ev=>(ev&&(ev.methodology==="agile"||ev.methodology==="scrum"))?"board":"timeline";
function typeOptionsHTML(selectedKey){
  const groups={personal:"Personal & social · 个人/社交",business:"Business events · 商务活动",software:"Software / product · 软件产品"};
  let html="";
  for(const g of ["personal","business","software"]){html+=`<optgroup label="${groups[g]}">`;for(const k in TYPES)if(TYPES[k].g===g)html+=`<option value="${k}"${k===selectedKey?" selected":""}>${TYPES[k].emoji} ${TYPES[k].label}</option>`;html+="</optgroup>";}
  return html;
}
const LS="eventflow_v1";
function saveState(){try{localStorage.setItem(LS,JSON.stringify({EVENTS,ENT,MEMBERS}));}catch(e){}}
function loadState(){try{const s=JSON.parse(localStorage.getItem(LS)||"null");if(s){if(Array.isArray(s.EVENTS)&&s.EVENTS.length)EVENTS=s.EVENTS;if(Array.isArray(s.ENT)&&s.ENT.length)ENT=s.ENT;if(Array.isArray(s.MEMBERS)&&s.MEMBERS.length)MEMBERS=s.MEMBERS;}}catch(e){}}
let current=null;
let ENT=[
  {event:"Harborline Summit 2027",tenant:"Harborline Events",guests:640,budget:310000,status:"live",golive:"Live"},
  {event:"TechNova Dev Conf",tenant:"TechNova Inc.",guests:1200,budget:540000,status:"build",golive:"May 2027"},
  {event:"Mercy Foundation Gala",tenant:"Mercy Foundation",guests:430,budget:220000,status:"live",golive:"Live"},
  {event:"Lumen Product Launch",tenant:"Lumen Labs",guests:300,budget:180000,status:"build",golive:"Apr 2027"},
  {event:"Citywide Leadership Offsite",tenant:"Apex Group",guests:90,budget:64000,status:"plan",golive:"Jun 2027"},
];
let MEMBERS=[
  {id:"m1",name:"Rebecca Guo",email:"rebecca@harborcollective.com",role:"Owner",resp:"Project manager",projects:["e1","e2","e3"]},
  {id:"m2",name:"Almaz Sydykov",email:"almaz@harborcollective.com",role:"Editor",resp:"Engineering lead",projects:["e3"]},
  {id:"m3",name:"Qirun Zhao",email:"qirun@harborcollective.com",role:"Editor",resp:"Engineering",projects:["e3"]},
  {id:"m4",name:"Jordan Lee",email:"jordan@sponsor.org",role:"Viewer",resp:"Client / sponsor",projects:["e2"]},
];
const ROLES=["Owner","Editor","Commenter","Viewer"];

/* ---------- view router ---------- */
const VIEWS=["events","create","plan","budget","vendors","workspace"];
function showView(name){
  if(["plan","budget","vendors"].includes(name) && !current){ name="events"; }
  VIEWS.forEach(v=>{const el=$("v-"+v); if(el) el.hidden=(v!==name);});
  document.querySelectorAll("#nav a").forEach(a=>a.classList.toggle("active",a.dataset.view===name));
  if(name==="events")renderEvents();
  if(name==="plan")renderPlan();
  if(name==="budget")renderBudget();
  if(name==="vendors")renderVendors();
  if(name==="workspace")renderWorkspace();
  window.scrollTo(0,0);
}
function updateNavScope(){
  document.querySelectorAll("#nav a[data-scoped]").forEach(a=>a.classList.toggle("dis",!current));
  const pn=document.querySelector('#nav a[data-view="plan"]'); if(pn)pn.textContent=(current&&isSoft(current))?"◷ Project plan":"◷ Event plan";
}

/* ---------- My events ---------- */
function renderEvents(){
  $("eventsGrid").innerHTML=EVENTS.map(ev=>{
    const p=computePlan(ev),t=TYPES[ev.type]||TYPES.birthday;
    const boardish=ev.methodology==="scrum"||ev.methodology==="agile";
    let pct=p.pct;
    if(boardish){const sd=scrumData(ev);pct=sd.totalPoints?Math.round(sd.donePoints/sd.totalPoints*100):0;}
    const meta=p.soft?`${esc(longDate(p.event))}${ev.city?` · ${esc(ev.city)}`:""} · team of ${ev.guests}`:`${esc(longDate(p.event))} · ${esc(ev.city)} · ${ev.guests} guests`;
    return `<div class="ev" data-ev="${esc(ev.id)}">
      <div class="top"><button class="ev-del" data-del="${esc(ev.id)}" title="Delete" aria-label="Delete">×</button><div class="nm">${esc(t.emoji)} ${esc(ev.name)}</div><div class="meta">${meta} · ${esc(METHODS[ev.methodology]||"Waterfall")}</div></div>
      <div class="body">
        <div class="stat"><div class="k">Budget</div><div class="v tnum">${fmt(ev.budget)}</div></div>
        <div class="prog"><div class="pl"><span>${boardish?"Sprint progress":"Plan progress"}</span><span>${pct}%</span></div><div class="bar"><i style="width:${pct}%"></i></div></div>
      </div></div>`;
  }).join("")||'<div class="note">No events yet — create your first one.</div>';
}

/* ---------- Event plan ---------- */
/* ---------- Scrum: Product Backlog (story, epic, story points) — the project itself ---------- */
const EVENT_BACKLOG=[
  ["Finalize objectives & success metrics","Concept",3],["Set & approve the overall budget","Concept",2],
  ["Shortlist & compare candidate venues","Venue",5],["Book venue & sign the contract","Venue",3],
  ["Select caterer & confirm menu (tasting)","Catering",5],["Arrange AV / production setup","Production",5],
  ["Book key vendors (photo, décor, entertainment)","Vendors",5],["Design branding & invitations","Marketing",3],
  ["Launch registration / RSVP flow","Guests",5],["Build run‑of‑show & agenda","Program",3],["Confirm speakers / program content","Program",3],
  ["Manage logistics (transport, signage, staffing)","Logistics",5],["Confirm final headcount & seating","Logistics",2],
  ["Rehearsal / final walkthrough","Prep",3],["Execute event day","Event",8],
];
const SOFTWARE_BACKLOG=[
  ["Set up repo, CI/CD & environments","Infra",3],["Design core user flows & wireframes","Design",5],
  ["Build authentication & user accounts","Engineering",5],["Build the core feature / main screens","Engineering",8],
  ["Integrate database & APIs","Engineering",5],["Build secondary features","Engineering",5],["Add admin / settings screens","Engineering",3],
  ["Write automated tests","QA",5],["UX polish & responsive design","Design",3],["Performance & security hardening","Engineering",5],
  ["Ship beta & gather feedback","Product",3],["Fix bugs from beta feedback","Engineering",5],
  ["Prepare launch & documentation","Product",3],["Production launch","Release",5],
];
const backlogFor=ev=>isSoft(ev)?SOFTWARE_BACKLOG:EVENT_BACKLOG;
const VELOCITY=13;
let planMode="timeline", selSprint=null, renaming=false, deleting=false, budgetEditing=false, editing=false, dragItem=null;

function ganttHTML(p,weeks){
  const rows=p.phases.map(ph=>{
    const left=(ph.a*100).toFixed(1),width=Math.max((ph.b-ph.a)*100,6).toFixed(1);
    return `<div class="gantt-row"><div class="g-label">${esc(ph.name)}<small>◆ ${esc(ph.ms)} · ${fmtDate(ph.msDate)}</small></div>
      <div class="g-track"><div class="g-today" style="left:${(p.todayFrac*100).toFixed(1)}%"></div><div class="g-bar ${ph.status}" style="left:${left}%;width:${width}%"></div><div class="g-ms ${ph.status==="done"?"done":""}" style="left:${(ph.b*100).toFixed(1)}%">◆</div></div></div>`;
  }).join("");
  return `<div class="gantt-axis"><span>Start · ${fmtDate(p.start)}</span><span>Event · ${fmtDate(p.event)}</span></div>
    <div class="gantt">${rows}</div>
    <div class="g-legend"><span><i class="done"></i>Done</span><span><i class="now"></i>In progress</span><span><i class="up"></i>Upcoming</span><span><i class="tl"></i>Today</span><span>◆ Milestone</span></div>`;
}
function scrumData(ev){
  const p=computePlan(ev),start=p.start,event=p.event,span=p.span;
  const today=new Date();today.setHours(0,0,0,0);
  const items=backlogFor(ev).map((b,idx)=>({id:idx,title:b[0],epic:b[1],points:b[2]}));
  // Sprint Planning: pack the ordered backlog into sprints by team velocity
  const groups=[]; let cur=[],sum=0;
  for(const it of items){ if(cur.length&&sum+it.points>VELOCITY){groups.push(cur);cur=[];sum=0;} cur.push(it);sum+=it.points; }
  if(cur.length)groups.push(cur);
  const n=groups.length, part=span/n;
  const sprints=groups.map((its,i)=>{
    const s=addDays(start,Math.round(i*part)), e=i===n-1?event:addDays(start,Math.round((i+1)*part));
    const status=e<=today?"done":(s<=today?"active":"upcoming");
    const epics=[...new Set(its.map(t=>t.epic))];
    return {i,name:"Sprint "+(i+1),start:s,end:e,status,items:its,points:its.reduce((a,t)=>a+t.points,0),goal:epics.join(" · "),increment:its.map(t=>t.title).join("; ")};
  });
  // item status (board columns): done sprints complete; current sprint splits by progress; future = backlog
  sprints.forEach(sp=>{
    if(sp.status==="done")sp.items.forEach(t=>t.col="done");
    else if(sp.status==="upcoming")sp.items.forEach(t=>t.col="todo");
    else{const prog=Math.min(Math.max(daysBetween(sp.start,today)/Math.max(daysBetween(sp.start,sp.end),1),0),1);const dc=Math.floor(prog*sp.items.length);sp.items.forEach((t,idx)=>t.col=idx<dc?"done":(idx===dc?"doing":"todo"));}
  });
  // manual drag-and-drop overrides take precedence
  const ov=(ev&&ev.sprintOverrides)||{};
  sprints.forEach(sp=>sp.items.forEach(t=>{if(["todo","doing","done"].includes(ov[t.id]))t.col=ov[t.id];}));
  const totalPoints=items.reduce((a,t)=>a+t.points,0);
  const donePoints=sprints.reduce((a,sp)=>a+sp.items.filter(t=>t.col==="done").reduce((x,t)=>x+t.points,0),0);
  return {sprints,currentIdx:Math.max(sprints.findIndex(s=>s.status==="active"),0),totalPoints,donePoints};
}
function burndownHTML(sp){
  const total=sp.points; if(!total) return "";
  const today=new Date();today.setHours(0,0,0,0);
  const days=Math.max(daysBetween(sp.start,sp.end),1),W=520,H=120,pL=28,pB=20,pT=10,pR=10;
  const x=d=>pL+(d/days)*(W-pL-pR), y=v=>pT+(1-v/total)*(H-pT-pB);
  const remNow=sp.items.filter(t=>t.col!=="done").reduce((a,t)=>a+t.points,0);
  const lastDay=sp.status==="upcoming"?0:Math.min(Math.max(daysBetween(sp.start,today),0),days);
  const remY=sp.status==="done"?0:remNow;
  return `<div class="burn"><div class="muted" style="font-size:12px;margin-bottom:6px">Sprint burndown — story points remaining</div>
    <svg viewBox="0 0 ${W} ${H}" width="100%" style="max-width:520px">
      <line x1="${pL}" y1="${pT}" x2="${pL}" y2="${H-pB}" stroke="var(--border)"/><line x1="${pL}" y1="${H-pB}" x2="${W-pR}" y2="${H-pB}" stroke="var(--border)"/>
      <path d="M${x(0)},${y(total)} L${x(days)},${y(0)}" stroke="var(--faint)" stroke-dasharray="4 4" fill="none" stroke-width="1.5"/>
      <path d="M${x(0).toFixed(0)},${y(total).toFixed(0)} L${x(lastDay).toFixed(0)},${y(remY).toFixed(0)}" stroke="var(--teal)" fill="none" stroke-width="2.5"/>
      <text x="${pL-5}" y="${y(total)+4}" text-anchor="end" font-size="10" fill="var(--muted)">${total}</text>
      <text x="${pL-5}" y="${y(0)+4}" text-anchor="end" font-size="10" fill="var(--muted)">0</text>
      <text x="${pL}" y="${H-5}" font-size="10" fill="var(--muted)">${fmtDate(sp.start)}</text>
      <text x="${W-pR}" y="${H-5}" text-anchor="end" font-size="10" fill="var(--muted)">${fmtDate(sp.end)}</text>
    </svg><div class="muted" style="font-size:11px"><span style="color:var(--teal)">■</span> actual &nbsp; <span style="color:var(--faint)">▦</span> ideal</div></div>`;
}
function boardHTML(ev){
  const sd=scrumData(ev);
  if(selSprint===null||selSprint>=sd.sprints.length) selSprint=sd.currentIdx;
  const pills=sd.sprints.map(sp=>`<button class="sprint-pill ${sp.i===selSprint?"sel":""}" data-sprint="${sp.i}"><span class="sdot ${sp.status}"></span>${sp.name} · ${sp.points}p</button>`).join("");
  const sp=sd.sprints[selSprint];
  const stPill=sp.status==="done"?'<span class="pill good">Completed</span>':sp.status==="active"?'<span class="pill warn">Active</span>':'<span class="pill" style="background:var(--surface-2);color:var(--muted)">Upcoming</span>';
  const cols=[["todo","To Do"],["doing","In Progress"],["done","Done"]];
  const board=cols.map(([c,label])=>{
    const its=sp.items.filter(t=>t.col===c);
    return `<div class="col ${c}" data-col="${c}"><h4>${label}<span>${its.reduce((a,t)=>a+t.points,0)} pts</span></h4>${its.map(t=>`<div class="tcard" draggable="true" data-item="${t.id}"><div class="tt">${esc(t.title)}</div><div class="tc">${esc(t.epic)} · ${t.points} pts</div></div>`).join("")||'<div class="muted" style="font-size:12px">—</div>'}</div>`;
  }).join("");
  const all=sd.sprints.flatMap(s=>s.items.map(t=>({...t,sprint:s.i})));
  const dot=st=>st==="done"?"var(--teal)":st==="doing"?"var(--warn)":"var(--faint)";
  const backlog=`<div class="tbl-wrap" style="margin-top:8px"><table class="data" style="min-width:560px"><thead><tr><th>#</th><th>Backlog item (story)</th><th>Epic</th><th>Pts</th><th>Sprint</th><th>Status</th></tr></thead><tbody>${all.map((t,i)=>`<tr><td>${i+1}</td><td>${esc(t.title)}</td><td>${esc(t.epic)}</td><td class="tnum">${t.points}</td><td>S${t.sprint+1}</td><td><span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:${dot(t.col)};margin-right:6px"></span>${t.col==="done"?"Done":t.col==="doing"?"In progress":"To do"}</td></tr>`).join("")}</tbody></table></div>`;
  return `<div class="sprint-pills">${pills}</div>
    <div class="sprint-meta"><strong style="font-family:var(--font-d);font-size:17px">${esc(sp.name)}</strong><span class="sg">${fmtDate(sp.start)} – ${fmtDate(sp.end)} · ${sp.points} pts</span>${stPill}${(ev.sprintOverrides&&Object.keys(ev.sprintOverrides).length)?'<button class="btn-sm" data-act="reset-board" style="margin-left:auto">↺ Reset board</button>':'<span class="muted" style="margin-left:auto;font-size:11.5px">drag cards to update status</span>'}</div>
    <div class="sg" style="color:var(--muted);font-size:13px;margin:4px 0 14px">🎯 Sprint goal: ${esc(sp.goal)}</div>
    <div class="board">${board}</div>
    <div class="sg" style="color:var(--muted);font-size:12.5px;margin-top:12px">📦 Increment at sprint end: ${esc(sp.increment)}</div>
    ${burndownHTML(sp)}
    <h3 style="margin:24px 0 2px;font-size:16px">Product backlog <span class="tag" style="margin-left:8px">${sd.totalPoints} pts · ${sd.donePoints} done</span></h3>
    <div class="muted" style="font-size:12.5px;margin-bottom:6px">The whole project, ordered and sliced into the sprints above — the board is this backlog in motion.</div>
    ${backlog}`;
}
function renderPlan(){
  const ev=current; if(!ev)return;
  if(editing){
    const sw=isSoft(ev);
    $("v-plan").innerHTML=`
      <div class="crumb"><span data-act="back" style="cursor:pointer;text-decoration:underline">My events</span> / ${esc(ev.name)}</div>
      <div class="page-head"><h1>Edit details</h1></div>
      <div class="card" style="max-width:640px"><div class="card-pad">
        <div class="fld"><span class="lab">Name</span><input id="edName" value="${esc(ev.name)}"></div>
        <div class="two">
          <div class="fld"><span class="lab">Type</span><select id="edType">${typeOptionsHTML(ev.type)}</select></div>
          <div class="fld"><span class="lab">Delivery approach</span><select id="edMethod">${["waterfall","hybrid","agile","scrum"].map(x=>`<option value="${x}"${x===ev.methodology?" selected":""}>${METHODS[x]}</option>`).join("")}</select></div>
        </div>
        <div class="two">
          <div class="fld"><span class="lab">${sw?"Team size":"Guests"}</span><input id="edGuests" type="number" min="1" value="${ev.guests}"></div>
          <div class="fld"><span class="lab">Budget (USD)</span><input id="edBudget" type="number" min="0" step="500" value="${Math.round(ev.budget)}"></div>
        </div>
        <div class="two">
          <div class="fld"><span class="lab">${sw?"Target launch date":"Event date"}</span><input id="edDate" type="date" value="${esc(ev.date||"")}"></div>
          <div class="fld"><span class="lab">${sw?"Location (optional)":"City"}</span><input id="edCity" value="${esc(ev.city||"")}"></div>
        </div>
        <div class="muted" style="font-size:12px;margin-bottom:12px">Changing the type re‑plans the budget &amp; backlog for the new type.</div>
        <div style="display:flex;gap:10px"><button class="gen" data-act="edit-save">Save</button><button class="ghost" data-act="edit-cancel">Cancel</button></div>
      </div></div>`;
    return;
  }
  const p=computePlan(ev),t=TYPES[ev.type],weeks=Math.round(t.lead/7);
  const m=ev.methodology||"waterfall";
  const allowTimeline=(m==="waterfall"||m==="hybrid"), allowBoard=(m==="agile"||m==="scrum"||m==="hybrid");
  if(planMode==="board"&&!allowBoard)planMode="timeline";
  if(planMode==="timeline"&&!allowTimeline)planMode="board";
  const toggle = m==="hybrid"
    ? `<div class="vtoggle"><button class="${planMode==="timeline"?"on":""}" data-pmode="timeline">Timeline</button><button class="${planMode==="board"?"on":""}" data-pmode="board">Board</button></div>`
    : `<span class="pill" style="background:var(--surface-2);color:var(--muted)">${planMode==="timeline"?"Gantt timeline":"Scrum board"}</span>`;
  const body=planMode==="timeline"?ganttHTML(p,weeks):boardHTML(ev);
  const noun=p.soft?"launch":"event";
  const subtitle=planMode==="timeline"?`Gantt · ${weeks} weeks to ${noun}`:"Scrum — Product Backlog delivered in sprints, each with its own board, goal & burndown";
  // progress card: points-based in board mode (tied to the backlog), milestone-based on the timeline
  const sc=planMode==="board"?scrumData(ev):null;
  const progPct=sc?(sc.totalPoints?Math.round(sc.donePoints/sc.totalPoints*100):0):p.pct;
  const progMain=sc?`${sc.donePoints} of ${sc.totalPoints} story points done · ${sc.sprints.length} sprints`:`${p.reached} of ${p.total} milestones reached`;
  const progRight=sc?(sc.sprints[sc.currentIdx]?`Current · ${esc(sc.sprints[sc.currentIdx].name)}`:"Not started"):(p.nextPhase?`Next · ${esc(p.nextPhase.ms)}`:"All milestones reached");
  const metaLine=p.soft?`${esc(t.label)} · target launch ${esc(longDate(p.event))}${ev.city?` · ${esc(ev.city)}`:""} · team of ${ev.guests}`:`${esc(t.label)} · ${esc(longDate(p.event))} · ${esc(ev.city)} · ${ev.guests} guests`;
  const head=renaming
    ? `<div class="page-head"><input id="renameInput" value="${esc(ev.name)}" style="max-width:440px;font-family:var(--font-d);font-size:22px"><div class="row-actions"><button class="gen" data-act="rename-save">Save</button><button class="ghost" data-act="rename-cancel">Cancel</button></div></div>`
    : `<div class="page-head"><h1>${esc(ev.name)}</h1><span class="pill ${p.status}">${p.label}</span><span class="pill" style="background:var(--surface-2);color:var(--muted)">${esc(METHODS[ev.methodology]||"Waterfall")}</span><div class="row-actions"><button class="ghost" data-act="edit">Edit</button><button class="ghost" data-act="delete">Delete</button></div></div>`;
  const delBar=deleting?`<div class="note err" style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap">Delete “${esc(ev.name)}”? This can't be undone.<span style="display:flex;gap:8px"><button class="gen" data-act="del-confirm" style="background:var(--crit)">Delete event</button><button class="ghost" data-act="del-cancel">Cancel</button></span></div>`:"";
  $("v-plan").innerHTML=`
    <div class="crumb"><span data-act="back" style="cursor:pointer;text-decoration:underline">My events</span> / ${esc(ev.name)}</div>
    ${head}
    <p class="page-sub">${metaLine}</p>
    ${delBar?`<div style="margin-bottom:18px">${delBar}</div>`:""}
    <div class="stack">
      <div class="card"><div class="card-pad">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:16px;flex-wrap:wrap">
          <div><div class="muted" style="font-size:13px">Plan progress</div><div class="prog-big">${progPct}%</div><div class="muted" style="font-size:13px;margin-top:4px">${progMain}</div></div>
          <div style="text-align:right"><div class="muted" style="font-size:13px">Days to ${noun}</div><div class="prog-big">${Math.max(p.daysTo,0)}</div><div class="muted" style="font-size:12.5px;margin-top:2px">${progRight}</div></div>
        </div>
        <div class="bar" style="margin-top:16px"><i style="width:${progPct}%"></i></div>
      </div></div>
      <div class="card"><div class="card-pad">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap"><h3 style="margin:0">Project schedule</h3>${toggle}</div>
        <div class="muted" style="font-size:12.5px;margin-top:6px">${subtitle}</div>
        ${body}
      </div></div>
    </div>`;
}

/* ---------- Budget ---------- */
function renderBudget(){
  const ev=current; if(!ev)return;
  const p=computePlan(ev);
  const crumb=`<div class="crumb"><span data-act="back" style="cursor:pointer;text-decoration:underline">My events</span> / ${esc(ev.name)}</div>`;
  if(budgetEditing){
    const rows=p.segs.map(s=>`<div class="erow"><span><span class="sw" style="background:${s.color}"></span>${esc(s.nm)}</span><input type="number" min="0" step="100" data-cat="${esc(s.nm)}" value="${Math.round(s.amount)}"></div>`).join("");
    $("v-budget").innerHTML=`${crumb}
      <div class="page-head"><h1>Edit budget</h1></div>
      <p class="page-sub">${esc(ev.name)} · set the total and adjust each category.</p>
      <div class="card" style="max-width:580px"><div class="card-pad">
        <div class="fld"><span class="lab">Total budget (USD)</span><input id="bTotal" type="number" min="0" step="500" value="${Math.round(ev.budget)}"></div>
        <div class="lab" style="margin-top:6px">Category allocation</div>
        <div class="erows">${rows}</div>
        <div style="display:flex;gap:10px;margin-top:16px;flex-wrap:wrap">
          <button class="gen" data-act="budget-save">Save</button>
          <button class="ghost" data-act="budget-cancel">Cancel</button>
          <button class="ghost" data-act="budget-reset">Reset to AI split</button>
        </div>
      </div></div>`;
    return;
  }
  const denom=Math.max(p.allocated,ev.budget)||1;
  const dseg=p.segs.map(s=>({...s,pct:s.amount/denom}));
  if(p.allocated<ev.budget) dseg.push({nm:"Unallocated",amount:ev.budget-p.allocated,color:css("--faint"),pct:(ev.budget-p.allocated)/denom});
  const over=p.allocated>ev.budget;
  const allocLine = p.allocated===ev.budget ? "" :
    `<div class="muted" style="font-size:12.5px;margin-top:12px">Allocated <b style="color:var(--fg)">${fmt(p.allocated)}</b> of ${fmt(ev.budget)} · ${over?`<span style="color:var(--crit)">over by ${fmt(p.allocated-ev.budget)}</span>`:`${fmt(ev.budget-p.allocated)} unallocated`}</div>`;
  const st=p.soft?"Budget allocated across the delivery team & infrastructure.":{good:"The budget comfortably covers this event.",warn:"Workable, but little room for upgrades or surprises.",crit:"Below the benchmark for this event — expect to cut scope or raise budget."}[p.status];
  $("v-budget").innerHTML=`${crumb}
    <div class="page-head"><h1>Every expense in view</h1><div class="row-actions"><button class="ghost" data-act="budget-edit">Edit budget</button></div></div>
    <p class="page-sub">${esc(ev.name)} · budget allocated by category.</p>
    <div class="stack">
      <div class="tiles">
        <div class="tile"><div class="k">Total budget</div><div class="v tnum">${fmt(ev.budget)}</div></div>
        <div class="tile"><div class="k">Allocated</div><div class="v tnum">${fmt(p.allocated)}</div></div>
        <div class="tile"><div class="k">Categories</div><div class="v tnum">${p.segs.length}</div></div>
        <div class="tile"><div class="k">Status</div><div class="v" style="font-size:18px;margin-top:8px"><span class="pill ${p.status}">${p.label}</span></div></div>
      </div>
      <div class="card"><div class="card-pad">
        <h3>Budget allocation <span class="tag">${fmt(ev.budget)} total</span></h3>
        <div class="budget-row" style="margin-top:16px">
          <div class="donut" style="background:${conic(dseg)}"><div class="lbl"><div class="t">total</div><div class="n tnum">${fmt(ev.budget)}</div></div></div>
          <table class="exp"><thead><tr><th>Category</th><th class="amt">Allocated</th><th class="pc">%</th></tr></thead><tbody>
            ${dseg.map(s=>`<tr><td><span class="sw" style="background:${s.color}"></span>${esc(s.nm)}</td><td class="amt tnum">${fmt(s.amount)}</td><td class="pc">${Math.round(s.pct*100)}%</td></tr>`).join("")}
          </tbody></table>
        </div>
        ${allocLine}
        <div class="alert ${p.status==="good"?"good":"warn"}">${p.status==="good"?'<svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M20 6L9 17l-5-5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>':'<svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M12 9v4m0 4h.01M10.3 3.9L2.4 18a2 2 0 0 0 1.7 3h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>'}<div><b>${p.status==="good"?"Budget check passed.":"Budget alert."}</b> ${st} ${p.soft?'<span style="opacity:.8">(Allocated across engineering, design, QA, infrastructure & delivery.)</span>':`<span style="opacity:.8">(Our benchmark ≈ ${fmt(p.t.minHead)} per guest for a ${esc(p.t.label.toLowerCase())}.)</span>`}</div></div>
      </div></div>
    </div>`;
}

/* ---------- Vendors (live) ---------- */
function renderVendors(){
  const ev=current; if(!ev)return;
  if(isSoft(ev)){
    $("v-vendors").innerHTML=`
      <div class="crumb"><span data-act="back" style="cursor:pointer;text-decoration:underline">My events</span> / ${esc(ev.name)}</div>
      <div class="page-head"><h1>Vendors</h1></div>
      <p class="page-sub">${esc(ev.name)}</p>
      <div class="card"><div class="card-pad"><div class="note">Vendors &amp; venues apply to in‑person events. This is a software project — manage tools, services and hosting in your own stack, and track that spend under <b>Budget → Infrastructure &amp; tools</b>.</div></div></div>`;
    return;
  }
  $("v-vendors").innerHTML=`
    <div class="crumb">My events / ${esc(ev.name)}</div>
    <div class="page-head"><h1>Find the right fit</h1></div>
    <p class="page-sub">Real venues &amp; vendors near ${esc(ev.city)}, matched to this event. Live from Google Places.</p>
    <div class="stack">
      <div class="card"><div class="card-pad"><h3>Venues <span class="tag">live · with photos</span></h3><div id="venues" style="margin-top:14px"></div>
        <p class="foot-note">Photos &amp; data © Google. “Check availability” shows the venue's hours &amp; contact — public APIs don't expose real-time booking.</p></div></div>
      <div class="card"><div class="card-pad"><h3>Vendor shortlist <span class="tag">matched to top spend</span></h3><div id="vendors" style="margin-top:14px"></div></div></div>
    </div>`;
  loadVenues(ev); loadVendors(ev);
}
function venueCard(v){
  const rating=v.rating?`<span class="rate">★ ${v.rating}</span> <span class="meta">(${v.userRatings||0})</span>`:"";
  const price=v.priceLevel?` · ${"$".repeat(v.priceLevel)}`:"";
  const open=v.openNow===true?'<span class="open y">Open now</span>':v.openNow===false?'<span class="open n">Closed now</span>':"";
  const img=v.photoName?`<img src="/api/photo?ref=${encodeURIComponent(v.photoName)}&w=560" alt="${esc(v.name)}" loading="lazy" onerror="this.style.display='none';this.nextElementSibling.style.display='grid'"><div class="noimg" style="display:none">No photo</div>`:'<div class="noimg">No photo</div>';
  return `<div class="venue"><div class="ph">${img}</div><div class="b"><div class="nm">${esc(v.name)}</div><div class="meta">${rating}${price}</div><div class="meta">${esc(v.address||"")}</div><div>${open}</div>
    <div class="acts"><a class="btn-sm" href="${esc(v.mapsUrl)}" target="_blank" rel="noopener">Map ↗</a><button class="btn-sm go" data-avail="${esc(v.id)}">Check availability</button></div>
    <div class="avail" data-availbox="${esc(v.id)}" hidden></div></div></div>`;
}
async function loadVenues(ev){
  const host=$("venues"); if(!host)return;
  if(!ev.city){host.innerHTML='<div class="note">Add a city to pull live venues.</div>';return;}
  host.innerHTML='<div class="note"><span class="spin"></span> Finding real venues in '+esc(ev.city)+'…</div>';
  try{
    const {results}=await api("/api/places",{query:`${(TYPES[ev.type]||TYPES.birthday).label} venue in ${ev.city}`,limit:6});
    host.innerHTML=results.length?`<div class="vgrid">${results.map(venueCard).join("")}</div>`:'<div class="note">No venues found — try a larger city name.</div>';
  }catch(e){host.innerHTML=`<div class="note err">${apiErr(e,"venues")}</div>`;}
}
async function loadVendors(ev){
  const host=$("vendors"); if(!host)return;
  const p=computePlan(ev);
  if(!ev.city){host.innerHTML='<div class="note">Add a city to pull live vendors.</div>';return;}
  host.innerHTML='<div class="note"><span class="spin"></span> Matching real vendors in '+esc(ev.city)+'…</div>';
  const queries=p.topCats.map(c=>`${CAT_KW[c]||c} in ${ev.city}`);
  try{
    const {results}=await api("/api/places",{queries,limit:3});
    const blocks=p.topCats.map((c,i)=>{const q=queries[i],r=results[q];
      if(!r||r.error)return `<div class="vcat"><div class="ct">${esc(c)}</div><div class="meta">${r&&r.message?esc(r.message):"No matches"}</div></div>`;
      return `<div class="vcat"><div class="ct">${esc(c)}</div>${r.map(v=>`<div class="vopt"><a href="${esc(v.mapsUrl)}" target="_blank" rel="noopener">${esc(v.name)}</a><span class="r">${v.rating?"★ "+v.rating:""}</span></div>`).join("")}</div>`;
    });
    host.innerHTML=`<div class="vend">${blocks.join("")}</div><p class="foot-note">Real businesses from Google Places, matched to your three biggest budget categories.</p>`;
  }catch(e){host.innerHTML=`<div class="note err">${apiErr(e,"vendors")}</div>`;}
}
document.addEventListener("click",async e=>{
  const btn=e.target.closest("[data-avail]"); if(!btn)return;
  const id=btn.getAttribute("data-avail");
  const box=document.querySelector(`[data-availbox="${CSS.escape(id)}"]`); if(!box)return;
  const when=current&&current.date?new Date(current.date+"T00:00:00").toLocaleDateString("en-US",{weekday:"long",month:"long",day:"numeric"}):"your date";
  box.hidden=false; box.innerHTML='<span class="spin"></span> Checking…'; btn.disabled=true;
  try{
    const d=await api("/api/place-details",{placeId:id});
    const hours=(d.hours&&d.hours.length)?`<div style="margin-top:4px">${d.hours.map(h=>esc(h)).join("<br>")}</div>`:"";
    const links=[d.phone?`<a href="tel:${esc(d.phone)}">${esc(d.phone)}</a>`:"",d.website?`<a href="${esc(d.website)}" target="_blank" rel="noopener">Website ↗</a>`:""].filter(Boolean).join(" · ");
    box.innerHTML=`<b>To confirm ${esc(when)}:</b> contact the venue directly${links?` — ${links}`:"."}${hours}<div style="margin-top:6px;color:var(--faint)">Public APIs don't expose live booking slots, so EventFlow surfaces hours + contact to lock your date.</div>`;
  }catch(err){box.innerHTML=`<span style="color:var(--warn)">${apiErr(err,"availability")}</span>`;}
  finally{btn.disabled=false;}
});

/* ---------- Workspace ---------- */
const stLabel=s=>s==="live"?"Live":s==="build"?"In build":"Planning";
function renderWorkspace(){
  $("entRows").innerHTML=ENT.map(r=>`<tr><td class="tenant">${esc(r.event)}</td><td>${esc(r.tenant)}<div class="mini">isolated workspace</div></td><td class="tnum">${Number(r.guests||0).toLocaleString("en-US")}</td><td class="tnum">${fmt(r.budget||0)}</td><td><span class="st ${r.status}">${stLabel(r.status)}</span></td><td>${esc(r.golive||"")}</td></tr>`).join("");
  const sum=ENT.reduce((a,r)=>a+(Number(r.budget)||0),0);
  $("tTenants").textContent=new Set(ENT.map(r=>r.tenant)).size;$("tEvents").textContent=ENT.length;
  $("tBudget").textContent=sum>=1e6?("$"+(sum/1e6).toFixed(1)+"M"):fmt(sum);$("tLive").textContent=ENT.filter(r=>r.status==="live").length;
  renderTeam();
}
function renderTeam(){
  const projOpts=EVENTS.length?EVENTS.map(e=>`<label class="chk"><input type="checkbox" value="${esc(e.id)}"> ${esc(e.name)}</label>`).join(""):'<span class="muted" style="font-size:12px">No projects yet — create one first.</span>';
  const form=`<div class="addm">
    <div class="addm-row">
      <input id="amEmail" type="email" placeholder="teammate@email.com">
      <input id="amName" placeholder="Name (optional)">
      <select id="amRole">${ROLES.map(r=>`<option>${r}</option>`).join("")}</select>
    </div>
    <input id="amResp" placeholder="Responsibility (e.g. Budget approver, Venue lead, Engineer)" style="margin-top:8px">
    <div class="lab" style="margin:12px 0 7px">Share which projects</div>
    <div class="chklist" id="amProjects">${projOpts}</div>
    <button class="gen" id="amAdd" type="button" style="margin-top:14px">＋ Add &amp; invite</button>
    <div class="muted" id="inviteMsg" style="font-size:12px;margin-top:10px"></div>
  </div>`;
  const list=MEMBERS.map(m=>{
    const chips=(m.projects||[]).map(id=>{const e=EVENTS.find(x=>x.id===id);return e?`<span class="pchip">${esc(e.name)}</span>`:"";}).join("")||'<span class="muted" style="font-size:12px">No projects shared</span>';
    return `<div class="member">
      <div class="m-top">
        <div><b>${esc(m.name||m.email)}</b> <span class="role">${esc(m.role)}</span><div class="muted" style="font-size:12px;margin-top:3px">${esc(m.email)} · ${esc(m.resp||"—")}</div></div>
        <div class="m-acts"><button class="btn-sm go" data-invite="${esc(m.id)}">✉ Invite</button><button class="btn-sm" data-copyinvite="${esc(m.id)}">Copy</button><button class="btn-sm" data-rmmember="${esc(m.id)}">Remove</button></div>
      </div>
      <div class="m-proj">${chips}</div>
    </div>`;
  }).join("");
  $("teamBody").innerHTML=form+`<div class="mlist" style="margin-top:4px">${list}</div>`;
}
function inviteFor(m){
  const names=(m.projects||[]).map(id=>(EVENTS.find(e=>e.id===id)||{}).name).filter(Boolean);
  const url=location.origin+"/";
  const subject=`Invitation to collaborate on EventFlow — Harbor Collective`;
  const body=`Hi${m.name?" "+String(m.name).split(" ")[0]:""},\n\nYou've been added to the Harbor Collective workspace on EventFlow as ${m.role}${m.resp?` (${m.resp})`:""}.\n\nProjects shared with you:\n${names.length?names.map(n=>"• "+n).join("\n"):"• (none yet)"}\n\nOpen EventFlow: ${url}\n\nThanks,\nRebecca`;
  return {subject,body,mailto:`mailto:${encodeURIComponent(m.email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`};
}
function flashInvite(msg,err){const el=$("inviteMsg");if(el){el.textContent=msg;el.style.color=err?"var(--warn)":"var(--teal-ink)";}}
function copyInvite(t){
  const done=()=>flashInvite("Invite copied to clipboard.");
  try{ if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(t).then(done,()=>fallbackCopy(t,done));return;} }catch(e){}
  fallbackCopy(t,done);
}
function fallbackCopy(t,done){try{const ta=document.createElement("textarea");ta.value=t;ta.style.position="fixed";ta.style.opacity="0";document.body.appendChild(ta);ta.select();document.execCommand("copy");document.body.removeChild(ta);done&&done();}catch(e){flashInvite("Couldn't copy — select the invite text manually.",true);}}
function addMember(){
  const email=($("amEmail").value||"").trim();
  if(!/.+@.+\..+/.test(email)){flashInvite("Enter a valid email address.",true);return;}
  const name=($("amName").value||"").trim()||email.split("@")[0].replace(/[._-]+/g," ").replace(/\b\w/g,c=>c.toUpperCase());
  const role=$("amRole").value, resp=($("amResp").value||"").trim();
  const projects=[...document.querySelectorAll("#amProjects input:checked")].map(c=>c.value);
  const m={id:"m"+Date.now(),name,email,role,resp,projects};
  MEMBERS.push(m);saveState();renderTeam();
  const i=inviteFor(m); flashInvite(`Added ${name}. Opening an email invite…`);
  try{location.href=i.mailto;}catch(e){}
}
function entNote(m,err){const e=$("entMsg");e.hidden=false;e.classList.toggle("err",!!err);e.innerHTML=m;}
$("entBtn").addEventListener("click",async()=>{
  const cmd=$("entCmd").value.trim(); if(!cmd){entNote("Type an instruction. · 输入一条指令。",true);return;}
  $("entBtn").disabled=true;$("entBtnTxt").innerHTML='<span class="spin"></span>';$("entMsg").hidden=true;
  try{
    const d=await api("/api/portfolio",{portfolio:ENT,instruction:cmd});
    if(Array.isArray(d.portfolio)&&d.portfolio.length){ENT=d.portfolio;renderWorkspace();saveState();entNote(`<b>Updated · 已更新:</b> ${esc(cmd)}`);$("entCmd").value="";}
    else entNote("Couldn't apply that — try rephrasing. · 没能执行,换个说法。",true);
  }catch(e){entNote(apiErr(e,"update"),true);}
  finally{$("entBtn").disabled=false;$("entBtnTxt").textContent="✦ Update";}
});

/* ---------- Create + AI intake ---------- */
const TYPESET=Object.keys(TYPES);
function aiNote(m,err){const r=$("aiResult");r.hidden=false;r.classList.toggle("err",!!err);r.innerHTML=m;}
function fillFields(f){
  let type=String(f.type||"").toLowerCase();if(!TYPESET.includes(type))type="birthday";
  $("fType").value=type;
  if(f.guests)$("fGuests").value=Math.min(Math.max(parseInt(f.guests)||40,2),5000);
  if(f.budget)$("fBudget").value=Math.max(Math.round(Number(f.budget))||0,0);
  if(f.city!=null)$("fCity").value=String(f.city).slice(0,80);
  if(f.date&&/^\d{4}-\d{2}-\d{2}$/.test(f.date))$("fDate").value=f.date;
  const extra=[f.style&&`style: ${f.style}`,f.religion&&`religion: ${f.religion}`,f.officiant&&`officiant: ${f.officiant}`,f.cuisine&&`cuisine: ${f.cuisine}`,f.notes].filter(Boolean).join(" · ");
  if(extra)$("fNotes").value=extra;
  if(!$("fName").value.trim())$("fName").value=`${TYPES[type].label} · ${($("fCity").value||"").split(",")[0]||""}`.trim();
}
function showFollowups(list){
  const box=$("followups");
  if(!list||!list.length){box.hidden=true;box.innerHTML="";return;}
  box.hidden=false;
  box.innerHTML=`<h4>A few details to confirm · 还想确认几点</h4>${list.slice(0,3).map((f,i)=>`<div class="fu"><div class="q">${esc(f.question||f.field)}</div><input data-fu="${esc(f.field||("q"+i))}" placeholder="…"></div>`).join("")}<button class="btn-sm go" id="fuApply" type="button">Apply answers · 补充</button>`;
  $("fuApply").addEventListener("click",()=>{
    const ans=[...box.querySelectorAll("[data-fu]")].map(inp=>inp.value.trim()&&`${inp.getAttribute("data-fu")}: ${inp.value.trim()}`).filter(Boolean).join(" · ");
    if(ans)$("fNotes").value=($("fNotes").value?$("fNotes").value+" · ":"")+ans;
    box.hidden=true;
  });
}
$("aiBtn").addEventListener("click",async()=>{
  const text=$("aiText").value.trim(); if(!text){aiNote("Type a short description first. · 先写一句描述。",true);return;}
  $("aiBtn").disabled=true;$("aiTxt").innerHTML='<span class="spin"></span> Reading…';$("aiResult").hidden=true;$("followups").hidden=true;
  try{
    const d=await api("/api/intake",{text,types:TYPESET});
    const f=d.fields||{}; fillFields(f);
    let mLine=""; const mm=String(d.methodology||"").toLowerCase();
    if(METHODS[mm]&&$("fMethod")){$("fMethod").value=mm; mLine=`<br><b>Suggested approach · 建议方法:</b> ${METHODS[mm]}${d.methodologyReason?` — ${esc(d.methodologyReason)}`:""} <span style="color:var(--faint)">(不同意可在下方改)</span>`;}
    aiNote(`<b>AI understood · 已识别:</b> ${esc(TYPES[$("fType").value].label)} · ${$("fGuests").value} guests · ${fmt($("fBudget").value)}`+( $("fCity").value?` · ${esc($("fCity").value)}`:"")+mLine);
    showFollowups(d.followups);
  }catch(e){aiNote(apiErr(e,"intake"),true);}
  finally{$("aiBtn").disabled=false;$("aiTxt").textContent="✦ Plan it with AI";}
});
const EXAMPLES=["给 120 人办一场天主教婚礼,预算五万,在芝加哥,要教堂和乐队","80-person birthday in LA, $15k, DJ and a taco bar","公司产品发布会 250 人,预算 20 万,Austin,需要舞台和餐饮","A 300-guest Hindu wedding in Jersey City, ~$90k","一场 40 人的求婚惊喜,预算 8000,很多鲜花和摄影"];

function readCreate(){
  const type=$("fType").value;
  const name=$("fName").value.trim()||`${TYPES[type].label} · ${($("fCity").value||"").split(",")[0]||"Event"}`;
  return {id:"e"+Date.now(),name,type,guests:Math.max(parseInt($("fGuests").value)||2,2),budget:Math.max(parseFloat($("fBudget").value)||0,0),date:$("fDate").value,city:$("fCity").value.trim(),notes:$("fNotes").value.trim(),methodology:($("fMethod")&&$("fMethod").value)||"waterfall"};
}
$("createBtn").addEventListener("click",()=>{
  const ev=readCreate(); EVENTS.unshift(ev); current=ev; selSprint=null; renaming=false; deleting=false; editing=false; planMode=methodDefault(ev); saveState(); updateNavScope(); showView("plan");
});

/* ---------- events / nav / auth ---------- */
document.addEventListener("click",e=>{
  const amadd=e.target.closest("#amAdd"); if(amadd){addMember();return;}
  const inv=e.target.closest("[data-invite]"); if(inv){const m=MEMBERS.find(x=>x.id===inv.dataset.invite);if(m){try{location.href=inviteFor(m).mailto;}catch(x){}} return;}
  const cpi=e.target.closest("[data-copyinvite]"); if(cpi){const m=MEMBERS.find(x=>x.id===cpi.dataset.copyinvite);if(m){const i=inviteFor(m);copyInvite(i.subject+"\n\n"+i.body);} return;}
  const rmm=e.target.closest("[data-rmmember]"); if(rmm){MEMBERS=MEMBERS.filter(x=>x.id!==rmm.dataset.rmmember);saveState();renderTeam();return;}
  const del=e.target.closest(".ev-del[data-del]");
  if(del){e.stopPropagation();const id=del.dataset.del;EVENTS=EVENTS.filter(x=>x.id!==id);if(current&&current.id===id)current=null;saveState();updateNavScope();renderEvents();return;}
  const card=e.target.closest(".ev[data-ev]");
  if(card){current=EVENTS.find(x=>x.id===card.dataset.ev)||null;selSprint=null;renaming=false;deleting=false;editing=false;planMode=methodDefault(current);updateNavScope();showView("plan");return;}
  const pm=e.target.closest("[data-pmode]");
  if(pm){planMode=pm.dataset.pmode;renderPlan();return;}
  const spb=e.target.closest("[data-sprint]");
  if(spb){selSprint=+spb.dataset.sprint;renderPlan();return;}
  const act=e.target.closest("[data-act]");
  if(act){const a=act.dataset.act;
    if(a==="back"){showView("events");return;}
    if(a==="rename"){renaming=true;renderPlan();const inp=$("renameInput");if(inp){inp.focus();inp.addEventListener("keydown",ev=>{if(ev.key==="Enter"){current.name=inp.value.trim()||current.name;renaming=false;saveState();renderPlan();}if(ev.key==="Escape"){renaming=false;renderPlan();}});}return;}
    if(a==="rename-save"){const inp=$("renameInput");if(inp)current.name=inp.value.trim()||current.name;renaming=false;saveState();renderPlan();return;}
    if(a==="rename-cancel"){renaming=false;renderPlan();return;}
    if(a==="delete"){deleting=true;renderPlan();return;}
    if(a==="del-cancel"){deleting=false;renderPlan();return;}
    if(a==="del-confirm"){EVENTS=EVENTS.filter(x=>x.id!==current.id);current=null;deleting=false;saveState();updateNavScope();showView("events");return;}
    if(a==="edit"){editing=true;renderPlan();return;}
    if(a==="edit-cancel"){editing=false;renderPlan();return;}
    if(a==="edit-save"){
      const oldType=current.type;
      current.name=($("edName").value||"").trim()||current.name;
      current.type=$("edType").value;
      current.methodology=$("edMethod").value;
      current.guests=Math.max(parseInt($("edGuests").value)||1,1);
      current.budget=Math.max(parseFloat($("edBudget").value)||0,0);
      current.date=$("edDate").value;
      current.city=($("edCity").value||"").trim();
      if(current.type!==oldType){delete current.alloc;delete current.sprintOverrides;}
      editing=false; selSprint=null; planMode=methodDefault(current); saveState(); updateNavScope(); renderPlan(); return;
    }
    if(a==="reset-board"){if(current)delete current.sprintOverrides;saveState();renderPlan();return;}
    if(a==="budget-edit"){budgetEditing=true;renderBudget();return;}
    if(a==="budget-cancel"){budgetEditing=false;renderBudget();return;}
    if(a==="budget-reset"){delete current.alloc;budgetEditing=false;saveState();renderBudget();return;}
    if(a==="budget-save"){
      const tot=Math.max(parseFloat(($("bTotal")||{}).value)||0,0);
      const alloc={}; document.querySelectorAll("[data-cat]").forEach(inp=>{alloc[inp.getAttribute("data-cat")]=Math.max(parseFloat(inp.value)||0,0);});
      current.budget=tot||Object.values(alloc).reduce((a,b)=>a+b,0); current.alloc=alloc;
      budgetEditing=false; saveState(); renderBudget(); return;
    }
  }
  const nav=e.target.closest("#nav a[data-view]");
  if(nav){if(nav.classList.contains("dis"))return;showView(nav.dataset.view);return;}
});
$("newEventBtn").addEventListener("click",()=>showView("create"));
$("signout").addEventListener("click",()=>{$("app").hidden=true;$("v-signin").hidden=false;current=null;});
$("theme").addEventListener("click",()=>{const r=document.documentElement;const dark=r.getAttribute("data-theme")==="dark"||(!r.getAttribute("data-theme")&&matchMedia("(prefers-color-scheme:dark)").matches);r.setAttribute("data-theme",dark?"light":"dark");});
$("signinForm").addEventListener("submit",e=>{e.preventDefault();$("v-signin").hidden=true;$("app").hidden=false;updateNavScope();showView("events");});

/* ---------- init ---------- */
/* ---------- drag & drop: move sprint cards between columns ---------- */
document.addEventListener("dragstart",e=>{const c=e.target.closest(".tcard[data-item]");if(c){dragItem=c.dataset.item;c.classList.add("dragging");try{e.dataTransfer.effectAllowed="move";e.dataTransfer.setData("text/plain",dragItem);}catch(x){}}});
document.addEventListener("dragend",e=>{const c=e.target.closest(".tcard");if(c)c.classList.remove("dragging");document.querySelectorAll(".col.drop").forEach(x=>x.classList.remove("drop"));});
document.addEventListener("dragover",e=>{const col=e.target.closest(".col[data-col]");if(col&&dragItem!=null){e.preventDefault();try{e.dataTransfer.dropEffect="move";}catch(x){}document.querySelectorAll(".col.drop").forEach(x=>x.classList.remove("drop"));col.classList.add("drop");}});
document.addEventListener("drop",e=>{const col=e.target.closest(".col[data-col]");if(col&&dragItem!=null&&current){e.preventDefault();current.sprintOverrides=current.sprintOverrides||{};current.sprintOverrides[dragItem]=col.dataset.col;saveState();dragItem=null;renderPlan();}});

(function init(){
  try{document.documentElement.setAttribute("data-theme","light");}catch(e){}
  loadState();
  const sel=$("fType");
  sel.innerHTML=typeOptionsHTML("wedding");sel.value="wedding";
  const syncType=()=>{const soft=TYPES[sel.value].g==="software";$("fDate").value=addDays(new Date(),TYPES[sel.value].lead).toISOString().slice(0,10);if(soft&&$("fMethod"))$("fMethod").value="scrum";if($("guestsLab"))$("guestsLab").textContent=soft?"Team size · 团队规模":"Guests · 人数";if($("cityLab"))$("cityLab").textContent=soft?"Location (optional) · 地点":"City · 城市";};
  syncType();
  sel.addEventListener("change",syncType);
  const cw=$("exChips"); EXAMPLES.forEach(x=>{const b=document.createElement("button");b.type="button";b.className="chip";b.textContent=x;b.onclick=()=>{$("aiText").value=x;$("aiText").focus();};cw.appendChild(b);});
  updateNavScope();
})();
