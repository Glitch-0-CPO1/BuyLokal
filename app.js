/* BuyLokal app: hash routing, shared page shell and event handling. */

// Returns true when the phone layout is active.
const isMobile=()=>typeof matchMedia==='function'&&matchMedia('(max-width:640px)').matches;

// Returns the navigation items for the current user.
function navItems(m){
 if(!m)return[['','Home'],['login','Sign in'],['register','Join']];
 if(m.role==='farmer')return[['listings','Listings'],['market','Market'],['add','Add'],['inbox','Inbox'],['messages','Messages'+(chatUnread()?` (${chatUnread()})`:'')],['notifications','Alerts'],['profile','Profile']];
 return[['browse','Browse'],['favorites','Saved'],['inquiries','Inquiries'],['messages','Messages'+(chatUnread()?` (${chatUnread()})`:'')],['notifications','Alerts'],['profile','Profile']];
}

// Returns true when a navigation item matches the current page.
const navOn=(k,r)=>k===r||(k==='browse'&&r==='crop')||(!k&&!r);

// Counts active filter values from an object.
function filterCount(obj){return Object.values(obj).filter(v=>String(v||'').trim()).length}

// Builds the short active-filter summary text.
function filterSummary(n){return n?n+' filter'+(n===1?'':'s')+' on':'No filters on'}

// Opens or closes a filter panel and updates its button text.
function setFilterPanel(open,id){
  const panelId=id||'filterPanel';
  const p=document.getElementById(panelId);
  const b=typeof document.querySelector==='function'?document.querySelector(`[aria-controls="${panelId}"]`):document.getElementById(panelId==='marketFilterPanel'?'marketFilterToggle':'filterToggle');
  if(!p||!b)return;
  p.hidden=!open;
  if(typeof b.setAttribute==='function')b.setAttribute('aria-expanded',String(open));
  const label=b.querySelector&&b.querySelector('.filter-toggle-text');
  if(label)label.textContent=open?'Hide filters':'Show filters';
  else if(typeof b.textContent==='string')b.textContent=open?'Hide filters':'Show filters';
}

// Applies the starting filter-panel state for all filter panels.
function syncFilterPanel(){
  if(typeof document.querySelectorAll!=='function')return setFilterPanel(!isMobile(),'filterPanel');
  document.querySelectorAll('[data-filter-panel]').forEach(p=>setFilterPanel(!isMobile(),p.id));
}


// Rebuilds the page from the current hash route.
function render(){
 const [,r,id]=(location.hash.slice(1)||'/').split('/');const m=me();
 const pub=['login','register','forgot'];
 const guest=['','home','crop'];
 if(!m&&!pub.includes(r)&&!guest.includes(r))return go('/');
 if(m&&(!r||pub.includes(r)||r==='home'))return go(m.role==='farmer'?'/listings':'/browse');
   const fv={browse:'buyer',crop:'buyer',inquiries:'buyer',favorites:'buyer',listings:'farmer',market:'farmer',add:'farmer',edit:'farmer',inbox:'farmer'};
 if(m&&fv[r]&&fv[r]!==m.role&&r!=='crop')return go('/profile');
 const v=r==='add'?V.form():r==='edit'?V.form(id):V[r]?V[r](id):(m?V.browse():V.home());
   const alertCount=unreadCount(),items=navItems(m);
   const nav=items.map(([k,t])=>`<a href="#/${k}" class="${navOn(k,r)?'on':''}">${t}${k==='notifications'&&alertCount?` (${alertCount})`:''}</a>`).join('');
   const badgeKey=m?(m.role==='farmer'?'inbox':'notifications'):'';
   const bottomItems=items.filter(([k])=>!(m&&m.role==='farmer'&&k==='notifications'));
   const bottomNav=bottomItems.map(([k,t])=>`<a href="#/${k}" class="${navOn(k,r)?'on':''}" aria-label="${t}">${t}${k===badgeKey&&alertCount?`<span class="alert-count">${alertCount}</span>`:''}</a>`).join('');
  $app.innerHTML=`<header><a class="brand" href="#/">BuyLokal</a><nav aria-label="Main navigation">${nav}</nav>${m?`<div class="who"><span class="badge">${esc(m.role)}</span><button class="btn alt sm" data-act="logout">Log out</button></div>`:''}</header>
  <main>${v.back&&r!=='crop'?'<a class="back" href="javascript:history.back()">← Back</a>':''}${v.body}</main>
  <footer><p class="footer-links"><a href="about.html">About</a> · <a href="how-it-works.html">How it works</a> · <a href="contact.html">Contact</a></p>BuyLokal is a prototype for Mindanao farmers and local buyers. Prices are farmer asking prices, not market quotes. No payments or deliveries.</footer>
  <nav class="bottom-nav" aria-label="Quick navigation">${bottomNav}</nav>
  <div id="toast" class="toast" role="status" aria-live="polite" hidden></div>`;
   paintToast();
   syncFilterPanel();
   window.scrollTo(0,0);

}
const $app=document.getElementById('app');
addEventListener('hashchange',render);
addEventListener('resize',syncFilterPanel);

// Changes the hash to open another page.
const go=p=>{location.hash=p};

let note=null,toastTimer=0;

// Shows a small message on the page instead of a popup.
function toast(msg,type='ok'){note={msg,type};paintToast()}

// Paints the current message into the toast area.
function paintToast(){
 const t=document.getElementById('toast');if(!t)return;
 if(!note){t.hidden=true;return}
 t.className='toast '+note.type;t.textContent=note.msg;t.hidden=false;
 clearTimeout(toastTimer);
 toastTimer=setTimeout(()=>{t.hidden=true;note=null},3500);
}

// Counts unread notifications for the signed-in user.
function unreadCount(){
  return myAlerts().length;
}

// Returns a coloured status label.
const badge=s=>`<span class="badge ${esc(s)}">${esc(s)}</span>`;

// Builds a simple empty-state card.
const empty=(t,d,b)=>`<div class="card center"><b>${t}</b><p class="mu">${d}</p>${b||''}</div>`;

// Returns the normalized crop name from a listing form.
function formCrop(f){return cropName(f.crop?f.crop.value:'',f.riceVariety?f.riceVariety.value:'')}

// Updates the live preview under the inquiry message box.
function updateMsgPreview(f){
 const box=document.getElementById('msgPreview');if(!box)return;
 const id=f.querySelector('[name="lid"]')?f.querySelector('[name="lid"]').value:'';
 const l=LS().find(x=>x.id===id);if(!l)return;
 const text=f.msg.value.trim()||aiMsg(l,f.kg.value,f.price.value,f.pickup.value);
 box.innerHTML='<b>Message preview</b><br>'+esc(text);
}

// Refreshes market cards, chart and suggestion after a filter change.
function updateMarketPanels(){
  const rows=marketRows(),list=document.getElementById('marketList'),chart=document.getElementById('marketChart'),sug=document.getElementById('marketSuggest'),sum=document.getElementById('marketFilterSummary');
  if(list)list.innerHTML=marketCards(rows);
  if(chart)chart.innerHTML=marketChart(rows);
  if(sug)sug.innerHTML=marketSuggestion(rows);
  if(sum)sum.textContent=filterSummary(filterCount(MF));
}


// Saves the signed-in user and opens their home page.
const login=u=>{const x=fillUser(u);S('me',x);go(x.role==='farmer'?'/listings':'/browse')};

// Shrinks a chosen photo so it can fit in localStorage.
function readPhoto(file,done){
 if(!file)return;
 const reader=new FileReader();
 reader.onload=()=>{
  const img=new Image();
  img.onload=()=>{
   const max=800,scale=Math.min(1,max/Math.max(img.width,img.height));
   const c=document.createElement('canvas');
   c.width=Math.round(img.width*scale);c.height=Math.round(img.height*scale);
   c.getContext('2d').drawImage(img,0,0,c.width,c.height);
   done(c.toDataURL('image/jpeg',0.7));
  };
  img.onerror=()=>done('');
  img.src=reader.result;
 };
 reader.onerror=()=>done('');
  reader.readAsDataURL(file);
}

// Shows validation messages under the matching form fields.
function showErrors(errors,form){
 form.querySelectorAll('.err').forEach(e=>{e.textContent=errors[e.dataset.err]||''});
}

// Checks profile form values and returns error messages.
function validateProfile(d,f){
 const e={};
 if(!d.name.trim())e.name='Please enter your full name.';
 if(!/^09\d{2}\s?\d{3}\s?\d{4}$/.test(d.phone.trim()))e.phone='Use the format 09XX XXX XXXX (11 digits).';
 if(d.bio.length>150)e.bio='Please keep the bio to 150 characters or fewer.';
 if(!d.loc)e.loc='Please choose a province.';
 if(!d.city.trim())e.city='Please enter your city or municipality.';
 if(!d.barangay.trim())e.barangay='Please enter your barangay.';
 const cropName=f.querySelector('[name="buyCrops"]')?'buyCrops':'growCrops';
 if(!f.querySelector(`[name="${cropName}"]:checked`))e.form='Please choose at least one crop.';
 if(f.querySelector('[name="buyerType"]')){
  if(!d.pickupAddress.trim())e.pickupAddress='Please enter a pickup address.';
  if(!d.usualQty.trim())e.usualQty='Please enter your usual quantity.';
  if(d.buyerType!=='Household'&&!d.business.trim())e.form='Please enter your business name.';
 }
 if(f.querySelector('[name="farmName"]')){
  if(!d.farmName.trim())e.farmName='Please enter your farm name.';
  if(!d.farmMunicipality.trim())e.farmMunicipality='Please enter the farm municipality.';
  if(!d.farmSize||+d.farmSize<=0)e.farmSize='Please enter a farm size above zero.';
  if(!d.yearsFarming||+d.yearsFarming<0)e.yearsFarming='Please enter your years of experience.';
  if(d.farmPickup==='Yes'&&!d.pickupDays.trim())e.pickupDays='Please enter your pickup days.';
 }
 return e;
}

// Handles clicks on buttons and cards.
document.addEventListener('click',e=>{
 const a=e.target.closest('[data-act]');
 if(a){
  const [k,p]=a.dataset.act.split(':');const f=a.closest('form');
  if(k==='demo')login(U().find(u=>u.id===p));
  if(k==='guest')login({id:'guest',name:'Guest',role:'buyer',loc:'Mindanao',guest:1});
  if(k==='logout'&&confirm('Log out of BuyLokal?')){localStorage.removeItem('bl_me');go('/login');render();toast('You are logged out.')}
  if(k==='reset'&&confirm('Reset all demo data?')){Object.keys(localStorage).filter(x=>x.startsWith('bl_')).forEach(x=>localStorage.removeItem(x));location.hash='/login';location.reload()}
  if(k==='cycle'){const o=['available','reserved','sold'];S('listings',LS().map(x=>x.id===p?{...x,status:o[(o.indexOf(x.status)+1)%3]}:x));render();toast('Listing status updated.')}
  if(k==='del'&&confirm('Delete this listing?')){S('listings',LS().filter(x=>x.id!==p));render();toast('Listing deleted.')}
  if(k==='accept'||k==='decline'){S('inq',IQ().map(q=>q.id===p?{...q,status:k==='accept'?'accepted':'declined',unreadFarmer:false,unreadBuyer:true}:q));render();toast(k==='accept'?'Inquiry accepted. The buyer has been notified.':'Inquiry declined. The buyer has been notified.')}
  if(k==='read'){S('inq',IQ().map(q=>q.id===p?{...q,unreadFarmer:false,unreadBuyer:false}:q));render()}
  if(k==='readAll'){S('inq',IQ().map(q=>me().role==='farmer'?(q.farmerId===me().id?{...q,unreadFarmer:false}:q):(q.buyerId===me().id?{...q,unreadBuyer:false}:q)));render();toast('All notifications marked as read.')}
  if(k==='fav'){if(!me()){toast('Sign in to save crops.','bad');return go('/login')}
   const list=FAV(),on=list.includes(p);SFAV(on?list.filter(id=>id!==p):[...list,p]);render();toast(on?'Removed from favorites.':'Saved to favorites.')}
     if(k==='clearFilters'){F={q:'',cat:'',loc:'',sort:'',variety:''};render();toast('Filters cleared.')}
   if(k==='toggleFilters'){const id=a.getAttribute('aria-controls')||'filterPanel';const p=document.getElementById(id);if(p)setFilterPanel(p.hidden,id)}

     if(k==='listingTab'){LF.status=p;render()}
     if(k==='inquiryTab'){IF.status=p;render()}
     if(k==='buyerInquiryTab'){IB.status=p;render()}

    if(k==='deleteInquiry'&&confirm('Remove this inquiry from your list? The other person will still see their copy.')){if(hideInquiry(p)){render();toast('Inquiry removed')}}
    if(k==='clearFinished'){const n=myInquiries().filter(isFinished).length;
     if(n&&confirm(`Hide ${n} finished ${n===1?'inquiry':'inquiries'} from your list? The other person will still see their copy.`)){const removed=clearFinishedInquiries();render();toast(`${removed} finished ${removed===1?'inquiry':'inquiries'} removed`)}}
    if(k==='deleteAlert'&&hideAlert(p)){render();toast('Alert removed')}
    if(k==='clearAllAlerts'&&confirm('Clear all alerts? The other person will still see their copy.')){const n=clearAlerts();render();toast(`${n} ${n===1?'alert':'alerts'} removed`)}

    if(k==='clearMarketFilters'){MF={q:'',cat:'',loc:'',variety:'',sort:''};render();toast('Market filters cleared.')}
   if(k==='price'){const x=LS().find(y=>y.id===p);if(!x)return;const v=prompt('New asking price per kg (₱)',x.price);if(v===null)return;const n=+v;if(!n||n<=0)return toast('Please enter a price above zero.','bad');S('listings',LS().map(y=>y.id===p?{...y,price:n}:y));render();toast('Price updated.')}
  if(k==='clearPhoto'){f.photo.value='';document.getElementById('photoPreview').innerHTML=photoHTML('');document.getElementById('photoInput').value='';toast('Photo removed.')}
  if(k==='clearAvatar'){f.photo.value='';document.getElementById('avatarPreview').innerHTML=avatarHTML({name:me().name,photo:''},'large');document.getElementById('avatarInput').value='';toast('Photo removed.')}
  if(k==='deleteAsk'){document.getElementById('deleteBox').hidden=false}
  if(k==='deleteCancel'){document.getElementById('deleteBox').hidden=true}
  if(k==='deleteMe'){const id=me().id;S('users',U().filter(u=>u.id!==id));localStorage.removeItem('bl_me');localStorage.removeItem('bl_favs_'+id);go('/');render();toast('Your account has been deleted.')}
    if(k==='aiMsg'){const l=LS().find(x=>x.id===p);f.msg.value=aiMsg(l,f.kg.value,f.price.value,f.pickup.value);updateMsgPreview(f);toast('Message suggestion added.')}
   if(k==='aiDesc'){f.notes.value=aiDesc({crop:formCrop(f)||'Fresh crop',qty:f.qty.value,unit:'kg',price:f.price.value,loc:f.loc.value,date:f.date.value});toast('Description suggestion added.')}
   if(k==='aiPrice'){const o=document.getElementById('aiOut');o.hidden=false;o.innerHTML=aiPrice(formCrop(f)||'this crop',+f.price.value,p);toast('Price check added below.')}
  return;
 }
 const g=e.target.closest('[data-go]');if(g)go(g.dataset.go);
});

// Updates the browse list when a filter changes.
document.addEventListener('input',e=>{
 const m=e.target.closest('[data-mf]');
 if(m){MF[m.dataset.mf]=m.value;updateMarketPanels();return}
  const t=e.target.closest('[data-f]');
  if(t){F[t.dataset.f]=t.value;document.getElementById('list').innerHTML=cards();const sum=document.getElementById('filterSummary');if(sum)sum.textContent=filterSummary(filterCount(F));return}

 const f=e.target.closest('form[data-form="inquiry"]');
 if(f&&['kg','price','pickup','buyerType','business','usualQty','buyCropsText','msg'].includes(e.target.name))updateMsgPreview(f);
});

// Handles photo uploads, profile toggles and conditional fields.
document.addEventListener('change',e=>{
  const t=e.target;
  if(t.dataset.mf){MF[t.dataset.mf]=t.value;updateMarketPanels();return}
  if(t.dataset.f){F[t.dataset.f]=t.value;document.getElementById('list').innerHTML=cards();const sum=document.getElementById('filterSummary');if(sum)sum.textContent=filterSummary(filterCount(F));return}

 if(t.id==='photoInput'||t.id==='avatarInput'){
  const f=t.closest('form');
  readPhoto(t.files[0],url=>{
   f.photo.value=url;
   if(t.id==='photoInput')document.getElementById('photoPreview').innerHTML=photoHTML(url,f.crop.value);
   else document.getElementById('avatarPreview').innerHTML=avatarHTML({name:me().name,photo:url},'large');
  });
  return;
 }
  if(t.id==='cropName'){document.getElementById('riceBox').hidden=t.value.trim().toLowerCase()!=='rice';return}
   if(t.id==='inqBuyerType'){document.getElementById('inqBusinessBox').hidden=t.value==='Household';updateMsgPreview(t.closest('form'));return}
  if(t.id==='buyerType'){document.getElementById('businessBox').hidden=t.value==='Household';return}
 if(t.id==='farmPickup'){document.getElementById('pickupBox').hidden=t.value!=='Yes';return}
 if(t.dataset.notify){const u=fillUser(me());u[t.dataset.notify==='inquiry'?'notifyInquiry':'notifyListing']=t.checked;saveUser(u);toast('Notification preference saved.');return}
});

// Lets keyboard users open crop cards with Enter.
document.addEventListener('keydown',e=>{
 if(e.key!=='Enter'||e.target.closest('button'))return;
 const c=e.target.closest('[data-go]');if(c){e.preventDefault();go(c.dataset.go)}
});

// Saves form data to localStorage.
document.addEventListener('submit',e=>{
 e.preventDefault();const f=e.target,d=Object.fromEntries(new FormData(f)),k=f.dataset.form;
  if(k==='login'){const u=U().find(x=>x.email===d.email.trim().toLowerCase()&&x.pw===d.pw);u?login(u):toast('Email or password is incorrect.','bad')}
  if(k==='forgot'){const u=U().find(x=>x.email===d.email.trim().toLowerCase());if(!u)return toast('No demo account uses that email.','bad');
   const out=document.getElementById('forgotOut');out.hidden=false;out.innerHTML=`Demo account found for <b>${esc(u.name)}</b>. Password: <b>${esc(u.pw)}</b>. No email was sent.`;toast('Demo password shown below.')}
  if(k==='register'){if(U().some(x=>x.email===d.email.trim().toLowerCase()))return toast('That email is already registered.','bad');
   const u=fillUser({id:'u'+Date.now(),name:d.name.trim(),email:d.email.trim().toLowerCase(),pw:d.pw,role:d.role,loc:d.loc});S('users',[...U(),u]);login(u);toast('Account created. Welcome to BuyLokal!')}
  if(k==='profile'){
   const errors=validateProfile(d,f);
   if(Object.keys(errors).length){showErrors(errors,f);toast('Please check the highlighted fields.','bad');return}
   const old=fillUser(me()),checked=name=>[...f.querySelectorAll(`[name="${name}"]:checked`)].map(x=>x.value);
   const u=fillUser({...old,name:d.name.trim(),email:old.email,pw:old.pw,role:old.role,loc:d.loc,
    phone:d.phone.trim(),city:d.city.trim(),barangay:d.barangay.trim(),street:d.street.trim(),
    bio:d.bio.trim(),contact:d.contact,photo:d.photo||'',
    buyerType:d.buyerType||'Household',business:d.business||'',pickupAddress:d.pickupAddress||'',
    buyCrops:checked('buyCrops'),usualQty:d.usualQty||'',
    farmName:d.farmName||'',farmBarangay:d.farmBarangay||'',farmMunicipality:d.farmMunicipality||'',
    growCrops:checked('growCrops'),farmSize:d.farmSize||'',yearsFarming:d.yearsFarming||'',
    farmPickup:d.farmPickup||'No',pickupDays:d.pickupDays||'',pickupHours:d.pickupHours||''});
   saveUser(u);go('/profile');toast('Profile updated');
  }
  if(k==='password'){
   const u=fillUser(me()),err=f.querySelector('[data-err="password"]');
   if(d.current!==u.pw){err.textContent='Current password is incorrect.';return}
   if(d.newPw.length<6){err.textContent='New password must be at least 6 characters.';return}
   if(d.newPw!==d.confirmPw){err.textContent='New passwords do not match.';return}
   u.pw=d.newPw;saveUser(u);f.reset();err.textContent='';toast('Password changed.');
  }
   if(k==='listing'){
    if((d.lat&&!d.lng)||(!d.lat&&d.lng))return toast('Fill in both latitude and longitude, or leave both blank.','bad');
    if((d.lat&&isNaN(+d.lat))||(d.lng&&isNaN(+d.lng)))return toast('Latitude and longitude must be numbers.','bad');
    const x={crop:formCrop(f),cat:d.cat,qty:+d.qty,unit:'kg',price:+d.price,date:d.date,loc:d.loc,notes:d.notes.trim(),photo:d.photo||'',farmerId:me().id,pickupAddress:d.pickupAddress.trim(),pickupDays:d.pickupDays.trim(),pickupHours:d.pickupHours.trim(),lat:d.lat.trim(),lng:d.lng.trim()};
    S('listings',d.id?LS().map(l=>l.id===d.id?{...l,...x}:l):[...LS(),{...x,id:'l'+Date.now(),status:'available'}]);go('/listings');toast(d.id?'Changes saved.':'Listing published! Your harvest is now on the board.')}
  if(k==='inquiry'){if(me().guest){toast('Create an account to send an inquiry.','bad');return go('/register')}
    const l=LS().find(x=>x.id===d.lid),snapshot={buyerType:d.buyerType||'',business:d.business||'',usualQty:d.usualQty||'',buyCropsText:d.buyCropsText||''};
    S('inq',[...IQ(),{id:'q'+Date.now(),lid:d.lid,buyerId:me().id,farmerId:l.farmerId,kg:+d.kg,price:+d.price,msg:d.msg.trim(),pickup:d.pickup||'',snapshot,status:'pending',date:today(),unreadFarmer:true,unreadBuyer:false}]);
   toast('Inquiry sent. The farmer can now review it.');go('/inquiries')}
});
render();
