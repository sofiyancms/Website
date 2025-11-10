const API = {
  AUTH: '/api/auth',
  TUTORIALS: '/api/tutorials',
  QUIZZES: '/api/quizzes',
  AI: '/api/ai/ask'
};

function showSection(id){
  document.querySelectorAll('main section').forEach(s=>s.classList.add('hidden'));
  document.getElementById(id).classList.remove('hidden');
}

// Auth helpers
function authHeaders(){
  const token = localStorage.getItem('token');
  return token ? { 'Authorization': 'Bearer ' + token, 'Content-Type':'application/json' } : { 'Content-Type':'application/json' };
}

async function signup(e){
  e.preventDefault();
  const f = e.target;
  const data = { name:f.name.value, email:f.email.value, password:f.password.value };
  const res = await fetch(API.AUTH + '/signup',{ method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(data) });
  const json = await res.json();
  if (json.error) return alert(json.error);
  localStorage.setItem('token', json.token);
  setUser(json.user);
  showSection('home');
}

async function login(e){
  e.preventDefault();
  const f = e.target;
  const data = { email:f.email.value, password:f.password.value };
  const res = await fetch(API.AUTH + '/login',{ method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(data) });
  const json = await res.json();
  if (json.error) return alert(json.error);
  localStorage.setItem('token', json.token);
  setUser(json.user);
  showSection('home');
}

function logout(){
  localStorage.removeItem('token');
  document.getElementById('user-info').textContent='';
  document.getElementById('logout-btn').style.display='none';
  document.getElementById('login-btn').style.display='inline-block';
}

function setUser(user){
  document.getElementById('user-info').textContent = user.name + (user.role === 'admin' ? ' (admin)' : '');
  document.getElementById('logout-btn').style.display='inline-block';
  document.getElementById('login-btn').style.display='none';
  if (user.role === 'admin') document.getElementById('admin-tutorials').style.display='block';
}

// load tutorials
async function loadTutorials(){
  const res = await fetch(API.TUTORIALS);
  const list = await res.json();
  const container = document.getElementById('tutorial-list');
  container.innerHTML = list.map(t=>{
    const videoBtn = t.videoUrl ? `<p><a class="video-link" href="${escapeHtml(t.videoUrl)}" target="_blank" rel="noopener">▶ Watch</a></p>` : '';
    const level = t.level ? `<small class="level">${escapeHtml(t.level)}</small>` : '';
    return `
    <div class="card">
      <h3>${escapeHtml(t.title)} ${level}</h3>
      <small>${t.language||''}</small>
      <p>${escapeHtml(t.content || '')}</p>
      ${videoBtn}
    </div>
  `}).join('');
}

// open video modal: supports YouTube URLs and generic links
function openVideo(url){
  const modal = document.getElementById('video-modal');
  const frame = document.getElementById('video-frame');
  // try to convert YouTube watch?v= to embed
  let embed = url;
  try{
    const u = new URL(url);
    if (u.hostname.includes('youtube.com')){
      const v = u.searchParams.get('v');
      if (v) embed = `https://www.youtube.com/embed/${v}`;
    } else if (u.hostname === 'youtu.be'){
      const v = u.pathname.slice(1);
      if (v) embed = `https://www.youtube.com/embed/${v}`;
    }
  }catch(e){ }
  frame.innerHTML = `<iframe src="${escapeHtml(embed)}" allowfullscreen></iframe>`;
  modal.classList.remove('hidden');
}

function closeVideo(){
  const modal = document.getElementById('video-modal');
  const frame = document.getElementById('video-frame');
  frame.innerHTML = '';
  modal.classList.add('hidden');
}

async function createTutorial(e){
  e.preventDefault();
  const form = e.target;
  const body = { title: form.title.value, language: form.language.value, content: form.content.value };
  const res = await fetch(API.TUTORIALS, { method:'POST', headers: authHeaders(), body: JSON.stringify(body) });
  const json = await res.json();
  if (json.error) return alert(json.error || 'Error');
  form.reset();
  loadTutorials();
}

// quizzes
async function loadQuiz(){
  const diff = document.getElementById('difficulty').value;
  const res = await fetch(API.QUIZZES + '?difficulty=' + diff);
  const quizzes = await res.json();
  const container = document.getElementById('quiz-container');
  if (!quizzes || quizzes.length===0) { container.innerHTML = '<p>No quizzes available</p>'; return }
  // render first question with navigation
  window._quiz = { questions: quizzes, current: 0, answers: [] };
  renderQuizQuestion();
}

function renderQuizQuestion(){
  const qdata = window._quiz;
  const q = qdata.questions[qdata.current];
  const container = document.getElementById('quiz-container');
  container.innerHTML = `
    <div class="quiz-card">
      <p class="progress">Question ${qdata.current+1} / ${qdata.questions.length}</p>
      <h3>${escapeHtml(q.question)}</h3>
      <div class="options">
        ${q.options.map((opt, idx)=>`<button class="option-btn" onclick="selectOption(${idx})" data-idx="${idx}">${escapeHtml(opt)}</button>`).join('')}
      </div>
      <div class="quiz-footer">
        <button onclick="prevQuestion()" ${qdata.current===0?"disabled":""}>Previous</button>
        <div>
          <button onclick="nextQuestion()">${qdata.current===qdata.questions.length-1? 'Submit' : 'Next'}</button>
        </div>
      </div>
    </div>
  `;
  // mark selected if exists
  const sel = qdata.answers[qdata.current];
  if (typeof sel !== 'undefined'){
    const btns = container.querySelectorAll('.option-btn');
    btns.forEach(b=>{ if (Number(b.dataset.idx) === sel) b.classList.add('selected'); })
  }
}

function selectOption(idx){
  window._quiz.answers[window._quiz.current] = idx;
  // mark selection
  const container = document.getElementById('quiz-container');
  container.querySelectorAll('.option-btn').forEach(b=> b.classList.remove('selected'));
  const chosen = container.querySelector(`.option-btn[data-idx='${idx}']`);
  if (chosen) chosen.classList.add('selected');
}

function prevQuestion(){
  if (window._quiz.current === 0) return;
  window._quiz.current -= 1;
  renderQuizQuestion();
}

function nextQuestion(){
  if (window._quiz.current === window._quiz.questions.length - 1){
    // submit
    submitQuiz(window._quiz.questions);
    return;
  }
  window._quiz.current += 1;
  renderQuizQuestion();
}

function submitQuiz(quizzes){
  let score = 0;
  const answers = window._quiz && window._quiz.answers ? window._quiz.answers : [];
  quizzes.forEach((q,i)=>{
    const sel = answers[i];
    if (typeof sel !== 'undefined' && Number(sel) === q.answer) score++;
  });
  const container = document.getElementById('quiz-container');
  container.innerHTML = `<div class="quiz-card"><h3>Your score: ${score} / ${quizzes.length}</h3><p>Thank you for taking the quiz.</p></div>`;
}

// chatbot
async function sendMessage(){
  const input = document.getElementById('chat-input');
  const text = input.value.trim();
  if (!text) return;
  appendChat('You', text, 'user');
  input.value = '';
  // call backend AI endpoint
  const res = await fetch('/api/ai/ask', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ message: text }) });
  const json = await res.json();
  appendChat('Bot', json.reply || '...', 'bot');
}

function appendChat(who, text, cls){
  const box = document.getElementById('chat-box');
  const p = document.createElement('p');
  p.className = cls === 'user' ? 'user' : 'bot';
  p.innerHTML = `<strong>${who}:</strong> ${escapeHtml(text)}`;
  box.appendChild(p);
  box.scrollTop = box.scrollHeight;
}

function escapeHtml(str){
  if (!str) return '';
  return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

// initial load
document.addEventListener('DOMContentLoaded', ()=>{
  loadTutorials();
  loadQuiz();
});
