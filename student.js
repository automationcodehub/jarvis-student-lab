(()=>{
'use strict';
const key='jsl.v2.', account=key+'active';
let id='';
try{id=sessionStorage.getItem(account)||'';if(!localStorage.getItem(key+id))id=''}catch{}
window.studentScope=id?key+id+'.':'';
const panel=document.querySelector('#studentPanel'),open=document.querySelector('#studentOpen');
const find=s=>panel.querySelector(s);
const read=k=>JSON.parse(localStorage.getItem(k)||'null');
const save=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
const prefix='jarvis.practice.4.student.';
const histories=()=>read(window.studentScope+'results')||[];
function view(title,body){
 panel.innerHTML='<button class="exit" aria-label="Close student panel">✕</button><small>JARVIS / STUDENT LAB</small><h2 id="learnTitle" tabindex="-1"></h2>'+body+'<p role="alert"></p>';
 find('h2').textContent=title;
 find('.exit').onclick=()=>panel.close();
 if(!panel.open)panel.showModal();
 find('h2').focus();panel.scrollTop=0;
}
function fail(msg){find('[role=alert]').textContent=msg}
async function derive(pin,salt){
 const enc=new TextEncoder();
 const k=await crypto.subtle.importKey('raw',enc.encode(pin),'PBKDF2',false,['deriveBits']);
 return [...new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',salt:enc.encode(salt),iterations:600000,hash:'SHA-256'},k,256))].join('-');
}
function login(create=false){
 view(create?'Create local profile':'Student login',`
 <p>Profiles and scores stay in this browser. Clearing site data removes them. Use a separate practice PIN. This is not a secure school account.</p>
 <form><label>Student name<input name="student" required pattern="[A-Za-z0-9_]{3,24}" title="3–24 letters, numbers or underscores" autocomplete="username"></label>
 <label>6-digit practice PIN<input name="pin" type="password" inputmode="numeric" required pattern="[0-9]{6}" maxlength="6" autocomplete="off"></label>
 ${create?'<label><input type="checkbox" name="copy"> Copy guest exercises and setup progress</label>':''}
 <div class="row"><button class="primary">${create?'Create profile':'Log in'}</button><button type="button">${create?'Back to login':'Create profile'}</button></div></form>`);
 find('[type=button]').onclick=()=>login(!create);
 find('form').onsubmit=async e=>{
  e.preventDefault();const form=e.target,data=new FormData(form),name=data.get('student').toLowerCase(),k=key+name;
  form.querySelector('.primary').disabled=true;
  try{
   const old=read(k);
   if(create&&old)return fail('Name already used in this browser.');
   if(!create&&!old)return fail('Check your name and PIN on this browser.');
   if(!crypto.subtle)return fail('Open the site over HTTPS or localhost.');
   const salt=old?.salt||crypto.randomUUID(),hash=await derive(data.get('pin'),salt);
   if(!form.isConnected||!panel.open)return;
   if(create){
    if(read(k))return fail('Name already used.');
    if(data.has('copy'))for(const field of [prefix+'done',prefix+'lang','jarvis.course.setup.java','jarvis.course.setup.ts']){
     const value=localStorage.getItem(field);if(value)localStorage.setItem(k+'.'+field,value);
    }
    save(k,{salt,hash});
   }else if(hash!==old.hash)return fail('Check your name and PIN on this browser.');
   sessionStorage.setItem(account,name);sessionStorage.setItem(key+'show','1');location.reload();
  }catch{fail('Allow site storage and use HTTPS or localhost.')}finally{form.querySelector('.primary').disabled=false}
 };
}
const common=[
 ['Which locator is least affected by a layout change?','A stable unique ID','The third div','Screen coordinates',0,'A stable ID stays the same when nearby controls move.'],
 ['A result arrives after a request. What should you wait for?','A fixed 5 seconds','The expected visible result','A page refresh',1,'Wait for the condition the user needs.'],
 ['What makes a test independent?','Running it last','Sharing a cart','Creating its own test data',2,'Each test should work on its own.']
];
const bank={
 java:[['Which Selenium call finds one element?','findElement','findElements','getTitle',0,'findElement returns a WebElement.'],['How do you enter an iframe?','driver.navigate()','driver.switchTo().frame(0)','driver.close()',1,'Switch to the frame before locating its children.']],
 ts:[['Which targets a button by accessible role?','page.title()','page.url()','page.getByRole("button")',2,'Role locators use accessible semantics.'],['Which assertion retries visibility?','await expect(locator).toBeVisible()','expect(true).toBe(true)','await page.title()',0,'Playwright locator assertions retry until timeout.']]
};
const track=t=>t==='java'?'Selenium + Java':'Playwright + TypeScript';
function dashboard(){
 const {list,finished,tool,pickTool}=window.studentLab(),next=list.find(m=>!finished.has(m.id));
 const attempts=histories().filter(a=>a.tool===tool),setup=read(window.studentScope+'jarvis.course.setup.'+tool)||[];
 view('Welcome, '+id,`<button id="switchTrack">${track(tool)} ⇄</button>
 <div class="row"><div class="tile">UI exercises<strong>${finished.size} / ${list.length}</strong></div><div class="tile">Setup<strong>${setup.length} / 7</strong></div><div class="tile">Best quiz<strong>${attempts.length?Math.max(...attempts.map(a=>a.score))+'/5':'—'}</strong></div></div>
 <p>Exercise progress across both tracks</p><progress aria-label="Exercises" value="${finished.size}" max="${list.length}"></progress>
 <div class="row"><a class="primary" href="#lab${next?'/'+next.id:''}"></a><a href="#prerequisites">Setup</a><button id="quizStart">Take quiz</button></div>
 <p><b>Recent assessments · ${attempts.length} attempts</b></p><div id="recent"></div>
 <div class="row"><button id="logout">Log out</button></div>`);
 find('a').textContent=next?'Continue · '+next.title:'Review exercises';
 find('#recent').textContent=attempts.slice(-3).reverse().map(a=>new Date(a.time).toLocaleDateString()+' · '+a.score+'/5').join('  |  ')||'Try five questions to get your first score.';
 panel.querySelectorAll('a').forEach(a=>a.onclick=()=>panel.close());
 find('#switchTrack').onclick=()=>{pickTool(tool==='java'?'ts':'java');sessionStorage.setItem(key+'show','1');location.replace('#lab');location.reload()};
 find('#logout').onclick=()=>{sessionStorage.removeItem(account);location.reload()};
 find('#quizStart').onclick=()=>quiz(tool);
}
function quiz(tool,n=0,score=0){
 const q=[...common,...bank[tool]][n];
 view('Question '+(n+1)+' of 5','<b>'+track(tool)+'</b><p>'+q[0]+'</p>'+q.slice(1,4).map(a=>'<button class="choice">'+a+'</button>').join('')+'<p role="status"></p><button class="primary" hidden>Next</button>');
 const choices=panel.querySelectorAll('.choice'),next=find('.primary');
 choices.forEach((b,i)=>b.onclick=()=>{
  choices.forEach(c=>c.disabled=true);
  const ok=i===q[4];if(ok)score++;else b.classList.add('bad');
  choices[q[4]].classList.add('good');
  find('[role=status]').textContent=(ok?'Correct. ':'Correct answer: '+q[q[4]+1]+'. ')+q[5];
  if(n===4){
   try{save(window.studentScope+'results',[...histories(),{tool,score,time:Date.now()}])}catch{fail('Result could not be saved.')}
   next.textContent=score+'/5 · Dashboard';next.onclick=dashboard;
  }else next.onclick=()=>quiz(tool,n+1,score);
  next.hidden=false;next.focus();
 });
}
open.textContent=id?'My learning':'Student login';
open.onclick=()=>{window.studentLab().menu(false);id?dashboard():login()};
window.addEventListener('DOMContentLoaded',()=>{try{if(id&&sessionStorage.getItem(key+'show')){sessionStorage.removeItem(key+'show');dashboard()}}catch{} });
})();
