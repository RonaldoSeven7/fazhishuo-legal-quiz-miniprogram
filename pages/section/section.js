const { getState, levelFromScore } = require('../../utils/state')

Page({
  data: {
    categories: [
      { name: '帮信罪', icon: '盾', desc: '识别银行卡、电话卡、跑分等高风险帮助行为。' },
      { name: '网络暴力', icon: '证', desc: '学习侵权边界、证据保全和合法维权。' },
      { name: '校园霸凌', icon: '护', desc: '理解欺凌类型、求助路径和保护规则。' }
    ],
    nickname: '游客',
    score: 0,
    level: 1
  },

  goToChapter(e) {
    const category = e.currentTarget.dataset.category
    wx.navigateTo({
      url: `/pages/question/question?mode=chapter&category=${encodeURIComponent(category)}&i=0`
    })
  },

  goBack() {
    wx.navigateBack({ delta: 1 })
  },

  onShow() {
    const s = getState()
    this.setData({
      nickname: s.nickname,
      score: s.score,
      level: levelFromScore(s.score)
    })
  }
})
