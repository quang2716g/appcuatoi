/* ===========================================================
   script.js - StudyQuiz (REWRITE)
   - Hỗ trợ admin: thêm câu hỏi theo môn (lưu customQuizzes)
   - Gộp base QUIZZES + customQuizzes khi startQuiz()
   - Giữ các chức năng: shuffle, submit, history, theme, profile
   =========================================================== */

/* ================== STORAGE HELPER ================== */
const store = {
  get(k, def) {
    try {
      const raw = localStorage.getItem(k);
      return raw ? JSON.parse(raw) : def;
    } catch (e) {
      return def;
    }
  },
  set(k, v) { localStorage.setItem(k, JSON.stringify(v)); },
  remove(k) { localStorage.removeItem(k); }
};

/* ================== APP DATA ================== */
const SUBJECTS = [
  { id: 'toan', title: 'Toán', colorClass: 'subject-toan', icon: '📘' },
  { id: 'anh',  title: 'Tiếng Anh', colorClass: 'subject-anh', icon: '📗' },
  { id: 'ly',   title: 'Vật Lý', colorClass: 'subject-ly', icon: '📙' },
  { id: 'hoa',  title: 'Hóa Học', colorClass: 'subject-hoa', icon: '📕' }
];

// base QUIZZES (sample). Bạn có thể sửa / mở rộng.
const QUIZZES = {
  toan: [
    { question:"Nghiệm của x² - 5x + 6 = 0 là:", options:["x=2 hoặc x=3","x=1 hoặc x=6","x=-2 hoặc x=-3"], answer:0 },
    { question:"Diện tích tam giác có đáy 6 cm và chiều cao 4 cm là:", options:["12 cm²","24 cm²","18 cm²"], answer:0 },
    { question:"Tích của 2 số 3 và 7 là:", options:["21","10","24"], answer:0 },
    { question:"Giá trị biểu thức 2(x+3) khi x=2:", options:["10","7","14"], answer:0 },
    { question:"Số nguyên tố nhỏ nhất là:", options:["2","1","0"], answer:0 },
    { question:"Tìm x: 3x = 15", options:["5","6","45"], answer:0 },
    { question:"Biểu thức (x+1)(x-1) rút gọn thành:", options:["x²-1","x²+1","x²-2"], answer:0 },
    { question:"GTLN của dãy 1,3,5,2 là:", options:["5","3","2"], answer:0 },
    { question:"Số cạnh của một tam giác là:", options:["3","4","2"], answer:0 },
    { question:"Phần nguyên của 7/2 là:", options:["3","4","2"], answer:0 }
  ],
  anh: [
    { question:"Chọn dạng đúng: She (go) to school every day.", options:["goes","goed","go"], answer:0 },
    { question:"Từ đồng nghĩa với 'happy' là:", options:["sad","joyful","angry"], answer:1 },
    { question:"Từ 'apple' thuộc loại từ nào?", options:["Danh từ","Động từ","Tính từ"], answer:0 },
    { question:"Dịch: 'Tôi yêu tiếng Anh' ->", options:["I love English","I am loving English","I to love English"], answer:0 },
    { question:"Chọn đúng: They ____ at 8 pm.", options:["study","studies","studying"], answer:0 },
    { question:"Từ 'quickly' là:", options:["Trạng từ","Tính từ","Danh từ"], answer:0 },
    { question:"'She is taller ___ me' -> điền:", options:["than","then","that"], answer:0 },
    { question:"'I have been here ___ 2010' -> điền:", options:["since","for","from"], answer:0 },
    { question:"Câu phủ định của 'He likes coffee.'", options:["He does not like coffee.","He not likes coffee.","He like not coffee."], answer:0 },
    { question:"Which is a question?", options:["Where are you?","You are where.","You where are?"], answer:0 }
  ],
  ly: [
    { question:"Công thức tính vận tốc là:", options:["v = s / t","v = t / s","v = a * t"], answer:0 },
    { question:"Một vật chuyển động v=10 m/s trong 5s đi quãng đường:", options:["50 m","15 m","5 m"], answer:0 },
    { question:"Đơn vị đo cường độ dòng điện là:", options:["Ampe (A)","Vol (V)","Ohm (Ω)"], answer:0 },
    { question:"Định luật Ôm: U =", options:["R * I","I / R","P * I"], answer:0 },
    { question:"Tốc độ ánh sáng xấp xỉ:", options:["3×10^8 m/s","3×10^6 m/s","3×10^5 m/s"], answer:0 },
    { question:"Độ lớn lực là:", options:["F = m * a","F = m / a","F = m + a"], answer:0 },
    { question:"Thiết bị đo điện trở là:", options:["Ôm kế (Ohmmeter)","Vôn kế","Ampe kế"], answer:0 },
    { question:"Tiếng Anh của 'dao động' là:", options:["oscillation","rotation","translation"], answer:0 },
    { question:"Quãng đường rơi tự do sau t giây: s = ", options:["1/2 g t²","g t","g / 2 t"], answer:0 },
    { question:"Tính năng: 'cường độ' thường liên quan đến", options:["lực/điện/âm","nhiệt","màu sắc"], answer:0 }
  ],
  hoa: [
    { question:"Phương trình: HCl + NaOH → ?", options:["NaCl + H₂O","NaOH + H₂","Na + Cl₂"], answer:0 },
    { question:"Hóa trị của O trong H₂O là:", options:["II","I","III"], answer:0 },
    { question:"Mol là đơn vị đo:", options:["lượng chất","khối lượng","thể tích"], answer:0 },
    { question:"Phản ứng oxi hóa khử thường liên quan đến:", options:["chuyển electron","tách nước","đóng băng"], answer:0 },
    { question:"Tỉ lệ nguyên tử H:C:O trong glucose C6H12O6 là:", options:["6:12:6","6:6:12","1:2:1"], answer:0 },
    { question:"Chất nào là axit mạnh?", options:["HCl","CH3COOH","H2O"], answer:0 },
    { question:"Khối lượng mol CO2 xấp xỉ:", options:["44 g/mol","28 g/mol","18 g/mol"], answer:0 },
    { question:"Phản ứng trung hòa là giữa:", options:["axit + bazơ","axit + axit","bazơ + bazơ"], answer:0 },
    { question:"Dãy ... là kim loại?", options:["Na, Fe, Al","Cl, O, N","S, P, Cl"], answer:0 },
    { question:"Điện phân nước tạo khí:", options:["H2 và O2","CO2","N2"], answer:0 }
  ]
};

/* ================== CACHED DOM (graceful getters) ================== */
function $id(id){ return document.getElementById(id); }

const subjectsGrid = $id('subjectsGrid');
const quizArea = $id('quizArea');
const quizHeader = $id('quizHeader');
const quizTitle = $id('quizTitle');
const quizMeta = $id('quizMeta');
const questionsContainer = $id('questionsContainer');
const progressFill = $id('progressFill');
const quizActions = $id('quizActions');
const prevBtn = $id('prevBtn');
const nextBtn = $id('nextBtn');
const submitBtn = $id('submitBtn');
const restartBtn = $id('restartBtn');
const scoreSummary = $id('scoreSummary');
const historyList = $id('historyList');
const totalScoreEl = $id('totalScore');
const totalAttemptsEl = $id('totalAttempts');

const displayNameInput = $id('displayName');
const saveNameBtn = $id('saveName');
const toggleThemeBtn = $id('toggleTheme');
const greetingEl = $id('greeting');
const subGreetingEl = $id('subGreeting');
const shuffleBtn = $id('shuffleBtn');
const resetProgressBtn = $id('resetProgressBtn');
const clearHistoryBtn = $id('clearHistoryBtn');

/* admin elements (may be absent) */
const adminBtn = $id('admin-btn');
const adminPanel = $id('admin-panel');
const addQuestionBtn = $id('add-question-btn');
const adminSubjectSelect = $id('admin-subject'); // optional select to choose subject in admin panel
const newQuestionInput = $id('new-question');
const optA = $id('optionA');
const optB = $id('optionB');
const optC = $id('optionC');
const optD = $id('optionD');
const correctSelect = $id('correct-answer');

/* ================== RUNTIME STATE ================== */
let currentSubject = null;
let currentQuestions = [];
let currentIndex = 0;
let answers = []; // chosen option indices
let submitted = false;
let totalScore = store.get('totalScore', 0);
let totalAttempts = store.get('totalAttempts', 0);
let history = store.get('history', []);

/* ================== BOOTSTRAP ================== */
renderSubjects();
renderStats();
loadProfile();
renderHistory();

/* ================== HELPERS ================== */

// Merge base QUIZZES and custom questions from localStorage (key: customQuizzes)
function getMergedQuestions(subject) {
  // base copy
  const base = (QUIZZES[subject] || []).map(q => ({ ...q }));
  const custom = store.get('customQuizzes', {});
  if(custom && custom[subject] && Array.isArray(custom[subject])) {
    // custom questions expected shape: { question, options: [...], answer: number }
    custom[subject].forEach(item => {
      try {
        // normalize
        const q = {
          question: item.question || "(Câu hỏi mới)",
          options: Array.isArray(item.options) ? item.options.slice() :
                   (item.options && typeof item.options === 'object' ? // object A,B,C,D
                      (['A','B','C','D'].map(k => item.options[k]).filter(Boolean)) : []),
          answer: (typeof item.answer === 'number') ? item.answer :
                  (typeof item.answer === 'string' ? parseInt(item.answer,10) : 0)
        };
        if(q.options.length > 0) base.push(q);
      } catch(e) { /* skip malformed */ }
    });
  }
  return base;
}

// Shuffle in-place
function shuffleArray(arr) {
  for(let i = arr.length -1; i > 0; i--){
    const j = Math.floor(Math.random() * (i+1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
}

/* ================== RENDER: SUBJECT CARDS ================== */
function renderSubjects() {
  if(!subjectsGrid) return;
  subjectsGrid.innerHTML = '';
  SUBJECTS.forEach(s => {
    // compute count: base + custom
    const baseCount = (QUIZZES[s.id] || []).length;
    const customAll = store.get('customQuizzes', {});
    const customCount = (customAll && Array.isArray(customAll[s.id])) ? customAll[s.id].length : 0;
    const totalCount = baseCount + customCount;

    const card = document.createElement('div');
    card.className = 'subject-card';
    card.innerHTML = `
      <div class="subject-ico ${s.colorClass}">${s.icon}</div>
      <div>
        <div class="subject-title">${s.title}</div>
        <div class="subject-sub">Số câu: ${totalCount}</div>
      </div>
    `;
    card.addEventListener('click', ()=> startQuiz(s.id));
    subjectsGrid.appendChild(card);
  });
}

/* ================== START QUIZ (uses merged questions) ================== */
function startQuiz(subjectId) {
  currentSubject = subjectId;
  // load merged questions
  currentQuestions = getMergedQuestions(subjectId).map(q => ({ ...q }));
  // shuffle
  shuffleArray(currentQuestions);
  answers = new Array(currentQuestions.length).fill(null);
  currentIndex = 0;
  submitted = false;
  renderQuizHeader();
  renderQuestions();
  showQuizControls(true);
  // refresh subject counts (in case admin added new ones)
  renderSubjects();
  // if admin panel is visible, keep it open
  if(adminPanel) adminPanel.style.display = 'block';
  scrollToTop();
}

/* ================== RENDER QUIZ HEADER / META ================== */
function renderQuizHeader() {
  if(!quizHeader) return;
  quizHeader.style.display = 'block';
  const subjectTitle = (SUBJECTS.find(s => s.id === currentSubject) || {}).title || '';
  if(quizTitle) quizTitle.textContent = subjectTitle;
  if(quizMeta) quizMeta.textContent = `${currentQuestions.length} câu • Câu ${currentIndex+1} / ${currentQuestions.length}`;
  updateProgressBar();
  if(scoreSummary) scoreSummary.textContent = submitted ? calcScore() + ' điểm' : '';
}

/* ================== RENDER QUESTIONS (show current question) ================== */
function renderQuestions() {
  if(!questionsContainer) return;
  questionsContainer.innerHTML = '';
  const q = currentQuestions[currentIndex];
  if(!q) {
    questionsContainer.innerHTML = '<p class="muted">Không có câu hỏi.</p>';
    return;
  }

  const block = document.createElement('div');
  block.className = 'question-block';

  const qText = document.createElement('p');
  qText.className = 'q-text';
  qText.textContent = `${currentIndex+1}. ${q.question}`;
  block.appendChild(qText);

  const optionsDiv = document.createElement('div');
  optionsDiv.className = 'options';

  (q.options || []).forEach((opt, i) => {
    const btn = document.createElement('button');
    btn.className = 'opt-btn';
    btn.textContent = opt;

    if(answers[currentIndex] === i) btn.classList.add('selected');

    if(submitted) {
      btn.disabled = true;
      if(i === q.answer) btn.classList.add('correct');
      if(answers[currentIndex] === i && i !== q.answer) btn.classList.add('wrong');
    } else {
      btn.addEventListener('click', ()=> {
        answers[currentIndex] = i;
        persistPartialAttempt();
        renderQuestions();
        updateProgressBar();
      });
    }
    optionsDiv.appendChild(btn);
  });

  block.appendChild(optionsDiv);
  questionsContainer.appendChild(block);
  renderQuizHeader();
}

/* ================== UPDATE PROGRESS ================== */
function updateProgressBar() {
  if(!progressFill) return;
  const total = currentQuestions.length || 1;
  const done = answers.filter(a => a !== null).length;
  const percent = Math.round(done / total * 100);
  progressFill.style.width = percent + '%';
  if(quizMeta) quizMeta.textContent = `${currentQuestions.length} câu • Câu ${currentIndex+1} / ${currentQuestions.length} • Đã trả lời: ${done}/${currentQuestions.length}`;
}

/* ================== CONTROLS ================== */
if(prevBtn) prevBtn.addEventListener('click', ()=> {
  if(currentIndex > 0) { currentIndex--; renderQuestions(); }
});
if(nextBtn) nextBtn.addEventListener('click', ()=> {
  if(currentIndex < currentQuestions.length - 1) { currentIndex++; renderQuestions(); }
});

if(submitBtn) submitBtn.addEventListener('click', ()=> {
  if(submitted) return;
  if(!confirm('Bạn chắc chắn muốn nộp bài?')) return;
  submitted = true;
  const score = calcScore();
  totalScore += score;
  totalAttempts += 1;
  const record = {
    subject: currentSubject,
    score,
    total: currentQuestions.length,
    date: new Date().toISOString(),
    name: store.get('displayName','')
  };
  history.unshift(record);
  if(history.length > 500) history.pop();
  store.set('totalScore', totalScore);
  store.set('totalAttempts', totalAttempts);
  store.set('history', history);
  renderStats();
  renderQuestions(); // mark correct/wrong
  scoreSummary.textContent = `${score} / ${currentQuestions.length}`;
  if(restartBtn) restartBtn.style.display = 'inline-block';
  showQuizControls(true);
  renderHistory();
  setTimeout(()=> alert(`Nộp bài xong! Kết quả: ${score}/${currentQuestions.length}`), 30);
});

if(restartBtn) restartBtn.addEventListener('click', ()=> {
  if(!confirm('Bắt đầu lại đề mới? Câu trả lời hiện tại sẽ bị xóa.')) return;
  startQuiz(currentSubject);
  restartBtn.style.display = 'none';
});

/* ================== SCORE CALC ================== */
function calcScore() {
  let s = 0;
  currentQuestions.forEach((q, idx) => {
    if(answers[idx] === q.answer) s++;
  });
  return s;
}

/* ================== UI HELPERS ================== */
function showQuizControls(visible) {
  if(quizActions) quizActions.style.display = visible ? 'flex' : 'none';
  if(quizHeader) quizHeader.style.display = visible ? 'block' : 'none';
}
function scrollToTop(){ window.scrollTo({ top: 0, behavior: 'smooth' }); }

/* ================== PERSIST PARTIAL ATTEMPT ================== */
function persistPartialAttempt(){
  if(!currentSubject) return;
  const key = `attempt_${currentSubject}`;
  store.set(key, { answers, currentIndex, timestamp: new Date().toISOString() });
}

/* ================== HISTORY & STATS ================== */
function renderStats(){
  if(totalScoreEl) totalScoreEl.textContent = totalScore;
  if(totalAttemptsEl) totalAttemptsEl.textContent = totalAttempts;
  renderHistory();
}
function renderHistory(){
  if(!historyList) return;
  historyList.innerHTML = '';
  if(!history || history.length === 0){
    const p = document.createElement('div'); p.className='muted'; p.textContent='Chưa có lịch sử.'; historyList.appendChild(p); return;
  }
  history.forEach(h => {
    const it = document.createElement('div'); it.className='history-item';
    const left = document.createElement('div');
    left.innerHTML = `<strong>${(SUBJECTS.find(s=>s.id===h.subject)||{}).title||h.subject}</strong><div style="color:var(--muted);font-size:12px">${new Date(h.date).toLocaleString()}</div>`;
    const right = document.createElement('div');
    right.style.textAlign = 'right';
    right.innerHTML = `<div style="font-weight:800">${h.score}/${h.total}</div><div style="color:var(--muted);font-size:12px">${h.name||'Khách'}</div>`;
    it.appendChild(left); it.appendChild(right);
    historyList.appendChild(it);
  });
}

/* ================== PROFILE & THEME ================== */
function loadProfile(){
  const name = store.get('displayName','');
  if(displayNameInput) displayNameInput.value = name;
  if(greetingEl) greetingEl.textContent = name ? `Xin chào, ${name}!` : 'Xin chào!';
  if(subGreetingEl) subGreetingEl.textContent = name ? 'Sẵn sàng chinh phục kiến thức?' : 'Hãy nhập tên của bạn để cá nhân hóa.';
}
if(saveNameBtn) saveNameBtn.addEventListener('click', ()=> {
  if(!displayNameInput) return;
  const v = displayNameInput.value.trim();
  store.set('displayName', v);
  loadProfile();
  alert('Đã lưu tên.');
});

const preferDark = store.get('themeDark', false);
if(preferDark) document.documentElement.classList.add('dark');
if(toggleThemeBtn) toggleThemeBtn.addEventListener('click', ()=> {
  document.documentElement.classList.toggle('dark');
  store.set('themeDark', document.documentElement.classList.contains('dark'));
});

/* ================== MISC CONTROLS ================== */
if(shuffleBtn) shuffleBtn.addEventListener('click', ()=> {
  if(!currentSubject){ alert('Chọn môn trước.'); return; }
  shuffleArray(currentQuestions);
  answers = new Array(currentQuestions.length).fill(null);
  currentIndex = 0;
  submitted = false;
  renderQuestions(); updateProgressBar();
  alert('Đã đổi đề (xáo trộn thứ tự các câu).');
});

if(resetProgressBtn) resetProgressBtn.addEventListener('click', ()=> {
  if(!confirm('Bạn muốn đặt lại điểm & lần làm?')) return;
  totalScore = 0; totalAttempts = 0; history = [];
  store.set('totalScore', totalScore); store.set('totalAttempts', totalAttempts); store.set('history', history);
  renderStats(); alert('Đã đặt lại.');
});

if(clearHistoryBtn) clearHistoryBtn.addEventListener('click', ()=> {
  if(!confirm('Xóa lịch sử làm bài?')) return;
  history = []; store.set('history', history); renderHistory(); alert('Đã xóa lịch sử.');
});

/* ================== ADMIN: toggle panel & add question ================== */
if(adminBtn && adminPanel) {
  adminBtn.addEventListener('click', ()=> {
    adminPanel.style.display = (adminPanel.style.display === 'block') ? 'none' : 'block';
  });
}

// Standardized add-question handler (works even if adminSubjectSelect is missing)
// Expect inputs: newQuestionInput, optA..optD, correctSelect (values "0","1","2","3").
// If admin-subject select exists, use its value; otherwise require currentSubject to be selected.
if(addQuestionBtn) {
  addQuestionBtn.addEventListener('click', ()=> {
    const question = newQuestionInput ? newQuestionInput.value.trim() : '';
    const A = optA ? optA.value.trim() : '';
    const B = optB ? optB.value.trim() : '';
    const C = optC ? optC.value.trim() : '';
    const D = optD ? optD.value.trim() : '';
    let correct = correctSelect ? correctSelect.value : null; // expect "0","1","2","3"
    // determine subject
    const subject = adminSubjectSelect ? adminSubjectSelect.value : currentSubject;

    if(!subject) return alert('Vui lòng chọn môn (ở admin chọn môn hoặc mở một môn trước khi thêm).');
    if(!question || !A || !B || !C || !D) return alert('Vui lòng nhập đầy đủ thông tin câu hỏi và 4 đáp án.');

    // normalize correct
    if(correct === null || correct === undefined) correct = '0';
    const answerIndex = Number.isFinite(Number(correct)) ? parseInt(correct,10) : 0;

    const newQ = { question, options: [A,B,C,D], answer: answerIndex };

    // write into store customQuizzes[subject]
    const allCustom = store.get('customQuizzes', {});
    if(!Array.isArray(allCustom[subject])) allCustom[subject] = [];
    allCustom[subject].push(newQ);
    store.set('customQuizzes', allCustom);

    // clear inputs
    if(newQuestionInput) newQuestionInput.value = '';
    if(optA) optA.value = ''; if(optB) optB.value = ''; if(optC) optC.value = ''; if(optD) optD.value = '';
    if(correctSelect) correctSelect.value = '0';

    // refresh things: subject card counts + if current subject matches, reload quiz
    renderSubjects();
    if(currentSubject === subject) {
      // re-start (preserve UX: new shuffled set)
      startQuiz(currentSubject);
    }

    alert('✅ Thêm câu hỏi thành công!');
  });
}

/* ================== MENU (sidebar) ================== */
const menuHome = $id('menuHome'), menuHistory = $id('menuHistory'), menuSettings = $id('menuSettings');
if(menuHome) menuHome.addEventListener('click', ()=> {
  if(menuHome) menuHome.classList.add('active');
  if(menuHistory) menuHistory.classList.remove('active');
  if(menuSettings) menuSettings.classList.remove('active');
  window.scrollTo({ top: 0, behavior: 'smooth' });
});
if(menuHistory) menuHistory.addEventListener('click', ()=> {
  if(menuHome) menuHome.classList.remove('active');
  if(menuHistory) menuHistory.classList.add('active');
  if(menuSettings) menuSettings.classList.remove('active');
  document.querySelector('.history-list')?.scrollIntoView({ behavior:'smooth' });
});
if(menuSettings) menuSettings.addEventListener('click', ()=> {
  if(menuHome) menuHome.classList.remove('active');
  if(menuHistory) menuHistory.classList.remove('active');
  if(menuSettings) menuSettings.classList.add('active');
  alert('Cài đặt hiện chưa có mục nâng cao.');
});

/* ================== KEYBOARD NAV ================== */
document.addEventListener('keydown', (e) => {
  if(e.key === 'ArrowRight') nextBtn?.click();
  if(e.key === 'ArrowLeft') prevBtn?.click();
  if(e.key === 'Enter' && document.activeElement && document.activeElement.classList.contains('opt-btn')) {
    document.activeElement.click();
  }
});

/* ================== SAFE LEAVE BUTTON (optional) ================== */
const leave = $id('out');
if(leave) leave.addEventListener('click', ()=> { window.location.href = "index.html"; });

/* ================== end of file ================== */
