const $=s=>document.querySelector(s)
const icons={
 check:'M21 12a9 9 0 1 1-9-9q2 0 4 1M8 11l4 4 9-10',close:'M5 5l14 14M19 5 5 19',
 arrow:'M2 12h19m-6-6 6 6-6 6',
 flower:'M12 20C4 20 2 15 2 9c6 0 10 5 10 11Zm0 0c8 0 10-5 10-11-6 0-10 5-10 11ZM7 10Q8 6 12 2q4 4 5 8',
 gallery:'M7 3h12q2 0 2 2v12q0 2-2 2H7q-2 0-2-2V5q0-2 2-2ZM2 7v12q0 3 3 3h12M5 15l5-5 4 4 2-2 5 5M17 7a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0',
 calendar:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM7 3v4m10-4v4M3 10h18M8 15l3 3 5-5'
}
const icon=k=>`<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${icons[k]}"/></svg>`
document.querySelectorAll('[data-icon]').forEach(s=>s.innerHTML=icon(s.dataset.icon))
const services=Array.from(document.querySelectorAll('.rate'),row=>[
 row.firstElementChild.textContent,row.dataset.info,row.querySelector('b').textContent,row.dataset.photo
])
const price=i=>services[i][2]
$('#cards').innerHTML=services.slice(0,4).map(([name,desc,,photo],i)=>`<button class="card" data-book="${i}"><img src="media/${photo}.webp" alt="" loading="lazy"><span class="details"><strong>${name}</strong><small>${desc}</small><span class="price">${price(i)} <span class="reserve">Записаться</span></span></span></button>`).join('')
const minimum=services.map(item=>item[2]).sort((a,b)=>parseInt(a.replace(/\D/g,''))-parseInt(b.replace(/\D/g,'')))[0]
$('.hero p').insertAdjacentHTML('afterend','<a class="min" href="#rates">Услуги '+minimum+'</a>')
const menu=$('#menu'),burger=$('#burger')
function toggleMenu(open){
 menu.classList.toggle('open',open)
 burger.setAttribute('aria-expanded',open)
}
burger.onclick=()=>toggleMenu(!menu.classList.contains('open'))
document.addEventListener('click',e=>{if(!burger.contains(e.target))toggleMenu(false)})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&menu.classList.contains('open')){toggleMenu(false);burger.focus()}
})
const works=[
 ['chestnut','Окрашивание · тёплый шатен'],['lip','Макияж · терракотовые губы'],
 ['wine','Маникюр · винный оттенок'],['blond','Укладка · мягкие волны'],
 ['curl','Укладка · естественные кудри'],['twist','Причёска · французский пучок']
]
let current=0
const photos=$('.photos')
function gallery(step){
 current=(current+step+works.length)%works.length
 photos.innerHTML=[0,1,2].map(n=>{
  const [file,name]=works[(current+n)%works.length]
  return `<figure><img loading="lazy" src="media/${file}.webp" alt="${name}"><figcaption>${name}</figcaption></figure>`
 }).join('')
}
gallery(0)
$('#prev').onclick=()=>gallery(-1)
$('#next').onclick=()=>gallery(1)
let start
photos.ontouchstart=e=>start=e.touches[0]
photos.ontouchend=e=>{
 const dx=e.changedTouches[0].clientX-start.clientX
 if(Math.abs(dx)>Math.max(45,Math.abs(e.changedTouches[0].clientY-start.clientY)))gallery(dx<0?1:-1)
}

const modal=$('dialog'),form=$('form'),service=$('#service'),date=$('#date'),summary=$('#summary')
const choices=$('#choices')
function expandServices(open){
 choices.hidden=!open
 service.setAttribute('aria-expanded',String(open))
}
service.onclick=()=>expandServices(choices.hidden)
services.forEach(([name],i)=>{
 const option=document.createElement('button')
 option.type='button'
 option.innerHTML=`<span>${name}</span><b>${price(i)}</b>`
 option.onclick=()=>{
  service.value=String(i)
  describe()
  expandServices(false)
  service.focus({preventScroll:true})
  modal.scrollTop=0
 }
 choices.append(option)
})
choices.onkeydown=e=>{
 const buttons=Array.from(choices.children)
 const index=buttons.indexOf(e.target)
 const move={ArrowDown:(index+1)%buttons.length,ArrowUp:(index+buttons.length-1)%buttons.length,Home:0,End:buttons.length-1}
 if(Object.hasOwn(move,e.key)){e.preventDefault();buttons[move[e.key]].focus()}
}
service.onkeydown=e=>{
 if(e.key==='ArrowDown'){
  e.preventDefault()
  expandServices(true)
  choices.children[service.value||0].focus()
 }
}
const today=()=>new Date(Date.now()+10800000).toISOString().slice(0,10)
const slots=['10:00','12:30','15:00','17:30','19:00']
function describe(){
 $('#chosen').textContent=service.value===''?'Выберите услугу':services[service.value][0]
 Array.from(choices.children).forEach((el,i)=>el.setAttribute('aria-pressed',String(service.value===String(i))))
 $('#desc').textContent=service.value===''?'':services[service.value][1]+' · '+price(service.value)
 $('#serviceErr').textContent=''
}
function available(time){
 const day=date.value
 return day&&day>=today()&&Number.isFinite(date.valueAsNumber)&&Date.parse(day+'T'+time+':00+03:00')>Date.now()
}
function renderTimes(){
 $('#dateErr').textContent=''
 $('#timeErr').textContent=''
 $('#times').innerHTML=slots.map(time=>`<label><input type="radio" name="time" value="${time}" ${available(time)?'':'disabled'}><span>${time}</span></label>`).join('')
 if(date.value&&date.value<today())$('#dateErr').textContent='Выберите сегодняшнюю или будущую дату.'
 else if(date.value&&!slots.some(available))$('#timeErr').textContent='На этот день время закончилось. Выберите другую дату.'
}
date.oninput=renderTimes

$('#times').onchange=()=>$('#timeErr').textContent=''
let opener
function edit(){
 form.hidden=false
 summary.hidden=true
 $('#heading').textContent='Запись в салон'
 expandServices(service.value==='')
 service.focus({preventScroll:true})
 modal.scrollTop=0
}
function openBooking(button){
 opener=button
 form.reset()
 date.min=today()
 service.value=button.dataset.book||''
 describe()
 renderTimes()
 modal.showModal()
 edit()

}
document.querySelectorAll('[data-book]').forEach(button=>button.onclick=()=>openBooking(button))
$('#edit').onclick=edit
$('#close').onclick=()=>modal.close()
modal.onclose=()=>opener.focus({preventScroll:true})
modal.onkeydown=e=>{
 if(e.key==='Escape'&&!form.hidden&&!choices.hidden){
  e.preventDefault()
  expandServices(false)
  service.focus()
  return
 }
 if(e.key!=='Tab')return
 const items=[...modal.querySelectorAll('button,select,input:enabled')].filter(el=>el.getClientRects().length)
 if(e.shiftKey&&document.activeElement===items[0]){e.preventDefault();items.at(-1).focus()}
 else if(!e.shiftKey&&document.activeElement===items.at(-1)){e.preventDefault();items[0].focus()}
}
form.onsubmit=e=>{
 e.preventDefault()
 const i=service.value,time=form.elements.time.value
 if(i===''){$('#serviceErr').textContent='Выберите услугу из списка.';expandServices(true);service.focus();return}
 if(!date.value||date.value<today()){$('#dateErr').textContent='Укажите сегодняшнюю или будущую дату.';date.focus();return}
 if(!available(time)){
  renderTimes()
  if(slots.some(available)){$('#timeErr').textContent='Выберите время визита.';$('#times input:enabled').focus()}
  else date.focus()
  return
 }
 const day=new Date(date.value+'T12:00:00').toLocaleDateString('ru-RU',{dateStyle:'long'})
 $('#heading').textContent='Детали визита'
 $('dl').innerHTML=[['Услуга',services[i][0]],['Дата',day],['Время в Сочи',time],['Примерная цена',price(i)]].map(([key,v])=>`<dt>${key}</dt><dd>${v}</dd>`).join('')
 form.hidden=true
 summary.hidden=false
 $('#edit').focus()
}
