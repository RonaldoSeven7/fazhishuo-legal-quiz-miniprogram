const { getState, setState, levelFromScore } = require('../../utils/state')
const { loginApi } = require('../../utils/api')

Page({
  data: {
    nickname: '游客',
    score: 0,
    level: 1,
    isGuest: true,
    phone: '',
    code: ''
  },

  onShow() {
    getApp().addLog('进入页面：login')
    const s = getState()
    this.setData({
      nickname: s.nickname,
      score: s.score,
      level: levelFromScore(s.score),
      isGuest: !!s.isGuest
    })
  },

  goBack() {
    wx.navigateBack({ delta: 1 })
  },

  onPhone(e) {
    this.setData({ phone: e.detail.value })
  },

  onCode(e) {
    this.setData({ code: e.detail.value })
  },

  sendCode() {
    if (!/^1\d{10}$/.test(this.data.phone)) {
      wx.showToast({ title: '请输入 11 位手机号', icon: 'none' })
      return
    }

    loginApi.sendCode(this.data.phone)
      .then(() => {
        wx.showToast({ title: '示例验证码 123456', icon: 'none' })
      })
      .catch(err => {
        console.error('[login] send code failed', err)
        wx.showToast({ title: '验证码发送失败', icon: 'none' })
      })
  },

  doLogin() {
    if (!/^1\d{10}$/.test(this.data.phone)) {
      wx.showToast({ title: '请输入手机号', icon: 'none' })
      return
    }
    if (!this.data.code) {
      wx.showToast({ title: '请输入验证码', icon: 'none' })
      return
    }

    wx.showLoading({ title: '登录中...' })
    loginApi.login(this.data.phone, this.data.code)
      .then(res => {
        if (!res.success) {
          wx.showToast({ title: res.message || '登录失败', icon: 'none' })
          return
        }
        const s = getState()
        setState({
          ...s,
          isGuest: false,
          nickname: res.data.nickname
        })
        wx.showToast({ title: '登录成功', icon: 'success' })
        this.onShow()
      })
      .catch(err => {
        console.error('[login] failed', err)
        wx.showToast({ title: '登录失败', icon: 'none' })
      })
      .finally(() => {
        wx.hideLoading()
      })
  },

  doLogout() {
    const s = getState()
    setState({
      ...s,
      isGuest: true,
      nickname: '游客'
    })
    wx.showToast({ title: '已切回游客', icon: 'none' })
    this.onShow()
  }
})
