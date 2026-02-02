// src/core/dom.js
export function byId(id) {
  const el = document.getElementById(id);
  if (!el) throw new Error(`Missing element with id="${id}"`);
  return el;
}

export function getDom(){
  return {
    regionSelect: byId('regionSelect'),
    timerEl: byId('timer'),
    roundSelect: byId('roundSelect'),
    catSelect: byId('catSelect'),
    timerCircle: byId('timerCircle'),
    scoreEl: byId('score'),
    levelEl: byId('level'),
    progressEl: byId('progress'),
    progressFill: byId('progressFill'),
    categoryEl: byId('category'),
    questionEl: byId('question'),
    choicesEl: byId('choices'),
    explainEl: byId('explain'),
    startBtn: byId('startBtn'),
    startWrap: byId('startWrap'),
    skipBtn: byId('skipBtn'),
    nextBtn: byId('nextBtn'),
    restartBtn: byId('restartBtn'),
    reviewBtn: byId('reviewBtn'),
    dailyBtn: byId('dailyBtn'),
    dailyBadge: byId('dailyBadge'),
    customBadge: byId('customBadge'),
    dailyStreakText: byId('dailyStreakText'),
    questBox: byId('questBox'),
    xpTotalEl: byId('xpTotal'),
    xpLevelEl: byId('xpLevel'),
    rivalBox: byId('rivalBox'),
    soundPackSelect: byId('soundPackSelect'),
    achievementToast: byId('achievementToast'),
    confettiLayer: byId('confettiLayer'),
    lbPanel: byId('leaderboardPanel'),
    lbTitle: byId('lbTitle'),
    lbList: byId('leaderboardList'),
    lbEmpty: byId('leaderboardEmpty'),
    toggleLB: byId('toggleLB'),
    soundToggle: byId('soundToggle'),
    clearLB: byId('clearLB'),
    appGrid: byId('appGrid'),
    miniTimer: byId('miniTimer'),
    savePanel: byId('savePanel'),
    nameInput: byId('nameInput'),
    shareBtn: byId('shareBtn'),
    shareToast: byId('shareToast'),
    saveBtn: byId('saveBtn'),
    skipSaveBtn: byId('skipSaveBtn'),
  };
}
