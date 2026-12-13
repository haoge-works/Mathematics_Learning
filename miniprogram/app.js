App({
  onLaunch: function () {
    // 首次启动初始化默认配置
    var prof = wx.getStorageSync('mm_profile');
    if (!prof) {
      wx.setStorageSync('mm_profile', { name: '小学者', dailyGoal: 20 });
    }
  }
});
