const seed=[
{id:1,type:"Долгосрочная",name:"Найти Вражду",desc:"Найти спрена Вражды, обнаруженного в Каранаке, и выяснить его природу и мотивы.",status:"В процессе",priority:"Высокий"},
{id:2,type:"Долгосрочная",name:"Падение дома Шевар",desc:"Помочь своему дому выжить, восстановить влияние и репутацию.",status:"В процессе",priority:"Высокий"},
{id:3,type:"Долгосрочная",name:"Вернуть Кровь Ночи",desc:"Найти и вернуть клинок, похищенный Картаном.",status:"В процессе",priority:"Высокий"},
{id:4,type:"Долгосрочная",name:"Становление Сияющего",desc:"Принять Первый Идеал.",status:"В процессе",priority:"Высокий"},
{id:5,type:"Краткосрочная",name:"Исследовать подземный ход",desc:"Проникнуть в лавку Фенрика и исследовать подземный ход, ведущий ко дворцу.",status:"Не начато",priority:"Средний"},
{id:6,type:"Краткосрочная",name:"Исследовать Паланеум",desc:"Открыть древнюю дверь на нижнем уровне Паланеума.",status:"Не начато",priority:"Средний"},
{id:7,type:"Краткосрочная",name:"Преображение Валерин",desc:"Найти Скталла и взять уроки актёрского мастерства.",status:"Не начато",priority:"Средний"}];
const KEY='shevarChronicles.v1';
let data=load(),filter='Все',editing=null,kind='goal';
function load(){try{return JSON.parse(localStorage.getItem(KEY))||{goals:seed,notes:[]}}catch{return{goals:seed,notes:[]}}}
function save(){localStorage.setItem(KEY,JSON.stringify(data));render()}
const $=s=>document.querySelector(s), esc=s=>String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function statusChip(s){return `<span class="chip ${s==='Выполнено'?'done':s==='В процессе'?'gold':''}">${esc(s)}</span>`}
function card(g){return `<article class="goalcard"><div class="cardtop"><div class="cardtitle">${esc(g.name)}</div>${statusChip(g.status)}</div><p class="desc">${esc(g.desc)}</p><div class="chips"><span class="chip">${esc(g.type)}</span><span class="chip">Приоритет: ${esc(g.priority)}</span></div><div class="cardactions"><button class="smallbtn" data-edit="${g.id}">Изменить</button><button class="smallbtn" data-cycle="${g.id}">Сменить статус</button></div></article>`}
function render(){
 const goals=data.goals,done=goals.filter(g=>g.status==='Выполнено').length,pct=goals.length?Math.round(done/goals.length*100):0;
 $('#progressBar').style.width=pct+'%';$('#progressText').textContent=`${done} из ${goals.length} целей выполнено`,$('#progressPct').textContent=pct+'%';
 $('#activeGoals').innerHTML=goals.filter(g=>g.status==='В процессе').slice(0,3).map(card).join('')||'<div class="empty">Пока нет активных целей.</div>';
 $('#goalList').innerHTML=goals.filter(g=>filter==='Все'||g.type===filter).map(card).join('')||'<div class="empty">В этой категории пока нет целей.</div>';
 $('#noteList').innerHTML=notesHtml(data.notes);
 $('#recentNotes').innerHTML=data.notes.slice().reverse().slice(0,2).map(noteCard).join('')||'<div class="empty">Записи появятся здесь после игровых сессий.</div>';
}
function noteCard(n){return `<article class="notecard"><div class="cardtop"><div class="cardtitle">${esc(n.title)}</div><span class="chip">${esc(n.date)}</span></div><p class="desc">${esc(n.body)}</p><button class="smallbtn" data-noteedit="${n.id}">Изменить запись</button></article>`}
function notesHtml(notes){return notes.slice().reverse().map(noteCard).join('')||'<div class="empty">Записей пока нет. Сохрани первое событие кампании.</div>'}
function show(screen){document.querySelectorAll('.screen').forEach(x=>x.classList.toggle('active',x.id===screen));document.querySelectorAll('.navitem').forEach(x=>x.classList.toggle('active',x.dataset.go===screen));}
document.addEventListener('click',e=>{
 const go=e.target.closest('[data-go]');if(go)show(go.dataset.go);
 const f=e.target.closest('[data-filter]');if(f){filter=f.dataset.filter;document.querySelectorAll('.tab').forEach(x=>x.classList.toggle('selected',x===f));render()}
 const ed=e.target.closest('[data-edit]');if(ed)openGoal(Number(ed.dataset.edit));
 const cy=e.target.closest('[data-cycle]');if(cy){const g=data.goals.find(x=>x.id===Number(cy.dataset.cycle));const a=['Не начато','В процессе','Приостановлено','Выполнено','Провалено'];g.status=a[(a.indexOf(g.status)+1)%a.length];save()}
 const ne=e.target.closest('[data-noteedit]');if(ne)openNote(Number(ne.dataset.noteedit));
});
function modal(open){$('#modal').classList.toggle('hidden',!open)}
function openGoal(id){kind='goal';editing=id||null;const g=data.goals.find(x=>x.id===id)||{name:'',desc:'',type:'Краткосрочная',priority:'Средний',status:'Не начато'};$('#modalTitle').textContent=id?'Изменить цель':'Новая цель';$('#goalFields').hidden=false;$('#deleteItem').hidden=!id;$('#itemId').value=id||'';$('#itemName').value=g.name;$('#itemDesc').value=g.desc;$('#itemType').value=g.type;$('#itemPriority').value=g.priority;$('#itemStatus').value=g.status;modal(true)}
function openNote(id){kind='note';editing=id||null;const n=data.notes.find(x=>x.id===id)||{title:'',body:'',date:new Date().toLocaleDateString('ru-RU')};$('#modalTitle').textContent=id?'Изменить запись':'Новая запись';$('#goalFields').hidden=true;$('#deleteItem').hidden=!id;$('#itemId').value=id||'';$('#itemName').value=n.title;$('#itemDesc').value=n.body;$('#itemType').value='Краткосрочная';$('#itemPriority').value='Средний';$('#itemStatus').value='Не начато';modal(true)}
$('#addGoal').onclick=()=>openGoal();$('#addNote').onclick=()=>openNote();$('#settingsBtn').onclick=()=>show('settings');$('#closeModal').onclick=()=>modal(false);
$('#editForm').onsubmit=e=>{e.preventDefault();const id=editing||Date.now();if(kind==='goal'){const g={id,name:$('#itemName').value.trim(),desc:$('#itemDesc').value.trim(),type:$('#itemType').value,priority:$('#itemPriority').value,status:$('#itemStatus').value};const i=data.goals.findIndex(x=>x.id===id);i<0?data.goals.push(g):data.goals[i]=g}else{const n={id,title:$('#itemName').value.trim(),body:$('#itemDesc').value.trim(),date:new Date().toLocaleDateString('ru-RU')};const i=data.notes.findIndex(x=>x.id===id);i<0?data.notes.push(n):data.notes[i]=n}modal(false);save()};
$('#deleteItem').onclick=()=>{if(!editing)return;if(kind==='goal')data.goals=data.goals.filter(x=>x.id!==editing);else data.notes=data.notes.filter(x=>x.id!==editing);modal(false);save()};
$('#exportBtn').onclick=()=>{const blob=new Blob([JSON.stringify({...data,exportedAt:new Date().toISOString()},null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='hroniki-valerin-backup.json';a.click();URL.revokeObjectURL(a.href)};
$('#importFile').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const x=JSON.parse(await f.text());if(!Array.isArray(x.goals)||!Array.isArray(x.notes))throw Error();if(confirm('Заменить текущий архив данными из файла?')){data={goals:x.goals,notes:x.notes};save();alert('Архив восстановлен.')}}catch{alert('Не удалось прочитать файл архива.')}e.target.value=''};
if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
render();