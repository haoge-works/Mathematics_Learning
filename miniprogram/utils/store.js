// 本地存储封装：进度、错题本、每日统计、最近练习
// 键：
//   mm_progress   -> { kpId: { done: 通过的题数, pass: 是否通关, best: 连对最多, ts: 最近练习时间 } }
//   mm_wrong      -> [ { kpId, q, a, ua, ts } ]  最近 200 条
//   mm_daily      -> { 'YYYY-M-D': 答题数 }
//   mm_profile    -> { name: 昵称, dailyGoal: 每日目标题数 }

var KEYS = {
  PROGRESS: 'mm_progress',
  WRONG: 'mm_wrong',
  DAILY: 'mm_daily',
  PROFILE: 'mm_profile'
};

// ===== 关卡开关 =====
// true  = 闯关模式：必须通关前置知识点才解锁后续关卡（正式发布时使用）
// false = 自由模式：所有知识点直接开放，随便学（开发阶段使用）
var LOCK_ENABLED = false;

function todayKey() {
  var d = new Date();
  return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
}

function getProgress() {
  var p = wx.getStorageSync(KEYS.PROGRESS);
  return p ? p : {};
}

// 记录一次答题：right 是否正确
function recordAnswer(kpId, right) {
  var p = getProgress();
  var rec = p[kpId] ? p[kpId] : { done: 0, right: 0, pass: false, best: 0, ts: 0 };
  rec.done += 1;
  if (right) {
    rec.right += 1;
    rec.best += 1;
    // 通关条件：累计答对 10 题（后续可以做成可配置）
    if (rec.right >= 10) rec.pass = true;
  } else {
    rec.best = 0;
  }
  rec.ts = Date.now();
  p[kpId] = rec;
  wx.setStorageSync(KEYS.PROGRESS, p);

  // 每日统计
  var dk = todayKey();
  var daily = wx.getStorageSync(KEYS.DAILY);
  if (!daily) daily = {};
  daily[dk] = (daily[dk] ? daily[dk] : 0) + 1;
  wx.setStorageSync(KEYS.DAILY, daily);
}

function isUnlocked(kp, progress) {
  if (!LOCK_ENABLED) return true; // 自由模式：全部开放
  if (!kp.deps || kp.deps.length === 0) return true;
  var p = progress ? progress : getProgress();
  for (var i = 0; i < kp.deps.length; i++) {
    var dep = p[kp.deps[i]];
    if (!dep || !dep.pass) return false;
    if (recRight(dep) < 10) return false; // 双保险
  }
  return true;
}

function recRight(rec) { return rec && rec.right ? rec.right : 0; }

// 某知识点当前“掌握度”：0~10（答对数封顶）
function mastery(kpId) {
  var rec = getProgress()[kpId];
  if (!rec) return 0;
  var m = recRight(rec);
  return m > 10 ? 10 : m;
}

function addWrong(item) {
  var list = wx.getStorageSync(KEYS.WRONG);
  if (!list || list.length === undefined) list = [];
  item.ts = Date.now();
  list.unshift(item);
  if (list.length > 200) list = list.slice(0, 200);
  wx.setStorageSync(KEYS.WRONG, list);
}

function getWrong() {
  var list = wx.getStorageSync(KEYS.WRONG);
  return list ? list : [];
}

function clearWrong() {
  wx.setStorageSync(KEYS.WRONG, []);
}

function removeWrong(ts) {
  var list = getWrong();
  var out = [];
  for (var i = 0; i < list.length; i++) { if (list[i].ts !== ts) out.push(list[i]); }
  wx.setStorageSync(KEYS.WRONG, out);
}

function getTodayCount() {
  var daily = wx.getStorageSync(KEYS.DAILY);
  if (!daily) return 0;
  return daily[todayKey()] ? daily[todayKey()] : 0;
}

function getProfile() {
  var pf = wx.getStorageSync(KEYS.PROFILE);
  return pf ? pf : { name: '小学者', dailyGoal: 20 };
}

function saveProfile(pf) {
  wx.setStorageSync(KEYS.PROFILE, pf);
}

// 通关的知识点个数
function passedCount(progress) {
  var p = progress ? progress : getProgress();
  var n = 0;
  for (var k in p) { if (p[k].pass) n++; }
  return n;
}

module.exports = {
  KEYS: KEYS,
  LOCK_ENABLED: LOCK_ENABLED,
  getProgress: getProgress,
  recordAnswer: recordAnswer,
  isUnlocked: isUnlocked,
  mastery: mastery,
  addWrong: addWrong,
  getWrong: getWrong,
  clearWrong: clearWrong,
  removeWrong: removeWrong,
  getTodayCount: getTodayCount,
  getProfile: getProfile,
  saveProfile: saveProfile,
  passedCount: passedCount
};
