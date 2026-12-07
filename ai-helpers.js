/* BuyLokal suggestions: simple rules, no API key and no outside data. */

// Labels a price as Low, Fair or High against an average.
function priceLabel(price,avg){
 const d=(price-avg)/avg;
 return d<-.1?'Low':d>.1?'High':'Fair';
}

// Returns count, lowest, average and highest price for a listing list.
function priceStats(list){
 const prices=list.map(x=>+x.price).filter(n=>n>0);
 if(!prices.length)return{count:0,min:0,avg:0,max:0};
 return{count:prices.length,min:Math.min(...prices),avg:Math.round(prices.reduce((a,b)=>a+b,0)/prices.length),max:Math.max(...prices)};
}

// Suggests a simple price range from other farmers' asking prices.
function suggestRange(crop,skip){
 const o=LS().filter(x=>sameCrop(x.crop,crop)&&x.id!==skip&&x.status!=='sold'),s=priceStats(o);
 if(!s.count)return `No other ${esc(crop)} listings yet, so there is no BuyLokal range to suggest.`;
 return `Suggestion based on BuyLokal listings only, not official market prices. Other ${esc(crop)} listings range ${peso(s.min)}–${peso(s.max)}/kg and average ${peso(s.avg)}/kg across ${s.count} listing(s). A simple guide is ${peso(Math.round(s.avg*.9))}–${peso(Math.round(s.avg*1.1))}/kg.`;
}

// Compares a crop's asking price with other BuyLokal listings.
function aiPrice(crop,price,skip){
  const o=LS().filter(x=>sameCrop(x.crop,crop)&&x.id!==skip&&x.status!=='sold');
 if(!o.length)return `No other ${esc(crop)} listings yet, so there is nothing to compare with. This suggestion uses BuyLokal listings only, not official market prices.`;
  const avg=Math.round(o.reduce((a,b)=>a+b.price,0)/o.length),label=priceLabel(price,avg);
  const kind=riceVariety(crop)?'same rice variety':'same crop';
  return `Suggestion based on BuyLokal listings only, not official market prices. Other ${esc(crop)} listings (${kind}) average ${peso(avg)}/kg across ${o.length} listing(s). ${price?`Your ${peso(price)}/kg is ${label.toLowerCase()} compared with that average.`:''} Label: ${label}.`;
}

// Writes a short description from listing details.
function aiDesc(f){return `${f.crop} from ${f.loc||'Mindanao'}. ${f.qty||'Some'} ${f.unit} available at ${peso(f.price||0)}/${f.unit}, harvested ${f.date||'recently'}. Message the farmer to ask about pickup and bulk orders.`}

// Writes a short buyer message for an inquiry.
function aiMsg(l,kg,price,pickup){
 const v=riceVariety(l.crop),crop=v?`${v.toLowerCase()} rice variety`:l.crop;
 const place=pickup?`I can pick it up at ${pickup}.`:'Please tell me where pickup is.';
 return `Hello ${uname(l.farmerId)}, I would like to buy ${kg||'__'} kg of ${crop} at ${peso(price||l.price)}/kg. ${place} Is it still available? Could you also tell me how fresh it is? Thank you.`;
}

// Suggests the lowest asking prices using only BuyLokal listings.
function bestDeals(){
 const all=LS().filter(x=>x.status!=='sold');
 if(!all.length)return 'No crops are listed yet, so there are no deals to suggest.';
 const sums={},counts={};
 all.forEach(x=>{sums[x.crop]=(sums[x.crop]||0)+x.price;counts[x.crop]=(counts[x.crop]||0)+1});
 const rows=all.map(x=>{
  const avg=Math.round(sums[x.crop]/counts[x.crop]);
  return {x,avg,off:Math.round((1-x.price/avg)*100)};
 }).sort((a,b)=>b.off-a.off).slice(0,3);
 const lines=rows.map(r=>`${esc(r.x.crop)} at ${peso(r.x.price)}/kg in ${esc(r.x.loc)}${r.off>0?` (${r.off}% below the BuyLokal average for that crop)`:''}`);
 return `Suggestion based on BuyLokal listings only, not official market prices: ${lines.join(' · ')}.`;
}
