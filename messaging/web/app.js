const $ = id => document.getElementById(id);
let currentUser = null, recipient = null;
async function api(path, options={}) {
  const response = await fetch(path, { credentials:"same-origin", headers:{"content-type":"application/json",...(options.headers||{})}, ...options });
  const data = response.status === 204 ? {} : await response.json().catch(()=>({error:"Unexpected server response."}));
  if (!response.ok) throw new Error(data.error || "Request failed.");
  return data;
}
function showMessage(text, node="messageStatus"){ $(node).textContent=text; }
function renderMessages(items) {
  const thread=$("thread"); thread.replaceChildren();
  for (const item of items) {
    const box=document.createElement("div"); box.className="message"+(item.sender_handle===currentUser.handle?" mine":"");
    const body=document.createElement("div"); body.textContent=item.body;
    const meta=document.createElement("small"); meta.textContent=item.sender_handle+" · "+new Date(item.created_at*1000).toLocaleString();
    box.append(body,meta); thread.append(box);
  }
  thread.scrollTop=thread.scrollHeight;
}
async function loadThread() {
  if(!recipient)return;
  try { const data=await api("/api/messages?with="+encodeURIComponent(recipient.handle)); renderMessages(data.messages||[]); $("deleteConversation").disabled=false; }
  catch(e){ $("thread").textContent=e.message; }
}
async function boot() {
  try {
    const data=await api("/api/me"); currentUser=data.user;
    $("welcome").classList.add("hidden"); $("app").classList.remove("hidden"); $("logout").classList.remove("hidden");
    $("identity").textContent="Signed in with Microsoft · "+currentUser.display_name;
    $("handle").value=currentUser.handle; $("gamertag").value=currentUser.minecraft_gamertag||"";
  } catch { /* signed out */ }
}
$("saveProfile").onclick=async()=>{
  try { await api("/api/profile",{method:"PUT",body:JSON.stringify({handle:$("handle").value,minecraftGamertag:$("gamertag").value})}); showMessage("Profile saved. Gamertag remains unverified.","profileStatus"); await boot(); }
  catch(e){showMessage(e.message,"profileStatus");}
};
$("findUser").onclick=async()=>{
  try{
    const data=await api("/api/users?handle="+encodeURIComponent($("lookup").value.trim()));
    recipient=data.user; $("activeRecipient").textContent="Conversation with @"+recipient.handle;
    const tag=recipient.minecraft_gamertag ? " · Minecraft: "+recipient.minecraft_gamertag+" (self-reported)" : " · No gamertag supplied";
    $("person").textContent=recipient.display_name+" · @"+recipient.handle+tag;
    $("message").disabled=false;$("send").disabled=false;$("deleteConversation").disabled=false;await loadThread();
  }catch(e){$("person").textContent=e.message;recipient=null;$("message").disabled=true;$("send").disabled=true;$("deleteConversation").disabled=true;}
};
$("send").onclick=async()=>{
  if(!recipient)return;const body=$("message").value.trim();if(!body)return;
  try{await api("/api/messages",{method:"POST",body:JSON.stringify({to:recipient.handle,body})});$("message").value="";showMessage("Message sent.");await loadThread();}
  catch(e){showMessage(e.message);}
};
$("deleteConversation").onclick=async()=>{
  if(!recipient||!confirm("Permanently delete this conversation from Elarumi Messaging?"))return;
  try{await api("/api/messages?with="+encodeURIComponent(recipient.handle),{method:"DELETE"});$("thread").replaceChildren();showMessage("Conversation deleted.");}
  catch(e){showMessage(e.message);}
};
$("deleteAccount").onclick=async()=>{
  if(!confirm("Permanently delete your Elarumi Messaging account, profile, blocks, reports and stored messages? This cannot be undone."))return;
  try{await api("/api/account",{method:"DELETE"});location.reload();}
  catch(e){showMessage(e.message,"profileStatus");}
};
$("block").onclick=async()=>{
  try{await api("/api/blocks",{method:"POST",body:JSON.stringify({handle:$("safetyHandle").value})});showMessage("User blocked.","safetyStatus");if(recipient&&recipient.handle===$("safetyHandle").value){recipient=null;$("message").disabled=true;$("send").disabled=true;$("thread").textContent="Conversation blocked."}}
  catch(e){showMessage(e.message,"safetyStatus");}
};
$("report").onclick=async()=>{
  const details=prompt("Optional details for the moderation report (do not include sensitive personal data):")||"";
  try{await api("/api/reports",{method:"POST",body:JSON.stringify({handle:$("safetyHandle").value,category:"harassment-or-abuse",details})});showMessage("Report submitted.","safetyStatus");}
  catch(e){showMessage(e.message,"safetyStatus");}
};
$("logout").onclick=async()=>{await fetch("/auth/logout",{method:"POST",credentials:"same-origin"});location.reload();};
boot();
