const { getState, levelFromScore } = require('../../utils/state')

Page({
  data:{
    logs:[],
    nickname: '游客',
    score: 0,
    level: 1
  },
  onShow(){ 
    getApp().addLog("进入页面：log");
    const app=getApp();
    const s = getState();
    this.setData({
      logs:app.globalData.behaviorLogs,
      nickname: s.nickname,
      score: s.score,
      level: levelFromScore(s.score)
    });
  },
  goBack() {
    wx.navigateBack({ delta: 1 });
  }
})