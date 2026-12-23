const storage = require('../../utils/storage')
const questionUtil = require('../../utils/question')
const { toggleFav, isFav } = require('../../utils/fav')
const { getState, levelFromScore, addScore } = require('../../utils/state')

Page({
  data: {
    i: 0,
    mode: 'chapter',
    category: '',
    q: null,
    list: [],
    optionList: [],
    selectedLetters: [],
    submitted: false,
    correct: false,
    showAnalysis: false,
    isFav: false,
    answerText: '',
    nickname: '游客',
    score: 0,
    level: 1,
    emptyText: ''
  },

  onLoad(options) {
    const category = decodeURIComponent(options.category || '')
    const mode = options.mode || 'chapter'
    const i = Number(options.i || options.index || 0)
    this.loadQuestion(category, mode, i)
  },

  onShow() {
    const s = getState()
    this.setData({
      nickname: s.nickname,
      score: s.score,
      level: levelFromScore(s.score)
    })
  },

  loadQuestion(category, mode, index) {
    const result = questionUtil.getQuestionByIndex(category, mode, index)
    const q = result.question

    if (!q) {
      this.setData({
        i: 0,
        mode,
        category,
        q: null,
        list: [],
        optionList: [],
        emptyText: mode === 'wrong' ? '暂无错题记录' : '该分类暂无题目'
      })
      return
    }

    const record = questionUtil.getAnswerRecord(q)
    const selected = record ? storage.normalizeLetters(record.selected) : []
    const submitted = !!record

    this.setData({
      i: index,
      mode,
      category,
      q,
      list: result.list,
      selectedLetters: selected,
      submitted,
      correct: record ? !!record.correct : false,
      showAnalysis: submitted,
      isFav: isFav('question', q.key),
      answerText: q.answerLetters.join('、'),
      optionList: this.decorateOptions(q, selected, submitted, record ? record.correctAnswer : q.answerLetters),
      emptyText: ''
    })
  },

  decorateOptions(q, selectedLetters, submitted, correctAnswer) {
    const selected = storage.normalizeLetters(selectedLetters)
    const correct = storage.normalizeLetters(correctAnswer)
    return q.optionList.map(item => {
      const selectedNow = selected.includes(item.letter)
      const isRight = submitted && correct.includes(item.letter)
      const isWrong = submitted && selectedNow && !correct.includes(item.letter)
      return {
        ...item,
        selected: selectedNow,
        right: isRight,
        wrong: isWrong
      }
    })
  },

  choose(e) {
    if (this.data.submitted) return

    const letter = e.currentTarget.dataset.letter
    let selected = this.data.selectedLetters.slice()

    if (this.data.q.isMultiple) {
      if (selected.includes(letter)) {
        selected = selected.filter(item => item !== letter)
      } else {
        selected.push(letter)
      }
    } else {
      selected = [letter]
    }

    this.setData({
      selectedLetters: selected,
      optionList: this.decorateOptions(this.data.q, selected, false, this.data.q.answerLetters)
    })
  },

  submit() {
    if (!this.data.selectedLetters.length) {
      wx.showToast({ title: '请先选择答案', icon: 'none' })
      return
    }

    const { record, previous } = storage.saveAnswer(this.data.q, this.data.selectedLetters)
    if (record.correct && !(previous && previous.correct)) {
      addScore(2, {
        type: '答题',
        from: 'question',
        refId: this.data.q.key
      })
    }

    const s = getState()
    this.setData({
      submitted: true,
      correct: record.correct,
      showAnalysis: true,
      score: s.score,
      level: levelFromScore(s.score),
      optionList: this.decorateOptions(this.data.q, record.selected, true, record.correctAnswer)
    })

    wx.showToast({
      title: record.correct ? '回答正确 +2' : '回答错误',
      icon: record.correct ? 'success' : 'none'
    })
  },

  toggleAnalysis() {
    if (!this.data.submitted) {
      wx.showToast({ title: '提交后查看解析', icon: 'none' })
      return
    }
    this.setData({ showAnalysis: !this.data.showAnalysis })
  },

  favQuestion() {
    const q = this.data.q
    const res = toggleFav('question', q.key, {
      title: q.stem,
      category: q.category
    })
    const s = getState()
    this.setData({
      isFav: res.added,
      score: s.score,
      level: levelFromScore(s.score)
    })
    wx.showToast({ title: res.added ? '已收藏 +1' : '已取消收藏', icon: 'none' })
  },

  prev() {
    const i = Math.max(0, this.data.i - 1)
    wx.redirectTo({
      url: `/pages/question/question?mode=${this.data.mode}&category=${encodeURIComponent(this.data.category)}&i=${i}`
    })
  },

  next() {
    const max = this.data.list.length - 1
    if (this.data.i >= max) {
      this.finish()
      return
    }
    wx.redirectTo({
      url: `/pages/question/question?mode=${this.data.mode}&category=${encodeURIComponent(this.data.category)}&i=${this.data.i + 1}`
    })
  },

  finish() {
    wx.navigateTo({
      url: `/pages/result/result?category=${encodeURIComponent(this.data.category)}`
    })
  },

  goBack() {
    wx.navigateBack({ delta: 1 })
  }
})
