import { regionPacks } from "./data/regionPacks.js";
import { BROAD_CATEGORIES, broadCategory } from "./data/categories.js";
import { getDom } from "./core/dom.js";

const questions = regionPacks; // alias so the rest of your code works


    window.onerror = (msg, src, line, col, err) => {
  console.log("🔥 JS Crash:", msg, "at", line+":"+col);
};
window.addEventListener("DOMContentLoaded", () => {
  const dom = getDom();
  init(dom);
});
function init(dom) {

 
    const {
      regionSelect,
      timerEl,
      roundSelect,
      catSelect,
      timerCircle,
      scoreEl,
      levelEl,
      progressEl,
      progressFill,
      categoryEl,
      questionEl,
      choicesEl,
      explainEl,
      startBtn,
      startWrap,
      skipBtn,
      nextBtn,
      restartBtn,
      reviewBtn,
      dailyBtn,
      dailyBadge,
      customBadge,
      dailyStreakText,
      xpTotalEl,
      xpLevelEl,
      lbPanel,
      lbTitle,
      lbList,
      lbEmpty,
      toggleLB,
      soundToggle,
      clearLB,
      appGrid,
      miniTimer,
      savePanel,
      nameInput,
      shareBtn,
      shareToast,
      saveBtn,
      skipSaveBtn,
    } = dom;
 /* ================= SETTINGS ================= */
    let roundSize = 10;                  // user-selectable
const START_TIME = 15;               // seconds per question
const POINTS_PER_CORRECT = 10;
let audioCtx = null;
const XP_KEY = 'fl_xp_total';
const LVL_KEY = 'fl_xp_level';

let xpTotal = parseInt(localStorage.getItem(XP_KEY) || '0', 10);
let xpLevel = parseInt(localStorage.getItem(LVL_KEY) || '1', 10);

const levelTitles = [
  "Rookie Roamer", "Swamp Scholar", "I-4 Survivor", "Duval Demon",
  "Gator Whisperer", "Everglades Oracle", "Florida Final Boss"
];

function xpNeededForLevel(lvl){
  // gentle curve
  return 200 + (lvl-1)*120;
}
function syncXPUI(){
  xpTotalEl.textContent = String(xpTotal);
  xpLevelEl.textContent = String(xpLevel);
  // You can optionally show title somewhere later
}
function addXP(amount){
  xpTotal += amount;
  while (xpTotal >= xpNeededForLevel(xpLevel+1)) xpLevel++;
  localStorage.setItem(XP_KEY, String(xpTotal));
  localStorage.setItem(LVL_KEY, String(xpLevel));
  syncXPUI();
}

// compute max dynamically (depends on roundSize)
// compute max dynamically (depends on roundSize)

    const LB_KEY = 'fl_trivia_leaderboards_regions_v1';
    
    // Persisted settings
const PREF_REGION_KEY = 'fl_region';
const PREF_ROUND_KEY  = 'fl_round';
const PREF_CAT_KEY    = 'fl_cat';
let currentCategory = 'all';
const PREF_SOUND_KEY = 'fl_sound';
let soundOn = true;
// ================= DAILY MODE =================
const DAILY_DONE_PREFIX = 'fl_daily_done_';   // fl_daily_done_YYYYMMDD
const DAILY_STREAK_KEY  = 'fl_daily_streak';
const DAILY_LAST_KEY    = 'fl_daily_last_day';

let dailyMode = false;

function yyyymmdd(d = new Date()){
  const y = d.getFullYear();
  const m = String(d.getMonth()+1).padStart(2,'0');
  const day = String(d.getDate()).padStart(2,'0');
  return `${y}${m}${day}`;
}

function wasYesterday(last, today){
  const ly = +last.slice(0,4), lm = +last.slice(4,6)-1, ld = +last.slice(6,8);
  const ty = +today.slice(0,4), tm = +today.slice(4,6)-1, td = +today.slice(6,8);
  const a = new Date(ly,lm,ld);
  const b = new Date(ty,tm,td);
  const diffDays = Math.round((b - a) / (1000*60*60*24));
  return diffDays === 1;
}

function getDailyStreak(){
  return parseInt(localStorage.getItem(DAILY_STREAK_KEY) || '0', 10);
}
function dailyDoneToday(){
  const day = yyyymmdd();
  return localStorage.getItem(DAILY_DONE_PREFIX + day) === '1';
}

function syncDailyBadge(){
  const day = yyyymmdd();
  const doneToday = localStorage.getItem(DAILY_DONE_PREFIX + day) === '1';
  const s = getDailyStreak();

 if(doneToday){
  dailyBadge.style.display = 'block';
  dailyStreakText.textContent = String(s);
  dailyBtn.disabled = true;
  dailyBtn.textContent = '👑 Daily (Done)';
} else {
  dailyBadge.style.display = 'none';
  dailyStreakText.textContent = String(s);
  dailyBtn.disabled = false;
  dailyBtn.textContent = '👑 Daily';
}

}

function seededRand(seed){
  // simple deterministic PRNG
  let t = seed >>> 0;
  return () => (t = (t * 1664525 + 1013904223) >>> 0) / 4294967296;
}
function dailyDeck(region, n){
  const day = yyyymmdd();
  const seedStr = `${day}|${region}|${currentCategory}`;
  let seed = 0;
  for (let i=0;i<seedStr.length;i++) seed = (seed*31 + seedStr.charCodeAt(i)) >>> 0;
  const rnd = seededRand(seed);

  const allQs = [...getQuestions(region)];

const baseQs = (currentCategory==='all')
  ? allQs
  : allQs.filter(q => broadCategory(q.category) === currentCategory);

  // deterministic shuffle
  for(let i=baseQs.length-1;i>0;i--){
    const j = Math.floor(rnd()*(i+1));
    [baseQs[i], baseQs[j]] = [baseQs[j], baseQs[i]];
  }
  return baseQs.slice(0, Math.min(n, baseQs.length));
}


// ================= CUSTOM QUESTIONS (from admin.html) =================
const ADMIN_CUSTOM_KEY = 'fl_custom_questions'; // admin.html saves here

function blankCustom(){ return { south:[], central:[], north:[] }; }

function loadAdminCustom(){
  try{
    const raw = JSON.parse(localStorage.getItem(ADMIN_CUSTOM_KEY) || '{}');
    const out = blankCustom();

    ['south','central','north'].forEach(region=>{
      const arr = Array.isArray(raw?.[region]) ? raw[region] : [];

      arr.forEach(q=>{
        if(!q || typeof q !== 'object') return;

        const choices = Array.isArray(q.choices) ? q.choices.slice(0,4) : [];
        if(choices.length !== 4) return;

        const correct = parseInt(q.correct, 10);
        if(!Number.isFinite(correct) || correct < 0 || correct > 3) return;

        const item = {
  category: String(q.category || 'CULTURE').trim().slice(0,80),
  question: String(q.question || '').trim().slice(0,240),
  choices: choices.map(c => String(c || '').trim().slice(0,120)),
  correct,
  explanation: String(q.explanation || '').trim().slice(0,400),
  _source: 'admin'          // ✅ ADD THIS
};


        if(!item.question) return;
        if(item.choices.some(c=>!c)) return;

        out[region].push(item);
      });
    });

    return out;
  }catch{
    return blankCustom();
  }
}

let adminCustomQuestions = loadAdminCustom();

// Unified accessor: base + custom
function getQuestions(region){
  const base = questions[region] || [];
  const adminCustom = adminCustomQuestions[region] || [];
  return base.concat(adminCustom);
}
    

// ===== Restore last-used settings (if any) =====
let currentRegion = 'south';

const savedRegion = localStorage.getItem(PREF_REGION_KEY);
if (savedRegion) {
  currentRegion = savedRegion;            // overwrite default 'south'
  regionSelect.value = savedRegion;       // reflect in the UI
}

const savedRoundRaw = localStorage.getItem(PREF_ROUND_KEY);
if (savedRoundRaw !== null) {
  const savedRound = parseInt(savedRoundRaw, 10);
  if (!Number.isNaN(savedRound)) {
    roundSize = savedRound;               // overwrite default 10
    roundSelect.value = String(savedRound);
  }
}
const savedCat = localStorage.getItem(PREF_CAT_KEY);
if (savedCat) {
  currentCategory = savedCat;
}

const savedSound = localStorage.getItem(PREF_SOUND_KEY);
if (savedSound !== null) soundOn = savedSound === 'on';

if (!localStorage.getItem(PREF_REGION_KEY)) {
  syncRegionCountsUI();
 // honor whatever the DOM default is
}


    
    let deck = [];
    let idx = 0;
    let score = 0;
    let timeLeft = START_TIME;
    let ticking = null;
    let answered = false;
    let streak = 0;
let missed = [];     // we'll use later
let reviewMode = false;


    function levelName(){
      const ms = getMaxScore();
  const pct = ms ? (score / ms) : 0;
  if (pct >= 0.90) return "🐊 NATIVE";
  if (pct >= 0.50) return "🌴 SNOWBIRD";
  return "🏖️ TOURIST";
}


    /* ================= LEADERBOARD (per region) ================= */
    function blankLB(){ return { south:[], central:[], north:[] }; }
    function loadLB(){ try{ return JSON.parse(localStorage.getItem(LB_KEY)) || blankLB(); } catch{ return blankLB(); } }
    function saveLB(){
      try{
        localStorage.setItem(LB_KEY, JSON.stringify(leaderboards));
      }catch(e){
        // Optional: surface a message if you want
        // console.warn('Could not save leaderboard:', e);
      }
    }

    let leaderboards = loadLB();
scrubLeaderboards();

  function clamp(n, min, max){ return Math.max(min, Math.min(max, n)); }

function normalizeLBEntry(e){
  // Defensive parsing (handles corrupted storage)
  const name = cleanName(e?.name);
  const scoreNum = Number(e?.score);
  const score = Number.isFinite(scoreNum) ? scoreNum : 0;

  const date = (typeof e?.date === 'string' && e.date.length >= 10)
    ? e.date
    : new Date().toISOString();

  // Keep metadata (optional)
  const region = (typeof e?.region === 'string') ? e.region : currentRegion;
  const round = Number.isFinite(Number(e?.round)) ? Number(e.round) : roundSize;
  const cat = (typeof e?.cat === 'string') ? e.cat : currentCategory;

  return { name, score, date, region, round, cat };
}

function scrubLeaderboards(){
  // Ensure shape + remove impossible scores
  const out = blankLB();
  ['south','central','north'].forEach(r=>{
    const rows = Array.isArray(leaderboards?.[r]) ? leaderboards[r] : [];
    const cleaned = rows.map(normalizeLBEntry).map(x=>{
      // Clamp by *current rules* (best we can do client-side)
      const max = getMaxScore();
      x.score = clamp(Math.floor(x.score), 0, max);
      return x;
    });

    // Sort, keep top 10
    cleaned.sort((a,b)=>b.score-a.score);
    out[r] = cleaned.slice(0,10);
  });
  leaderboards = out;
  saveLB();
}

function saveScore(region, name, value){
  if(!leaderboards[region]) leaderboards[region] = [];

  const max = getMaxScore();
  const safeScore = clamp(Math.floor(Number(value) || 0), 0, max);

  leaderboards[region].push({
    name: cleanName(name),
    score: safeScore,
    date: new Date().toISOString(),
    region,
    round: getActualRoundCount(),
    cat: currentCategory
  });

  leaderboards[region].sort((a,b)=>b.score-a.score);
  leaderboards[region] = leaderboards[region].slice(0,10);

  scrubLeaderboards();      // <- keep storage clean
  renderLeaderboard(region);
}

    function renderLeaderboard(region){
      lbTitle.textContent = `🏆 Leaderboard — ${region.toUpperCase()}`;
      lbList.innerHTML = '';
      const rows = leaderboards[region] || [];
      lbEmpty.style.display = rows.length ? 'none' : 'block';
      
      rows.forEach((r,i)=>{
        const li = document.createElement('li');
        li.className = 'lb-item';
        li.style.display = 'flex';
        
        const rank = document.createElement('span');
        rank.style.fontWeight = '900';
        rank.textContent = `${i+1}.`;
        const when = document.createElement('span');
when.style.color = 'var(--textDim)';
when.style.fontSize = '12px';
when.style.marginRight = '8px';
const d = new Date(r.date);
when.textContent = `${d.getMonth()+1}/${d.getDate()}`;

        const name = document.createElement('span');
        name.style.flex = '1';
        name.style.margin = '0 8px';
        name.style.overflow = 'hidden';
        name.style.textOverflow = 'ellipsis';
        name.style.whiteSpace = 'nowrap';
        name.textContent = r.name;
        
        const score = document.createElement('span');
        score.style.fontWeight = '900';
        score.style.color = '#86efac';
        score.textContent = String(r.score);
        
        li.append(rank, name, when, score);

        lbList.appendChild(li);
      });
    }

    function clearLeaderboard(region){
      if(!confirm('Clear this region’s leaderboard?')) return;
      leaderboards[region] = [];
      saveLB(); renderLeaderboard(region);
    }

    /* ================= UTIL ================= */
function normQText(s){
  return String(s || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .replace(/[“”]/g,'"')
    .replace(/[‘’]/g,"'")
    .replace(/[^\w\s'"?!.:-]/g, ''); // strips weird chars but keeps meaning
}



    function sampleRound(region, n){
      const allQs = [...getQuestions(region)];

        // ===== Category filter (new) =====
  const baseQs = (currentCategory === 'all')
  ? allQs
  : allQs.filter(q => broadCategory(q.category) === currentCategory);


const recent = loadRecent(region);
const recentSet = new Set(recent);

// prefer questions not recently seen
const fresh = baseQs.filter(q => !recentSet.has(qHash(q)));
const stale = baseQs.filter(q => recentSet.has(qHash(q)));

const pool = fresh.length >= n ? fresh : fresh.concat(stale);

      // shuffle
    function randInt(maxExclusive){
  // crypto-first RNG
  if (window.crypto && crypto.getRandomValues){
    const x = new Uint32Array(1);
    crypto.getRandomValues(x);
    return x[0] % maxExclusive;
  }
  return Math.floor(Math.random() * maxExclusive);
}

for(let i = pool.length - 1; i > 0; i--){
  const j = randInt(i + 1);
  [pool[i], pool[j]] = [pool[j], pool[i]];
}

      const picked = pool.slice(0, Math.min(n, pool.length));
const newRecent = picked.map(qHash).concat(loadRecent(region));
saveRecent(region, newRecent);
return picked;

    }


    const RECENT_KEY = 'fl_recent_q_v1';

function qHash(q){
  return (q.category + '|' + q.question).toLowerCase();
}
function loadRecent(region){
  try{
    const all = JSON.parse(localStorage.getItem(RECENT_KEY) || '{}');
    return all[region] || [];
  }catch{ return []; }
}
function saveRecent(region, hashes){
  const all = JSON.parse(localStorage.getItem(RECENT_KEY) || '{}');
  all[region] = hashes.slice(0,25);
  localStorage.setItem(RECENT_KEY, JSON.stringify(all));
}
function getAvailableCount(region){
  const list = getQuestions(region);

  if (currentCategory === 'all') return list.length;
  return list.filter(q => broadCategory(q.category) === currentCategory).length;
}


function getActualRoundCount(){
  return Math.min(roundSize, getAvailableCount(currentRegion));
}

// Max score INCLUDING your bonuses (streak + speed), assuming perfect play.
// POINTS_PER_CORRECT = 10
// streakBonus = min(streak, 5) -> 1,2,3,4,5,5,5...
// speedBonus = floor(START_TIME/3) -> 5 when START_TIME=15
function getMaxScore(){
  const n = getActualRoundCount();
  const maxSpeedBonus = Math.floor(START_TIME / 3); // 5 with 15 seconds

  let total = 0;
  for (let i = 1; i <= n; i++){
    const streakBonus = Math.min(i, 5);
    total += POINTS_PER_CORRECT + streakBonus + maxSpeedBonus;
  }
  return total;
}

    function setAnswerUrgency(on){
      document.querySelectorAll('#choices .choice-btn').forEach(btn => btn.classList.toggle('urgent', !!on));
    }
    function updateStartHint(){
  // shows “10 pts each — [max] max!” on the start card
     const available = (currentCategory === 'all')
  ? getQuestions(currentRegion).length

: getQuestions(currentRegion).filter(q => broadCategory(q.category) === currentCategory).length;

const actualRound = Math.min(roundSize, available);
const maxPossible = getMaxScore();

questionEl.textContent = `Press START to play. ${POINTS_PER_CORRECT} pts each — ${maxPossible} max!`;

    }
 function playTone(type){
  if(!soundOn) return;

  try{
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if(!audioCtx) audioCtx = new AudioCtx();
    const ctx = audioCtx;

    const o = ctx.createOscillator();
    const g = ctx.createGain();

    o.connect(g);
    g.connect(ctx.destination);

    const now = ctx.currentTime;

    const map = {
      correct: { f: 880, d: 0.10 }, // bright ding
      wrong:   { f: 220, d: 0.14 }, // low buzz
      time:    { f: 140, d: 0.18 }, // timeout thud
      start:   { f: 520, d: 0.08 }  // quick boop
    };

    const s = map[type] || { f: 440, d: 0.10 };

    o.type = 'sine';
    o.frequency.setValueAtTime(s.f, now);

    // smooth attack/release avoids "click"
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.20, now + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, now + s.d);

    o.start(now);
    o.stop(now + s.d + 0.02);
   o.onended = () => {};

  } catch(e) {
    // Some browsers block audio until user interaction; fail silently
  }
}

function populateCategories(region){
  catSelect.innerHTML = '<option value="all">All</option>';

  // Only show the 5 broad buckets
  BROAD_CATEGORIES.forEach(label=>{
    const opt = document.createElement('option');
    opt.value = label;
    opt.textContent = label;
    catSelect.appendChild(opt);
  });

  // Restore saved broad category if valid
  if (currentCategory !== 'all' && BROAD_CATEGORIES.includes(currentCategory)) {
    catSelect.value = currentCategory;
  } else {
    currentCategory = 'all';
    catSelect.value = 'all';
  }
}




    /* ================= TIMER ================= */
    function startTimer(reset = true){

      stopTimer();
      timerCircle.classList.remove('warning');
      miniTimer.classList.remove('warning');
     if (reset) timeLeft = START_TIME;
timerEl.textContent = timeLeft;
miniTimer.textContent = timeLeft;

      miniTimer.style.display = 'inline-block';
      miniTimer.setAttribute('aria-hidden', 'false');


      ticking = setInterval(()=>{
        timeLeft--;
        timerEl.textContent = timeLeft;
        miniTimer.textContent = timeLeft;

        if(timeLeft <= 5){
          timerCircle.classList.add('warning');
          miniTimer.classList.add('warning');
          setAnswerUrgency(true);
          if(navigator.vibrate && timeLeft <= 3 && timeLeft > 0){ navigator.vibrate(40); }
        } else {
          timerCircle.classList.remove('warning');
          miniTimer.classList.remove('warning');
          setAnswerUrgency(false);
        }

        if(timeLeft <= 0){
          stopTimer();
          if(!answered) timeUp();
        }
      }, 1000);
    }
    function stopTimer(){
      if(ticking){ clearInterval(ticking); ticking = null; }
      miniTimer.style.display = 'none';
      miniTimer.classList.remove('warning');
      timerCircle.classList.remove('warning');
      setAnswerUrgency(false);
      miniTimer.setAttribute('aria-hidden', 'true');

    }

    /* ================= RENDER ================= */
   function renderCard(){
  const q = deck[idx];
  if(!q){ return; }

  const isCustom = q._source && q._source !== 'base';
  customBadge.style.display = isCustom ? 'inline-block' : 'none';

  categoryEl.textContent = `${broadCategory(q.category)} • ${q.category || '—'}`;
  questionEl.textContent = q.question || '—';
  explainEl.textContent = '';
      choicesEl.innerHTML = '';
      (q.choices || []).forEach((choice, i)=>{
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'choice-btn';
        btn.textContent = `${String.fromCharCode(65+i)}) ${choice}`;
        btn.addEventListener('click', ()=>selectChoice(i));
        btn.addEventListener('keydown', (e)=>{ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); btn.click(); }});
        choicesEl.appendChild(btn);
      });

      progressEl.textContent = `${idx+1}/${deck.length || 0}`;
      progressFill.style.width = `${((idx+1)/(deck.length||1))*100}%`;
      levelEl.textContent = levelName();

      nextBtn.style.display = 'none';
      restartBtn.style.display = 'none';
      skipBtn.style.display = 'inline-block';

      answered = false;
      startTimer();
    }

    /* ================= GAME FLOW ================= */
    function startGame(){
      score = 0; scoreEl.textContent = score;
      streak = 0;
missed = [];
reviewMode = false;

      idx = 0; answered = false;
      deck = sampleRound(currentRegion, roundSize);
      if(deck.length === 0){
        questionEl.textContent = 'Add questions for this region first.';
        categoryEl.textContent = '—';
        choicesEl.innerHTML = '';
        startWrap.style.display = 'block';
        return;
      }
      startWrap.style.display = 'none';
      savePanel.style.display = 'none';
      playTone('start');

      renderCard();
    }
    function startDaily(){
      if (dailyDoneToday()){
  syncDailyBadge();
  explainEl.textContent = "👑 Daily already completed today. Come back tomorrow!";
  playTone('wrong');
  return;
}

  dailyMode = true;

  score = 0; scoreEl.textContent = score;
  streak = 0;
  missed = [];
  reviewMode = false;

  idx = 0; answered = false;

  deck = dailyDeck(currentRegion, roundSize);

  if(deck.length === 0){
    questionEl.textContent = 'No questions available for Daily in this selection.';
    categoryEl.textContent = '—';
    choicesEl.innerHTML = '';
    startWrap.style.display = 'block';
    return;
  }

  startWrap.style.display = 'none';
  savePanel.style.display = 'none';
  playTone('start');

  renderCard();
}


    function timeUp(){
      playTone('time');
      answered = true;
      streak = 0;
missed.push(deck[idx]);

      markChoices(-1);
      explainEl.textContent = '(Time!) ' + (deck[idx]?.explanation || '');
      showNext();
    }

    function selectChoice(chosen){
      if(answered) return;
      answered = true;
      stopTimer();
      const q = deck[idx];
      const isCorrect = chosen === q.correct;

if(isCorrect){
  playTone('correct');
  streak++;
  const streakBonus = Math.min(streak, 5);                // caps at +5
  const speedBonus  = Math.max(0, Math.floor(timeLeft/3)); // 0–5-ish
  score += POINTS_PER_CORRECT + streakBonus + speedBonus;
  scoreEl.textContent = score;

  const xpEarned = 10 + streakBonus + speedBonus;
  addXP(xpEarned);
} else {
  playTone('wrong');
  streak = 0;
  missed.push(q); // for review mode
  addXP(1);
}




      markChoices(chosen);
      explainEl.textContent = (isCorrect ? '✅ Correct! ' : '❌ Nope. ') + (q.explanation || '');
      showNext();
    }

    function markChoices(selectedIdx){
      const q = deck[idx];
      [...choicesEl.children].forEach((btn, i)=>{
        btn.disabled = true;
        if(i === q.correct) btn.classList.add('correct');
        if(selectedIdx !== -1 && i === selectedIdx && selectedIdx !== q.correct) btn.classList.add('wrong');
      });
    }

    function showNext(){
      nextBtn.style.display = 'inline-block';
      skipBtn.style.display = 'none';
    }

    function nextQuestion(){
      idx++;
      if(idx >= deck.length){
        endRound();
      } else {
        renderCard();
      }
    }

    function skipQuestion(){
      if(answered) return;
      answered = true;
      stopTimer();
      streak = 0;
missed.push(deck[idx]);

      showNext();
    }

function endRound(){
  stopTimer();
  // ===== Daily completion + streak logic =====
if (dailyMode){
  const day = yyyymmdd();
  localStorage.setItem(DAILY_DONE_PREFIX + day, '1');

  const lastDay = localStorage.getItem(DAILY_LAST_KEY);
  let s = getDailyStreak();

  if (!lastDay) {
    s = 1;
  } else if (lastDay === day) {
    s = Math.max(s, 1);
  } else if (wasYesterday(lastDay, day)) {
    s = s + 1;
  } else {
    s = 1;
  }

  localStorage.setItem(DAILY_STREAK_KEY, String(s));
  localStorage.setItem(DAILY_LAST_KEY, day);

  syncDailyBadge();
}


  // 1) Show final score on the card
  categoryEl.textContent = 'ROUND COMPLETE';
  questionEl.textContent = `Final Score: ${score} / ${getMaxScore()}`;

  choicesEl.innerHTML = '';
  explainEl.textContent = 'Nice work! Save your score or hit PLAY AGAIN to run it back.';
  
  // Reset progress UI
  progressEl.textContent = '—/—';
  progressFill.style.width = '0%';
  levelEl.textContent = levelName();
  
  // 2) Reveal restart button; hide next/skip; keep START hidden
  startWrap.style.display = 'none';
  nextBtn.style.display = 'none';
  skipBtn.style.display = 'none';
  restartBtn.style.display = 'inline-block';
  reviewBtn.style.display = missed.length ? 'inline-block' : 'none';

  
  // 3) Prompt to save AFTER the final score is visible
  savePanel.style.display = 'block';
nameInput.value = localStorage.getItem('fl_last_name') || '';
nameInput.focus();
dailyMode = false;

}

function getCounts(region){
  const base = (questions[region] || []).length;
  const adminCustom = (adminCustomQuestions && adminCustomQuestions[region])
    ? adminCustomQuestions[region].length
    : 0;
  return { base, custom: adminCustom };
}

function regionLabel(r){
  return r === 'south' ? 'South'
       : r === 'central' ? 'Central'
       : 'North';
}

function syncRegionCountsUI(){
  const el = document.getElementById('regionCounts');
  if(!el) return;
  el.textContent = ''; // intentionally blank (UI hidden)
}

function restartGame(){
      startGame();
    }

    /* ================= EVENTS ================= */
    startBtn.addEventListener('click', startGame);
    dailyBtn.addEventListener('click', startDaily);
    nextBtn.addEventListener('click', nextQuestion);
    skipBtn.addEventListener('click', skipQuestion);
    restartBtn.addEventListener('click', restartGame);
    reviewBtn.addEventListener('click', startReview);
function cleanName(raw){
  let s = (raw || 'Player').trim();

  // Remove invisible chars + collapse whitespace
  s = s.replace(/[\u200B-\u200D\uFEFF]/g, '');
  s = s.replace(/\s+/g, ' ');

  // Allow letters/numbers/basic punctuation only
  s = s.replace(/[^a-zA-Z0-9 ._'’-]/g, '');

  if(!s) s = 'Player';
  return s.slice(0,24);
}

saveBtn.addEventListener('click', ()=>{
  const name = cleanName(nameInput.value);
  localStorage.setItem('fl_last_name', name);
  saveScore(currentRegion, name, score);
  savePanel.style.display = 'none';
});

shareBtn.addEventListener('click', async ()=>{
  const maxPossible = getMaxScore();
const actualRound = getActualRoundCount();
  const txt = `I scored ${score}/${maxPossible} on Florida Trivia (${currentRegion.toUpperCase()}${currentCategory !== 'all' ? ' • ' + currentCategory : ''}). Beat me: floridaman.cloud`;
  try{
    await navigator.clipboard.writeText(txt);
  }catch{
    // fallback for older browsers
    const ta = document.createElement('textarea');
    ta.value = txt; document.body.appendChild(ta);
    ta.select(); document.execCommand('copy');
    ta.remove();
  }
  shareToast.style.display = 'block';
  setTimeout(()=>shareToast.style.display='none', 1200);
});

function startReview(){
  if(!missed.length) return;
  reviewMode = true;
  score = 0; scoreEl.textContent = score;   // optional: keep score or not
  idx = 0; answered = false;
  deck = [...missed];
  missed = []; // reset
  savePanel.style.display = 'none';
  startWrap.style.display = 'none';
  renderCard();
}


skipSaveBtn.addEventListener('click', ()=>{
  savePanel.style.display = 'none';
});
catSelect.addEventListener('change', ()=>{
  currentCategory = catSelect.value;
  localStorage.setItem(PREF_CAT_KEY, currentCategory);
  updateStartHint(); // reflects new max
});

regionSelect.addEventListener('change', (e)=>{
  currentRegion = e.target.value;
syncRegionCountsUI();
  populateCategories(currentRegion);
  localStorage.setItem(PREF_REGION_KEY, currentRegion);

  renderLeaderboard(currentRegion);

  stopTimer();
  startWrap.style.display = 'block';
  nextBtn.style.display = 'none';
  skipBtn.style.display = 'inline-block';
  restartBtn.style.display = 'none';
  categoryEl.textContent = '—';
  updateStartHint();
  choicesEl.innerHTML = '';
  explainEl.textContent = '';
  score = 0; scoreEl.textContent = score;
  idx = 0; progressEl.textContent = '—/—'; progressFill.style.width = '0%';
  levelEl.textContent = levelName();
});


function syncSoundBtn(){
  soundToggle.textContent = soundOn ? '🔊 Sound: ON' : '🔇 Sound: OFF';
}

soundToggle.addEventListener('click', ()=>{
  soundOn = !soundOn;
  localStorage.setItem(PREF_SOUND_KEY, soundOn ? 'on' : 'off');
  syncSoundBtn();
});

    toggleLB.addEventListener('click', ()=>{
      const hidden = lbPanel.style.display === 'none';
      if(hidden){
        lbPanel.style.display = '';
        document.getElementById('appGrid').classList.remove('no-lb');
        document.getElementById('appGrid').classList.add('with-lb');
        toggleLB.textContent = 'Hide Leaderboard';
      } else {
        lbPanel.style.display = 'none';
        document.getElementById('appGrid').classList.remove('with-lb');
        document.getElementById('appGrid').classList.add('no-lb');
        toggleLB.textContent = 'Show Leaderboard';
      }
    });

    clearLB.addEventListener('click', ()=> clearLeaderboard(currentRegion));
    roundSelect.addEventListener('change', () => {
      roundSize = parseInt(roundSelect.value, 10);
      localStorage.setItem(PREF_ROUND_KEY, String(roundSize));  // <-- save
      updateStartHint();                                        // refresh the start screen hint
      // Change applies to the *next* round you start.
    });


    // Init
    renderLeaderboard(currentRegion);
    syncRegionCountsUI();

    updateStartHint();
    populateCategories(currentRegion);
    syncSoundBtn();
    syncXPUI();
    syncDailyBadge();

    console.log("Loaded regions:", Object.keys(questions));
    console.log("DOM ok:", !!regionSelect, !!startBtn);
    
window.addEventListener('storage', (e)=>{
  if(e.key === ADMIN_CUSTOM_KEY){
    adminCustomQuestions = loadAdminCustom();
    populateCategories(currentRegion);
    updateStartHint();
    syncRegionCountsUI();     // ✅ add this
  }
});

 document.addEventListener('keydown', (e)=>{
  const k = e.key.toLowerCase();

  // answers A-D
  if(!answered && deck.length){
    if(k === 'a') return selectChoice(0);
    if(k === 'b') return selectChoice(1);
    if(k === 'c') return selectChoice(2);
    if(k === 'd') return selectChoice(3);
  }

  // next
  if(k === 'n' && nextBtn.style.display !== 'none'){
    nextQuestion();
  }
});
function gameInProgress(){
  return deck.length > 0 && idx < deck.length && startWrap.style.display === 'none' && savePanel.style.display === 'none';
}

window.addEventListener('beforeunload', (e)=>{
  if(gameInProgress() && !answered){
    e.preventDefault();
    e.returnValue = '';
  }
});

document.addEventListener('visibilitychange', ()=>{
  if(document.hidden){
    stopTimer();
  } else {
    if(deck.length && !answered && idx < deck.length){
      startTimer(false); // resume without resetting timeLeft
    }
  }



});

}



