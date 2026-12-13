const kp = require('../../data/knowledge.js');

Page({
  data: {
    k: null,
    color: '#4f7cf0',
    readDone: false,
    openDemo: -1 // 当前展开图解的公式下标，-1 全部收起
  },

  toggleDemo: function (e) {
    var i = Number(e.currentTarget.dataset.i);
    this.setData({ openDemo: this.data.openDemo === i ? -1 : i });
  },

  onLoad: function (opt) {
    var k = kp.find(opt.id);
    if (!k) {
      wx.showToast({ title: '知识点不存在', icon: 'none' });
      setTimeout(function () { wx.navigateBack(); }, 800);
      return;
    }
    var color = '#4f7cf0';
    for (var i = 0; i < kp.GRADES.length; i++) {
      if (kp.GRADES[i].g === k.grade) color = kp.GRADES[i].color;
    }
    this.setData({ k: k, color: color });
    wx.setNavigationBarTitle({ title: k.name });
  },

  markRead: function () {
    this.setData({ readDone: true });
  },

  goQuiz: function () {
    wx.navigateTo({ url: '/pages/quiz/quiz?id=' + this.data.k.id });
  }
});
