const storage = require('../../utils/storage')
const questionUtil = require('../../utils/question')
const { getState, levelFromScore } = require('../../utils/state')

function answerText(question, letters) {
  const map = {}
  question.optionList.forEach(item => {
    map[item.letter] = item.text
  })
  return storage.normalizeLetters(letters).map(letter => `${letter}. ${map[letter] || ''}`).join('；')
}

Page({
  data: {
    category: '',
    nickname: '游客',
    score: 0,
    level: 1,
    total: 0,
    correct: 0,
    wrong: 0,
    rate: 0,
    points: 0,
    rows: [],
    wrongRows: []
  },

  onLoad(options) {
    const category = decodeURIComponent(options.category || '')
    this.buildResult(category)
  },

  onShow() {
    getApp().addLog('进入页面：result')
  },

  buildResult(category) {
    const state = getState()
    const answers = storage.getAnswers()
    const list = questionUtil.getQuestionList(category, 'chapter')
    const rows = list.map(question => {
      const record = answers[question.key]
      return {
        key: question.key,
        stem: question.stem,
        category: question.category,
        correct: record ? !!record.correct : false,
        answered: !!record,
        selectedText: record ? answerText(question, record.selected) : '未作答',
        correctText: answerText(question, question.answerLetters),
        analysis: question.analysis || '暂无详细解析。'
      }
    })
    const correct = rows.filter(item => item.correct).length
    const total = rows.length

    this.setData({
      category: category || '全部题库',
      nickname: state.nickname,
      score: state.score,
      level: levelFromScore(state.score),
      total,
      correct,
      wrong: total - correct,
      rate: total ? Math.round((correct / total) * 100) : 0,
      points: correct * 2,
      rows,
      wrongRows: rows.filter(item => item.answered && !item.correct)
    })
  },

  retry() {
    const category = this.data.category === '全部题库' ? '' : this.data.category
    storage.clearAnswersByCategory(category)
    wx.redirectTo({
      url: `/pages/question/question?mode=chapter&category=${encodeURIComponent(category)}&i=0`
    })
  },

  reviewWrong() {
    const category = this.data.category === '全部题库' ? '' : this.data.category
    wx.navigateTo({
      url: `/pages/question/question?mode=wrong&category=${encodeURIComponent(category)}&i=0`
    })
  },

  backHome() {
    wx.switchTab({ url: '/pages/learn/learn' })
  },

  goBack() {
    wx.navigateBack({ delta: 1 })
  }
})
