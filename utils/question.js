const allQuestions = require('../data/questions')
const baoxin = require('../data/questions_baoxin')
const wangbao = require('../data/questions_wangbao')
const bullying = require('../data/questions_bullying')
const storage = require('./storage')
const { optionLetter } = require('./format')

function questionsByCategory(category) {
  if (category === '帮信罪') return baoxin
  if (category === '网络暴力') return wangbao
  if (category === '校园霸凌') return bullying
  return allQuestions
}

function normalizeQuestion(question) {
  const answerLetters = storage.normalizeLetters(question.answer)
  return {
    ...question,
    key: storage.questionKey(question),
    answerLetters,
    isMultiple: answerLetters.length > 1 || String(question.stem || '').indexOf('多选') >= 0,
    optionList: (question.options || []).map((text, index) => ({
      letter: optionLetter(index),
      text
    }))
  }
}

function getQuestionList(category, mode) {
  let list = questionsByCategory(category).map(normalizeQuestion)

  if (mode === 'wrong') {
    const answers = storage.getAnswers()
    list = list.filter(question => {
      const record = answers[question.key]
      return record && !record.correct
    })
  }

  return list
}

function getQuestionByIndex(category, mode, index) {
  const list = getQuestionList(category, mode)
  return {
    list,
    question: list[index] || null
  }
}

function getAnswerRecord(question) {
  if (!question) return null
  return storage.getAnswers()[question.key] || null
}

module.exports = {
  questionsByCategory,
  normalizeQuestion,
  getQuestionList,
  getQuestionByIndex,
  getAnswerRecord
}
