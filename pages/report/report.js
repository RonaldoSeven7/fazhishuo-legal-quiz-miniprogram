const { reportApi } = require('../../utils/api')

function buildTrendBars(recentScores) {
  const list = recentScores || []
  const maxScore = Math.max(1, ...list.map(item => Number(item.score || 0)))

  return list.map(item => {
    const score = Number(item.score || 0)
    return {
      date: item.date.slice(5),
      score,
      answerCount: item.answerCount || 0,
      videoCount: item.videoCount || 0,
      favCount: item.favCount || 0,
      scorePercent: Math.max(6, Math.round((score / maxScore) * 100))
    }
  })
}

Page({
  data: {
    loading: false,
    chartUnavailable: false,
    days: 0,
    answerCount: 0,
    correctCount: 0,
    accuracy: 0,
    videoCount: 0,
    favCount: 0,
    score: 0,
    level: 1,
    trendBars: [],
    categoryMastery: []
  },

  onShow() {
    getApp().addLog('进入页面：report')
    this.getReportData()
  },

  getReportData() {
    this.setData({ loading: true, chartUnavailable: false })
    wx.showLoading({ title: '加载中...' })

    reportApi.getReport()
      .then(res => {
        if (!res.success) {
          wx.showToast({ title: res.message || '加载失败', icon: 'none' })
          return
        }

        const data = res.data
        this.setData({
          days: data.days,
          answerCount: data.answerCount,
          correctCount: data.correctCount,
          accuracy: data.accuracy,
          videoCount: data.videoCount,
          favCount: data.favCount,
          score: data.score,
          level: data.level,
          trendBars: buildTrendBars(data.recentScores),
          categoryMastery: data.categoryMastery,
          chartUnavailable: false
        })
      })
      .catch(err => {
        console.error('[report] load failed', err)
        wx.showToast({ title: '报告加载失败', icon: 'none' })
        this.setData({ chartUnavailable: true })
      })
      .finally(() => {
        wx.hideLoading()
        this.setData({ loading: false })
      })
  },

  goBack() {
    wx.navigateBack({ delta: 1 })
  }
})
