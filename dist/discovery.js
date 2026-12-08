
(()=>{
 const root=document.getElementById('utsav-floral');
 const site=root.querySelector('.uf-site');
 const get=s=>root.querySelector(s);
 const form=get('.uf-form'), detail=get('#uf-detail'), cards=get('#uf-cards'), empty=get('#uf-empty');
 const venues=Utsav.venues;
 const money=n=>'₹'+n.toLocaleString('en-IN');
 let saved;try{saved=new Map(JSON.parse(localStorage.getItem('utsav-shortlist')||'[]'));}catch{saved=new Map();}
 let guests=50,occasion='Any occasion',date='',page='home',priorPage='home',selected=null,searched=false;
 const dateText=(value=date)=>value?new Intl.DateTimeFormat('en-IN',{day:'numeric',month:'short',year:'numeric'}).format(new Date(value+'T12:00:00')):'Flexible date';
 root.querySelectorAll('.uf-flower').forEach(f=>{for(let i=0;i<12;i++){const petal=document.createElement('i');petal.style.setProperty('--a',i*30+'deg');f.append(petal);}});
 const refreshIcons=()=>globalThis.lucide?.createIcons?.({attrs:{width:16,height:16}});
 const savedCount=()=>{get('.uf-count').textContent=saved.size;get('.uf-shortlist').setAttribute('aria-label','Open shortlist, '+saved.size+' saved venues');};
 function update(){
  get('#uf-discover').hidden=page!=='home';get('#uf-list').hidden=page==='room';detail.hidden=page!=='room';
  savedCount();
  if(page==='room')return;
  const shortlist=page==='saved';
  const area=get('#area').value,limit=Number(get('#budget').value),inventory=Utsav.read();
  get('.browse-tools').hidden=shortlist;
  const list=venues.filter(v=>shortlist?saved.has(v.id):v.cap>=guests&&(occasion==='Any occasion'||v.occasions.includes(occasion))&&(area==='All areas'||area===v.area)&&(!limit||v.rate*guests+v.setup<=limit));
  const featured=v=>inventory.plans[v.id+'-featured']?1:0;list.sort((a,b)=>featured(b)-featured(a));
  get('#uf-results-title').textContent=shortlist?'Your shortlist':searched?'Search results':'Venues to explore';
  get('#uf-results-meta').textContent=list.length+' '+(list.length===1?'venue':'venues')+(shortlist?' saved':' · '+guests+' guests');
  get('#uf-list').style.paddingTop=shortlist?'22px':'';
  cards.replaceChildren();
  for(const v of list){
   const partySize=shortlist?saved.get(v.id).guests:guests;
   const item=document.createElement('article');item.className='uf-card';
   item.innerHTML='<button type="button" class="uf-open"><span class="uf-cover '+v.photo+'"></span><span class="uf-card-copy"><span class="uf-place">'+v.area+' · '+v.space+'</span><span class="uf-name">'+v.name+'</span><span class="uf-place">Up to '+v.cap+' guests</span><span class="uf-price"><strong>'+money(v.rate*guests+v.setup)+'</strong> estimated for '+guests+' guests</span></span></button><button type="button" class="uf-save"><i data-lucide="bookmark" aria-hidden="true"></i></button>';
   item.querySelector('.uf-price').innerHTML='<strong>'+money(v.rate*partySize+v.setup)+'</strong> estimated for '+partySize+' guests';
   const day=shortlist?saved.get(v.id).date:date;
   if(day){const available=Utsav.shifts.filter((_,i)=>Utsav.status(inventory,v.id,day,i)==='Available').length;const badge=document.createElement('span');badge.className='slot-tag';badge.textContent=available?available+' open '+(available===1?'shift':'shifts')+' · '+Utsav.fmt(day,{month:'short',day:'numeric'}):'Waitlist available';item.querySelector('.uf-card-copy').append(badge);}
   if(featured(v)){const label=document.createElement('span');label.className='featured';label.textContent='Sponsored';item.prepend(label);}
   const open=item.querySelector('.uf-open');open.dataset.room=v.id;open.onclick=()=>openRoom(v);
   const save=item.querySelector('.uf-save');save.dataset.save=v.id;
   const syncSave=()=>{save.setAttribute('aria-pressed',String(saved.has(v.id)));save.setAttribute('aria-label',(saved.has(v.id)?'Remove '+v.name+' from':'Add '+v.name+' to')+' shortlist');};
   syncSave();save.onclick=()=>{if(saved.has(v.id))saved.delete(v.id);else saved.set(v.id,{guests,date});localStorage.setItem('utsav-shortlist',JSON.stringify([...saved]));savedCount();if(shortlist){update();(cards.querySelector('.uf-save')||get('.uf-empty button')).focus();}else syncSave();get('#uf-live').textContent=v.name+(saved.has(v.id)?' saved.':' removed.');};
   cards.append(item);
  }
  empty.hidden=list.length!==0;
  if(!list.length){empty.querySelector('p').textContent=shortlist?'Save a venue using the bookmark on its photo.':'No venues match these filters.';const btn=empty.querySelector('button');btn.textContent=shortlist?'Explore venues':'Reset filters';btn.onclick=()=>{if(!shortlist){form.reset();get('#area').selectedIndex=0;get('#budget').selectedIndex=0;guests=50;occasion='Any occasion';date='';searched=false;}page='home';update();};}
  refreshIcons();
 }
 function openRoom(v){
  selected=v;priorPage=page;page='room';update();
  get('#uf-back').textContent=priorPage==='saved'?'← Back to shortlist':'← Back to venues';
  const pic=get('.uf-detail-photo');pic.className='uf-detail-photo '+v.photo;pic.setAttribute('aria-label','Illustrative '+v.space.toLowerCase()+' setting');
  get('.uf-detail .uf-place').textContent=v.area+' · '+v.space+' · Up to '+v.cap+' guests';get('.uf-detail-name').textContent=v.name;get('.uf-description').textContent=v.note;
  const request=priorPage==='saved'?saved.get(v.id):{guests,date};
  const estimateGuests=request.guests;
  get('.uf-breakdown').innerHTML='<div><span>'+estimateGuests+' guests × '+money(v.rate)+'</span><span>'+money(estimateGuests*v.rate)+'</span></div><div><span>Room and setup</span><span>'+money(v.setup)+'</span></div><div class="uf-total"><span>Estimated total</span><span>'+money(estimateGuests*v.rate+v.setup)+'</span></div>';
  const req=get('#uf-request'),msg=get('#uf-enquiry');req.hidden=false;msg.hidden=true;
  req.onclick=()=>UtsavUI.plan(v,estimateGuests,request.date,occasion);
  get('#room-extras').innerHTML='<div class="amenities">'+v.amenities.map(a=>'<span>'+a+'</span>').join('')+'</div><div class="room-actions"><button type="button" data-app="tour">360° tour &amp; video</button><button type="button" id="arrange-visit">Arrange a site visit</button></div>';
  get('#arrange-visit').onclick=()=>UtsavUI.visit(v,request.date);
  get('#uf-back').focus({preventScroll:true});
 }
 get('#uf-back').onclick=()=>{page=priorPage;update();cards.querySelector('[data-room="'+selected.id+'"]')?.focus({preventScroll:true});};
 site.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{page=b.dataset.go;update();});
 get('#area').onchange=get('#budget').onchange=()=>{searched=true;update();};
 window.addEventListener('utsav-change',()=>{if(page!=='room')update();});
 form.onsubmit=e=>{e.preventDefault();closePicker();guests=Number(form.elements.guests.value);occasion=form.elements.occasion.value;date=form.elements.date.value;searched=true;page='home';update();get('#uf-live').textContent=get('#uf-results-meta').textContent+'. '+dateText()+'. Availability needs venue confirmation.';};
 const optionIcons={
  occasion:['sparkles','flower-2','cake','heart','briefcase-business'],
  guests:['users','users','users','users','users']
 };
 let currentPicker=null;
 function closePicker(){
  if(!currentPicker)return;
  const {button,panel}=currentPicker;
  button.setAttribute('aria-expanded','false');
  button.removeAttribute('aria-activedescendant');
  panel.hidden=true;currentPicker=null;
 }
 function positionPicker(){
  if(!currentPicker||currentPicker.calendar)return;
  const {button,panel}=currentPicker;
  const field=button.getBoundingClientRect(),bar=form.getBoundingClientRect(),bounds=site.getBoundingClientRect();
  const width=Math.min(Math.max(field.width,245),bar.width-12);
  const x=Math.max(5,Math.min(field.left-bar.left,bar.width-width-7));
  const below=bounds.bottom-field.bottom-12,above=field.top-bounds.top-12;
  const flip=below<panel.scrollHeight+2 && above>below;
  panel.style.width=width+'px';panel.style.left=x+'px';
  panel.style.maxHeight=Math.max(88,flip?above:below)+'px';
  panel.style.top=(flip?field.top-bar.top-panel.offsetHeight-6:field.bottom-bar.top+5)+'px';
 }
 function setupPicker(select){
  const label=select.parentElement,field=document.createElement('div'),caption=label.querySelector('span');
  field.className=label.className;label.replaceWith(field);caption.className='uf-field-caption';
  const name=caption.textContent.trim(),key='uf-menu-'+select.name;
  const button=document.createElement('button'),panel=document.createElement('div');
  button.type='button';button.className='uf-picker';button.setAttribute('role','combobox');button.setAttribute('aria-haspopup','listbox');button.setAttribute('aria-expanded','false');button.setAttribute('aria-controls',key);
  panel.className='uf-options';panel.id=key;panel.hidden=true;panel.setAttribute('role','listbox');panel.setAttribute('aria-label',name);
  select.hidden=true;field.append(caption,select,button);form.append(panel);
  let active=select.selectedIndex,letters='',lastKey=0;
  const rows=Array.from(select.options,(option,i)=>{
   const row=document.createElement('div');row.id=key+'-'+i;row.className='uf-option';row.setAttribute('role','option');
   row.innerHTML='<span class="uf-option-icon" aria-hidden="true"><i data-lucide="'+optionIcons[select.name][i]+'"></i></span><span></span><span class="uf-tick" aria-hidden="true">✓</span>';
   row.children[1].textContent=option.text;panel.append(row);
   row.onpointermove=()=>highlight(i,false);row.onmousedown=e=>e.preventDefault();row.onclick=()=>choose(i);
   return row;
  });
  function sync(){const value=select.options[select.selectedIndex].text;button.textContent=value;button.setAttribute('aria-label',name+', '+value);rows.forEach((row,i)=>row.setAttribute('aria-selected',String(i===select.selectedIndex)));}
  function highlight(i,scroll){
   active=i;rows.forEach((r,n)=>r.classList.toggle('is-active',n===i));button.setAttribute('aria-activedescendant',rows[i].id);
   if(scroll){const row=rows[i];if(row.offsetTop<panel.scrollTop)panel.scrollTop=row.offsetTop;else if(row.offsetTop+row.offsetHeight>panel.scrollTop+panel.clientHeight)panel.scrollTop=row.offsetTop+row.offsetHeight-panel.clientHeight;}
  }
  function open(){closePicker();panel.hidden=false;currentPicker={button,panel};button.setAttribute('aria-expanded','true');positionPicker();highlight(select.selectedIndex,true);}
  function choose(i){select.selectedIndex=i;sync();closePicker();button.focus({preventScroll:true});select.dispatchEvent(new Event('change',{bubbles:true}));}
  button.onclick=()=>panel.hidden?open():closePicker();
  button.onkeydown=e=>{
   if(e.key==='Escape'||e.key==='Tab'){if(!panel.hidden){closePicker();if(e.key==='Escape')e.preventDefault();}return;}
   if(['Enter',' '].includes(e.key)){e.preventDefault();if(panel.hidden)open();else choose(active);return;}
   if(['ArrowDown','ArrowUp','Home','End'].includes(e.key)){
    e.preventDefault();if(panel.hidden)open();
    const last=rows.length-1;
    highlight(e.key==='Home'?0:e.key==='End'?last:Math.min(last,Math.max(0,active+(e.key==='ArrowDown'?1:-1))),true);return;
   }
   if(e.key.length===1&&!e.ctrlKey&&!e.metaKey&&!e.altKey){e.preventDefault();const now=Date.now();letters=(now-lastKey>700?'':letters)+e.key.toLowerCase();lastKey=now;if(panel.hidden)open();const i=Array.from(select.options).findIndex(o=>o.text.toLowerCase().startsWith(letters));if(i>=0)highlight(i,true);}
  };
  form.addEventListener('reset',()=>{closePicker();queueMicrotask(sync);});sync();
 }
 form.querySelectorAll('select').forEach(setupPicker);
 function setupCalendar(){
  const trigger=get('#uf-date-open'),panel=get('#uf-calendar'),grid=panel.querySelector('.uf-cal-grid');
  const period=panel.querySelector('.uf-cal-period'),week=panel.querySelector('.uf-cal-week');
  const input=form.elements.date;
  const todayKey=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
  const make=(y,m,d=1)=>new Date(Date.UTC(y,m,d,12));
  const parse=s=>new Date(s+'T12:00:00Z');
  const key=d=>d.toISOString().slice(0,10);
  const fmt=(d,opts)=>d.toLocaleDateString('en-IN',{timeZone:'UTC',...opts});
  let year,month,mode,block,today;
  function view(d){year=d.getUTCFullYear();month=d.getUTCMonth();}
  function sync(){trigger.textContent=input.value?dateText(input.value):"I'm flexible";trigger.setAttribute('aria-label','Event date, '+trigger.textContent);}
  function commit(value){input.value=value;sync();closePicker();trigger.focus({preventScroll:true});}
  function draw(focusValue){
   const min=parse(today),minY=min.getUTCFullYear(),minM=min.getUTCMonth();
   const days=mode==='days',months=mode==='months';
   period.textContent=days?fmt(make(year,month),{month:'long',year:'numeric'}):months?String(year):block+' – '+(block+11);
   period.disabled=mode==='years';
   period.setAttribute('aria-label',period.textContent+(days?', choose month and year':months?', choose year':''));
   week.hidden=!days;grid.classList.toggle('uf-periods',!days);grid.replaceChildren();
   const prev=panel.querySelector('[data-step="-1"]'),next=panel.querySelector('[data-step="1"]');
   const unit=days?'month':months?'year':'12 years';
   prev.setAttribute('aria-label','Previous '+unit);next.setAttribute('aria-label','Next '+unit);
   prev.disabled=days?year===minY && month<=minM:months?year<=minY:block<=minY;
   function cell(label,id,disabled,selected,full,action){
    const b=document.createElement('button');b.type='button';b.textContent=label;b.dataset.value=id;b.disabled=disabled;
    b.setAttribute('aria-label',full);b.setAttribute('aria-pressed',String(selected));b.onclick=action;grid.append(b);return b;
   }
   if(days){
    const pad=(make(year,month).getUTCDay()+6)%7;
    for(let i=0;i<pad;i++){const spacer=document.createElement('span');spacer.setAttribute('aria-hidden','true');grid.append(spacer);}
    const count=make(year,month+1,0).getUTCDate();
    for(let n=1;n<=count;n++){const d=make(year,month,n),id=key(d);const b=cell(n,id,id<today,id===input.value,fmt(d,{weekday:'long',month:'long',day:'numeric',year:'numeric'}),()=>commit(id));if(id===today)b.setAttribute('aria-current','date');}
   }else if(months){
    for(let m=0;m<12;m++){const d=make(year,m);cell(fmt(d,{month:'short'}),m,year===minY && m<minM,m===month,fmt(d,{month:'long',year:'numeric'}),()=>{month=m;mode='days';draw('first');});}
   }else{
    for(let y=block;y<block+12;y++){cell(y,y,y<minY,y===year,String(y),()=>{year=y;if(y===minY)month=Math.max(minM,month);mode='months';draw(String(month));});}
   }
   const chosen=grid.querySelector('[data-value="'+focusValue+'"]:not(:disabled)')||grid.querySelector('[aria-pressed=true]:not(:disabled)')||grid.querySelector('button:not(:disabled)');
   if(days)grid.querySelectorAll('button').forEach(b=>b.tabIndex=b===chosen?0:-1);
   if(focusValue!==undefined)chosen?.focus({preventScroll:true});
  }
  function open(){closePicker();today=todayKey();const start=input.value && input.value>=today?input.value:today;view(parse(start));mode='days';panel.hidden=false;trigger.setAttribute('aria-expanded','true');currentPicker={button:trigger,panel,calendar:true};draw(start);}
  trigger.onclick=()=>panel.hidden?open():closePicker();
  trigger.onkeydown=e=>{if(e.key==='ArrowDown'){e.preventDefault();open();}};
  period.onclick=()=>{if(mode==='days'){mode='months';draw(String(month));}else{mode='years';block=parse(today).getUTCFullYear()+12*Math.floor((year-parse(today).getUTCFullYear())/12);draw(String(year));}};
  panel.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>{const step=Number(b.dataset.step);if(mode==='days')view(make(year,month+step));else if(mode==='months')year+=step;else block+=12*step;draw();if(b.disabled)period.disabled?grid.querySelector('button:not(:disabled)')?.focus():period.focus();});
  panel.querySelector('[data-cal=today]').onclick=()=>{view(parse(today));mode='days';draw(today);};
  panel.querySelector('[data-cal=flex]').onclick=()=>commit('');
  panel.onkeydown=e=>{
   if(e.key==='Escape'){e.preventDefault();closePicker();trigger.focus();return;}
   if(mode!=='days'||!e.target.matches('.uf-cal-grid button'))return;
   const d=parse(e.target.dataset.value),weekday=(d.getUTCDay()+6)%7;
   const offset={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7,Home:-weekday,End:6-weekday}[e.key];
   if(offset===undefined)return;e.preventDefault();d.setUTCDate(d.getUTCDate()+offset);if(key(d)<today)return;view(d);draw(key(d));
  };
  form.addEventListener('reset',()=>{input.value='';sync();});
 }
 setupCalendar();
 function dismiss(e){if(currentPicker && !currentPicker.button.contains(e.target) && !currentPicker.panel.contains(e.target))closePicker();}
 document.addEventListener('pointerdown',dismiss);document.addEventListener('focusin',dismiss);
 if(globalThis.ResizeObserver)new ResizeObserver(positionPicker).observe(site);
 update();
})();