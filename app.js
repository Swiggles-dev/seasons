const STORAGE_KEY = "seasons.v1";
const defaultTopics = [
  {title:"Why sleep regularity matters",category:"Sleep science",summary:"Sleep is not only about total hours. A reasonably consistent sleep-wake schedule is also an important part of healthy sleep habits.",source:"National Heart, Lung, and Blood Institute",url:"https://www.nhlbi.nih.gov/health/sleep"},
  {title:"How habits become easier to repeat",category:"Behavior",summary:"Habits are shaped by repetition in a stable context. Small actions tied to an existing cue can make a routine easier to sustain.",source:"National Institutes of Health",url:"https://newsinhealth.nih.gov/2012/01/forgetting"},
  {title:"Physical activity and health",category:"Movement",summary:"Regular physical activity supports health across the lifespan. The right starting point is an amount and intensity that fits your current abilities.",source:"CDC",url:"https://www.cdc.gov/physical-activity-basics/"},
  {title:"Understanding stress",category:"Mind",summary:"Stress is a physical and emotional response. Recognizing your stressors and practicing healthy coping strategies can support well-being.",source:"National Institute of Mental Health",url:"https://www.nimh.nih.gov/health/publications/so-stressed-out-fact-sheet"},
  {title:"Nutrition basics",category:"Nutrition",summary:"Healthy eating patterns are built from choices over time. Reliable guidance emphasizes variety, nutrient-dense foods, and realistic habits.",source:"Nutrition.gov",url:"https://www.nutrition.gov/"},
  {title:"Sleep duration recommendations",category:"Sleep science",summary:"Most adults need at least seven hours of sleep per night, though individual needs vary. Sleep quality and regularity matter too.",source:"CDC",url:"https://www.cdc.gov/sleep/about/index.html"}
];
const categoryOptions = ["Sleep","Knowledge","Mind","Body","Spirit","Career","Finances","Relationships","Education"];
const goalOptions = ["Improve my sleep","Learn consistently","Build physical strength","Improve mental well-being","Strengthen my faith","Build discipline","Improve nutrition","Develop my career","Improve finances","Build better relationships"];
let state = loadState();
let activeTab = "home";
let onboardingStep = 0;

function loadState(){try{return JSON.parse(localStorage.getItem(STORAGE_KEY))||null}catch(e){return null}}
function save(){
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch (error) {
    toast("Your plan was created, but this browser could not save it.");
    return false;
  }
}
function esc(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function toast(msg){const t=document.getElementById("toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2200)}
function dateKey(d=new Date()){return d.toISOString().slice(0,10)}
function todayIndex(){const start=new Date(state.planStart+"T12:00:00");const now=new Date();return Math.max(0,Math.min(13,Math.floor((new Date(now.getFullYear(),now.getMonth(),now.getDate())-new Date(start.getFullYear(),start.getMonth(),start.getDate()))/86400000)))}
function initState(data){
  const now=dateKey();
  return {profile:data,planStart:now,plan:buildPlan(data),checks:{},sleepLogs:[],journal:[],savedTopics:[],completedTopics:[],customTopics:[],categories:data.categories||["Sleep","Knowledge","Mind","Body","Spirit"],theme:"forest",checkins:[],lastCheckin:null};
}
function buildPlan(profile){
  const goals=profile.goals||[];
  const tasks=[];
  const add=(day,title,detail,area)=>tasks.push({day,title,detail,area});
  for(let d=1;d<=14;d++){
    add(d,"Protect a consistent sleep window","Choose a realistic bedtime and wake time. Record how rested you feel.", "Sleep");
    add(d,"Learn for 10 minutes","Explore one short lesson or research topic that interests you.","Knowledge");
    if(d%2===1)add(d,"Check in with your energy","Notice your focus, mood, and energy without judging the result.","Mind");
  }
  if(goals.some(g=>/strength|physical|nutrition/i.test(g)))for(let d of [2,4,6,9,11,13])add(d,"Move in a way that fits today","Choose movement appropriate for your ability and energy.","Body");
  if(goals.some(g=>/faith/i.test(g)))for(let d of [1,3,5,7,9,11,13])add(d,"Make space for faith","Read a short passage, pray, or reflect.","Spirit");
  if(goals.some(g=>/discipline|career|finances|relationships|career/i.test(g)))for(let d of [3,6,10,14])add(d,"Take one small goal step","Choose one practical action connected to a priority.","Goals");
  add(7,"Review your first week","What helped? What got in the way? Adjust the plan if needed.","Review");
  add(14,"Reflect and shape your next season","Review your goals, routines, sleep, and learning. Decide what should change.","Review");
  return tasks.sort((a,b)=>a.day-b.day);
}
function render(){
  const app=document.getElementById("app");
  if(!state){document.getElementById("bottom-nav").hidden=true;renderOnboarding(app);return}
  document.getElementById("bottom-nav").hidden=false;
  document.querySelectorAll(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.tab===activeTab));
  if(activeTab==="home")renderHome(app);
  if(activeTab==="sleep")renderSleep(app);
  if(activeTab==="learn")renderLearn(app);
  if(activeTab==="plan")renderPlan(app);
}
function renderOnboarding(app){
 app.innerHTML=`<section class="view"><div class="eyebrow">EVERY SEASON HAS A PURPOSE</div><h1>Build your<br><em>foundation.</em></h1><p class="sub">SEASONS starts by understanding what matters to you. Your answers shape a flexible 14-day starting plan. You can change everything later.</p><div class="step-dots">${[0,1,2,3].map((n)=>`<i class="${n<=onboardingStep?"active":""}"></i>`).join("")}</div><div id="onboard-content"></div><div class="footer-note">Your answers are stored on this device in this prototype. You can skip optional questions and edit your preferences later.</div></section>`;
 const c=document.getElementById("onboard-content");
 if(onboardingStep===0)c.innerHTML=`<div class="kicker">01 / YOUR DIRECTION</div><h2>What are you working toward?</h2><p>Select the goals that matter to you right now.</p><div class="choice-grid">${goalOptions.map(g=>`<label class="choice"><input type="checkbox" name="goals" value="${esc(g)}"> ${esc(g)}</label>`).join("")}</div><label class="field"><span class="field-label">Anything else you're working toward? (optional)</span><input id="other-goal" placeholder="Add your own goal"></label><button class="btn" id="next">Continue</button>`;
 if(onboardingStep===1)c.innerHTML=`<div class="kicker">02 / YOUR LIFE</div><h2>Make the plan realistic.</h2><p>SEASONS should fit your actual life, not an imaginary perfect schedule.</p><label class="field"><span class="field-label">How much time can you usually give personal growth each day?</span><select id="time"><option>5–10 minutes</option><option selected>15–30 minutes</option><option>30–60 minutes</option><option>More than an hour</option><option>It changes day to day</option></select></label><label class="field"><span class="field-label">What tends to get in your way?</span><select id="barrier"><option>Busy or unpredictable schedule</option><option>Low energy</option><option>Difficulty staying consistent</option><option>Not knowing where to start</option><option>Stress or distractions</option><option>Something else</option></select></label><label class="field"><span class="field-label">Your usual wake-up time (optional)</span><input type="time" id="wake"></label><label class="field"><span class="field-label">Your preferred bedtime (optional)</span><input type="time" id="bed"></label><div class="inline-actions"><button class="btn secondary" id="back">Back</button><button class="btn" id="next">Continue</button></div>`;
 if(onboardingStep===2)c.innerHTML=`<div class="kicker">03 / YOUR SYSTEM</div><h2>What should SEASONS focus on?</h2><p>Choose the areas you want visible. You can add, remove, rename, or reorder categories later.</p><div class="choice-grid">${categoryOptions.map(g=>`<label class="choice"><input type="checkbox" name="cats" value="${esc(g)}" ${["Sleep","Knowledge","Mind","Body","Spirit"].includes(g)?"checked":""}> ${esc(g)}</label>`).join("")}</div><label class="field"><span class="field-label">How much guidance would you like?</span><select id="guidance"><option>Balanced — structure with flexibility</option><option>Light — let me lead</option><option>Detailed — guide me step by step</option></select></label><div class="inline-actions"><button class="btn secondary" id="back">Back</button><button class="btn" id="next">Continue</button></div>`;
 if(onboardingStep===3)c.innerHTML=`<div class="kicker">04 / YOUR FIRST SEASON</div><h2>Start with progress, not pressure.</h2><p>Your first 14 days will focus on understanding your routines, protecting sleep, exploring knowledge, and taking small steps toward your chosen goals.</p><div class="panel green"><div class="tag">YOUR STARTING SEASON</div><h3>BUILD THE FOUNDATION</h3><p>Two weeks to learn what works for you and build a routine you can actually maintain.</p></div><label class="choice"><input type="checkbox" id="agree" checked> I understand I can change my plan at any time.</label><div class="inline-actions"><button class="btn secondary" id="back">Back</button><button class="btn" id="finish">Build my 14-day plan</button></div>`;
 c.querySelector("#next")?.addEventListener("click",()=>{
   if(onboardingStep===0){let goals=[...c.querySelectorAll('input[name="goals"]:checked')].map(x=>x.value);let extra=c.querySelector("#other-goal").value.trim();if(extra)goals.push(extra);if(!goals.length){toast("Choose at least one goal to get started.");return}window._onboard=window._onboard||{};window._onboard.goals=goals}
   if(onboardingStep===1){window._onboard.time=c.querySelector("#time").value;window._onboard.barrier=c.querySelector("#barrier").value;window._onboard.wake=c.querySelector("#wake").value;window._onboard.bed=c.querySelector("#bed").value}
   onboardingStep++;renderOnboarding(document.getElementById("app"));
 });
 c.querySelector("#back")?.addEventListener("click",()=>{onboardingStep=Math.max(0,onboardingStep-1);renderOnboarding(document.getElementById("app"))});
 c.querySelector("#finish")?.addEventListener("click",()=>{
   let cats=[...c.querySelectorAll('input[name="cats"]:checked')].map(x=>x.value);
   state=initState({...window._onboard,categories:cats.length?cats:["Sleep","Knowledge","Mind","Body","Spirit"],guidance:c.querySelector("#guidance").value});
   save();activeTab="home";render();toast("Your first season is ready.");
 });
}
function renderHome(app){
 const idx=todayIndex()+1,dayTasks=state.plan.filter(t=>t.day===idx),key=dateKey(),checks=state.checks[key]||{};
 const done=dayTasks.filter((t,i)=>checks[i]).length,percent=dayTasks.length?Math.round(done/dayTasks.length*100):0;
 app.innerHTML=`<section class="view"><div class="eyebrow">YOUR PERSONAL SYSTEM · DAY ${idx} OF 14</div><div class="hero"><h1>Make today<br><em>count.</em></h1><p class="sub">A little progress, repeated with intention.</p></div><div class="panel green"><div class="panel-head"><div><div class="tag">TODAY'S MOMENTUM</div><h2>${percent}%</h2></div><span class="pill">${done}/${dayTasks.length} complete</span></div><div class="progress"><i style="width:${percent}%"></i></div><p class="small">Consistency is built over time. One day does not define your season.</p></div><div class="stat-grid"><div class="stat"><span>Sleep logs</span><strong>${state.sleepLogs.length}</strong></div><div class="stat"><span>Topics explored</span><strong>${state.completedTopics.length}</strong></div><div class="stat"><span>Current focus</span><strong style="font-size:15px">${esc(state.profile.goals[0]||"Your goals")}</strong></div><div class="stat"><span>Plan length</span><strong>14 days</strong></div></div><div class="panel"><div class="panel-head"><div><div class="tag">TODAY'S PLAN</div><h3>Your next small steps</h3></div><span class="pill">Flexible</span></div>${dayTasks.map((t,i)=>`<label class="task ${checks[i]?"done":""}"><input type="checkbox" data-task="${i}" ${checks[i]?"checked":""}><span><span class="task-title">${esc(t.title)}</span><small>${esc(t.detail)}</small></span></label>`).join("")||"<p>Use today to rest, reflect, or explore something new.</p>"}</div><div class="panel"><div class="tag">A NOTE TO YOURSELF</div><h3>What matters today?</h3><textarea id="daily-note" placeholder="Write one intention for today...">${esc((state.dailyNotes||{})[key]||"")}</textarea><button class="btn secondary" id="save-note">Save intention</button></div><div class="panel"><div class="tag">YOUR NEXT CHECK-IN</div><h3>Day 7 and Day 14</h3><p>We'll invite you to review your goals, sleep, energy, and routines, then reshape the next part of your journey.</p><button class="btn ghost" id="edit-goals">Review my goals now</button></div></section>`;
 app.querySelectorAll("[data-task]").forEach(el=>el.addEventListener("change",()=>{state.checks[key]=state.checks[key]||{};state.checks[key][el.dataset.task]=el.checked;save();render()}));
 app.querySelector("#save-note").onclick=()=>{state.dailyNotes=state.dailyNotes||{};state.dailyNotes[key]=app.querySelector("#daily-note").value;save();toast("Intention saved.")};
 app.querySelector("#edit-goals").onclick=()=>openCheckin();
}
function renderSleep(app){
 const logs=state.sleepLogs.slice(-7).reverse();
 app.innerHTML=`<section class="view"><div class="eyebrow">RECOVERY IS PART OF GROWTH</div><div class="hero"><h1>Sleep is<br><em>foundational.</em></h1><p class="sub">Notice your patterns. Build a routine that supports the life you're trying to live.</p></div><div class="panel green"><div class="tag">YOUR SLEEP WINDOW</div><div class="stat-grid"><div class="stat"><span>Preferred bedtime</span><strong>${esc(state.profile.bed||"—")}</strong></div><div class="stat"><span>Wake time</span><strong>${esc(state.profile.wake||"—")}</strong></div></div><button class="btn secondary" id="sleep-prefs">Edit sleep preferences</button></div><div class="panel"><div class="tag">DAILY SLEEP LOG</div><h3>How did you sleep?</h3><form id="sleep-form"><label class="field"><span class="field-label">Date</span><input type="date" name="date" value="${dateKey()}" required></label><div class="stat-grid"><label class="field"><span class="field-label">Went to bed</span><input type="time" name="bed" required></label><label class="field"><span class="field-label">Woke up</span><input type="time" name="wake" required></label></div><label class="field"><span class="field-label">Sleep quality (your rating)</span><select name="quality"><option value="1">1 — Very poor</option><option value="2">2 — Poor</option><option value="3" selected>3 — Okay</option><option value="4">4 — Good</option><option value="5">5 — Very good</option></select></label><label class="field"><span class="field-label">How rested do you feel?</span><select name="energy"><option>Not rested</option><option>Somewhat rested</option><option>Rested</option><option>Very rested</option></select></label><label class="field"><span class="field-label">Notes (optional)</span><textarea name="notes" placeholder="What helped or disrupted your sleep?"></textarea></label><button class="btn">Save sleep log</button></form></div><div class="panel"><div class="tag">RECENT HISTORY</div><h3>Your last entries</h3>${logs.map(l=>`<div class="article"><div class="day-row"><strong>${esc(l.date)}</strong><span class="pill">Quality ${l.quality}/5</span></div><p class="small">${esc(l.bed)} → ${esc(l.wake)} · ${esc(l.energy)}</p>${l.notes?`<p>${esc(l.notes)}</p>`:""}</div>`).join("")||"<p>No sleep entries yet. Start with one honest check-in.</p>"}</div><div class="panel"><div class="tag">LEARN ABOUT SLEEP</div><h3>Sleep is more than a number.</h3><p>Duration, timing, regularity, and how you feel are different pieces of the picture. A sleep log is a self-observation tool, not a medical assessment.</p><a href="https://www.cdc.gov/sleep/about/index.html" target="_blank" rel="noopener">CDC: About Sleep ↗</a><p class="small">For ongoing sleep difficulties or symptoms affecting daily life, consider speaking with a qualified healthcare professional.</p></div></section>`;
 app.querySelector("#sleep-form").onsubmit=e=>{e.preventDefault();const f=new FormData(e.target);state.sleepLogs.push(Object.fromEntries(f.entries()));save();render();toast("Sleep log saved.")};
 app.querySelector("#sleep-prefs").onclick=()=>{const bed=prompt("Preferred bedtime (HH:MM)",state.profile.bed||"22:30");if(bed===null)return;const wake=prompt("Preferred wake time (HH:MM)",state.profile.wake||"06:30");if(wake===null)return;state.profile.bed=bed;state.profile.wake=wake;save();render();toast("Sleep preferences updated.")};
}
function renderLearn(app){
 const topics=[...defaultTopics,...(state.customTopics||[])];
 app.innerHTML=`<section class="view"><div class="eyebrow">CURIOSITY IS A PRACTICE</div><div class="hero"><h1>Stay<br><em>curious.</em></h1><p class="sub">Build knowledge one idea at a time. Explore topics that matter to you, save what resonates, and return to it.</p></div><div class="panel green"><div class="tag">YOUR LEARNING PRACTICE</div><h3>Ten minutes of curiosity.</h3><p>Choose one topic. Read with intention. Ask what it means and how you might apply it.</p><span class="pill">${state.completedTopics.length} topics explored</span></div><div class="panel"><div class="panel-head"><div><div class="tag">LEARNING LIBRARY</div><h3>Explore a topic</h3></div><button class="btn ghost" style="width:auto;margin:0" id="add-topic">+ Add</button></div>${topics.map((t,i)=>`<div class="article"><div class="tag">${esc(t.category)}</div><h3>${esc(t.title)}</h3><p>${esc(t.summary)}</p><div class="day-row"><a href="${esc(t.url)}" target="_blank" rel="noopener">Read source ↗</a><button class="btn secondary" style="width:auto;margin:0;padding:8px 11px" data-topic="${i}">${state.completedTopics.includes(t.title)?"Explored ✓":"Mark explored"}</button></div><p class="small">Source: ${esc(t.source||"Personal topic")}</p></div>`).join("")}</div><div class="panel"><div class="tag">YOUR INTERESTS</div><p>As you explore, add subjects you want to understand. Future versions can use your saved interests to shape a personalized learning feed.</p></div></section>`;
 app.querySelectorAll("[data-topic]").forEach(b=>b.onclick=()=>{const t=topics[Number(b.dataset.topic)];if(!state.completedTopics.includes(t.title))state.completedTopics.push(t.title);save();render();toast("Added to your learning history.")});
 app.querySelector("#add-topic").onclick=()=>{const title=prompt("What would you like to learn about?");if(!title)return;const category=prompt("Which category?","My interests")||"My interests";const url=prompt("Optional reputable source URL (leave blank to add a topic without a link)","");state.customTopics.push({title,category,summary:"Your personal learning topic. Add a trusted source when you find one.",source:"User-added topic",url:url||"#"});save();render();toast("Topic added.")};
}
function renderPlan(app){
 const idx=todayIndex()+1;
 app.innerHTML=`<section class="view"><div class="eyebrow">YOUR CURRENT SEASON</div><div class="hero"><h1>Build the<br><em>long game.</em></h1><p class="sub">A two-week starting structure that can change as you learn what works.</p></div><div class="panel green"><div class="tag">SEASON 01</div><h2>BUILD THE FOUNDATION</h2><p>Day ${idx} of 14 · Started ${esc(state.planStart)}</p><div class="progress"><i style="width:${idx/14*100}%"></i></div></div>${Array.from({length:14},(_,i)=>{const day=i+1;const ts=state.plan.filter(t=>t.day===day);return `<div class="panel"><div class="day-row"><span class="day-number">DAY ${String(day).padStart(2,"0")}</span>${day===idx?'<span class="pill">Today</span>':""}</div>${ts.map(t=>`<div class="article"><strong>${esc(t.title)}</strong><p class="small">${esc(t.detail)}</p><span class="tag">${esc(t.area)}</span></div>`).join("")}</div>`}).join("")}<div class="panel"><div class="tag">YOUR DIRECTION CAN CHANGE</div><h3>Ready to adjust your goals?</h3><p>Review your priorities at any time. At day 7 and day 14, use a check-in to decide what should stay, change, or go.</p><button class="btn" id="checkin">Review my goals</button><button class="btn secondary" id="restart">Start a new 14-day season</button></div></section>`;
 app.querySelector("#checkin").onclick=openCheckin;
 app.querySelector("#restart").onclick=()=>{if(confirm("Start a new 14-day season using your current goals? Your past sleep logs and learning history will remain.")){state.planStart=dateKey();state.plan=buildPlan(state.profile);state.checks={};save();render();toast("Your new season has started.")}};
}
function openCheckin(){
 const goals=prompt("What are your current goals? Separate them with commas.",state.profile.goals.join(", "));
 if(goals===null)return;
 const notes=prompt("What is working, and what would you like to change?", "");
 state.profile.goals=goals.split(",").map(s=>s.trim()).filter(Boolean);
 state.checkins.push({date:dateKey(),goals:state.profile.goals,notes:notes||""});
 state.planStart=dateKey();state.plan=buildPlan(state.profile);state.checks={};save();render();toast("Your plan has been refreshed.");
}
function openSettings(){
 const choice=prompt("SEASONS SETTINGS\n1. Edit goals\n2. Manage categories\n3. Export my data\n4. Reset this app\n\nEnter 1–4");
 if(choice==="1")openCheckin();
 if(choice==="2"){const cats=prompt("Your categories, separated by commas:",state.categories.join(", "));if(cats!==null){state.categories=cats.split(",").map(x=>x.trim()).filter(Boolean);save();toast("Categories updated. Custom category management is a starter feature.")}}
 if(choice==="3"){const blob=new Blob([JSON.stringify(state,null,2)],{type:"application/json"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="seasons-personal-backup.json";a.click();URL.revokeObjectURL(a.href)}
 if(choice==="4"&&confirm("This clears SEASONS data stored in this browser. Export a backup first if you want to keep it.")){localStorage.removeItem(STORAGE_KEY);state=null;onboardingStep=0;render();toast("Local app data cleared.")};
}
document.getElementById("settings-open").addEventListener("click",openSettings);
document.getElementById("bottom-nav").addEventListener("click",e=>{const b=e.target.closest("[data-tab]");if(!b)return;activeTab=b.dataset.tab;render()});
if("serviceWorker" in navigator && location.protocol!=="file:"){window.addEventListener("load",()=>navigator.serviceWorker.register("./service-worker.js").catch(()=>{}))}
render();
