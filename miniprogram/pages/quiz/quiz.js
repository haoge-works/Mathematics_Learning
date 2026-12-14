const kp = require('../../data/knowledge.js');
const store = require('../../utils/store.js');
const gen = require('../../utils/gen.js');

var ROUND = 10; // 每轮题数

function norm(s) {
  if (s === undefined || s === null) return '';
  s = String(s);
  s = s.replace(/\s+/g, '');
  s = s.replace(/：/g, ':');
  s = s.replace(/（/g, '(').replace(/）/g, ')');
  s = s.replace(/．/g, '.').replace(/。/g, '.');
  s = s.replace(/％/g, '%');
  s = s.replace(/−|—|–/g, '-');
  return s;
}

Page({
  data: {
    kpName: '',
    color: '#4f7cf0',
    // 难度选择
    showLevel: true,   // 进入页面先选难度
    levelName: '',
    lv: 0,             // 1 基础篇 / 2 挑战篇
    idx: 0,
    total: ROUND,
    q: '',
    choices: null,
    input: '',
    method: '',
    feedback: '', // '' | 'right' | 'wrong'
    lastA: '',
    lastUa: '',
    correct: 0,
    finished: false,
    passedBefore: false,
    passedNow: false,
    lockOn: store.LOCK_ENABLED
  },

  onLoad: function (opt) {
    this.kpId = opt.id;
    var k = kp.find(opt.id);
    if (!k) {
      wx.showToast({ title: '知识点不存在', icon: 'none' });
      setTimeout(function () { wx.navigateBack(); }, 800);
      return;
    }
    this.kp = k;
    var color = '#4f7cf0';
    for (var i = 0; i < kp.GRADES.length; i++) {
      if (kp.GRADES[i].g === k.grade) color = kp.GRADES[i].color;
    }
    var p = store.getProgress();
    this.setData({
      kpName: k.name,
      color: color,
      passedBefore: !!(p[k.id] && p[k.id].pass)
    });
    wx.setNavigationBarTitle({ title: '练习 · ' + k.name });
  },

  // ---- 难度选择 ----
  chooseLevel: function (e) {
    var lv = Number(e.currentTarget.dataset.lv);
    var names = { 1: '基础篇', 2: '挑战篇', 3: '竞赛篇' };
    var p = store.getProgress();
    this.setData({
      lv: lv,
      levelName: names[lv],
      showLevel: false,
      idx: 0, correct: 0, finished: false,
      feedback: '',
      passedBefore: !!(p[this.kpId] && p[this.kpId].pass),
      passedNow: false
    });
    this.nextQuestion();
  },

  closeLevel: function () {
    wx.navigateBack();
  },

  nextQuestion: function () {
    var item = gen.GENERATORS[this.kp.gen](this.data.lv);
    this.setData({
      idx: this.data.idx + 1,
      q: item.q,
      choices: item.choices ? item.choices : null,
      input: '',
      feedback: '',
      lastA: item.a,
      lastUa: '',
      method: item.method ? item.method : ''
    });
  },

  onInput: function (e) {
    this.setData({ input: e.detail.value });
  },

  pickChoice: function (e) {
    if (this.data.feedback) return;
    this.setData({ input: e.currentTarget.dataset.v });
    this.submit();
  },

  submit: function () {
    if (this.data.feedback || this.data.input === '') return;
    var ua = this.data.input;
    var ok = norm(ua) === norm(this.data.lastA);
    store.recordAnswer(this.kpId, ok);
    if (ok) {
      this.setData({ correct: this.data.correct + 1, feedback: 'right', lastUa: ua });
    } else {
      store.addWrong({
        kpId: this.kpId, kpName: this.kp.name,
        q: this.data.q, a: this.data.lastA, ua: ua
      });
      this.setData({ feedback: 'wrong', lastUa: ua });
    }
    var p = store.getProgress();
    var rec = p[this.kpId];
    if (rec && rec.pass && !this.data.passedBefore && !this.data.passedNow) {
      this.setData({ passedNow: true });
    }
  },

  onNext: function () {
    if (this.data.idx >= this.data.total) {
      this.setData({ finished: true });
      return;
    }
    this.nextQuestion();
  },

  restart: function () {
    // 结算后再练一轮：回到难度选择
    this.setData({ showLevel: true, lv: 0, levelName: '' });
  },

  goBackLesson: function () {
    wx.navigateBack();
  },

  goHome: function () {
    wx.reLaunch({ url: '/pages/index/index' });
  }
});
