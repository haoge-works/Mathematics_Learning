const store = require('../../utils/store.js');

Page({
  data: {
    list: []
  },

  onShow: function () {
    this.refresh();
  },

  refresh: function () {
    var list = store.getWrong();
    for (var i = 0; i < list.length; i++) {
      var d = new Date(list[i].ts);
      list[i].time = (d.getMonth() + 1) + '月' + d.getDate() + '日 ' +
        d.getHours() + ':' + (d.getMinutes() < 10 ? '0' : '') + d.getMinutes();
    }
    this.setData({ list: list });
  },

  remove: function (e) {
    var ts = Number(e.currentTarget.dataset.ts);
    store.removeWrong(ts);
    this.refresh();
  },

  clear: function () {
    var that = this;
    wx.showModal({
      title: '清空错题本',
      content: '确定要清空所有错题吗？',
      confirmColor: '#f06292',
      success: function (res) {
        if (res.confirm) {
          store.clearWrong();
          that.refresh();
        }
      }
    });
  },

  practice: function (e) {
    var id = e.currentTarget.dataset.id;
    wx.navigateTo({ url: '/pages/quiz/quiz?id=' + id });
  }
});
