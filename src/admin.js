import { CATEGORIES } from "./data/categories.js";
console.log("✅ admin.js loaded");

/* ===================== STATE ===================== */
const LS_KEY = 'fl_custom_questions';
function blank(){ return { south:[], central:[], north:[] }; }

let custom;
try {
  const raw = JSON.parse(localStorage.getItem(LS_KEY) || '{}');
  custom = blank();
  ["south","central","north"].forEach(r=>{
    custom[r] = Array.isArray(raw?.[r]) ? raw[r] : [];
  });
} catch {
  custom = blank();
}


/* ===================== DOM ===================== */
const regionSel = document.getElementById('authorRegion');
const catSel = document.getElementById('authorCat');
const qEl = document.getElementById('authorQ');
const aEls = [0,1,2,3].map(i => document.getElementById('a'+i));
const correctSel = document.getElementById('authorCorrect');
const expEl = document.getElementById('authorExp');
const toast = document.getElementById('toast');



/* ===================== BROAD CATEGORIES ===================== */
function fillCats(){
  catSel.innerHTML = '';
  CATEGORIES.forEach(c=>{
    const o = document.createElement('option');
    o.value = c;
    o.textContent = c;
    catSel.appendChild(o);
  });
}
fillCats();


/* ===================== HELPERS ===================== */
function showToast(msg,color){
  toast.textContent=msg;
  toast.style.color=color||'#fff';
  setTimeout(()=>toast.textContent='',3000);
}
function saveLS(){ localStorage.setItem(LS_KEY, JSON.stringify(custom)); }
function normQText(s){
  return String(s || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .replace(/[“”]/g,'"')
    .replace(/[‘’]/g,"'")
    .replace(/[^\w\s'"?!.:-]/g, '');
}

function isDup(region, questionText){
  const k = normQText(questionText);
  const arr = Array.isArray(custom?.[region]) ? custom[region] : [];
  return arr.some(q => normQText(q?.question) === k);
}

document.getElementById('addBtn').onclick=()=>{
  const q=qEl.value.trim();
  const choices=aEls.map(e=>e.value.trim());
  if(!q || choices.some(c=>!c)){
    showToast("Fill everything!", "var(--bad)");
    return;
  }

  const r=regionSel.value;

  if(isDup(r, q)){
    showToast("Duplicate ❌ (same question text)", "var(--bad)");
    return;
  }

 const obj = {
  category: String(catSel.value || "Culture & Lifestyle").trim().slice(0,80),
  question: String(q).trim().slice(0,240),
  choices: choices.map(c => String(c).trim().slice(0,120)),
  correct: parseInt(correctSel.value, 10),
  explanation: String(expEl.value || "").trim().slice(0,400),
  _source: "admin",
};


  if(!custom[r]) custom[r]=[];
  custom[r].push(obj);
  saveLS();
  showToast("Question added ✔","var(--good)");
  qEl.value=''; expEl.value=''; aEls.forEach(e=>e.value='');
};

/* ===================== EXPORT ===================== */
document.getElementById('exportBtn').onclick=()=>{
  const blob=new Blob([JSON.stringify(custom,null,2)],{type:'application/json'});
  const a=document.createElement('a');
  a.href=URL.createObjectURL(blob);
  a.download="florida_custom_questions.json";
  a.click();
  showToast("Exported JSON ✔","var(--good)");
};

/* ===================== IMPORT ===================== */
const fileInput=document.getElementById('importFile');
document.getElementById('importBtn').onclick=()=>fileInput.click();
fileInput.onchange=e=>{
  const file=e.target.files[0];
  if(!file) return;
  const reader=new FileReader();
  reader.onload=ev=>{
    try{
  const incoming = JSON.parse(ev.target.result);

  const safe = { south:[], central:[], north:[] };
  ["south","central","north"].forEach(r=>{
    const arr = Array.isArray(incoming?.[r]) ? incoming[r] : [];
    arr.forEach(q=>{
      const choices = Array.isArray(q?.choices) ? q.choices.slice(0,4) : [];
      const correct = parseInt(q?.correct,10);

      if(!q?.question) return;
      if(choices.length !== 4) return;
      if(!Number.isFinite(correct) || correct < 0 || correct > 3) return;
      if(choices.some(c=>!String(c).trim())) return;

      safe[r].push({
        category: String(q.category || "Culture & Lifestyle").trim().slice(0,80),
        question: String(q.question).trim().slice(0,240),
        choices: choices.map(c=>String(c).trim().slice(0,120)),
        correct,
        explanation: String(q.explanation || "").trim().slice(0,400),
      });
    });
  });

  custom = safe;
  saveLS();
  showToast("Imported ✔ (validated)", "var(--good)");
}catch{
  showToast("Invalid JSON", "var(--bad)");
}

  };
  reader.readAsText(file);
};
