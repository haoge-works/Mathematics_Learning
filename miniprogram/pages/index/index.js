const kp = require('../../data/knowledge.js');
const store = require('../../utils/store.js');

Page({
  data: {
    grades: [],
    activeGrade: 0, // 0 = 全部
    totalKp: kp.KPS.length,
    passed: 0,
    today: 0,
    dailyGoal: 20,
    freeMode: !store.LOCK_ENABLED
  },

  onShow: function () {
    this.refresh();
  },

  refresh: function () {
    var progress = store.getProgress();
    var prof = store.getProfile();
    var grades = [];
    for (var gi = 0; gi < kp.GRADES.length; gi++) {
      var G = kp.GRADES[gi];
      var items = [];
      for (var i = 0; i < kp.KPS.length; i++) {
        var k = kp.KPS[i];
        if (k.grade !== G.g) continue;
        var unlocked = store.isUnlocked(k, progress);
        var m = store.mastery(k.id);
        items.push({
          id: k.id, icon: k.icon, name: k.name, summary: k.summary,
          unlocked: unlocked,
          pass: !!(progress[k.id] && progress[k.id].pass),
          mastery: m, // 0~10
          lockText: this.lockReason(k, progress)
        });
      }
      grades.push({ g: G.g, name: G.name, color: G.color, items: items });
    }
    this.setData({
      grades: grades,
      passed: store.passedCount(progress),
      today: store.getTodayCount(),
      dailyGoal: prof.dailyGoal
    });
  },

  lockReason: function (k, progress) {
    if (!k.deps || k.deps.length === 0) return '';
    var names = [];
    for (var i = 0; i < k.deps.length; i++) {
      var d = kp.find(k.deps[i]);
      var rec = progress[k.deps[i]];
      if (!rec || !rec.pass) names.push(d ? d.name : k.deps[i]);
    }
    return '先通关：' + names.join('、');
  },

  setGrade: function (e) {
    this.setData({ activeGrade: Number(e.currentTarget.dataset.g) });
  },

  goLesson: function (e) {
    var id = e.currentTarget.dataset.id;
    var unlocked = e.currentTarget.dataset.unlocked;
    if (!unlocked) {
      wx.showToast({ title: '还未解锁，先通关前置知识点', icon: 'none' });
      return;
    }
    wx.navigateTo({ url: '/pages/lesson/lesson?id=' + id });
  }
});
