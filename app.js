(() => {
'use strict';
const SUPABASE_URL = 'https://ayxttjxqptkhaqffkutx.supabase.co';
const SUPABASE_KEY = 'sb_publishable_Smo85sk4eGB0OFqRUFmlpA_qdMgzzku';
const client = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
const $ = id => document.getElementById(id);
let currentUser = null, currentProfile = null, activeConversation = null, activePeer = null, messageChannel = null, toastTimer = null;
const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function toast(message){$('toast').textContent=message;$('toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('show'),3200)}
function setStatus(message){$('authStatus').textContent=message}
function shortName(name){return (name||'P').trim().charAt(0).toUpperCase()||'P'}
function formatTime(value){return new Date(value).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})}
async function loadProfile(user, metadata={}){
 let {data,error}=await client.from('pahu_profiles').select('*').eq('id',user.id).maybeSingle();
 if(error) throw error;
 if(!data){
  const username=String(metadata.username||user.user_metadata?.username||'').trim();
  const displayName=String(metadata.display_name||user.user_metadata?.display_name||'PAHU User').trim();
  if(!/^[A-Za-z0-9_]{3,24}$/.test(username)) throw new Error('Your profile username is missing. Please sign out and sign in again with a valid username.');
  const result=await client.from('pahu_profiles').insert({id:user.id,username,display_name:displayName}).select().single();
  if(result.error) throw result.error;
  data=result.data;
 }
 currentProfile=data;$('myName').textContent=data.display_name;$('myHandle').textContent='@'+data.username;$('myAvatar').textContent=shortName(data.display_name);
}
async function showApp(user){
 currentUser=user;$('authScreen').hidden=true;$('appScreen').hidden=false;
 try{await loadProfile(user,user.user_metadata||{});await loadChats()}
 catch(error){toast(error.message||'Could not load your profile');console.error(error)}
}
async function loadChats(){
 const memberResult=await client.from('pahu_conversation_members').select('conversation_id').eq('user_id',currentUser.id);
 if(memberResult.error) throw memberResult.error;
 const ids=[...new Set((memberResult.data||[]).map(x=>x.conversation_id))];
 if(!ids.length){$('chatList').innerHTML='<p class="muted empty">No chats yet. Find someone by username.</p>';return}
 const convResult=await client.from('pahu_conversations').select('id,title,is_group,updated_at').in('id',ids).order('updated_at',{ascending:false});
 if(convResult.error) throw convResult.error;
 const convs=convResult.data||[];
 const allMembers=await client.from('pahu_conversation_members').select('conversation_id,user_id').in('conversation_id',ids);
 if(allMembers.error) throw allMembers.error;
 const peerIds=[...new Set((allMembers.data||[]).map(x=>x.user_id).filter(id=>id!==currentUser.id))];
 const profileResult=peerIds.length?await client.from('pahu_profiles').select('id,username,display_name').in('id',peerIds):{data:[],error:null};
 if(profileResult.error) throw profileResult.error;
 const profiles=new Map((profileResult.data||[]).map(p=>[p.id,p]));
 const peersByConversation=new Map();
 for(const member of allMembers.data||[]){if(member.user_id!==currentUser.id && !peersByConversation.has(member.conversation_id)){peersByConversation.set(member.conversation_id,profiles.get(member.user_id))}}
 $('chatList').innerHTML=convs.map(c=>{
  const peer=peersByConversation.get(c.id);const title=c.is_group?(c.title||'Group'):peer?.display_name||'Conversation';
  return '<div class="chat-item '+(c.id===activeConversation?'active':'')+'" data-conversation="'+c.id+'"><div class="avatar">'+escapeHTML(shortName(title))+'</div><div class="chat-copy"><strong>'+escapeHTML(title)+'</strong><span>'+(peer?'@'+escapeHTML(peer.username):'Group chat')+'</span></div></div>'
 }).join('')||'<p class="muted empty">No chats yet.</p>';
 document.querySelectorAll('[data-conversation]').forEach(node=>node.addEventListener('click',()=>openConversation(node.dataset.conversation,peersByConversation.get(node.dataset.conversation))));
}
async function searchPeople(){
 const username=$('userSearch').value.trim().replace(/^@/,'');
 if(username.length<3){toast('Enter at least 3 username characters');return}
 const {data,error}=await client.from('pahu_profiles').select('id,username,display_name').ilike('username',username).neq('id',currentUser.id).limit(8);
 if(error){toast(error.message);return}
 $('searchResults').innerHTML=(data||[]).map(p=>'<div class="person-result"><span><strong>'+escapeHTML(p.display_name)+'</strong><br><span class="muted">@'+escapeHTML(p.username)+'</span></span><button data-start-chat="'+p.id+'">Message</button></div>').join('')||'<p class="muted empty">No matching user found.</p>';
 document.querySelectorAll('[data-start-chat]').forEach(btn=>btn.addEventListener('click',()=>startConversation(btn.dataset.startChat)));
}
async function startConversation(peerId){
 try{
  // Reuse an existing one-to-one conversation instead of creating duplicates.
  const mine=await client.from('pahu_conversation_members').select('conversation_id').eq('user_id',currentUser.id);
  if(mine.error) throw mine.error;
  const ids=[...new Set((mine.data||[]).map(row=>row.conversation_id))];
  let existingId=null;
  if(ids.length){
   const shared=await client.from('pahu_conversation_members').select('conversation_id,user_id').in('conversation_id',ids).in('user_id',[currentUser.id,peerId]);
   if(shared.error) throw shared.error;
   const grouped=new Map();
   for(const row of shared.data||[]){
    if(!grouped.has(row.conversation_id))grouped.set(row.conversation_id,new Set());
    grouped.get(row.conversation_id).add(row.user_id);
   }
   existingId=[...grouped.entries()].find(([id,members])=>members.size===2&&members.has(currentUser.id)&&members.has(peerId))?.[0]||null;
  }
  const {data:peer,error:peerError}=await client.from('pahu_profiles').select('id,username,display_name').eq('id',peerId).single();
  if(peerError) throw peerError;
  let conversationId=existingId;
  if(!conversationId){
   const {data:conversation,error}=await client.from('pahu_conversations').insert({created_by:currentUser.id,is_group:false}).select('id').single();
   if(error) throw error;
   const added=await client.from('pahu_conversation_members').insert([{conversation_id:conversation.id,user_id:currentUser.id,role:'owner'},{conversation_id:conversation.id,user_id:peerId,role:'member'}]);
   if(added.error) throw added.error;
   conversationId=conversation.id;
  }
  $('searchResults').innerHTML='';$('userSearch').value='';await loadChats();
  await openConversation(conversationId,peer);
 }catch(error){toast(error.message||'Could not start chat');console.error(error)}
}
async function openConversation(id,peer){
 activeConversation=id;activePeer=peer||null;
 $('welcome').hidden=true;$('chatPanel').hidden=false;$('appScreen').classList.add('chat-open');
 $('peerName').textContent=peer?.display_name||'Conversation';$('peerHandle').textContent=peer?'@'+peer.username:'Group chat';$('peerAvatar').textContent=shortName(peer?.display_name||'P');
 $('connectionState').textContent='Live chat';
 await loadMessages();await loadChats();subscribeMessages(id);
}
async function loadMessages(){
 const {data,error}=await client.from('pahu_messages').select('id,sender_id,body,created_at').eq('conversation_id',activeConversation).is('deleted_at',null).order('created_at',{ascending:true}).limit(300);
 if(error){toast(error.message);return}
 renderMessages(data||[]);
}
function renderMessages(rows){
 $('messages').innerHTML=rows.map(m=>'<article class="bubble '+(m.sender_id===currentUser.id?'mine':'')+'"><div>'+escapeHTML(m.body)+'</div><div class="stamp">'+formatTime(m.created_at)+'</div></article>').join('')||'<p class="muted empty" style="text-align:center">No messages yet. Send the first one.</p>';
 $('messages').scrollTop=$('messages').scrollHeight;
}
function subscribeMessages(id){
 if(messageChannel)client.removeChannel(messageChannel);
 messageChannel=client.channel('pahu-chat-'+id).on('postgres_changes',{event:'INSERT',schema:'public',table:'pahu_messages',filter:'conversation_id=eq.'+id},payload=>{
  const m=payload.new;
  if(m.deleted_at)return;
  const article=document.createElement('article');article.dataset.message=m.id;article.className='bubble '+(m.sender_id===currentUser.id?'mine':'');
  const body=document.createElement('div');body.textContent=m.body;const stamp=document.createElement('div');stamp.className='stamp';stamp.textContent=formatTime(m.created_at);article.append(body,stamp);
  if(!$('messages').querySelector('[data-message="'+m.id+'"]')){$('messages').append(article);$('messages').scrollTop=$('messages').scrollHeight}
 }).subscribe(status=>{$('connectionState').textContent=status==='SUBSCRIBED'?'Live':'Reconnecting…'});
}
const sendButton=$('authForm').querySelector('button[type="submit"]');
const cooldownKey=email=>'pahu-email-cooldown:'+email.toLowerCase();
const projectCooldownKey='pahu-project-email-cooldown';
function applyCooldown(until){
 const remaining=Math.max(0,until-Date.now());
 sendButton.disabled=remaining>0;
 sendButton.textContent=remaining>0?'Wait '+Math.ceil(remaining/1000)+'s':'Send sign-in link';
 if(remaining>0){setTimeout(()=>applyCooldown(until),Math.min(remaining,1000))}
}
function currentEmailCooldown(email){
 return Math.max(Number(localStorage.getItem(projectCooldownKey)||0),Number(localStorage.getItem(cooldownKey(email))||0));
}
$('email').addEventListener('input',()=>{
 const until=currentEmailCooldown($('email').value.trim());
 if(until>Date.now())applyCooldown(until);
});
$('authForm').addEventListener('submit',async event=>{
 event.preventDefault();
 const email=$('email').value.trim(),display_name=$('displayName').value.trim(),username=$('username').value.trim();
 if(!/^[A-Za-z0-9_]{3,24}$/.test(username)){setStatus('Username must be 3–24 letters, numbers or underscores.');return}
 const savedUntil=currentEmailCooldown(email);
 if(savedUntil>Date.now()){applyCooldown(savedUntil);setStatus('PAHU email sending is temporarily paused. Please wait for the timer.');return}
 sendButton.disabled=true;setStatus('Sending secure sign-in link…');
 const {error}=await client.auth.signInWithOtp({email,options:{emailRedirectTo:'https://projectmy929-commits.github.io/Pahu/',data:{display_name,username}}});
 const rateLimited=!!(error&&(error.status===429||error.code==='over_email_send_rate_limit'||/email rate limit exceeded/i.test(error.message||'')));
 const until=Date.now()+(rateLimited?60*60*1000:60*1000);
 localStorage.setItem(projectCooldownKey,String(until));
 localStorage.setItem(cooldownKey(email),String(until));
 applyCooldown(until);
 if(error){setStatus(rateLimited?'PAHU email limit reached. This project has a shared sending limit. Try again after the timer, or configure custom SMTP.':error.message)}
 else{setStatus('Sign-in email sent. Check your inbox and use the newest link only once.')}
});
const authHash=new URLSearchParams(location.hash.replace(/^#/,''));
if(authHash.get('error'))setStatus('Sign-in link expired or invalid. Return to PAHU and request a fresh link after the cooldown.');
$('searchBtn').addEventListener('click',searchPeople);$('userSearch').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();searchPeople()}});
$('messageForm').addEventListener('submit',async event=>{
 event.preventDefault();const body=$('messageInput').value.trim();if(!body||!activeConversation)return;
 $('messageInput').value='';const {error}=await client.from('pahu_messages').insert({conversation_id:activeConversation,sender_id:currentUser.id,body,message_type:'text'});
 if(error){$('messageInput').value=body;toast(error.message)}
});
$('signOut').addEventListener('click',async()=>{if(messageChannel)await client.removeChannel(messageChannel);await client.auth.signOut();location.reload()});
client.auth.onAuthStateChange((event,session)=>{if(session?.user&&$('appScreen').hidden){setTimeout(()=>showApp(session.user),0)}});
client.auth.getSession().then(({data,error})=>{if(error){setStatus(error.message);return}if(data.session)showApp(data.session.user)});
})();