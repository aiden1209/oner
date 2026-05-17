let fSec = 25 * 60, bSec = 5 * 60, curSec = 25 * 60;
let sessInt = null, isFocus = true;
let simpSec = 10 * 60, simpInt = null;
let stats = { sessions: 0, totalMin: 0, logs: [] };

function showPage(p) {
    document.querySelectorAll('.page-content').forEach(x => x.style.display = 'none');
    document.getElementById('page-' + p).style.display = 'block';
    document.querySelectorAll('nav a').forEach(a => a.classList.remove('active'));
    document.getElementById('nav-' + p).classList.add('active');
}

function toggleTheme() { document.getElementById('app-body').classList.toggle('light-mode'); }

function playBell() {
    const v = document.getElementById('vol').value;
    const c = new AudioContext(); const o = c.createOscillator(); const g = c.createGain();
    o.connect(g); g.connect(c.destination); g.gain.value = v; o.start(); o.stop(c.currentTime + 1);
}

/* --- 집중 세션 통합 제어 --- */
function handleFocusToggle() {
    const btn = document.getElementById('btn-focus-toggle');
    if (sessInt) {
        stopFocus();
        btn.innerText = "집중 다시 시작";
    } else {
        if (curSec === (document.getElementById('set-focus').value * 60)) openMindful();
        else startFocusSession();
    }
}

function startFocusSession() {
    closeMindful();
    document.getElementById('btn-focus-toggle').innerText = "정지";
    sessInt = setInterval(() => {
        if (curSec > 0) { curSec--; updateFDisplay(); }
        else { nextCycle(); }
    }, 1000);
}

function stopFocus() { clearInterval(sessInt); sessInt = null; }

function resetFocus() {
    stopFocus();
    curSec = document.getElementById('set-focus').value * 60;
    isFocus = true;
    updateFDisplay();
    updateLabel();
    document.getElementById('btn-focus-toggle').innerText = "집중 시작";
}

function nextCycle() {
    playBell();
    if (isFocus) {
        stats.sessions++;
        stats.totalMin += parseInt(document.getElementById('set-focus').value);
        stats.logs.push({ time: new Date().toLocaleTimeString(), msg: "집중 완료" });
        updateStats();
        showLock("집중 완료!", "휴식 시간입니다.");
        isFocus = false; curSec = document.getElementById('set-break').value * 60;
    } else {
        showLock("휴식 끝!", "다시 시작할까요?");
        isFocus = true; curSec = document.getElementById('set-focus').value * 60;
    }
    updateLabel();
}

function updateFDisplay() {
    let m = Math.floor(curSec/60), s = curSec%60;
    document.getElementById('focus-display').innerText = `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
}

function updateLabel() {
    let lbl = document.getElementById('session-type-label');
    lbl.innerText = isFocus ? "집중 모드" : "휴식 모드";
    lbl.style.color = isFocus ? "#ff4b2b" : "#2bff88";
}

/* --- 일반 타이머 통합 제어 --- */
function handleSimpleToggle() {
    if (simpInt) pauseSimple();
    else runSimple();
}

function applySimple() { resetSimple(); }

function runSimple() {
    document.getElementById('btn-simple-toggle').innerText = "정지";
    simpInt = setInterval(() => {
        if (simpSec > 0) { simpSec--; updateSDisplay(); }
        else { clearInterval(simpInt); simpInt = null; playBell(); document.getElementById('btn-simple-toggle').innerText = "시작"; }
    }, 1000);
}

function pauseSimple() { clearInterval(simpInt); simpInt = null; document.getElementById('btn-simple-toggle').innerText = "시작"; }

function resetSimple() { 
    pauseSimple(); 
    simpSec = document.getElementById('set-simple').value * 60; 
    updateSDisplay(); 
}

function updateSDisplay() {
    let m = Math.floor(simpSec/60), s = simpSec%60;
    document.getElementById('simple-display').innerText = `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
}

/* --- 디데이 삭제/추가 및 기타 --- */
function addDday() {
    const n = document.getElementById('dn').value;
    const d = new Date(document.getElementById('dd').value);
    if(!n || isNaN(d)) return;
    const diff = Math.ceil((d - new Date()) / (1000*60*60*24));
    const div = document.createElement('div');
    div.className = 'sum-item'; div.style.cssText = "margin-bottom:10px; display:flex; justify-content:space-between; align-items:center;";
    div.innerHTML = `<span>${n} (D-${diff})</span><button onclick="this.parentElement.remove()" style="background:none; border:none; color:#ff4b2b; cursor:pointer;">삭제</button>`;
    document.getElementById('dday-list').appendChild(div);
    document.getElementById('dn').value = '';
}

function showLock(t, m) { document.getElementById('lock-title').innerText = t; document.getElementById('lock-msg').innerText = m; document.getElementById('lock-overlay').style.display = 'flex'; }
function closeLock() { document.getElementById('lock-overlay').style.display = 'none'; }
function openMindful() { document.getElementById('mindful-modal').style.display = 'flex'; }
function closeMindful() { document.getElementById('mindful-modal').style.display = 'none'; }
function updateStats() {
    document.getElementById('stat-sessions').innerText = stats.sessions;
    document.getElementById('stat-time').innerText = stats.totalMin;
    document.getElementById('history-log').innerHTML = stats.logs.map(l => `<div class="sum-item" style="margin-bottom:8px;">${l.time} - ${l.msg}</div>`).join('');
}
function addTodo() {
    let v = document.getElementById('ti').value; if(!v) return;
    let li = document.createElement('li'); li.innerHTML = `<span>${v}</span><button onclick="this.parentElement.remove()" style="background:none; border:none; color:#ff4b2b; cursor:pointer;">X</button>`;
    document.getElementById('todo-list').appendChild(li); document.getElementById('ti').value='';
}