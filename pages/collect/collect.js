const videos = require('../../data/videos')
const storage = require('../../utils/storage')
const resource = require('../../utils/resource')
const questionUtil = require('../../utils/question')
const { toggleFav } = require('../../utils/fav')
const { getState, levelFromScore } = require('../../utils/state')

Page({
  data: {
    videos: [],
    questions: [],
    nickname: '游客',
    score: 0,
    level: 1
  },

  onShow() {
    this.refresh()
  },

  refresh() {
    const favorites = storage.getFavorites()
    const videoFavs = favorites.filter(item => item.type === 'video')
    const questionFavs = favorites.filter(item => item.type === 'question')
    const allQuestions = questionUtil.getQuestionList('', 'chapter')
    const state = getState()

    this.setData({
      videos: videoFavs.map(fav => {
        const video = videos.find(item => item.id === fav.id) || fav
        return {
          ...video,
          cover: resource.resolveCover(video.cover),
          tone: resource.coverTone(video.category)
        }
      }),
      questions: questionFavs.map(fav => {
        const question = allQuestions.find(item => item.key === fav.id) || null
        return {
          id: fav.id,
          title: question ? question.stem : fav.title,
          category: question ? question.category : fav.category
        }
      }),
      nickname: state.nickname,
      score: state.score,
      level: levelFromScore(state.score)
    })
  },

  unfav(e) {
    const { type, id } = e.currentTarget.dataset
    toggleFav(type, id)
    this.refresh()
  },

  goVideo(e) {
    wx.navigateTo({ url: `/pages/video/video?id=${encodeURIComponent(e.currentTarget.dataset.id)}` })
  },

  goQuestion(e) {
    const id = e.currentTarget.dataset.id
    const allQuestions = questionUtil.getQuestionList('', 'chapter')
    const question = allQuestions.find(item => item.key === id)
    if (!question) {
      wx.showToast({ title: '题目不存在', icon: 'none' })
      return
    }
    const categoryList = questionUtil.getQuestionList(question.category, 'chapter')
    const index = categoryList.findIndex(item => item.key === question.key)
    wx.navigateTo({
      url: `/pages/question/question?mode=chapter&category=${encodeURIComponent(question.category)}&i=${index}`
    })
  },

  goBack() {
    wx.navigateBack({ delta: 1 })
  }
})
