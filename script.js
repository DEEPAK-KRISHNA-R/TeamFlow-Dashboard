let currentUser = null;

// --- Login/Signup ---
function showSignup(){ document.getElementById('login-form').style.display='none'; document.getElementById('signup-form').style.display='block'; }
function showLogin(){ document.getElementById('login-form').style.display='block'; document.getElementById('signup-form').style.display='none'; }

function signup(){
  const name = document.getElementById('signup-name').value;
  const email = document.getElementById('signup-email').value;
  const password = document.getElementById('signup-password').value;
  let users = JSON.parse(localStorage.getItem('users')) || [];
  if(users.find(u => u.email===email)){ alert('User exists!'); return; }
  const user = {id:Date.now(), name,email,password};
  users.push(user); localStorage.setItem('users',JSON.stringify(users));
  alert('Signup successful!'); showLogin();
}

function login(){
  const email = document.getElementById('login-email').value;
  const password = document.getElementById('login-password').value;
  let users = JSON.parse(localStorage.getItem('users')) || [];
  const user = users.find(u=>u.email===email && u.password===password);
  if(user){ currentUser=user; localStorage.setItem('currentUser',JSON.stringify(user)); window.location.href='dashboard.html'; }
  else alert('Invalid credentials!');
}

// --- Dashboard Data ---
let workspaces = JSON.parse(localStorage.getItem('workspaces')) || [];
let notes = JSON.parse(localStorage.getItem('notes')) || [];
let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
let messages = JSON.parse(localStorage.getItem('messages')) || [];

// --- Modals ---
function openAddWorkspaceModal(){ document.getElementById('workspace-modal').style.display='flex'; }
function openAddNoteModal(){ document.getElementById('note-modal').style.display='flex'; }
function openAddTaskModal(){ document.getElementById('task-modal').style.display='flex'; }
function closeModal(id){ document.getElementById(id).style.display='none'; }

// --- Workspaces ---
function addWorkspace(){
  const name = document.getElementById('workspace-name').value.trim();
  if(name){ workspaces.push({id:Date.now(), name, members:[currentUser.id]}); localStorage.setItem('workspaces',JSON.stringify(workspaces)); displayWorkspaces(); closeModal('workspace-modal'); document.getElementById('workspace-name').value=''; }
}
function displayWorkspaces(){
  const list = document.getElementById('workspace-list'); list.innerHTML='';
  workspaces.forEach(ws=>{ const li=document.createElement('div'); li.textContent=ws.name; li.className='workspace'; list.appendChild(li); });
}

// --- Notes ---
function addNote(){
  const content = document.getElementById('note-content').value.trim();
  if(content){ notes.push({id:Date.now(), content}); localStorage.setItem('notes',JSON.stringify(notes)); displayNotes(); closeModal('note-modal'); document.getElementById('note-content').value=''; }
}
function displayNotes(){
  const container=document.getElementById('notes-container'); container.innerHTML='';
  notes.forEach(note=>{ const div=document.createElement('div'); div.className='card'; div.textContent=note.content; container.appendChild(div); });
}

// --- Tasks ---
function addTask(){
  const title = document.getElementById('task-title').value.trim();
  const status = document.getElementById('task-status').value;
  if(title){ const task={id:'task'+Date.now(), title, status}; tasks.push(task); localStorage.setItem('tasks',JSON.stringify(tasks)); displayTasks(); closeModal('task-modal'); document.getElementById('task-title').value=''; }
}
function displayTasks(){
  ['todo','inprogress','done'].forEach(id=>{ const col=document.getElementById(id); col.innerHTML='<h3>'+id.charAt(0).toUpperCase()+id.slice(1)+'</h3>'; });
  tasks.forEach(task=>{
    const div=document.createElement('div'); div.className='task'; div.id=task.id; div.textContent=task.title; div.draggable=true; div.ondragstart=drag;
    document.getElementById(task.status).appendChild(div);
  });
}
function allowDrop(ev){ ev.preventDefault(); }
function drag(ev){ ev.dataTransfer.setData("text", ev.target.id); }
function drop(ev){ ev.preventDefault(); const data=ev.dataTransfer.getData("text"); const task=tasks.find(t=>t.id===data); task.status=ev.target.id; localStorage.setItem('tasks',JSON.stringify(tasks)); displayTasks(); }

// --- Chat ---
function sendMessage(){ const input=document.getElementById('chat-input'); const msg=input.value.trim(); if(msg){ messages.push({user:currentUser.name,message:msg}); localStorage.setItem('messages',JSON.stringify(messages)); input.value=''; displayMessages(); } }
function displayMessages(){ const box=document.getElementById('chat-box'); box.innerHTML=''; messages.forEach(m=>{ const div=document.createElement('div'); div.className='message'; div.textContent=m.user+': '+m.message; box.appendChild(div); box.scrollTop=box.scrollHeight; }); }

// --- Online Users ---
function displayOnlineUsers(){ const list=document.getElementById('online-users'); list.innerHTML=''; let users=JSON.parse(localStorage.getItem('users'))||[]; users.forEach(u=>{ const li=document.createElement('li'); li.textContent=u.name; list.appendChild(li); }); }

// --- Search ---
function searchContent(){
  const query=document.getElementById('search-bar').value.toLowerCase();
  document.querySelectorAll('.card').forEach(c=>{ c.style.display=c.textContent.toLowerCase().includes(query)?'block':'none'; });
}

// --- Theme ---
function toggleTheme(){ document.body.classList.toggle('dark-mode'); }

// --- Logout ---
function logout(){ localStorage.removeItem('currentUser'); window.location.href='index.html'; }

// --- Auto Refresh ---
setInterval(()=>{ displayWorkspaces(); displayNotes(); displayTasks(); displayMessages(); displayOnlineUsers(); },2000);

// --- Initialize Dashboard ---
window.onload=()=>{
  currentUser=JSON.parse(localStorage.getItem('currentUser'));
  if(!currentUser && window.location.href.includes('dashboard.html')) window.location.href='index.html';
  displayWorkspaces(); displayNotes(); displayTasks(); displayMessages(); displayOnlineUsers();
};
