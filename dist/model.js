'use strict';
window.Utsav = (() => {
  const venues = [
    {id:'courtyard',formats:['One-day wedding'],name:'Gulmohar Courtyard',area:'Indirapuram',space:'Courtyard',cap:220,rate:1400,setup:12000,photo:'uf-court',note:'An open-air courtyard for an evening ceremony, with a covered dining pavilion and a private changing room.',occasions:['Wedding & engagement','Birthday','Anniversary'],amenities:['Covered dining pavilion','Bridal room','Valet area','Step-free main entrance'],advance:.15},
    {id:'banquet',formats:['One-day wedding'],name:'Champa Banquet Room',area:'Vaishali',space:'Indoor hall',cap:160,rate:1150,setup:8000,photo:'uf-hall',note:'An air-conditioned banquet room with a stage, a seated dinner layout and space for a small dance floor.',occasions:['Wedding & engagement','Birthday','Anniversary','Office event'],amenities:['Air conditioning','In-house kitchen','Lift access','Sound system'],advance:.10},
    {id:'grand-lawn',formats:['One-day wedding','Destination wedding'],name:'Amaltas Grand Lawn',area:'Indirapuram',space:'Event lawn',cap:800,rate:1550,setup:25000,photo:'uf-court',note:'An illustrative large-format lawn with dining and ceremony zones for celebrations of up to 800 guests.',occasions:['Wedding & engagement','Birthday','Anniversary','Office event'],amenities:['Separate dining zone','Covered stage','Coach drop-off','Step-free entry'],advance:.15}
  ];
  const vendors=[
    {id:'flowers',name:'Floral décor',partner:'Phool Studio',price:18000},
    {id:'dj',name:'DJ & sound',partner:'Mehfil Sound',price:12000},
    {id:'photo',name:'Photography',partner:'Gul Frame',price:24000}
  ];
  const shifts=['Daytime · 10 am–2 pm','Evening · 6 pm–11 pm'];
  const money=n=>'₹'+n.toLocaleString('en-IN');
  const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
  const addDays=(d,n)=>{const t=new Date(d+'T12:00:00Z');t.setUTCDate(t.getUTCDate()+n);return t.toISOString().slice(0,10);};
  const fmt=(d,opts={day:'numeric',month:'short',year:'numeric'})=>new Date(d+'T12:00:00Z').toLocaleDateString('en-IN',{...opts,timeZone:'UTC'});
  const key='utsavspot-marketplace-v1';
  const blank=()=>({events:[],blocks:{},waitlist:[],visits:[],plans:{},reopened:{}});
  function read(){try{return Object.assign(blank(),JSON.parse(localStorage.getItem(key)||'{}'));}catch{return blank();}}
  const slotKey=(v,d,i)=>[v,d,i].join('/');
  function status(state,v,d,i){
    const k=slotKey(v,d,i);
    if(state.events.some(b=>b.venue===v&&b.day===d&&b.shift===i&&(['Confirmed','Token held','Settled'].includes(b.status)||(b.status==='On hold'&&b.expires>Date.now()))))return 'Reserved';
    if(state.blocks[k]===true)return 'Walk-in';
    if(state.blocks[k]===false||state.reopened[k])return 'Available';
    return (Number(d.slice(-2))+(v==='courtyard'?1:4)+i)%9===0?'Walk-in':'Available';
  }
  function tier(state,v,d,i){
    if(state.reopened[slotKey(v,d,i)])return 'Reopened slot';
    const dow=new Date(d+'T12:00:00Z').getUTCDay();
    return i===1&&[5,6,0].includes(dow)?'Sample peak date':'Off-peak';
  }
  function quote(v,guests,extras,menu,kind){
    const plate=v.rate+(menu==='Celebration menu'?250:0),food=plate*guests,base=food+v.setup;
    const chosen=vendors.filter(x=>extras.includes(x.id));
    const addons=chosen.reduce((n,x)=>n+x.price,0),total=base+addons;
    const fee=Math.round(base*(kind==='Sample peak date'?.03:kind==='Reopened slot'?.08:.10)),addonFee=Math.round(addons*.12);
    const share=kind==='Sample peak date'?Math.round(addons*.02):0;
    return {plate,food,base,addons,total,token:Math.round(total*v.advance),venuePayout:base-fee+share,vendorPayout:addons-addonFee,earnings:fee+addonFee-share,fee,addonFee,share};
  }
  async function change(action){
    const commit=()=>{const data=read();const result=action(data);localStorage.setItem(key,JSON.stringify(data));return result;};
    return navigator.locks?.request?navigator.locks.request(key,commit):commit();
  }
  function reserve(s,form){
    const v=venues.find(x=>x.id===form.venue);
    if(!v||!Number.isInteger(form.guests)||form.guests<1||form.guests>v.cap||!/^\d{4}-\d\d-\d\d$/.test(form.day)||form.day<today()||![0,1].includes(form.shift))throw Error('Check the event date, shift and guest count.');
    if(status(s,v.id,form.day,form.shift)!=='Available')throw Error('That shift is already reserved. Choose another shift or join its waitlist.');
    const kind=tier(s,v.id,form.day,form.shift),q=quote(v,form.guests,form.extras,form.menu,kind);
    const row={...form,id:'US-'+crypto.randomUUID().slice(0,8).toUpperCase(),status:'On hold',expires:Date.now()+15*60000,kind,q};
    s.events.unshift(row);return row;
  }
  function transition(s,id,action){
    const b=s.events.find(x=>x.id===id);if(!b)throw Error('Booking could not be found.');
    if(b.status==='On hold'&&b.expires<=Date.now())throw Error('This hold expired. Open the venue to reserve an available shift.');
    const steps={token:['On hold','Token held'],confirm:['Token held','Confirmed'],settle:['Confirmed','Settled']};
    if(action==='cancel'){
      if(!['On hold','Token held','Confirmed'].includes(b.status))throw Error('This booking is already closed.');
      b.refund=b.status==='On hold'?0:b.q.token;b.status='Cancelled';s.reopened[slotKey(b.venue,b.day,b.shift)]=true;return b;
    }
    const step=steps[action];if(!step||b.status!==step[0])throw Error('This booking has changed. Reopen it for the latest status.');
    b.status=step[1];return b;
  }
  return {venues,vendors,shifts,money,today,fmt,addDays,read,change,status,tier,quote,slotKey,reserve,transition};
})();
