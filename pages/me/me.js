const { getState, setState, levelFromScore } = require('../../utils/state')

Page({
  data: {
    nickname: '游客',
    score: 0,
    level: 1,
    isGuest: true
  },

  onShow() {
    const s = getState()
    this.setData({
      nickname: s.nickname || '游客',
      score: s.score,
      level: levelFromScore(s.score),
      isGuest: !!s.isGuest
    })
  },

  /* ===== 登录相关 ===== */
  navigateToLogin() {
    wx.navigateTo({ url: '/pages/login/login' })
  },

  doLogout() {
    const s = getState()
    s.isGuest = true
    s.nickname = '游客'
    setState(s)
    wx.showToast({ title: '已退出登录', icon: 'none' })
    this.onShow()
  },

  /* ===== 功能跳转（一个都不能少）===== */
  navigateToReport() {
    wx.navigateTo({ url: '/pages/report/report' })
  },

  navigateToPoints() {
    wx.navigateTo({ url: '/pages/points/points' })
  },

  navigateToRank() {
    wx.navigateTo({ url: '/pages/rank/rank' })
  },

  navigateToLog() {
    wx.navigateTo({ url: '/pages/log/log' })
  },

  navigateToCollect() {
    wx.navigateTo({ url: '/pages/collect/collect' })
  },

  navigateToLevel() {
    wx.navigateTo({ url: '/pages/level/level' })
  },

  navigateToSetting() {
    wx.navigateTo({ url: '/pages/setting/setting' })
  }
})
