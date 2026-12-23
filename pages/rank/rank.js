const { getState, levelFromScore } = require('../../utils/state')

Page({
  data: {
    nickname: '游客',
    score: 0,
    level: 1,
    activeTab: 'total',
    totalList: [
      { id: 1, name: '小明', initial: '明', points: 320 },
      { id: 2, name: '小红', initial: '红', points: 280 },
      { id: 3, name: '小李', initial: '李', points: 240 }
    ],
    weekList: [
      { id: 1, name: '小王', initial: '王', points: 120 },
      { id: 2, name: '小张', initial: '张', points: 100 },
      { id: 3, name: '小陈', initial: '陈', points: 90 }
    ],
    monthList: [
      { id: 1, name: '阿强', initial: '强', points: 260 },
      { id: 2, name: '小美', initial: '美', points: 230 },
      { id: 3, name: '老刘', initial: '刘', points: 180 }
    ],
    rankData: []
  },

  onLoad() {
    this.setData({ rankData: this.data.totalList })
  },

  onShow() {
    getApp().addLog('进入页面：rank')
    const s = getState()
    this.setData({
      nickname: s.nickname,
      score: s.score,
      level: levelFromScore(s.score)
    })
  },

  goBack() {
    wx.navigateBack({ delta: 1 })
  },

  setTab(e) {
    const tab = e.currentTarget.dataset.tab
    let data = this.data.totalList
    if (tab === 'week') data = this.data.weekList
    if (tab === 'month') data = this.data.monthList
    this.setData({ activeTab: tab, rankData: data })
  }
})
