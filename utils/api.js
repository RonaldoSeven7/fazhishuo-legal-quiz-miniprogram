const storage = require('./storage')
const { levelFromScore } = require('./state')

function buildRecentTrend() {
  const details = storage.getPointDetails()
  const days = []
  const map = {}

  for (let i = 6; i >= 0; i--) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    const key = d.toISOString().slice(0, 10)
    days.push(key)
    map[key] = {
      date: key,
      score: 0,
      answerCount: 0,
      videoCount: 0,
      favCount: 0,
      level: 1
    }
  }

  let runningScore = 0
  details
    .slice()
    .reverse()
    .forEach(item => {
      const date = new Date(item.time).toISOString().slice(0, 10)
      runningScore += Number(item.value || 0)
      if (!map[date]) return
      map[date].score += Number(item.value || 0)
      map[date].level = levelFromScore(runningScore)
      if (item.type === '答题') map[date].answerCount += 1
      if (item.type === '观看课程') map[date].videoCount += 1
      if (item.type.indexOf('收藏') >= 0) map[date].favCount += 1
    })

  return days.map(day => map[day])
}

function buildCategoryMastery() {
  const answers = storage.getAnswers()
  const stats = {}

  Object.keys(answers).forEach(key => {
    const item = answers[key]
    const category = item.category || '其他'
    if (!stats[category]) {
      stats[category] = { category, total: 0, correct: 0, rate: 0 }
    }
    stats[category].total += 1
    if (item.correct) stats[category].correct += 1
  })

  return Object.keys(stats).map(key => {
    const item = stats[key]
    item.rate = item.total ? Math.round((item.correct / item.total) * 100) : 0
    return item
  })
}

function getReportData() {
  const state = storage.getState()
  const answers = storage.getAnswers()
  const favorites = storage.getFavorites()
  const progress = storage.getProgress()
  const details = storage.getPointDetails()
  const answerList = Object.keys(answers).map(key => answers[key])
  const correctCount = answerList.filter(item => item.correct).length
  const daySet = {}

  details.forEach(item => {
    daySet[new Date(item.time).toISOString().slice(0, 10)] = true
  })

  return {
    days: Object.keys(daySet).length,
    answerCount: answerList.length,
    correctCount,
    accuracy: answerList.length ? Math.round((correctCount / answerList.length) * 100) : 0,
    videoCount: progress.completedVideos.length,
    favCount: favorites.length,
    score: state.score,
    level: levelFromScore(state.score),
    recentScores: buildRecentTrend(),
    categoryMastery: buildCategoryMastery()
  }
}

const mockApi = {
  auth: {
    sendCode(phone) {
      return Promise.resolve({
        success: true,
        message: `验证码已发送至 ${phone}`
      })
    },

    login(phone, code) {
      const state = storage.getState()
      return Promise.resolve({
        success: true,
        data: {
          nickname: `用户${phone.slice(-4)}`,
          score: state.score,
          level: levelFromScore(state.score),
          token: `mock-${code || '000000'}`
        }
      })
    }
  },

  report: {
    getReport() {
      return Promise.resolve({
        success: true,
        data: getReportData()
      })
    }
  },

  points: {
    getPoints() {
      const state = storage.getState()
      return Promise.resolve({
        success: true,
        data: {
          total: state.score,
          level: levelFromScore(state.score),
          details: storage.getPointDetails()
        }
      })
    }
  }
}

module.exports = {
  mockApi,
  loginApi: mockApi.auth,
  reportApi: mockApi.report,
  pointsApi: mockApi.points
}
