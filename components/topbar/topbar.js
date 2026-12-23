Component({
  properties: {
    nickname: { type: String, value: '游客' },
    score: { type: Number, value: 0 },
    level: { type: Number, value: 1 }
  },
  data: {},
  methods: {
    goMe() {
      wx.switchTab({ url: '/pages/me/me' })
    }
  },
  observers: {
    score(v) {
      // noop
    }
  }
})
