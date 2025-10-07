/* ========== Helper: storage ========== */
// Đoạn này tạo một "bộ nhớ" đơn giản bằng localStorage.
// - store.get(key, default): lấy dữ liệu từ localStorage (nếu chưa có thì trả về giá trị mặc định).
// - store.set(key, value): lưu dữ liệu xuống localStorage.
const store = {
  get: (k, def) => JSON.parse(localStorage.getItem(k) ?? JSON.stringify(def)),
  set: (k, v) => localStorage.setItem(k, JSON.stringify(v)),
};

/* ========== Greeting & theme ========== */
// Xử lý phần chào người dùng + chuyển đổi giao diện sáng/tối.
const nameInput = document.getElementById("displayName");
const saveName  = document.getElementById("saveName");
const hello     = document.getElementById("hello");
const toggleTheme = document.getElementById("toggleTheme");
const out = document.getElementById("out");

function renderName() {
  // Lấy tên người dùng từ localStorage, hiển thị "Xin chào, [tên]!"
  const n = store.get("displayName", "");
  nameInput.value = n;
  hello.textContent = n ? `Xin chào, ${n}!` : "Xin chào!";
}

// Khi người dùng bấm lưu tên → lưu vào localStorage và cập nhật lại màn hình
saveName.addEventListener("click", ()=> {
  store.set("displayName", nameInput.value.trim());
  renderName();
});
renderName();

// Ghi nhớ trạng thái chế độ tối/sáng
const THEME_KEY = "theme-dark";
if (store.get(THEME_KEY, false)) document.documentElement.classList.add("dark");

/* ========== Quotes (local list để offline) ========== */
// Tạo danh sách các câu nói truyền cảm hứng (không cần mạng).
const quotes = [
  "Học hôm nay, thành công ngày mai.",
  "Không có áp lực, không có kim cương.",
  "Đừng so sánh. Hãy tiến bộ hơn chính mình hôm qua.",
  "Đi chậm mà chắc còn hơn đi nhanh mà ngã.",
  "Tập trung là siêu năng lực của thế kỷ 21."
];
const quoteText = document.getElementById("quoteText");
const newQuote = document.getElementById("newQuote");

// Mỗi lần gọi sẽ chọn ngẫu nhiên một câu nói
function setQuote() {
  const q = quotes[Math.floor(Math.random()*quotes.length)];
  quoteText.textContent = `“${q}”`;
}
newQuote.addEventListener("click", setQuote);
setQuote();

/* ========== Pomodoro ========== */
// Bộ đếm thời gian Pomodoro giúp tập trung học theo chu kỳ 25-5 hoặc 50-10.
const timeText  = document.getElementById("timeText");
const phaseText = document.getElementById("phaseText");
const startBtn  = document.getElementById("startBtn");
const pauseBtn  = document.getElementById("pauseBtn");
const resetBtn  = document.getElementById("resetBtn");
const mode25    = document.getElementById("mode25");
const mode50    = document.getElementById("mode50");
const ring      = document.querySelector(".ring");

// Cấu hình ban đầu (lấy từ localStorage nếu có)
let config = store.get("pomodoro-config", { work: 25*60, rest: 5*60 });
let left   = config.work; // thời gian còn lại
let running = false;
let breakMode = false; // đang học hay đang nghỉ
let tick;

// Hàm định dạng thời gian mm:ss
function fmt(s){ const m = Math.floor(s/60), sec = s%60; return `${String(m).padStart(2,'0')}:${String(sec).padStart(2,'0')}`; }

// Hàm vẽ lại vòng tròn Pomodoro bằng conic-gradient
function drawRing(){
  const total = breakMode ? config.rest : config.work;
  const p = 360 * (1 - left/total);
  ring.style.setProperty("--p", p);
  ring.style.setProperty("--phase", breakMode ? '"Nghỉ ngơi"' : '"Tập trung"');
  ring.style.setProperty("--col", breakMode ? "#ffd166" : "#00e0a1");
  ring.style.setProperty("--bgcol", "rgba(255,255,255,.2)");
  timeText.textContent = fmt(left);
}

// Giúp vòng tròn cập nhật liên tục mượt hơn
const ringBefore = () => {
  const p = ring.style.getPropertyValue("--p") || 0;
  const col = breakMode ? '#ffd166' : '#00e0a1';
  ring.style.setProperty("--cg", `conic-gradient(${col} ${p}deg, rgba(255,255,255,.2) 0deg)`);
};
setInterval(ringBefore, 150);

// Hàm điều khiển Pomodoro
function start(){
  if(running) return;
  running = true;
  tick = setInterval(()=>{
    left--;
    if(left <= 0){
      clearInterval(tick);
      running = false;
      // Hết thời gian → chuyển pha
      if(!breakMode){
        breakMode = true;
        left = config.rest;
      } else {
        breakMode = false;
        left = config.work;
      }
    }
    drawRing();
  }, 1000);
}
function pause(){ clearInterval(tick); running=false; }
function reset(){
  pause(); breakMode=false; left=config.work; drawRing();
}
function setMode(w, r){
  // Đổi giữa chế độ 25/5 và 50/10
  config = { work: w, rest: r };
  store.set("pomodoro-config", config);
  reset();
  mode25.classList.toggle("active", w===25*60);
  mode50.classList.toggle("active", w===50*60);
}

// Bắt sự kiện cho các nút
startBtn.addEventListener("click", start);
pauseBtn.addEventListener("click", pause);
resetBtn.addEventListener("click", reset);
mode25.addEventListener("click", ()=> setMode(25*60, 5*60));
mode50.addEventListener("click", ()=> setMode(50*60, 10*60));
drawRing();

/* ========== TODO ========== */
// Phần quản lý danh sách việc cần làm (To-do list)
const todoInput = document.getElementById("todoInput");
const addTodo   = document.getElementById("addTodo");
const listEl    = document.getElementById("todoList");
const bar       = document.getElementById("bar");
const progressText = document.getElementById("progressText");

let todos = store.get("todos", []); // Mỗi item có {text, done}

// Vẽ danh sách công việc ra giao diện
function renderTodos(){
  listEl.innerHTML = "";
  todos.forEach((t, i)=>{
    const li = document.createElement("li");
    li.className = "todo-item";

    // Checkbox hoàn thành
    const check = document.createElement("input");
    check.type = "checkbox";
    check.checked = t.done;
    check.addEventListener("change", ()=>{
      t.done = !t.done; persist(); updateProgress(); renderTodos();
    });

    // Nội dung task
    const text = document.createElement("div");
    text.className = "text" + (t.done ? " done": "");
    text.textContent = t.text;

    // Các nút thao tác: thêm, sửa, xóa
    const actions = document.createElement("div");
    actions.className = "actions";

    const edit = document.createElement("button");
    edit.className = "icon-btn";
    edit.textContent = "✏️";
    edit.addEventListener("click", ()=>{
      const v = prompt("Sửa nội dung:", t.text);
      if(v && v.trim()){ t.text = v.trim(); persist(); renderTodos(); }
    });

    const del = document.createElement("button");
    del.className = "icon-btn";
    del.textContent = "🗑";
    del.addEventListener("click", ()=>{
      todos.splice(i,1); persist(); updateProgress(); renderTodos();
    });

    // Nút thêm subtask con (công việc phụ)
    const addSub = document.createElement("button");
    addSub.className = "icon-btn";
    addSub.textContent = "+";
    addSub.addEventListener("click", ()=>{
      const v = prompt("Nhập task con:");
      if(!v) return;
      if(!t.subtasks) t.subtasks = [];
      t.subtasks.push({text:v, done:false});
      persist(); renderTodos();
    });

    // Gắn các nút vào task
    actions.append(addSub, edit, del);
    li.append(check, text, actions);
    listEl.appendChild(li);
  });
}

// Lưu danh sách task vào localStorage
function persist(){ store.set("todos", todos); }

// Tính % hoàn thành và cập nhật thanh tiến trình
function updateProgress(){
  const total = todos.length || 1;
  const done = todos.filter(t=>t.done).length;
  const percent = Math.round(done / total * 100);
  bar.style.width = percent + "%";
  progressText.textContent = `${percent}% hoàn thành (${done}/${todos.length||0})`;
}

// Thêm task mới
addTodo.addEventListener("click", ()=>{
  const v = todoInput.value.trim();
  if(!v) return;
  todos.push({text:v, done:false});
  todoInput.value = "";
  persist(); updateProgress(); renderTodos();
});
renderTodos(); updateProgress();

/* ========== Notes ========== */
// Ghi chú cá nhân (lưu trực tiếp vào localStorage)
const noteArea  = document.getElementById("noteArea");
const clearNotes = document.getElementById("clearNotes");
noteArea.value = store.get("notes", "");
noteArea.addEventListener("input", ()=> store.set("notes", noteArea.value));
clearNotes.addEventListener("click", ()=> {
  if(confirm("Xóa toàn bộ ghi chú?")){ noteArea.value=""; store.set("notes",""); }
});

/* ========== Gallery (upload preview) ========== */
// Hiển thị hình ảnh người dùng tải lên, lưu base64 vào localStorage để giữ lại sau khi reload
function bindImage(inputId, imgId){
  const input = document.getElementById(inputId);
  const img   = document.getElementById(imgId);
  const prev = store.get(`img-${imgId}`, "");
  if(prev) img.src = prev;

  input.addEventListener("change", (e)=>{
    const file = e.target.files?.[0];
    if(!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      img.src = ev.target.result;
      store.set(`img-${imgId}`, ev.target.result);
    };
    reader.readAsDataURL(file);
  });
}
bindImage("file1","img1");
bindImage("file2","img2");
bindImage("file3","img3");
bindImage("file4","img4");

/* ========== Navigation & misc ========== */
// Một vài nút chuyển trang và hành động khác
let change_color = document.getElementById|("toggleTheme")
let historyList = document.getElementById("history");
const alarm = document.getElementById("alarm");

// Nút đăng xuất → quay lại trang login.html
out.addEventListener("click",(e)=>{
  window.location.href="login.html"
})

// Nút “luyện tập” → mở trang practice.html
const luyen = document.getElementById("prac")
luyen.addEventListener("click",(e)=>{ 
  window.location.href="practice.html"
})
