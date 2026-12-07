/* BuyLokal data: demo records saved in this browser with localStorage. */

// Reads a saved value from localStorage, or returns a default.
const L=(k,d)=>{try{return JSON.parse(localStorage.getItem('bl_'+k))??d}catch{return d}};

// Saves a value to localStorage under a BuyLokal key.
const S=(k,v)=>localStorage.setItem('bl_'+k,JSON.stringify(v));

// Escapes text before it is placed into HTML.
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

// Formats a number as Philippine pesos.
const peso=n=>'₱'+Number(n).toLocaleString();

const PROV=['Agusan del Norte','Agusan del Sur','Basilan','Bukidnon','Camiguin','Cotabato','Davao de Oro','Davao del Norte','Davao del Sur','Davao Occidental','Davao Oriental','Dinagat Islands','Lanao del Norte','Lanao del Sur','Maguindanao del Norte','Maguindanao del Sur','Misamis Occidental','Misamis Oriental','Sarangani','South Cotabato','Sultan Kudarat','Sulu','Surigao del Norte','Surigao del Sur','Tawi-Tawi','Zamboanga del Norte','Zamboanga del Sur','Zamboanga Sibugay'];
const CATS=['Vegetables','Fruits','Grains','Root crops','Others'];
const CROP_BASES=['Tomatoes','Cabbage','Lakatan banana','Pineapple','Cacao beans','Corn','Sweet potato','Rice'];
const CROPS=['Tomatoes','Cabbage','Lakatan banana','Pineapple','Cacao beans','Corn','Sweet potato','Rice (White)','Rice (Brown)','Rice (Glutinous)'];
const RICE_VARIETIES=['White','Brown','Glutinous'];
const CONTACTS=['Phone call','Text message','Email'];
const BUYER_TYPES=['Household','Store or Restaurant','Business'];

// Returns today's date as YYYY-MM-DD.
const today=()=>new Date().toISOString().slice(0,10);

// Builds option tags from a list of strings.
const opts=(a,sel)=>a.map(x=>`<option ${x===sel?'selected':''}>${esc(x)}</option>`).join('');

// Returns the rice variety stored inside a crop name.
function riceVariety(crop){
 const m=String(crop||'').match(/^Rice\s*\(([^)]+)\)$/i);
 return m?m[1]:'';
}

// Returns the plain crop name without a rice variety.
const baseCrop=crop=>riceVariety(crop)?'Rice':String(crop||'').trim();

// Builds the saved crop name from a crop choice and rice variety.
function cropName(crop,variety){
 const base=String(crop||'').trim();
 if(base.toLowerCase()!=='rice')return base;
 const v=String(variety||'').trim();
 return v?`Rice (${v})`:'Rice';
}

// Returns a lowercase crop name for exact comparisons.
const cropKey=crop=>String(crop||'').trim().toLowerCase();

// Compares two crop names using the same exact wording.
const sameCrop=(a,b)=>cropKey(a)===cropKey(b);

// Returns sample pickup details for each demo farmer.
function pickupFor(fid){
 const rows={
  u1:{pickupAddress:'Santos Family Farm, Purok 2, Maharlika Road, Mati, Davao Oriental',pickupDays:'Monday to Saturday',pickupHours:'7:00 AM - 4:00 PM',lat:'6.9576',lng:'126.2472'},
  u3:{pickupAddress:'Hao Highland Farm, Purok 1, Sayre Road, Malaybalay, Bukidnon',pickupDays:'Tuesday to Sunday',pickupHours:'6:00 AM - 5:00 PM',lat:'7.1907',lng:'125.0846'},
  u4:{pickupAddress:'Gonzales Crop Farm, Purok 4, Quezon Avenue, Kidapawan, Cotabato',pickupDays:'By appointment',pickupHours:'8:00 AM - 3:00 PM',lat:'7.0088',lng:'125.0905'}};
 return rows[fid]||{pickupAddress:'',pickupDays:'',pickupHours:'',lat:'',lng:''};
}

// Fills the browser with demo users, listings and one inquiry.
function seed(){
 if(L('seeded'))return;
 S('users',[
  {id:'u1',name:'Maria Santos',email:'maria@example.com',pw:'demo123',role:'farmer',loc:'Davao Oriental',demo:1,
   phone:'0917 555 0123',city:'Mati',barangay:'Barangay 4',street:'Purok 2, Maharlika Road',bio:'Demo account: small-scale tomato and cacao farmer in Davao Oriental.',contact:'Text message',
   farmName:'Santos Family Farm',farmBarangay:'Barangay 4',farmMunicipality:'Mati',growCrops:['Tomatoes','Cacao beans','Sweet potato','Rice (Brown)'],farmSize:'2',yearsFarming:'8',farmPickup:'Yes',pickupDays:'Monday to Saturday',pickupHours:'7:00 AM - 4:00 PM'},
  {id:'u2',name:'Osten Verano',email:'osten@example.com',pw:'demo123',role:'buyer',loc:'Davao del Sur',demo:1,
   phone:'0918 555 0456',city:'Digos',barangay:'Barangay 1',street:'Purok 3, Rizal Street',bio:'Demo account: household buyer who cooks for a small catering group.',contact:'Text message',
   buyerType:'Household',business:'',pickupAddress:'Same as home address',buyCrops:['Tomatoes','Cabbage','Pineapple'],usualQty:'5 to 10 kg weekly'},
  {id:'u3',name:'G. Hao',email:'hao@example.com',pw:'demo123',role:'farmer',loc:'Bukidnon',demo:1,
   phone:'0920 555 0789',city:'Malaybalay',barangay:'Barangay 5',street:'Purok 1, Sayre Road',bio:'Demo account: highland vegetable farmer.',contact:'Phone call',
   farmName:'Hao Highland Farm',farmBarangay:'Barangay 5',farmMunicipality:'Malaybalay',growCrops:['Tomatoes','Cabbage','Pineapple'],farmSize:'3',yearsFarming:'12',farmPickup:'Yes',pickupDays:'Tuesday to Sunday',pickupHours:'6:00 AM - 5:00 PM'},
  {id:'u4',name:'J. Gonzales',email:'jg@example.com',pw:'demo123',role:'farmer',loc:'Cotabato',demo:1,
   phone:'0922 555 0345',city:'Kidapawan',barangay:'Barangay 2',street:'Purok 4, Quezon Avenue',bio:'Demo account: corn and banana grower.',contact:'Text message',
   farmName:'Gonzales Crop Farm',farmBarangay:'Barangay 2',farmMunicipality:'Kidapawan',growCrops:['Corn','Lakatan banana','Tomatoes','Rice (White)'],farmSize:'5',yearsFarming:'15',farmPickup:'No',pickupDays:'',pickupHours:''},
  {id:'u5',name:'Jose Cruz',email:'jose@example.com',pw:'demo123',role:'buyer',loc:'Davao del Sur',demo:1,
   phone:'0930 555 0678',city:'Davao City',barangay:'Barangay 10',street:'Purok 2, Magsaysay Avenue',bio:'Demo account: restaurant buyer looking for local produce.',contact:'Phone call',
   buyerType:'Store or Restaurant',business:'Cruz Kitchen',pickupAddress:'Cruz Kitchen, Magsaysay Avenue, Davao City',buyCrops:['Tomatoes','Cabbage','Corn'],usualQty:'20 to 30 kg weekly'}]);
  // Creates one listing object with pickup details.
  const l=(id,crop,cat,qty,price,loc,fid,notes,demo)=>({id,crop,cat,qty,unit:'kg',price,loc,farmerId:fid,date:today(),notes,status:'available',...pickupFor(fid),...(demo?{demo:1}:{})});
 S('listings',[
  l('l1','Tomatoes','Vegetables',120,45,'Davao Oriental','u1','Ripe tomatoes. Pickup at the farm.'),
  l('l2','Tomatoes','Vegetables',90,42,'Bukidnon','u3','Fresh highland tomatoes.'),
  l('l3','Tomatoes','Vegetables',75,48,'Cotabato','u4','Good for retail and cooking.'),
  l('l4','Cabbage','Vegetables',200,32,'Bukidnon','u3','Firm heads, bulk available.'),
  l('l5','Lakatan banana','Fruits',300,38,'Davao de Oro','u4','Harvested this week.'),
  l('l6','Pineapple','Fruits',150,28,'Bukidnon','u3','Sweet, medium size.'),
  l('l7','Cacao beans','Others',80,120,'Davao Oriental','u1','Fermented and sun-dried.'),
   l('l8','Corn','Grains',500,22,'Cotabato','u4','Yellow corn, dried.'),
   l('l9','Sweet potato','Root crops',100,30,'Davao del Sur','u1','Clean, sorted.'),
   l('l10','Rice (White)','Grains',400,29,'Davao del Sur','u4','Demo data: white rice, freshly milled.',1),
   l('l11','Rice (Brown)','Grains',180,36,'Davao Oriental','u1','Demo data: brown rice, sun-dried.',1)]);
  S('inq',[{id:'q1',lid:'l1',buyerId:'u5',farmerId:'u1',kg:40,price:43,msg:'I would like 40 kg. Is farm pickup available?',pickup:'Cruz Kitchen, Magsaysay Avenue, Davao City',snapshot:{buyerType:'Store or Restaurant',business:'Cruz Kitchen',usualQty:'20 to 30 kg weekly',buyCropsText:'Tomatoes, Cabbage, Corn'},status:'pending',date:today(),unreadFarmer:true,unreadBuyer:false}]);

 S('seeded',1);
}
// Runs the one-time seed when the app starts.
seed();

// Returns all registered users.
const U=()=>L('users',[]);
// Returns all crop listings with missing fields filled in.
const LS=()=>L('listings',[]).map(fillListing);
// Returns all inquiries.
const IQ=()=>L('inq',[]);
// Returns the signed-in user, if any.
const me=()=>L('me',null);
// Looks up a user's display name by id.
const uname=id=>(U().find(u=>u.id===id)||{}).name||'Unknown';

// Returns the user ids that hid an inquiry from their list.
const deletedBy=q=>Array.isArray(q&&q.deletedBy)?q.deletedBy:[];
// Returns the user ids that hid an inquiry from their alerts.
const alertHiddenBy=q=>Array.isArray(q&&q.hiddenAlertBy)?q.hiddenAlertBy:[];
// Returns true when an inquiry uses a finished status.
const isFinished=q=>['accepted','declined','completed'].includes(String((q&&q.status)||'').toLowerCase());
// Returns true when a user hid an inquiry from their list.
const isInquiryHidden=(q,uid)=>deletedBy(q).includes(uid);
// Returns true when a user hid an inquiry or its alert.
const isAlertHidden=(q,uid)=>alertHiddenBy(q).includes(uid)||isInquiryHidden(q,uid);

// Returns the current user's inquiries that they have not hidden.
function myInquiries(){
 const m=me();if(!m)return[];
 return IQ().filter(q=>m.role==='farmer'?q.farmerId===m.id:q.buyerId===m.id).filter(q=>!isInquiryHidden(q,m.id));
}

// Hides one finished inquiry for the current user and returns true when changed.
function hideInquiry(id){
 const m=me(),q=IQ().find(x=>x.id===id);
 if(!m||!q||!isFinished(q)||isInquiryHidden(q,m.id))return false;
 S('inq',IQ().map(x=>x.id===id?{...x,deletedBy:[...new Set([...deletedBy(x),m.id])]}:x));
 return true;
}

// Hides all finished inquiries for the current user and returns the count.
function clearFinishedInquiries(){
 const m=me(),rows=myInquiries().filter(isFinished);
 if(!m||!rows.length)return 0;
 const ids=rows.map(q=>q.id);
 S('inq',IQ().map(q=>ids.includes(q.id)?{...q,deletedBy:[...new Set([...deletedBy(q),m.id])]}:q));
 return rows.length;
}

// Returns the current user's unread alerts that they have not hidden.
function myAlerts(){
 const m=me();if(!m)return[];
 return IQ().filter(q=>m.role==='farmer'?q.farmerId===m.id&&q.unreadFarmer:q.buyerId===m.id&&q.unreadBuyer).filter(q=>!isAlertHidden(q,m.id));
}

// Hides one alert for the current user and returns true when changed.
function hideAlert(id){
 const m=me(),q=IQ().find(x=>x.id===id);
 if(!m||!q||isAlertHidden(q,m.id))return false;
 S('inq',IQ().map(x=>x.id===id?{...x,hiddenAlertBy:[...new Set([...alertHiddenBy(x),m.id])]}:x));
 return true;
}

// Hides all current alerts for the current user and returns the count.
function clearAlerts(){
 const m=me(),rows=myAlerts();
 if(!m||!rows.length)return 0;
 const ids=rows.map(q=>q.id);
 S('inq',IQ().map(q=>ids.includes(q.id)?{...q,hiddenAlertBy:[...new Set([...alertHiddenBy(q),m.id])]}:q));
 return rows.length;
}

// Fills missing profile fields with safe empty defaults.
function fillUser(u){
 const x=u||{};
 return{...x,
  name:x.name||'',email:x.email||'',pw:x.pw||'',role:x.role||'buyer',loc:x.loc||'',guest:!!x.guest,
  phone:x.phone||'',city:x.city||'',barangay:x.barangay||'',street:x.street||'',
  bio:x.bio||'',contact:x.contact||'Email',photo:x.photo||'',
  notifyInquiry:x.notifyInquiry!==false,notifyListing:x.notifyListing!==false,
  buyerType:x.buyerType||'Household',business:x.business||'',pickupAddress:x.pickupAddress||'',
  buyCrops:Array.isArray(x.buyCrops)?x.buyCrops:[],usualQty:x.usualQty||'',
  farmName:x.farmName||'',farmBarangay:x.farmBarangay||'',farmMunicipality:x.farmMunicipality||'',
  growCrops:Array.isArray(x.growCrops)?x.growCrops:[],farmSize:x.farmSize||'',
  yearsFarming:x.yearsFarming||'',farmPickup:x.farmPickup||'No',
  pickupDays:x.pickupDays||'',pickupHours:x.pickupHours||''};
}

// Fills missing listing fields with safe empty defaults.
function fillListing(x){
 const l=x||{};
 return{...l,
  crop:l.crop||'Crop',cat:l.cat||'Others',qty:l.qty||'',unit:l.unit||'kg',price:+l.price||0,
  loc:l.loc||'',farmerId:l.farmerId||'',date:l.date||'',notes:l.notes||'',photo:l.photo||'',
  status:l.status||'available',pickupAddress:l.pickupAddress||'',pickupDays:l.pickupDays||'',
  pickupHours:l.pickupHours||'',lat:l.lat||'',lng:l.lng||'',demo:!!l.demo};
}

// Returns a user by id with all profile fields filled.
const userById=id=>fillUser(U().find(u=>u.id===id)||{});

// Returns true when a profile field has a value.
const hasValue=v=>Array.isArray(v)?v.length>0:String(v??'').trim()!=='';

// Lists the profile fields used by the completeness bar.
function profileFields(u){
 const x=fillUser(u);
 const base=[['name','full name'],['phone','phone number'],['loc','province'],['city','city or municipality'],['barangay','barangay'],['bio','short bio']];
 return base.concat(x.role==='farmer'
  ?[['farmName','farm name'],['farmBarangay','farm barangay'],['farmMunicipality','farm municipality'],['growCrops','crops you grow'],['farmSize','farm size'],['yearsFarming','years of experience'],['pickupDays','pickup days']]
  :[['buyerType','buyer type'],['usualQty','usual quantity'],['buyCrops','crops you buy'],['pickupAddress','pickup address']]);
}

// Returns the profile completion percentage.
function profileScore(u){
 const x=fillUser(u),f=profileFields(x);
 return Math.round(f.filter(([k])=>hasValue(x[k])).length/f.length*100);
}

// Lists profile fields that are still empty.
function profileMissing(u){
 const x=fillUser(u);
 return profileFields(x).filter(([k])=>!hasValue(x[k])).map(([,l])=>l);
}

// Saves a user to the users list and the signed-in session.
function saveUser(u){
 const x=fillUser(u),list=U();
 S('users',list.some(v=>v.id===x.id)?list.map(v=>v.id===x.id?x:v):[...list,x]);
 if(me()&&me().id===x.id)S('me',x);
}

// Returns the current buyer's saved crop ids.
const FAV=()=>me()?L('favs_'+me().id,[]):[];

// Saves the current buyer's favorite crop ids.
const SFAV=ids=>S('favs_'+(me()?me().id:'guest'),ids);

// Current search, filter and sort choices.
let F={q:'',cat:'',loc:'',sort:'',variety:''};

// Current farmer listing status tab.
let LF={status:''};

// Current farmer inbox status tab.
let IF={status:''};

// Current buyer inquiries status tab.
let IB={status:''};

// Current farmer Market View filters.
let MF={q:'',cat:'',loc:'',variety:'',sort:''};
