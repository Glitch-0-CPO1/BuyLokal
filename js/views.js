/* BuyLokal views: each function returns the HTML for one page. */

// Makes the short intro block used on sign-in and register pages.
const pitch=(h,p)=>`<div><h2>${h}</h2><p class="mu lead">${p}</p></div>`;

// Returns the local JPG photo file for a crop name.
function photoFor(crop){
  const name=baseCrop(crop||'').toLowerCase();
  if(name.includes('tomato'))return 'images/tomato.jpg';
  if(name.includes('cabbage'))return 'images/cabbage.jpg';
  if(name.includes('banana'))return 'images/banana.jpg';
  if(name.includes('pineapple'))return 'images/pineapple.jpg';
  if(name.includes('cacao'))return 'images/cacao.jpg';
  if(name.includes('corn'))return 'images/corn.jpg';
  if(name.includes('sweet potato'))return 'images/sweet-potato.jpg';
  if(name.includes('rice'))return 'images/rice.jpg';
  return 'images/leaf.jpg';
}

// Shows an uploaded crop photo, or the local JPG for its crop.
const photoHTML=(src,alt='')=>{
  const label=String(alt||'Crop'),picture=src||photoFor(label),fallback=src?'':` onerror="this.onerror=null;this.src='images/leaf.jpg'"`;
  return`<img class="crop-photo" src="${esc(picture)}" alt="${esc(src?label:label+' photo')}" loading="lazy"${fallback}>`;
};

// Builds the HTML for one crop card.
const cropCard=x=>{
 const saved=FAV().includes(x.id);
  return`<div class="card link" role="link" tabindex="0" data-go="/crop/${x.id}">${photoHTML(x.photo,x.crop)}<div class="row"><b>${esc(x.crop)}${x.demo?' <span class="badge">Demo data</span>':''}</b><span><span class="pr">${peso(x.price)}/${esc(x.unit)}</span> <button class="btn alt sm fav ${saved?'on':''}" data-act="fav:${x.id}" aria-label="${saved?'Remove':'Save'} ${esc(x.crop)}">${saved?'Saved':'Save'}</button></span></div>
 <div class="mu">${esc(x.qty)} ${esc(x.unit)} · ${esc(x.loc)} · ${esc(uname(x.farmerId))}</div></div>`;
};

// Returns searchable words for a crop, including rice variety aliases.
const cropWords=x=>{
  const v=riceVariety(x.crop);
  return [x.crop,v,v?`Rice ${v}`:'',v?`${v} Rice`:''].filter(Boolean).join(' ').toLowerCase();
};

// Builds one compare-price row as a listing link or the current listing.
function compareRow(x,currentId,lowest,highest){
  const current=x.id===currentId,name=uname(x.farmerId),tag=current?'div':'a';
  const extra=current?' aria-current="page"':` href="#/crop/${esc(x.id)}" aria-label="Open ${esc(x.crop)} listing from ${esc(name)}"`;
  const note=current?'You are viewing this':lowest?'Lowest':highest?'Highest':'';
  return`<${tag} class="card row ${current?'current':'link'}"${extra}><div><b>${esc(name)}</b><div class="mu">${esc(x.loc)} · ${esc(x.qty)} ${esc(x.unit)}</div></div>
  <div style="text-align:right"><span class="pr">${peso(x.price)}</span>${note?`<div class="mu">${note}</div>`:''}${current?'':`<div class="mu tiny">Open listing →</div>`}</div></${tag}>`;
}

// Builds the text used in Google Maps links from a listing.

function mapQuery(x){
 const l=fillListing(x);
 return [l.pickupAddress,[l.loc,'Mindanao'].filter(Boolean).join(', ')].filter(Boolean).join(', ');
}

// Builds a Google Maps search link for a listing.
const mapSearchURL=x=>'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(mapQuery(x));

// Builds a Google Maps directions link for a listing.
const mapDirectionsURL=x=>'https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(mapQuery(x));

// Builds a Google Maps embed link using coordinates when both are saved.
function mapEmbedURL(x){
 const l=fillListing(x);
 const dest=l.lat&&l.lng?`${l.lat},${l.lng}`:mapQuery(l);
 return 'https://www.google.com/maps?q='+encodeURIComponent(dest)+'&output=embed';
}

// Shows pickup details, map buttons and an embedded map.
function mapHTML(x){
 const l=fillListing(x);
 const sched=[l.pickupDays,l.pickupHours].filter(Boolean).join(' · ');
 return`<div class="card map-card"><h3>Pickup and map</h3>
 <div class="mu"><b>Address or landmark:</b> ${esc(l.pickupAddress||l.loc||'Not provided')}</div>
 <div class="mu"><b>Pickup schedule:</b> ${esc(sched||'Ask the farmer')}</div>
 ${l.lat&&l.lng?`<div class="mu tiny">Coordinates: ${esc(l.lat)}, ${esc(l.lng)}</div>`:''}
 <div class="row map-actions"><a class="btn alt sm" href="${esc(mapDirectionsURL(l))}" target="_blank" rel="noopener">Directions</a><a class="btn alt sm" href="${esc(mapSearchURL(l))}" target="_blank" rel="noopener">Search map</a></div>
 <iframe class="map-frame" src="${esc(mapEmbedURL(l))}" title="Map for ${esc(l.crop)} pickup" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>
 <p class="mu tiny">If the map does not load here, the Directions and Search map buttons still work. Map data comes from Google Maps; no API key is used.</p></div>`;
}

// Builds the filtered crop cards for the browse page.
const cards=()=>{
 const q=F.q.trim().toLowerCase();
 let r=LS().filter(x=>x.status!=='sold'&&(!F.cat||x.cat===F.cat)&&(!F.loc||x.loc===F.loc)&&(!F.variety||riceVariety(x.crop)===F.variety)&&cropWords(x).includes(q));
 if(F.sort==='low')r=[...r].sort((a,b)=>a.price-b.price);
 return r.length?r.map(cropCard).join(''):empty('No crops match your search','Try a different crop, category or province, or clear your filters.','<button class="btn alt" data-act="clearFilters">Clear filters</button>');
};

const V={};

// Shows the public homepage with a hero, guides and featured crops.
V.home=()=>{
 const feat=LS().filter(x=>x.status!=='sold').slice(0,3);
 return{body:`<section class="hero home">
 <div><div class="eyebrow">Grown in Mindanao · bought nearby</div>
 <h2>Fresh from the field, close to your door.</h2>
 <p class="mu lead">BuyLokal is a simple notice board connecting small-scale farmers with households, stores and businesses in their own province. Post a harvest, compare asking prices, and talk to the farmer directly.</p>
 <div class="cta-row"><a class="btn" href="#/register">Join BuyLokal</a><a class="btn alt" href="#/login">Sign in</a></div>
 <p class="mu tiny">A free prototype. No payments or delivery — just conversations.</p></div>
 <div class="hero-art" aria-hidden="true"><div class="sun"></div><div class="hill hill-a"></div><div class="hill hill-b"></div><div class="rows"></div></div>
 </section>
 <section class="section"><div class="section-head"><span class="eyebrow">For farmers</span><h2>From your harvest to a nearby buyer</h2><p class="mu">Your price, your notes, your province.</p></div>
 <div class="steps"><div class="step"><span class="step-no">1</span><b>Post your harvest</b><p class="mu">Add the crop, quantity, asking price and where you are.</p></div>
 <div class="step"><span class="step-no">2</span><b>Set your terms</b><p class="mu">Write notes about pickup, bulk orders or freshness.</p></div>
 <div class="step"><span class="step-no">3</span><b>Receive inquiries</b><p class="mu">Buyers message you on BuyLokal, and you decide what to accept.</p></div></div></section>
 <section class="section"><div class="section-head"><span class="eyebrow">For buyers</span><h2>Find good crops without the guesswork</h2><p class="mu">See what nearby farmers are offering today.</p></div>
 <div class="steps"><div class="step"><span class="step-no">1</span><b>Browse nearby</b><p class="mu">Search by crop, category or province.</p></div>
 <div class="step"><span class="step-no">2</span><b>Compare prices</b><p class="mu">See other farmers' asking prices side by side.</p></div>
 <div class="step"><span class="step-no">3</span><b>Send an inquiry</b><p class="mu">Ask about quantity, pickup and price before buying.</p></div></div></section>
 <section class="section"><div class="section-head"><span class="eyebrow">Fresh on the board</span><h2>Featured crops</h2><p class="mu">A few recent asking prices from farmers on BuyLokal.</p></div>
 <div class="feature-grid">${feat.length?feat.map(cropCard).join(''):empty('No crops listed yet','Be the first farmer to share a harvest.','<a class="btn alt" href="#/register">Join as a farmer</a>')}</div>
 <p class="mu tiny">Prices are farmer asking prices, not official market quotes.</p></section>
 <section class="cta-panel"><span class="eyebrow">Grow local. Buy local.</span><h2>Ready to join your local food community?</h2>
 <p class="mu">Create an account to list crops or send an inquiry.</p><div class="cta-row"><a class="btn" href="#/register">Create your free account</a></div></section>`};
};

// Shows the sign-in page.
V.login=()=>({bare:1,body:`<section class="hero">${pitch('Buy local. Grow local.','BuyLokal helps small-scale farmers in Mindanao list their harvest, and helps households, stores and businesses find fresh crops nearby, compare asking prices and send inquiries directly to the farmer.')}
<div class="card auth-card"><h3>Sign in</h3><form data-form="login"><label>Email</label><input name="email" type="email" required><label>Password</label><input name="pw" type="password" required>
<button class="btn">Sign in</button></form><a class="btn alt" href="#/register">Create account</a><button class="btn alt" data-act="guest">Continue as guest</button>
<p class="mu" style="margin-top:12px"><a class="back" href="#/forgot">Forgot password?</a></p>
<p class="mu" style="margin-top:4px">Try a demo account:</p><div class="chips"><button class="btn alt sm" data-act="demo:u2">Buyer</button><button class="btn alt sm" data-act="demo:u1">Farmer</button></div>
<div class="note">Prototype. Accounts are saved in this browser only. Demo password: demo123.</div></div></section>`});

// Shows the create-account page.
V.register=()=>({bare:1,body:`<section class="hero">${pitch('Join your local farming community','Farmers post what they harvested and their asking price. Buyers browse, compare and send inquiries. Pick the account type that fits you.')}
<div class="card auth-card"><h3>Create account</h3><form data-form="register">
<label>Full name</label><input name="name" required><label>Email</label><input name="email" type="email" required>
<label>Password</label><input name="pw" type="password" minlength="6" required>
<label>Account type</label><select name="role"><option value="buyer">Buyer</option><option value="farmer">Farmer</option></select>
<label>Province</label><select name="loc">${opts(PROV)}</select><button class="btn">Create account</button></form>
<a class="btn alt" href="#/login">Already have an account? Sign in</a></div></section>`});

// Shows the demo-only password helper page.
V.forgot=()=>({bare:1,body:`<section class="hero">${pitch('Forgot your password?','This is a demo, so there are no real emails to send. Enter a demo email and BuyLokal will show the saved password right here.')}
<div class="card auth-card"><h3>Find your demo password</h3><form data-form="forgot">
<label>Demo email</label><input name="email" type="email" placeholder="maria@example.com" required>
<button class="btn">Show demo password</button></form>
<div id="forgotOut" class="note ai" hidden></div>
<a class="btn alt" href="#/login">Back to sign in</a>
<div class="note">Demo only. A real website would email a secure reset link instead of showing a password. Never show passwords like this in a real app.</div></div></section>`});

// Shows the crop browsing page with search and filters.
V.browse=()=>{
  const count=filterCount(F);
  return{title:'Browse crops',body:`<h2>Hello, ${esc(me().name.split(' ')[0])}</h2><p class="mu">Find crops from farmers across Mindanao.</p>
  <button id="filterToggle" class="btn alt filter-toggle" data-act="toggleFilters" aria-controls="filterPanel" aria-expanded="true"><span class="filter-toggle-text">Hide filters</span> <span id="filterSummary" class="mu tiny">${filterSummary(count)}</span></button>
  <div id="filterPanel" class="filter-panel" data-filter-panel="1"><label for="q">Search crops</label><input id="q" data-f="q" placeholder="Search crops or rice variety" value="${esc(F.q)}">
  <div class="filter-grid"><div><label>Category</label><select data-f="cat"><option value="">All</option>${opts(CATS,F.cat)}</select></div>
   <div><label>Province</label><select data-f="loc"><option value="">All</option>${opts(PROV,F.loc)}</select></div>
   <div><label>Rice variety</label><select data-f="variety"><option value="">All varieties</option>${opts(RICE_VARIETIES,F.variety)}</select></div>
   <div><label>Sort by</label><select data-f="sort"><option value="">Newest first</option><option value="low" ${F.sort==='low'?'selected':''}>Lowest price</option></select></div></div>
  <div class="filter-actions"><button class="btn alt sm" data-act="clearFilters">Clear filters</button><a class="btn alt sm" href="#/favorites">View favorites (${FAV().length})</a></div>
  <div class="note">Demo prices are farmer asking prices, not market quotes.</div></div>
  <div class="note ai"><b>Best deals today (suggestion)</b><br>${bestDeals()}</div><div id="list">${cards()}</div>`};
};


// Shows one crop listing with price comparisons and an inquiry form.
V.crop=id=>{
 const l=LS().find(x=>x.id===id);if(!l)return{title:'Crop',body:empty('Listing not found','It may have been removed.')};
  const same=LS().filter(x=>sameCrop(x.crop,l.crop)&&x.status!=='sold').sort((a,b)=>a.price-b.price);
  const mine=!!me()&&me().id===l.farmerId;
  const farmer=userById(l.farmerId);
   const buyer=me()?fillUser(me()):null;
   const missing=buyer?profileMissing(buyer):[];
  const accepted=!!me()&&IQ().some(q=>q.lid===l.id&&q.buyerId===me().id&&q.status==='accepted');
   return{title:'Crop details',back:1,body:`<div class="cols"><div><a class="back" href="javascript:history.back()">← Back</a><h2>${esc(l.crop)}${l.demo?' <span class="badge">Demo data</span>':''}</h2><div class="row">${badge(l.status)}<span class="mu">${esc(l.cat)}</span></div>
 <div class="card">${photoHTML(l.photo,l.crop)}<div class="pr" style="font-size:24px">${peso(l.price)}/${esc(l.unit)}</div><div class="mu">Farmer asking price</div>
 <p>${esc(l.qty)} ${esc(l.unit)} available · ${esc(l.loc)}<br>Listed ${esc(l.date)}</p><p class="mu">${esc(l.notes)}</p><b>${esc(uname(l.farmerId))}</b></div>
 <div class="note"><b>Farmer: ${esc(farmer.farmName||uname(l.farmerId))}</b><br>
 ${esc([farmer.farmBarangay,farmer.farmMunicipality,farmer.loc].filter(Boolean).join(', ')||'Farm location not set')}<br>
 Crops grown: ${esc(farmer.growCrops.join(', ')||'Not listed')}<br>
 ${accepted&&farmer.phone?`Phone: ${esc(farmer.phone)}`:'The farmer phone number is shown only after they accept your inquiry for this crop.'}</div>
   ${mapHTML(l)}
   <h3>Compare prices</h3>${same.map((x,i)=>compareRow(x,l.id,same.length>1&&i===0,same.length>1&&i===same.length-1)).join('')}

 <div class="note ai">${aiPrice(l.crop,l.price,l.id)}</div>
  </div><div>${!me()?'<div class="note">Sign in or create an account to send this farmer an inquiry.</div>':(mine||me().role==='farmer'?'':`<h3>Send purchase inquiry</h3>${missing.length?`<div class="note">Your buyer profile is missing ${esc(missing.slice(0,3).join(', '))}${missing.length>3?' and more':''}. <a class="back" href="#/profile/edit">Complete your profile</a> so farmers can see your background.</div>`:''}<form data-form="inquiry"><input type="hidden" name="lid" value="${l.id}">
  <div class="grid"><div><label>Kilograms</label><input name="kg" type="number" min="1" max="${l.qty}" value="10" required></div><div><label>Your price per kg</label><input name="price" type="number" min="1" value="${l.price}" required></div></div>
  <label>Pickup or delivery address</label><input name="pickup" value="${esc(buyer?buyer.pickupAddress:'')}">
  <div class="grid"><div><label>Buyer type</label><select id="inqBuyerType" name="buyerType">${opts(BUYER_TYPES,buyer?buyer.buyerType:'Household')}</select></div>
  <div><div id="inqBusinessBox" ${buyer&&buyer.buyerType!=='Household'?'':'hidden'}><label>Business name</label><input name="business" value="${esc(buyer?buyer.business:'')}"></div></div></div>
  <div class="grid"><div><label>Usual quantity</label><input name="usualQty" value="${esc(buyer?buyer.usualQty:'')}" placeholder="5 to 10 kg weekly"></div><div><label>Crops I usually buy</label><input name="buyCropsText" value="${esc(buyer?buyer.buyCrops.join(', '):'')}" placeholder="Tomatoes, Corn"></div></div>
   <label>Message</label><textarea name="msg" required></textarea><button type="button" class="btn alt" data-act="aiMsg:${l.id}">Help me write the message</button>
   <div id="msgPreview" class="note ai" aria-live="polite"><b>Message preview</b><br>${esc(aiMsg(l,'10',l.price,buyer?buyer.pickupAddress:''))}</div>
  <button class="btn">Send inquiry</button><div class="note">This is an inquiry, not an order. No payment or delivery is processed.</div></form>`)}</div></div>`};
};

// Builds a separate Delete control for a finished inquiry.
function inquiryDeleteHTML(id){
  return`<div class="inquiry-delete"><button type="button" class="btn bad sm" data-act="deleteInquiry:${esc(id)}" aria-label="Delete this inquiry">Delete</button></div>`;
}

// Counts inquiries for the All, Pending, Accepted and Declined tabs.
function inquiryCounts(rows){
  // Counts inquiries with one status.
  const n=s=>rows.filter(q=>String(q.status||'').toLowerCase()===s).length;
  return{'':rows.length,pending:n('pending'),accepted:n('accepted'),declined:n('declined')};
}

// Builds one inquiry tab with its current count.
function inquiryTabHTML(status,label,count,current,act){
  return`<button type="button" class="btn sm ${current===status?'':'alt'}" data-act="${act}:${status}">${label} (${count})</button>`;
}

// Builds the Clear finished button for an inquiry page.
function clearFinishedHTML(rows){
  const n=rows.filter(isFinished).length;
  return`<button type="button" class="btn alt sm" data-act="clearFinished" ${n?'':'disabled'}>Clear finished (${n})</button>`;
}

// Shows the inquiries sent by the current buyer.
V.inquiries=()=>{
  const all=myInquiries().reverse(),c=inquiryCounts(all);
  const r=IB.status?all.filter(q=>q.status===IB.status):all;
  const tabs=[['','All'],['pending','Pending'],['accepted','Accepted'],['declined','Declined']].map(([s,t])=>inquiryTabHTML(s,t,c[s],IB.status,'buyerInquiryTab')).join('');
  return{title:'My inquiries',body:`<h2>My inquiries</h2><p class="mu">Inquiries you sent to farmers. You can remove finished ones from your own list at any time.</p>
   <div class="page-tools">${clearFinishedHTML(all)}</div><div class="row tabs">${tabs}</div>
   ${r.length?r.map(q=>{const l=LS().find(x=>x.id===q.lid)||{crop:'(removed)'};
  return`<div class="card"><div class="row"><b>${esc(l.crop)}</b>${badge(q.status)}</div><div class="mu">To ${esc(uname(q.farmerId))} · ${esc(q.date)}</div>
  <p>${esc(q.kg)} kg at ${peso(q.price)}/kg = <span class="pr">${peso(q.kg*q.price)}</span></p><p class="mu">Pickup: ${esc(q.pickup||'Not provided')}</p><p class="mu">${esc(q.msg)}</p>
  ${chatBtn(q)}
  ${isFinished(q)?inquiryDeleteHTML(q.id):''}</div>`}).join(''):empty('No inquiries yet',IB.status?'No '+IB.status+' inquiries in this view. Choose another tab to see the rest.':'Browse crops and send a farmer your first inquiry.','<a class="btn alt" href="#/browse">Browse crops</a>')}`};
};

// Shows the crops saved by the current buyer.
V.favorites=()=>{
 const saved=LS().filter(x=>FAV().includes(x.id)&&x.status!=='sold');
 return{title:'Favorites',body:`<h2>Saved crops</h2><p class="mu">Crops you want to come back to.</p><div id="favList">${saved.length?saved.map(cropCard).join(''):empty('No saved crops yet','Use the Save button on a crop card to keep it here.','<a class="btn alt" href="#/browse">Browse crops</a>')}</div>`};
};

// Builds a small summary row for the farmer's listings.
function listingSummary(r){
 const s=priceStats(r),c=x=>r.filter(v=>v.status===x).length;
 return`<div class="stat-grid"><div class="stat"><span class="mu">Total listings</span><b>${r.length}</b></div>
  <div class="stat"><span class="mu">Available</span><b>${c('available')}</b></div>
  <div class="stat"><span class="mu">Reserved</span><b>${c('reserved')}</b></div>
  <div class="stat"><span class="mu">Sold</span><b>${c('sold')}</b></div>
  <div class="stat"><span class="mu">Average asking price</span><b>${s.count?peso(s.avg):'—'}</b></div></div>`;
}

// Returns public market rows using the farmer market filters.
function marketRows(){
 const q=MF.q.trim().toLowerCase();
 let r=LS().filter(x=>x.status!=='sold'&&(!MF.cat||x.cat===MF.cat)&&(!MF.loc||x.loc===MF.loc)&&(!MF.variety||riceVariety(x.crop)===MF.variety)&&cropWords(x).includes(q));
 if(MF.sort==='low')r=[...r].sort((a,b)=>a.price-b.price);
 if(MF.sort==='high')r=[...r].sort((a,b)=>b.price-a.price);
 return r;
}

// Builds a simple CSS bar and range chart from market rows.
function marketChart(rows){
 if(!rows.length)return'<p class="mu">No price chart yet. Adjust the filters to see crops.</p>';
 const groups={};
 rows.forEach(x=>{(groups[x.crop]||(groups[x.crop]=[])).push(x)});
 const max=Math.max(...rows.map(x=>x.price),1);
 return Object.entries(groups).map(([crop,list])=>{
  const s=priceStats(list),lo=Math.round(s.min/max*100),hi=Math.round(s.max/max*100),avg=Math.round(s.avg/max*100);
  return`<div class="chart-row"><div class="chart-label"><b>${esc(crop)}</b><span class="mu tiny">${list.length} listing(s)</span></div>
   <div class="chart-track"><span class="chart-range" style="left:${lo}%;width:${Math.max(3,hi-lo)}%"></span><span class="chart-avg" style="left:${avg}%"></span></div>
   <div class="mu tiny">${peso(s.min)}–${peso(s.max)} · avg ${peso(s.avg)}/kg</div></div>`;
 }).join('');
}

// Builds the suggested-range note for the current market filter.
function marketSuggestion(rows){
 const query=MF.q.trim(),crop=rows.some(x=>sameCrop(x.crop,query))?query:(rows[0]?rows[0].crop:'');
 if(!crop)return'Search a crop or adjust filters to see a suggested range based on BuyLokal listings.';
 return`<b>Suggested range for ${esc(crop)}</b><br>${suggestRange(crop)}`;
}

// Builds public market cards with Low, Fair and High labels.
function marketCards(rows){
  if(!rows.length)return empty('No market crops match','Try a different search, category, variety or province.','<button class="btn alt" data-act="clearMarketFilters">Clear market filters</button>');
  return rows.map(x=>{
   const s=priceStats(LS().filter(y=>sameCrop(y.crop,x.crop)&&y.status!=='sold')),label=priceLabel(x.price,s.avg||x.price),mine=x.farmerId===me().id;
   return`<div class="card market-card"><a class="market-link" href="#/crop/${esc(x.id)}" aria-label="Open ${esc(x.crop)} listing from ${esc(uname(x.farmerId))}"><div class="row"><b>${esc(x.crop)}${x.demo?' <span class="badge">Demo data</span>':''}</b><span>${badge(x.status)} <span class="badge ${label.toLowerCase()}">${label}</span></span></div>
    <div class="mu">${esc(x.cat)} · ${esc(x.loc)} · ${esc(uname(x.farmerId))}</div>
    <div class="row"><span class="pr">${peso(x.price)}/${esc(x.unit)}</span><span class="mu">${esc(x.qty)} ${esc(x.unit)}</span></div>
    <div class="mu tiny">Same crop average ${peso(s.avg)}/kg across ${s.count} listing(s). Suggestion from BuyLokal only, not official market prices.</div>
    <div class="mu tiny">Open listing →</div></a>
    ${mine?`<button class="btn alt sm" data-act="price:${x.id}">Quick edit price</button>`:''}</div>`;
  }).join('');
}


// Shows the current farmer's listings with a summary and status tabs.
V.listings=()=>{
 const all=LS().filter(x=>x.farmerId===me().id),r=LF.status?all.filter(x=>x.status===LF.status):all;
 const tabs=[['','All'],['available','Available'],['reserved','Reserved'],['sold','Sold']].map(([s,t])=>`<button class="btn sm ${LF.status===s?'':'alt'}" data-act="listingTab:${s}">${t}</button>`).join('');
 return{title:'My listings',body:`<h2>My listings</h2>${listingSummary(all)}<div class="row tabs">${tabs}</div><a class="btn" href="#/add">+ Add harvest</a>
  ${r.length?r.map(x=>`<div class="card"><div class="row"><b>${esc(x.crop)}${x.demo?' <span class="badge">Demo data</span>':''}</b>${badge(x.status)}</div>
  <div class="mu">${esc(x.qty)} ${esc(x.unit)} · <span class="pr">${peso(x.price)}/${esc(x.unit)}</span> · ${esc(x.loc)}</div>
  <div class="row" style="margin-top:10px"><a class="btn alt sm" href="#/edit/${x.id}">Edit</a><button class="btn alt sm" data-act="cycle:${x.id}">Change status</button><button class="btn bad sm" data-act="del:${x.id}">Delete</button></div></div>`).join(''):empty('No listings in this view','Add a harvest or choose another status tab.')}`};
};

// Shows the farmer Market View with public crop and price information.
V.market=()=>{
  const rows=marketRows(),count=filterCount(MF);
  return{title:'Market View',body:`<h2>Market View</h2><p class="mu">See harvests and asking prices from farmers. Public crop information only — no phone numbers, addresses or private profiles.</p>
   <button id="marketFilterToggle" class="btn alt filter-toggle" data-act="toggleFilters" aria-controls="marketFilterPanel" aria-expanded="true"><span class="filter-toggle-text">Hide filters</span> <span id="marketFilterSummary" class="mu tiny">${filterSummary(count)}</span></button>
   <div id="marketFilterPanel" class="filter-panel" data-filter-panel="1"><label for="mQ">Search crops</label><input id="mQ" data-mf="q" placeholder="Search crops or rice variety" value="${esc(MF.q)}">
   <div class="filter-grid"><div><label>Category</label><select data-mf="cat"><option value="">All</option>${opts(CATS,MF.cat)}</select></div>
   <div><label>Province</label><select data-mf="loc"><option value="">All</option>${opts(PROV,MF.loc)}</select></div>
   <div><label>Rice variety</label><select data-mf="variety"><option value="">All varieties</option>${opts(RICE_VARIETIES,MF.variety)}</select></div>
   <div><label>Sort by</label><select data-mf="sort"><option value="">Newest first</option><option value="low" ${MF.sort==='low'?'selected':''}>Lowest price</option><option value="high" ${MF.sort==='high'?'selected':''}>Highest price</option></select></div></div>
   <div class="filter-actions"><button class="btn alt sm" data-act="clearMarketFilters">Clear filters</button></div></div>
   <div class="card"><h3>Price distribution</h3><div id="marketChart">${marketChart(rows)}</div><p class="mu tiny">The bar shows lowest to highest asking price; the marker is the average.</p></div>
   <div class="note ai" id="marketSuggest">${marketSuggestion(rows)}</div>
   <div id="marketList">${marketCards(rows)}</div>`};
};


// Shows the add or edit listing form.
V.form=id=>{
   const x=LS().find(l=>l.id===id&&l.farmerId===me().id)||{crop:'',cat:CATS[0],qty:'',unit:'kg',price:'',date:today(),loc:me().loc,notes:'',photo:'',pickupAddress:'',pickupDays:'',pickupHours:'',lat:'',lng:''};
   const crop=baseCrop(x.crop),variety=riceVariety(x.crop);
  return{title:id?'Edit listing':'Add harvest',back:1,body:`<form data-form="listing"><input type="hidden" name="id" value="${esc(id||'')}">
  <label>Crop name</label><input id="cropName" name="crop" list="cropList" required value="${esc(crop)}"><datalist id="cropList">${opts(CROP_BASES)}</datalist>
  <div id="riceBox" ${crop.toLowerCase()==='rice'?'':'hidden'}><label>Rice variety</label><select id="riceVariety" name="riceVariety">${opts(RICE_VARIETIES,variety)}</select><p class="mu tiny">The variety is saved with the crop name, so price checks compare the same rice.</p></div>
  <label>Category</label><select name="cat">${opts(CATS,x.cat)}</select>
 <div class="grid"><div><label>Quantity (kg)</label><input name="qty" type="number" min="1" required value="${esc(x.qty)}"></div><div><label>Asking price per kg (₱)</label><input name="price" type="number" min="1" required value="${esc(x.price)}"></div></div>
  <label>Harvest date</label><input name="date" type="date" value="${esc(x.date)}"><label>Province</label><select name="loc">${opts(PROV,x.loc)}</select>
   <label>Pickup address or landmark</label><input name="pickupAddress" value="${esc(x.pickupAddress)}" placeholder="Farm gate, barangay or nearby landmark">
   <div class="grid"><div><label>Pickup days</label><input name="pickupDays" value="${esc(x.pickupDays)}" placeholder="Monday to Friday"></div><div><label>Pickup hours</label><input name="pickupHours" value="${esc(x.pickupHours)}" placeholder="8:00 AM - 4:00 PM"></div></div>
   <div class="grid"><div><label>Latitude (optional)</label><input name="lat" inputmode="decimal" value="${esc(x.lat)}" placeholder="6.9576"></div><div><label>Longitude (optional)</label><input name="lng" inputmode="decimal" value="${esc(x.lng)}" placeholder="126.2472"></div></div>
   <div class="note">The map uses the address, or the coordinates when both are filled. Coordinates are optional and stay in this browser.</div>
   <label>Notes</label><textarea name="notes">${esc(x.notes)}</textarea>
  <label>Crop photo (optional)</label><div id="photoPreview" class="photo-frame">${photoHTML(x.photo,x.crop||'Crop')}</div>
  <input id="photoInput" name="photoFile" type="file" accept="image/*" aria-label="Choose a crop photo">
  <input type="hidden" name="photo" value="${esc(x.photo||'')}">
  <button type="button" class="btn bad sm" data-act="clearPhoto">Remove photo</button>
  <div class="note">Photos are shrunk and saved in this browser only.</div>
 <button type="button" class="btn alt" data-act="aiDesc">Write description for me</button><button type="button" class="btn alt" data-act="aiPrice:${esc(id||'')}">Check my price</button>
 <div id="aiOut" class="note ai" hidden></div><button class="btn">${id?'Save changes':'Publish listing'}</button></form>`};
};

// Builds a buyer background card from the saved inquiry snapshot.
function buyerCard(q,b){
 const past=IQ().filter(x=>x.buyerId===q.buyerId&&x.id!==q.id);
 const accepted=past.filter(x=>x.status==='accepted').length;
 const s=q.snapshot||{};
 const type=s.buyerType||b.buyerType||'Not set';
 const business=s.business||'';
 const usual=s.usualQty||b.usualQty||'Not set';
 const crops=s.buyCropsText||b.buyCrops.join(', ')||'Not listed';
 return`<div class="card buyer-card"><h3>Buyer background</h3>
  ${infoRow('Buyer type',type)}${type!=='Household'&&business?infoRow('Business',business):''}
  ${infoRow('Usual quantity',usual)}${infoRow('Crops usually bought',crops)}
  ${infoRow('Past inquiries',String(past.length))}${infoRow('Accepted inquiries',String(accepted))}</div>`;
}

// Compares the buyer offer with the farmer's asking price.
function offerNote(q,l){
  const diff=(+q.price||0)-(+l.price||0);
  if(!l.price)return'Price comparison unavailable for this listing.';
  if(diff>0)return`Buyer offered ${peso(diff)}/kg above your asking price (${peso(l.price)}/kg).`;
  if(diff<0)return`Buyer offered ${peso(-diff)}/kg below your asking price (${peso(l.price)}/kg).`;
  return`Buyer offered your asking price (${peso(l.price)}/kg).`;
}

// Builds one clear inquiry card for the farmer inbox.
function inquiryCard(q){
  const l=LS().find(x=>x.id===q.lid)||{crop:'(removed)'},b=userById(q.buyerId);
  const stateNote=q.status==='pending'?'Accepting shows your phone number to this buyer.':q.status==='accepted'?'Accepted. Your phone number is visible to this buyer.':'Declined. No follow-up is needed.';
  return`<div class="card inquiry-card"><div class="row"><div><b>${esc(b.name)}</b><div class="mu">${esc(l.crop)} · ${esc(q.date)}</div></div>${badge(q.status)}</div>
  <div class="note"><b>Inquiry, not an order.</b> ${stateNote} No payment is taken here.</div>
  <div class="inquiry-grid"><div><span class="mu">Requested</span><b>${esc(q.kg)} kg</b></div><div><span class="mu">Buyer offer</span><b class="pr">${peso(q.price)}/kg</b></div><div><span class="mu">Estimated total</span><b>${peso(q.kg*q.price)}</b></div></div>
  <p class="mu">${esc(offerNote(q,l))}</p><p><b>Message:</b> ${esc(q.msg)}</p>
  ${buyerCard(q,b)}
  <div class="inquiry-meta">${infoRow('Pickup address',q.pickup||b.pickupAddress||'Not provided')}${infoRow('Preferred contact',b.contact||'Not set')}${infoRow('Phone',q.status==='accepted'&&b.phone?b.phone:'Buyer phone is shown after you accept the inquiry.')}</div>
   ${q.status==='pending'?`<div class="row"><button class="btn bad sm" data-act="decline:${q.id}">Decline</button><button class="btn sm" data-act="accept:${q.id}">Accept</button></div>`:''}
   ${chatBtn(q)}
   ${isFinished(q)?inquiryDeleteHTML(q.id):''}</div>`;
}

// Shows buyer inquiries received by the current farmer.
V.inbox=()=>{
  const all=myInquiries().reverse(),c=inquiryCounts(all);
   const r=IF.status?all.filter(q=>q.status===IF.status):all;
   const tabs=[['','All'],['pending','Pending'],['accepted','Accepted'],['declined','Declined']].map(([s,t])=>inquiryTabHTML(s,t,c[s],IF.status,'inquiryTab')).join('');
   const hint=IF.status?`No ${IF.status} inquiries in this view. Choose another tab to see the rest.`:'Buyers will appear here when they message you about a listing.';
    return{title:'Buyer inquiries',body:`<h2>Buyer inquiries</h2><p class="mu">Read each request before accepting. Accepting reveals your phone number; declining closes the request. Nothing is paid here.</p>
   <div class="page-tools">${clearFinishedHTML(all)}</div><div class="row tabs">${tabs}</div>
   ${r.length?r.map(inquiryCard).join(''):empty('No inquiries in this view',hint)}`};
};


// Shows unread inquiry news for farmers and buyers.
V.notifications=()=>{
  const m=me(),r=myAlerts().reverse();
  // Builds one small alert Delete button.
  const del=q=>`<button type="button" class="btn bad sm alert-delete" data-act="deleteAlert:${esc(q.id)}" aria-label="Delete this alert">×</button>`;
  const cards=r.map(q=>{
   const l=LS().find(x=>x.id===q.lid)||{crop:'(removed)'};
   return m.role==='farmer'
    ?`<div class="card"><div class="row"><b>New inquiry from ${esc(uname(q.buyerId))}</b>${badge(q.status)}</div>
    <p class="mu">${esc(l.crop)} · ${q.kg} kg at ${peso(q.price)}/kg</p>
    <div class="row"><a class="btn alt sm" href="#/inbox">Open inbox</a><button class="btn sm" data-act="read:${q.id}">Mark as read</button>${del(q)}</div></div>`
    :`<div class="card"><div class="row"><b>Your inquiry was ${esc(q.status)}</b>${badge(q.status)}</div>
    <p class="mu">${esc(l.crop)} · ${q.kg} kg · ${esc(uname(q.farmerId))}</p>
    <div class="row"><a class="btn alt sm" href="#/inquiries">View inquiry</a><button class="btn sm" data-act="read:${q.id}">Mark as read</button>${del(q)}</div></div>`;
  }).join('');
  return{title:'Notifications',body:`<h2>Notifications</h2><p class="mu">Updates about your inquiries, saved in this browser.</p>
  <div class="page-tools"><button type="button" class="btn alt sm" data-act="readAll" ${r.length?'':'disabled'}>Mark all as read</button><button type="button" class="btn bad sm" data-act="clearAllAlerts" ${r.length?'':'disabled'}>Clear all alerts</button></div>
  ${r.length?`<div>${cards}</div>`:empty('No notifications yet','New inquiry updates will appear here.')}`};
};

// Returns initials for a user's avatar fallback.
const initials=u=>{
 const parts=fillUser(u).name.trim().split(/\s+/);
 return ((parts[0]||'?')[0]+(parts[1]||'')[0]||'?').toUpperCase();
};

// Shows a profile photo or the user's initials.
const avatarHTML=(u,cls='')=>u.photo
 ?`<img class="avatar ${cls}" src="${esc(u.photo)}" alt="${esc(u.name)}">`
 :`<div class="avatar initials ${cls}" role="img" aria-label="Profile initials">${esc(initials(u))}</div>`;

// Builds one label and value row for the profile card.
const infoRow=(label,value)=>`<div class="info-row"><span class="mu">${label}</span><b>${esc(value||'Not set')}</b></div>`;

// Shows the current user's profile grouped into sections.
function profileView(){
 const u=fillUser(me()),score=profileScore(u),missing=profileMissing(u);
 const place=[u.barangay,u.city,u.loc].filter(Boolean).join(', ');
 const roleBlock=u.role==='farmer'
  ?`<section class="profile-section"><h3>Farm</h3>
   ${infoRow('Farm name',u.farmName)}${infoRow('Farm location',[u.farmBarangay,u.farmMunicipality].filter(Boolean).join(', '))}
   ${infoRow('Crops I grow',u.growCrops.join(', '))}${infoRow('Farm size',u.farmSize?u.farmSize+' hectares':'')}
   ${infoRow('Experience',u.yearsFarming?u.yearsFarming+' years':'')}${infoRow('Farm pickup',u.farmPickup)}
   ${infoRow('Pickup days and hours',[u.pickupDays,u.pickupHours].filter(Boolean).join(' · '))}</section>`
  :`<section class="profile-section"><h3>Buyer profile</h3>
   ${infoRow('Buyer type',u.buyerType)}${u.buyerType!=='Household'?infoRow('Business name',u.business):''}
   ${infoRow('Pickup address',u.pickupAddress)}${infoRow('Crops I usually buy',u.buyCrops.join(', '))}
   ${infoRow('Usual quantity',u.usualQty)}</section>`;
 return{title:'Profile',body:`<div class="card profile-head">${avatarHTML(u,'large')}<div><h2>${esc(u.name)}</h2>
  <span class="badge">${esc(u.role)}${u.guest?' (guest)':''}</span>${u.demo?'<span class="badge">Demo data</span>':''}
  <p class="mu">${esc(place)}</p><p class="mu">${esc(u.bio||'No bio yet.')}</p></div></div>
  <div class="card"><div class="row"><b>Profile ${score}% complete</b></div>
  <div class="bar" role="img" aria-label="Profile ${score}% complete"><span style="width:${score}%"></span></div>
  <p class="mu">${missing.length?'Still missing: '+esc(missing.join(', ')):'Everything is filled in. Nicely done!'}</p></div>
  <div class="card profile-section"><h3>Personal</h3>${infoRow('Full name',u.name)}${infoRow('Email',u.email||'No email (guest)')}${infoRow('Short bio',u.bio)}</div>
  <div class="card profile-section"><h3>Address</h3>${infoRow('Province',u.loc)}${infoRow('City or municipality',u.city)}${infoRow('Barangay',u.barangay)}${infoRow('Street or purok',u.street)}</div>
  <div class="card profile-section"><h3>Contact</h3>${infoRow('Phone number',u.phone)}${infoRow('Preferred contact',u.contact)}</div>
  <div class="card">${roleBlock}</div>
  <div class="card profile-section"><h3>Change password</h3><form data-form="password">
   <label>Current password</label><input name="current" type="password" required>
   <label>New password</label><input name="newPw" type="password" minlength="6" required>
   <label>Confirm new password</label><input name="confirmPw" type="password" minlength="6" required>
   <div class="err" data-err="password"></div><button class="btn sm">Change password</button></form></div>
  <div class="card profile-section"><h3>Notifications</h3>
   <label class="check"><input type="checkbox" data-notify="inquiry" ${u.notifyInquiry?'checked':''}> Inquiry updates</label>
   <label class="check"><input type="checkbox" data-notify="listing" ${u.notifyListing?'checked':''}> Listing reminders</label></div>
  <a class="btn" href="#/profile/edit">Edit profile</a>
  <div class="card"><button class="btn alt" data-act="logout">Log out</button>
   <button class="btn alt" data-act="reset">Reset demo data</button>
   <button class="btn bad" data-act="deleteAsk">Delete my account</button>
   <div id="deleteBox" hidden><p class="mu">This removes your account from this browser. Are you sure?</p>
    <button class="btn bad sm" data-act="deleteMe">Yes, delete my account</button><button class="btn alt sm" data-act="deleteCancel">Cancel</button></div></div>
  <div class="note">Prototype. Data is stored only in this browser. No payments or deliveries.</div>`};
}

// Builds a group of crop checkboxes for the profile form.
const cropChecks=(name,chosen)=>CROPS.map(c=>`<label class="check"><input type="checkbox" name="${name}" value="${esc(c)}" ${chosen.includes(c)?'checked':''}> ${esc(c)}</label>`).join('');

// Shows the profile edit form with a field for every saved detail.
function profileForm(){
 const u=fillUser(me());
 const buyer=u.role!=='farmer';
 return{title:'Edit profile',back:1,body:`<form data-form="profile">
  <div class="card profile-section"><h3>Profile photo</h3><div id="avatarPreview" class="avatar-frame">${avatarHTML(u,'large')}</div>
   <label>Choose a photo</label><input id="avatarInput" type="file" accept="image/*">
   <input type="hidden" name="photo" value="${esc(u.photo)}">
   <button type="button" class="btn bad sm" data-act="clearAvatar">Remove photo</button></div>
  <div class="card profile-section"><h3>Personal</h3>
   <label>Full name</label><input name="name" value="${esc(u.name)}" required><div class="err" data-err="name"></div>
   <label>Email (read-only after registration)</label><input name="email" value="${esc(u.email)}" readonly>
   <label>Short bio (max 150 characters)</label><textarea name="bio" maxlength="150">${esc(u.bio)}</textarea><div class="err" data-err="bio"></div></div>
  <div class="card profile-section"><h3>Address</h3>
   <label>Province</label><select name="loc">${opts(PROV,u.loc)}</select><div class="err" data-err="loc"></div>
   <label>City or municipality</label><input name="city" value="${esc(u.city)}"><div class="err" data-err="city"></div>
   <label>Barangay</label><input name="barangay" value="${esc(u.barangay)}"><div class="err" data-err="barangay"></div>
   <label>Street or purok</label><input name="street" value="${esc(u.street)}"></div>
  <div class="card profile-section"><h3>Contact</h3>
   <label>Phone number (09XX XXX XXXX)</label><input name="phone" inputmode="tel" value="${esc(u.phone)}" required><div class="err" data-err="phone"></div>
   <label>Preferred contact method</label><select name="contact">${opts(CONTACTS,u.contact)}</select></div>
  ${buyer?`<div class="card profile-section"><h3>Buyer details</h3>
   <label>Buyer type</label><select name="buyerType" id="buyerType">${opts(BUYER_TYPES,u.buyerType)}</select>
   <div id="businessBox" ${u.buyerType==='Household'?'hidden':''}><label>Business name</label><input name="business" value="${esc(u.business)}"></div>
   <label>Pickup or delivery address</label><input name="pickupAddress" value="${esc(u.pickupAddress)}"><div class="err" data-err="pickupAddress"></div>
   <label>Crops I usually buy</label>${cropChecks('buyCrops',u.buyCrops)}
   <label>Usual quantity needed</label><input name="usualQty" placeholder="5 to 10 kg weekly" value="${esc(u.usualQty)}"><div class="err" data-err="usualQty"></div></div>`
  :`<div class="card profile-section"><h3>Farm details</h3>
   <label>Farm name</label><input name="farmName" value="${esc(u.farmName)}"><div class="err" data-err="farmName"></div>
   <label>Farm barangay</label><input name="farmBarangay" value="${esc(u.farmBarangay)}"><div class="err" data-err="farmBarangay"></div>
   <label>Farm municipality</label><input name="farmMunicipality" value="${esc(u.farmMunicipality)}"><div class="err" data-err="farmMunicipality"></div>
   <label>Crops I grow</label>${cropChecks('growCrops',u.growCrops)}
   <label>Farm size (hectares)</label><input name="farmSize" type="number" min="0" step="0.1" value="${esc(u.farmSize)}"><div class="err" data-err="farmSize"></div>
   <label>Years of farming experience</label><input name="yearsFarming" type="number" min="0" value="${esc(u.yearsFarming)}"><div class="err" data-err="yearsFarming"></div>
   <label>Farm pickup available</label><select name="farmPickup" id="farmPickup">${opts(['Yes','No'],u.farmPickup)}</select>
   <div id="pickupBox" ${u.farmPickup==='Yes'?'':'hidden'}>
    <label>Pickup days</label><input name="pickupDays" value="${esc(u.pickupDays)}"><div class="err" data-err="pickupDays"></div>
    <label>Pickup hours</label><input name="pickupHours" value="${esc(u.pickupHours)}"></div></div>`}
  <div class="err" data-err="form"></div>
  <button class="btn">Save changes</button><a class="btn alt" href="#/profile">Cancel</a></form>`};
}

// Shows the profile page or its edit form.
V.profile=mode=>mode==='edit'?profileForm():profileView();
