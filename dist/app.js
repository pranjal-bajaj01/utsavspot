'use strict';
window.UtsavUI = (() => {
  const M=Utsav, money=M.money, dlg=document.querySelector('#desk'),body=document.querySelector('#desk-body');
  const q=s=>body.querySelector(s);
  const venue=id=>M.venues.find(v=>v.id===id);
  const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const button=(label,action,cl='soft')=>'<button type="button" class="'+cl+'" data-act="'+action+'">'+label+'</button>';
  const line=(label,value)=>'<div class="bill-line"><span>'+label+'</span><strong>'+value+'</strong></div>';
  const dataStatus=b=>b.status==='On hold'&&b.expires<=Date.now()?'Expired':b.status;
  const rooms=()=>M.venues.map(v=>'<option value="'+v.id+'">'+v.name+'</option>').join('');
  let actions={},scope='',selectedPartner=M.venues[0].id,partnerDay=M.today();
  function reveal(element){
    if(window.matchMedia('(prefers-reduced-motion: reduce)').matches||!element?.animate)return;
    element.animate([{opacity:.35,transform:'translateY(9px)'},{opacity:1,transform:'translateY(0)'}],{duration:230,easing:'cubic-bezier(.22,.74,.25,1)'});
  }
  function panel(section,title,html,handlers={}){
    scope=section;actions=handlers;
    document.querySelector('#desk-label').textContent=section;
    dlg.setAttribute('aria-labelledby','desk-title');
    body.innerHTML='<h2 id="desk-title">'+esc(title)+'</h2>'+html+'<p class="panel-error" role="alert" hidden></p>';
    if(!dlg.open)dlg.showModal();
    dlg.scrollTop=0;reveal(body);queueMicrotask(()=>window.utsavPickers(body));
  }
  async function run(fn){
    try{await fn();}catch(e){const el=q('.panel-error');if(el){el.hidden=false;el.textContent=e.message||'Please try again.';}}
  }
  body.addEventListener('click',e=>{const target=e.target.closest('[data-act]');if(target&&actions[target.dataset.act])run(()=>actions[target.dataset.act](target));});
  document.querySelector('#desk-close').onclick=()=>dlg.close();
  dlg.addEventListener('click',e=>{if(e.target===dlg){const r=dlg.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dlg.close();}});
  dlg.addEventListener('close',()=>window.dispatchEvent(new Event('utsav-change')));
  function media(mode='tour',v=null){
    const images=[
      {src:'assets/hall.jpg',title:'Banquet dining room',alt:'Illustrative indoor banquet with decorated tables beneath a draped ceiling'},
      {src:'assets/court.jpg',title:'Courtyard at dusk',alt:'Illustrative courtyard and palace lit up for an evening celebration'}
    ];
    let photo=v?.photo==='uf-court'?1:0;
    const nav='<nav class="media-nav" aria-label="Venue media">'+[['tour','360° tour'],['photos','Photos'],['video','Watch video']].map(([key,label])=>'<button type="button" data-act="'+key+'" aria-pressed="'+(mode===key)+'">'+label+'</button>').join('')+'</nav>';
    let content='';
    if(mode==='tour')content='<iframe class="tour-frame" title="Interactive 360 degree sample pavilion" src="tour/index.html" allowfullscreen></iframe><p class="hint">Illustrated garden pavilion. Drag the view or pick a landmark to look around.</p>';
    if(mode==='photos')content='<figure class="media-photo"><img id="media-image"><figcaption id="media-caption"></figcaption></figure><div class="media-thumbs">'+images.map((image,i)=>'<button type="button" data-act="photo'+i+'" aria-label="View '+image.title+'"><img alt="" src="'+image.src+'"><span>'+image.title+'</span></button>').join('')+'</div>';
    if(mode==='video')content='<div class="film-choice"><button type="button" data-act="film" aria-pressed="true">Banquet photo film</button><button type="button" data-act="walk" aria-pressed="false">Pavilion walkthrough</button></div><video class="venue-film" controls playsinline preload="metadata" poster="assets/hall.jpg" src="assets/banquet-film.mp4" aria-label="Banquet photo film"></video><p class="hint" id="film-info">A short film made from the sample banquet and courtyard photographs.</p>';
    function showPhoto(i){photo=i;const im=q('#media-image');im.src=images[i].src;im.alt=images[i].alt;q('#media-caption').textContent=images[i].title+' · Sample venue imagery';body.querySelectorAll('.media-thumbs button').forEach((b,n)=>b.setAttribute('aria-pressed',String(i===n)));reveal(im);}
    function film(walk){
      const video=q('video');video.pause();video.src=walk?'tour/garden-walkthrough.webm':'assets/banquet-film.mp4';video.poster=walk?'tour/walkthrough-poster.webp':'assets/hall.jpg';video.setAttribute('aria-label',walk?'Pavilion walkthrough':'Banquet photo film');video.load();
      q('#film-info').textContent=walk?'A silent walkthrough of the illustrative garden pavilion.':'A short film made from the sample banquet and courtyard photographs.';
      body.querySelectorAll('.film-choice button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.act===(walk?'walk':'film'))));
    }
    panel('Venue gallery',v?v.name:'Explore the venues',nav+content,{tour:()=>media('tour',v),photos:()=>media('photos',v),video:()=>media('video',v),photo0:()=>showPhoto(0),photo1:()=>showPhoto(1),film:()=>film(false),walk:()=>film(true)});
    if(mode==='photos')showPhoto(photo);
  }
  dlg.addEventListener('close',()=>{if(scope==='Venue gallery')body.replaceChildren();});
  function needDate(field){if(!field.value||field.value<M.today())throw Error('Choose today or a future date.');return field.value;}
  function visit(v,initial){
    panel('Concierge','Arrange a site visit','<p>'+v.name+' · '+v.area+'</p><form id="visit-form" class="stack"><label>Visit date<input name="day" type="date" min="'+M.today()+'" value="'+(initial&&initial>=M.today()?initial:M.addDays(M.today(),1))+'" required></label><label>Preferred time<select name="period"><option>11 am–noon</option><option>3–4 pm</option><option>5–6 pm</option></select></label><button class="primary">Request demo visit</button></form>');
    q('form').onsubmit=e=>{e.preventDefault();const f=e.currentTarget;run(async()=>{const day=needDate(f.elements.day),time=f.elements.period.value;await M.change(s=>{if(!s.visits.some(x=>x.venue===v.id&&x.day===day&&x.time===time))s.visits.unshift({venue:v.id,day,time,status:'Requested'});});trips();});};
  }
  function plan(v,guests,date,occasion='Any occasion',initialShift=0,initialFormat=''){
    const d={venue:v.id,guests,day:date&&date>=M.today()?date:M.addDays(M.today(),1),shift:initialShift,format:v.formats.includes(initialFormat)?initialFormat:v.formats[0],occasion:occasion==='Any occasion'?v.occasions[0]:occasion,menu:'Classic menu',extras:[]};
    panel('Build your celebration',v.name,'<p class="lead">'+v.area+' · '+v.space+' · Up to '+v.cap+' guests</p><form id="plan" class="planner"><div class="planner-fields"><div class="pair"><label>Event date<input type="date" name="day" min="'+M.today()+'" value="'+d.day+'" required></label><label>Guests<input type="number" name="guests" min="1" max="'+v.cap+'" value="'+guests+'" required></label></div><label>Celebration<select name="occasion">'+v.occasions.map(x=>'<option'+(x===d.occasion?' selected':'')+'>'+esc(x)+'</option>').join('')+'</select></label><div id="wedding-plan"><label>Wedding format<select name="weddingFormat">'+v.formats.map(fmt=>'<option'+(fmt===d.format?' selected':'')+'>'+fmt+'</option>').join('')+'</select></label><p id="format-note" class="hint"></p></div><fieldset><legend>Choose your shift</legend><div id="shifts"></div></fieldset><label>Catering<select name="menu"><option>Classic menu</option><option>Celebration menu</option></select></label><p class="hint">Classic includes a vegetarian buffet. Celebration adds a live counter and desserts for ₹250 per guest.</p><fieldset><legend>Vendor packages</legend>'+M.vendors.map(x=>'<label class="choice"><input type="checkbox" name="extra" value="'+x.id+'"><span>'+x.name+'<small>'+x.partner+'</small></span><b>'+money(x.price)+'</b></label>').join('')+'</fieldset></div><aside class="quote-panel"><h3>All-in quote</h3><div id="quote"></div><p class="hint">Sample package covers the selected room, menu and hours. Changes require a new quote.</p><button class="primary" id="hold"></button><p id="hold-note" class="hint"></p></aside></form>');
    const f=q('#plan'),sbox=q('#shifts');
    function refresh(){
      d.day=f.elements.day.value;d.guests=Number(f.elements.guests.value);d.menu=f.elements.menu.value;d.occasion=f.elements.occasion.value;
      const wedding=d.occasion==='Wedding & engagement';q('#wedding-plan').hidden=!wedding;d.format=wedding?f.elements.weddingFormat.value:'';
      q('#format-note').textContent=d.format==='Destination wedding'?'This quote reserves one event shift. Guest stays, transfers and additional functions are arranged separately.':'Choose a daytime or evening shift for your one-day celebration.';
      d.extras=[...f.querySelectorAll('[name=extra]:checked')].map(c=>c.value);
      if(!d.day||!f.checkValidity()){q('#hold').disabled=true;q('#quote').textContent='Enter a valid date and guest count.';return;}
      const state=M.read();
      sbox.innerHTML=M.shifts.map((label,i)=>'<label class="choice shift"><input type="radio" name="shift" value="'+i+'" '+(i===d.shift?'checked':'')+'><span>'+label+'<small>'+M.status(state,v.id,d.day,i)+' · '+M.tier(state,v.id,d.day,i)+'</small></span></label>').join('');
      const rate=M.tier(state,v.id,d.day,d.shift),quote=M.quote(v,d.guests,d.extras,d.menu,rate);
      const sampleTax=Math.round(quote.total-quote.total/1.05);
      q('#quote').innerHTML=line(d.guests+' plates × '+money(quote.plate),money(quote.food))+line('Hall & basic setup',money(v.setup))+line('Selected extras',money(quote.addons))+'<div class="total">'+line('Package total',money(quote.total))+'</div>'+line('Included demo tax',money(sampleTax))+line(Math.round(v.advance*100)+'% booking token',money(quote.token));
      const available=M.status(state,v.id,d.day,d.shift)==='Available';q('#hold').disabled=false;q('#hold').textContent=available?'Hold this shift':'Join the waitlist';q('#hold-note').textContent=available?'A 15-minute demo hold reserves this room and shift.':'This shift is taken. A reopened slot appears in My events.';
    }
    f.onchange=e=>{if(e.target.name==='shift')d.shift=Number(e.target.value);refresh();};
    f.oninput=e=>{if(e.target.name==='guests')refresh();};
    f.onsubmit=e=>{e.preventDefault();run(async()=>{needDate(f.elements.day);const row=await M.change(s=>{
      if(q('#hold').textContent==='Join the waitlist'){
        if(M.status(s,v.id,d.day,d.shift)==='Available')throw Error('This slot just reopened. Choose the shift again to place a hold.');
        if(!s.waitlist.some(w=>w.venue===v.id&&w.day===d.day&&w.shift===d.shift))s.waitlist.unshift({...d});return null;
      }
      const booking=M.reserve(s,d);s.waitlist=s.waitlist.filter(w=>!(w.venue===v.id&&w.day===d.day&&w.shift===d.shift));return booking;
    });if(row)reservation(row.id);else trips();});};
    refresh();
  }
  function reservation(id,partner=false){
    const b=M.read().events.find(x=>x.id===id);if(!b)return trips();
    const v=venue(b.venue),t=dataStatus(b),qte=b.q;
    const lines={ 'On hold':'Your hold expires at '+new Date(b.expires).toLocaleTimeString('en-IN',{timeZone:'Asia/Kolkata',hour:'numeric',minute:'2-digit'})+' IST. Simulate the token to keep this reservation.',
      'Token held':'The sample token is held pending written venue confirmation. The partner can approve it in the partner desk.',
      'Confirmed':'Venue confirmation recorded. The token has been released to the venue. The remaining balance is due at the event.',
      'Settled':'The event is marked delivered. The balance and partner payouts have been settled in the demo.',
      'Cancelled':'Booking cancelled. Simulated refund: '+money(b.refund||0)+'. The shift is available again.',
      'Expired':'The hold expired. Pick an available shift to try again.'};
    const handlers={back:()=>partner?partners():trips(),desk:()=>partners(),again:()=>plan(v,b.guests,b.day,b.occasion,b.shift,b.format)};
    const move=async action=>{await M.change(s=>M.transition(s,id,action));reservation(id,partner);};
    for(const action of ['token','confirm','settle','cancel'])handlers[action]=()=>move(action);
    let controls='';
    if(t==='On hold')controls+=button('Simulate token · '+money(qte.token),'token','primary');
    if(t==='Token held')controls+=partner?button('Issue venue confirmation','confirm','primary'):button('Open partner desk','desk');
    if(t==='Confirmed'&&partner)controls+=button('Simulate event delivery & settle','settle','primary');
    if(['Token held','On hold','Confirmed'].includes(t))controls+=button('Cancel demo booking','cancel');
    if(t==='Expired'||t==='Cancelled')controls+=button('Choose a shift','again');
    const milestones=t==='Cancelled'||t==='Expired'?'':'<ol class="milestones">'+['On hold','Token held','Confirmed','Settled'].map((x,i)=>'<li class="'+(i<=['On hold','Token held','Confirmed','Settled'].indexOf(t)?'done':'')+'">'+x+'</li>').join('')+'</ol>';
    panel(partner?'Partner booking':'My events',v.name,'<p class="lead">'+esc(b.format||b.occasion)+' · '+M.fmt(b.day)+' · '+M.shifts[b.shift]+'</p><p class="ref">'+b.id+' · '+t+'</p>'+milestones+'<p>'+lines[t]+'</p><div class="summary">'+line('Menu & room · '+b.guests+' guests',money(qte.base))+line('Vendor packages',money(qte.addons))+line('Total including sample taxes',money(qte.total))+line('Booking token',money(qte.token))+line('Balance after token',money(qte.total-qte.token))+'</div>'+((t==='On hold'||t==='Token held'||t==='Confirmed')?'<p class="hint">Demo terms: cancellation before delivery returns the full token. No real money is collected.</p>':'')+(partner?'<h3>Settlement breakdown</h3>'+line('Venue payout',money(qte.venuePayout))+line('Vendor payout',money(qte.vendorPayout))+line('UtsavSpot gross earnings',money(qte.earnings))+line('Owner referral share included in venue payout',money(qte.share)):'')+'<div class="toolbar">'+controls+button(partner?'Back to partner desk':'My events','back')+'</div>',handlers);
  }
  function trips(){
    const s=M.read(),handlers={browse:()=>dlg.close()},parts=[];
    if(s.events.length){parts.push('<h3>Bookings</h3>');s.events.forEach(b=>{handlers[b.id]=()=>reservation(b.id);parts.push('<article class="row-card"><div><strong>'+venue(b.venue).name+'</strong><small>'+M.fmt(b.day)+' · '+dataStatus(b)+'</small></div>'+button('View booking',b.id)+'</article>');});}
    if(s.visits.length){parts.push('<h3>Site visits</h3>');s.visits.forEach(v=>parts.push('<article class="row-card"><div><strong>'+venue(v.venue).name+'</strong><small>'+M.fmt(v.day)+' · '+v.time+' · '+v.status+'</small></div></article>'));}
    if(s.waitlist.length){parts.push('<h3>Waitlist</h3>');s.waitlist.forEach((w,i)=>{const ready=M.status(s,w.venue,w.day,w.shift)==='Available';handlers['wait'+i]=()=>plan(venue(w.venue),w.guests,w.day,w.occasion,w.shift,w.format);parts.push('<article class="row-card"><div><strong>'+venue(w.venue).name+'</strong><small>'+M.fmt(w.day)+' · '+M.shifts[w.shift]+'</small></div>'+(ready?button('Claim reopened slot','wait'+i):'<span>Waiting</span>')+'</article>');});}
    panel('Your celebration planner','My events',parts.length?parts.join(''):'<p>Your bookings, visit requests and waitlisted dates will appear here.</p>'+button('Explore venues','browse','primary'),handlers);
  }
  function partners(){
    const s=M.read(),v=venue(selectedPartner),hs={};let rows='';
    for(let i=0;i<2;i++){
      const status=M.status(s,v.id,partnerDay,i);
      hs['toggle'+i]=async()=>{await M.change(data=>{const now=M.status(data,v.id,partnerDay,i);
        if(now!==status||now==='Reserved')throw Error('Inventory changed. Reopen the partner desk.');
        const key=M.slotKey(v.id,partnerDay,i);data.blocks[key]=now==='Available';if(now==='Walk-in')data.reopened[key]=true;
      });partners();};
      rows+='<article class="row-card"><div><strong>'+M.shifts[i]+'</strong><small>'+status+' · '+M.tier(s,v.id,partnerDay,i)+'</small></div>'+(status==='Reserved'?'':button(status==='Walk-in'?'Release slot':'Block walk-in','toggle'+i))+'</article>';
    }
    const bookings=s.events.filter(b=>b.venue===v.id),settled=bookings.filter(b=>b.status==='Settled');
    const entries=bookings.map(b=>{hs[b.id]=()=>reservation(b.id,true);return '<article class="row-card"><div><strong>'+M.fmt(b.day)+' · '+b.guests+' guests</strong><small>'+b.id+' · '+dataStatus(b)+'</small></div>'+button('Manage',b.id)+'</article>';}).join('');
    const visits=s.visits.filter(x=>x.venue===v.id).map((x,i)=>{hs['visit'+i]=async()=>{await M.change(data=>{const visit=data.visits.find(t=>t.venue===x.venue&&t.day===x.day&&t.time===x.time);if(visit)visit.status='Confirmed';});partners();};return '<div class="row-card"><div>'+M.fmt(x.day)+' · '+x.time+'<small>'+x.status+'</small></div>'+(x.status==='Requested'?button('Confirm visit','visit'+i):'')+'</div>';}).join('');
    for(const key of ['featured','calendar'])hs[key]=async()=>{await M.change(data=>{data.plans[v.id+'-'+key]=!data.plans[v.id+'-'+key];});partners();};
    panel('Partner workspace','Venue & vendor desk','<p class="lead">Manage a sample hall, confirm bookings and review payouts.</p><div class="pair"><label>Partner venue<select id="partner-venue">'+rooms()+'</select></label><label>Register date<input id="partner-day" type="date" min="'+M.today()+'" value="'+partnerDay+'"></label></div><h3>Hall register</h3>'+rows+'<h3>Bookings & settlements</h3>'+line('Settled venue payouts',money(settled.reduce((t,b)=>t+b.q.venuePayout,0)))+line('Settled vendor payouts',money(settled.reduce((t,b)=>t+b.q.vendorPayout,0)))+(entries||'<p class="hint">Bookings for this hall appear after a family places a hold.</p>')+(visits?'<h3>Visit requests</h3>'+visits:'')+'<details><summary>Partner pricing & upgrades</summary><p>Sample venue fees are 10% off-peak, 3% on tagged peak dates and 8% on reopened slots. Vendor packages earn 12%, with a 2% owner referral on peak dates.</p><div class="toolbar">'+button(s.plans[v.id+'-featured']?'Remove featured placement':'Try featured placement','featured')+button(s.plans[v.id+'-calendar']?'Return to free calendar':'Try calendar Pro','calendar')+'</div>'+(s.plans[v.id+'-calendar']?'<h3>Pro occupancy summary</h3>'+line('Active reservations',bookings.filter(b=>['Confirmed','Token held','On hold'].includes(dataStatus(b))).length)+line('Waitlisted requests',s.waitlist.filter(w=>w.venue===v.id).length):'')+'</details>',hs);
    q('#partner-venue').value=v.id;q('#partner-venue').onchange=e=>{selectedPartner=e.target.value;partners();};
    q('#partner-day').onchange=e=>{if(e.target.value>=M.today()){partnerDay=e.target.value;partners();}};
  }
  function how(){panel('UtsavSpot','How booking works','<ol class="guide"><li><b>Explore the space.</b> Filter by occasion, date and guests. Shortlist a room, tour the pavilion or request a visit.</li><li><b>Build an all-in quote.</b> Choose a shift, menu and approved vendors. Each package shows its full cost before the hold.</li><li><b>Hold and confirm.</b> Place a 15-minute hold and simulate a 10–15% token. The partner desk issues written confirmation and releases the demo token.</li><li><b>Celebrate and settle.</b> Simulate delivery to see the balance and the venue, vendor and platform shares.</li></ol><details><summary>How the marketplace earns</summary><p>Owners can offer lower net rates on slow dates. Smaller peak-date fees and optional extras preserve the owner’s core catering rate. Featured placement and calendar Pro are optional partner products.</p><p>In the deck’s illustrative 200-guest example, the family pays ₹3.82 lakh against a ₹4 lakh direct quote. The hall receives ₹3 lakh, vendors receive ₹55,000, and UtsavSpot earns ₹27,000 before its costs. Actual savings depend on the negotiated package.</p></details><details><summary>Milestone payment illustration</summary><p>A ₹2 lakh booking with a 10% token leaves ₹1.8 lakh. Three equal sample milestones would be ₹60,000 each. Financing and EMI lending are future partner services.</p></details>');}
  function help(){
    const brief='Hello UtsavSpot, I would like help finding a celebration venue in Ghaziabad. My occasion, date, guest count and budget are: ';
    panel('Concierge','Plan a venue visit','<p>Pick a hall to request a sample visit, or prepare an enquiry to share with your own contact.</p><div class="toolbar">'+M.venues.map((v,i)=>button(v.name,'v'+i)).join('')+'</div><label>Your WhatsApp enquiry<textarea id="brief" rows="4">'+esc(brief)+'</textarea></label><button class="soft" data-act="whats">Open WhatsApp draft</button><p class="hint">Choose the recipient in WhatsApp. The demo has no staffed phone line.</p>',{...Object.fromEntries(M.venues.map((v,i)=>['v'+i,()=>visit(v)])),whats:()=>window.open('https://wa.me/?text='+encodeURIComponent(q('#brief').value),'_blank','noopener,noreferrer')});
  }
  const routes={trips,partners,how,help,tour:()=>media('tour'),photos:()=>media('photos')};
  document.addEventListener('click',e=>{const el=e.target.closest('[data-app]');if(el&&routes[el.dataset.app])routes[el.dataset.app]();});
  return {plan,visit,media,trips,partners,reveal};
})();
