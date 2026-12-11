const STORAGE_KEY='pahu_demo_v1';
const starterChats=[
 {id:'c1',name:'Aman',avatar:'A',messages:[{id:'m1',text:'Hey! PAHU kaisa lag raha hai?',mine:false,time:'09:40'}]},
 {id:'c2',name:'Family Group',avatar:'👨‍👩‍👧',messages:[{id:'m2',text:'Welcome to our group!',mine:false,time:'08:15'}]},
 {id:'c3',name:'Priya',avatar:'P',messages:[]}
];
let chats;try{chats=JSON.parse(localStorage.getItem(STORAGE_KEY))||starterChats}catch{chats=starterChats}
let activeChatId=null,replyTarget=null,localStream=null;
const el=id=>document.getElementById(id);
function save(){localStorage.setItem(STORAGE_KEY,JSON.stringify(chats))}
function escapeHTML(value){return String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]))}
function activeChat(){return chats.find(chat=>chat.id===activeChatId)}
function lastMessage(chat){const msg=chat.messages.at(-1);return msg?(msg.text||msg.file||'Attachment'):'No messages yet'}
function renderChatList(){
 const query=el('search').value.toLowerCase();
 el('chatlist').innerHTML=chats.filter(c=>c.name.toLowerCase().includes(query)||lastMessage(c).toLowerCase().includes(query)).map(c=>`
 <div class="chatitem ${c.id===activeChatId?'selected':''}" data-chat-id="${c.id}">
  <div class="avatar">${escapeHTML(c.avatar)}</div><div class="chatmeta">
   <div class="chathead"><span class="chatname">${escapeHTML(c.name)}</span><span class="time">${c.messages.at(-1)?.time||''}</span></div>
   <div class="preview">${escapeHTML(lastMessage(c))}</div>
  </div>
 </div>`).join('')||'<p class="notice">No chats found</p>';
 document.querySelectorAll('[data-chat-id]').forEach(node=>node.addEventListener('click',()=>openChat(node.dataset.chatId)));
}
function openChat(id){
 activeChatId=id;const chat=activeChat();if(!chat)return;
 el('app').classList.add('chat-open');el('welcome').hidden=true;el('chatview').hidden=false;
 el('headName').textContent=chat.name;el('headAvatar').textContent=chat.avatar;
 renderChatList();renderMessages();
}
function renderMessages(){
 const chat=activeChat();if(!chat)return;
 el('messages').innerHTML='<div class="day">TODAY</div>'+chat.messages.map(m=>`
 <article class="msg ${m.mine?'mine':''}">
  ${m.reply?`<div class="replyquote">${escapeHTML(m.reply)}</div>`:''}
  ${m.file?`<div>📎 ${escapeHTML(m.file)}</div>`:''}
  ${m.text?`<div>${escapeHTML(m.text).replace(/\\n/g,'<br>')}</div>`:''}
  <div class="stamp">${m.time} ${m.mine?'✓✓':''}</div>
  <div class="actions">
   <button class="mini" data-action="reply" data-id="${m.id}">Reply</button>
   <button class="mini" data-action="copy" data-id="${m.id}">Copy</button>
   <button class="mini" data-action="forward" data-id="${m.id}">Forward</button>
   <button class="mini" data-action="delete" data-id="${m.id}">Delete</button>
  </div>
 </article>`).join('')||'<div class="notice">No messages yet. Say hello 👋</div>';
 el('messages').scrollTop=el('messages').scrollHeight;
 document.querySelectorAll('[data-action]').forEach(btn=>btn.addEventListener('click',()=>handleMessageAction(btn.dataset.action,btn.dataset.id)));
}
function clock(){return new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})}
function sendMessage(text,file=''){
 const chat=activeChat();if(!chat)return;
 chat.messages.push({id:'m'+Date.now(),text,file,mine:true,time:clock(),reply:replyTarget?.text||''});
 replyTarget=null;el('replybar').classList.remove('show');save();renderMessages();renderChatList();
}
function handleMessageAction(action,id){
 const chat=activeChat(),message=chat?.messages.find(m=>m.id===id);if(!message)return;
 if(action==='copy'){
  const value=message.text||message.file||'';
  if(navigator.clipboard?.writeText)navigator.clipboard.writeText(value).then(()=>alert('Message copied')).catch(()=>alert(value));
  else alert(value);
 }
 if(action==='reply'){replyTarget=message;el('replytext').textContent='Replying to: '+(message.text||message.file);el('replybar').classList.add('show');el('messageInput').focus()}
 if(action==='delete'&&confirm('Delete this message from this browser demo?')){chat.messages=chat.messages.filter(m=>m.id!==id);save();renderMessages();renderChatList()}
 if(action==='forward'){
  const others=chats.filter(c=>c.id!==activeChatId);if(!others.length){alert('Create another chat first.');return}
  const answer=prompt('Forward to: '+others.map(c=>c.name).join(', ')+'\\nType the exact chat name:');
  const target=others.find(c=>c.name.toLowerCase()===String(answer||'').toLowerCase());
  if(target){target.messages.push({id:'m'+Date.now(),text:message.text||'',file:message.file||'',mine:true,time:clock()});save();renderChatList();alert('Forwarded in this demo.')}
 }
}
el('composer').addEventListener('submit',event=>{event.preventDefault();const input=el('messageInput'),value=input.value.trim();if(value){sendMessage(value);input.value='';input.style.height='auto'}});
el('messageInput').addEventListener('input',event=>{event.target.style.height='auto';event.target.style.height=Math.min(event.target.scrollHeight,120)+'px'});
el('fileInput').addEventListener('change',event=>{const file=event.target.files[0];if(file){sendMessage('',file.name);event.target.value=''}});
el('emojiBtn').addEventListener('click',()=>{el('messageInput').value+='😊';el('messageInput').focus()});
el('cancelReply').addEventListener('click',()=>{replyTarget=null;el('replybar').classList.remove('show')});
el('search').addEventListener('input',renderChatList);
el('newChat').addEventListener('click',()=>{el('chatName').value='';el('modalback').classList.add('show');el('chatName').focus()});
el('cancelModal').addEventListener('click',()=>el('modalback').classList.remove('show'));
el('createChat').addEventListener('click',()=>{
 const name=el('chatName').value.trim();if(!name){alert('Enter a name');return}
 const chat={id:'c'+Date.now(),name,avatar:name[0].toUpperCase(),messages:[]};
 chats.unshift(chat);save();el('modalback').classList.remove('show');renderChatList();openChat(chat.id);
});
el('chatName').addEventListener('keydown',event=>{if(event.key==='Enter')el('createChat').click()});
el('back').addEventListener('click',()=>el('app').classList.remove('chat-open'));
el('chatInfo').addEventListener('click',()=>alert('PAHU demo: messages are stored only in this browser.'));
el('aboutBtn').addEventListener('click',()=>alert('PAHU is an independent messaging app prototype.'));
el('videoCall').addEventListener('click',()=>{el('callTitle').textContent='Video call with '+(activeChat()?.name||'contact');el('callStatus').textContent='Camera preview • Demo mode';el('callback').classList.add('show')});
el('startCamera').addEventListener('click',async()=>{
 if(!navigator.mediaDevices?.getUserMedia){el('callStatus').textContent='Camera is unavailable. Open the site over HTTPS in a modern browser.';return}
 try{localStream=await navigator.mediaDevices.getUserMedia({video:true,audio:true});el('localVideo').srcObject=localStream;el('localVideo').style.display='block';el('callStatus').textContent='Camera and microphone enabled. Local preview only.';el('startCamera').textContent='Camera enabled'}
 catch(error){el('callStatus').textContent='Camera/microphone permission denied or device unavailable.'}
});
function closeCall(){if(localStream){localStream.getTracks().forEach(track=>track.stop());localStream=null}el('localVideo').srcObject=null;el('localVideo').style.display='none';el('startCamera').textContent='Enable camera';el('callback').classList.remove('show')}
el('closeCall').addEventListener('click',closeCall);
el('callback').addEventListener('click',event=>{if(event.target===el('callback'))closeCall()});
renderChatList();
