const { getState, levelFromScore } = require('../../utils/state');

Page({
  data: {
    nickname: '游客',
    score: 0,
    level: 1,
    setting: {
      sound: true,
      vibration: true,
      darkMode: false
    }
  },

  onShow() {
    getApp().addLog("进入页面：setting");
    const s = getState();
    const setting = wx.getStorageSync('userSetting') || {
      sound: true,
      vibration: true,
      darkMode: false
    };

    this.setData({
      nickname: s.nickname,
      score: s.score,
      level: levelFromScore(s.score),
      setting
    });
  },

  goBack() {
    wx.navigateBack({ delta: 1 });
  },

  toggleSetting(e) {
    const key = e.currentTarget.dataset.key;
    const setting = this.data.setting;
    setting[key] = !setting[key];
    this.setData({ setting });
    wx.setStorageSync('userSetting', setting);
  }
});
