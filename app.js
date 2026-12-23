const storage = require('./utils/storage')

App({
  globalData: {
    behaviorLogs: []
  },

  addLog(text) {
    const time = new Date().toLocaleString()
    this.globalData.behaviorLogs.unshift({
      id: Date.now(),
      text,
      time
    })
  },

  onLaunch() {
    storage.getState()
    storage.getAnswers()
    storage.getFavorites()
    storage.getProgress()
    storage.getPointDetails()
  }
})
