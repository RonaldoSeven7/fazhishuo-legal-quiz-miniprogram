const { pointsApi } = require('../../utils/api')

Page({
  data: {
    total: 0,
    level: 1,
    details: []
  },

  onShow() {
    this.getPointsData()
  },

  getPointsData() {
    pointsApi.getPoints()
      .then(res => {
        if (!res.success) {
          wx.showToast({ title: res.message || '加载失败', icon: 'none' })
          return
        }
        this.setData({
          total: res.data.total,
          level: res.data.level,
          details: res.data.details
        })
      })
      .catch(err => {
        console.error('[points] load failed', err)
        wx.showToast({ title: '积分加载失败', icon: 'none' })
      })
  },

  goBack() {
    wx.navigateBack({ delta: 1 })
  }
})
