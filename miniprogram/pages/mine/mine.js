const kp = require('../../data/knowledge.js');
const store = require('../../utils/store.js');

var GOALS = [10, 20, 30, 50];

Page({
  data: {
    passed: 0,
    totalKp: 0,
    totalDone: 0,
    today: 0,
    dailyGoal: 20,
    goals: GOALS,
    wrongCount: 0,
    name: '小学者'
  },

  onShow: function () {
    var progress = store.getProgress();
    var prof = store.getProfile();
    var totalDone = 0;
    for (var k in progress) totalDone += progress[k].done ? progress[k].done : 0;
    this.setData({
      passed: store.passedCount(progress),
      totalKp: kp.KPS.length,
      totalDone: totalDone,
      today: store.getTodayCount(),
      dailyGoal: prof.dailyGoal,
      name: prof.name,
      wrongCount: store.getWrong().length
    });
  },

  setGoal: function (e) {
    var g = Number(e.currentTarget.dataset.g);
    var prof = store.getProfile();
    prof.dailyGoal = g;
    store.saveProfile(prof);
    this.setData({ dailyGoal: g });
    wx.showToast({ title: '已设为每天 ' + g + ' 题', icon: 'none' });
  },

  editName: function () {
    var that = this;
    wx.showModal({
      title: '修改昵称',
      editable: true,
      placeholderText: '输入昵称',
      success: function (res) {
        if (res.confirm && res.content) {
          var prof = store.getProfile();
          prof.name = res.content.slice(0, 12);
          store.saveProfile(prof);
          that.setData({ name: prof.name });
        }
      }
    });
  },

  goWrong: function () {
    wx.navigateTo({ url: '/pages/wrong/wrong' });
  },

  reset: function () {
    var that = this;
    wx.showModal({
      title: '重置学习数据',
      content: '将清空所有进度、错题和统计记录，确定吗？',
      confirmColor: '#f06292',
      success: function (res) {
        if (res.confirm) {
          wx.removeStorageSync(store.KEYS.PROGRESS);
          wx.removeStorageSync(store.KEYS.WRONG);
          wx.removeStorageSync(store.KEYS.DAILY);
          wx.showToast({ title: '已重置', icon: 'success' });
          that.onShow();
        }
      }
    });
  }
});
