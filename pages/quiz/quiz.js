const storage = require('../../utils/storage')
const { getState, levelFromScore } = require('../../utils/state')

Page({
  data: {
    nickname: '游客',
    score: 0,
    level: 1,
    answerCount: 0,
    correctCount: 0,
    accuracy: 0,
    categories: [
      { name: '帮信罪', desc: '银行卡、跑分、网络犯罪帮助行为', count: 30, icon: '盾' },
      { name: '网络暴力', desc: '侵权、证据保全、平台治理和维权', count: 30, icon: '证' },
      { name: '校园霸凌', desc: '识别欺凌、求助路径和未成年人保护', count: 20, icon: '护' }
    ]
  },

  onShow() {
    getApp().addLog('进入页面：quiz')
    const s = getState()
    const answers = storage.getAnswers()
    const list = Object.keys(answers).map(key => answers[key])
    const correctCount = list.filter(item => item.correct).length

    this.setData({
      nickname: s.nickname,
      score: s.score,
      level: levelFromScore(s.score),
      answerCount: list.length,
      correctCount,
      accuracy: list.length ? Math.round((correctCount / list.length) * 100) : 0
    })
  },

  startRandom() {
    wx.navigateTo({ url: '/pages/question/question?mode=random&i=0' })
  },

  startByChapter() {
    wx.navigateTo({ url: '/pages/section/section' })
  },

  goWrong() {
    wx.navigateTo({ url: '/pages/question/question?mode=wrong&i=0' })
  },

  goCategory(e) {
    const category = e.currentTarget.dataset.category
    wx.navigateTo({
      url: `/pages/question/question?mode=chapter&category=${encodeURIComponent(category)}&i=0`
    })
  }
})
