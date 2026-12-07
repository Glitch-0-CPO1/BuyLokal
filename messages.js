/* BuyLokal messages: simple chat for accepted inquiries. Messages are saved in localStorage (no server). */

// Reads and saves the list of chat messages.
const MS=()=>L('msgs',[]);
const SMS=v=>S('msgs',v);

// Returns the accepted inquiries (chats) the signed-in user can open.
const myChats=()=>{const m=me();return m?IQ().filter(q=>q.status==='accepted'&&[q.buyerId,q.farmerId].includes(m.id)&&!isInquiryHidden(q,m.id)):[]};

// Returns the name of the other person in a chat.
const chatPartner=q=>uname(me().id===q.farmerId?q.buyerId:q.farmerId);

// Returns the messages of one chat, oldest first.
const chatMsgs=id=>MS().filter(x=>x.iid===id);

// Counts messages from other people that the signed-in user has not read.
function chatUnread(){const m=me(),ids=myChats().map(q=>q.id);return m?MS().filter(x=>ids.includes(x.iid)&&x.from!==m.id&&!(x.readBy||[]).includes(m.id)).length:0}

// Marks every message in a chat as read for the signed-in user.
function markChatRead(id){const m=me();SMS(MS().map(x=>x.iid===id&&x.from!==m.id&&!(x.readBy||[]).includes(m.id)?{...x,readBy:[...(x.readBy||[]),m.id]}:x))}

// Formats a time stamp like "Dec 1, 3:45 PM".
const chatTime=t=>new Date(t).toLocaleString([],{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});

// Builds the Message button shown on accepted inquiry cards.
const chatBtn=q=>q.status==='accepted'?`<div class="chat-open"><a class="btn sm" href="#/chat/${esc(q.id)}">Message</a></div>`:'';

// Shows one chat with message bubbles, quick replies and a send box.
V.chat=id=>{
 const m=me(),q=IQ().find(x=>x.id===id);
 if(!q||q.status!=='accepted'||![q.buyerId,q.farmerId].includes(m.id))return{title:'Chat',back:1,body:empty('Chat not available','Messages open after the farmer accepts an inquiry.','<a class="btn alt" href="#/messages">Back to messages</a>')};
 markChatRead(id);
 const l=LS().find(x=>x.id===q.lid)||{crop:'(removed)'};
 const bubbles=chatMsgs(id).map(x=>`<div class="bubble ${x.from===m.id?'me':'them'}"><div>${esc(x.text)}</div><small>${esc(chatTime(x.t))}</small></div>`).join('')||'<p class="mu center">No messages yet. Say hello or use a quick reply.</p>';
 const quick=['Is it still available?','What time can I pick up?',"I'm on my way",'Thank you!'].map(t=>`<button type="button" class="btn alt sm" data-act="quickMsg:${esc(t)}">${esc(t)}</button>`).join('');
 return{title:'Chat',back:1,body:`<h2>${esc(chatPartner(q))}</h2>
  <div class="card"><b>${esc(l.crop)}</b> · ${esc(q.kg)} kg at <span class="pr">${peso(q.price)}/kg</span> = <span class="pr">${peso(q.kg*q.price)}</span><div class="mu">Pickup: ${esc(q.pickup||'Not provided')}</div></div>
  <div class="note">BuyLokal does not process payments. Never share bank or card details here. Meet at the pickup point and check the produce before paying.</div>
  <div class="chat-box" id="chatBox" aria-live="polite">${bubbles}</div>
  <div class="quick">${quick}</div>
  <form data-form="chat" class="chat-form"><input type="hidden" name="iid" value="${esc(id)}"><input name="text" maxlength="500" autocomplete="off" required placeholder="Type a message" aria-label="Message"><button class="btn sm">Send</button></form>`};
};

// Lists all chats with the last message and an unread badge.
V.messages=()=>{
 const m=me(),rows=myChats().reverse().map(q=>{
  const all=chatMsgs(q.id),last=all[all.length-1],l=LS().find(x=>x.id===q.lid)||{crop:'(removed)'};
  const n=all.filter(x=>x.from!==m.id&&!(x.readBy||[]).includes(m.id)).length;
  return`<a class="card link chat-row" href="#/chat/${esc(q.id)}"><div class="row"><b>${esc(chatPartner(q))}</b>${n?`<span class="alert-count">${n}</span>`:''}</div><div class="mu">${esc(l.crop)} · ${last?esc(last.text.slice(0,60)):'No messages yet'}</div></a>`}).join('');
 return{title:'Messages',body:`<h2>Messages</h2><p class="mu">Chats open after a farmer accepts an inquiry.</p>${rows||empty('No chats yet','When a farmer accepts an inquiry, you can chat here.')}`};
};

// Saves a new message and refreshes the page.
function sendMsg(iid,text){
 const q=IQ().find(x=>x.id===iid),m=me();
 if(!q||q.status!=='accepted'||![q.buyerId,q.farmerId].includes(m.id)||!text.trim())return;
 SMS([...MS(),{id:'m'+Date.now(),iid,from:m.id,text:text.trim().slice(0,500),t:Date.now(),readBy:[m.id]}]);
 render();scrollChat();
}

// Scrolls the chat list to the newest message.
function scrollChat(){const b=document.getElementById('chatBox');if(b)b.scrollTop=b.scrollHeight}

document.addEventListener('submit',e=>{const f=e.target;if(f.dataset.form==='chat')sendMsg(f.iid.value,f.text.value)});
document.addEventListener('click',e=>{const a=e.target.closest('[data-act^="quickMsg:"]');if(a)sendMsg(location.hash.split('/')[2],a.dataset.act.slice(9))});
addEventListener('hashchange',()=>setTimeout(scrollChat,0));
setTimeout(scrollChat,50);
