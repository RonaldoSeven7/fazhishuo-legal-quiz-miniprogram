const { getState, levelFromScore } = require('../../utils/state')

Page({
  data: {
    nickname: '游客',
    score: 0,
    level: 1
  },

  onShow() {
    getApp().addLog("进入页面：level");
    const s = getState();
    this.setData({
      nickname: s.nickname,
      score: s.score,
      level: levelFromScore(s.score)
    });
  },

goBack() {
  wx.navigateBack({ delta: 1 });
}
});