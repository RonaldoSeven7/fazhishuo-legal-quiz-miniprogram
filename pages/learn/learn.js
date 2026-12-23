const videos = require('../../data/videos')
const storage = require('../../utils/storage')
const resource = require('../../utils/resource')
const videoSource = require('../../utils/videoSource')
const { toggleFav, isFav } = require('../../utils/fav')
const { getState, setState, addScore, levelFromScore } = require('../../utils/state')
const { formatDate } = require('../../utils/format')

Page({
  data: {
    categories: [
      { name: '全部', icon: '§' },
      { name: '帮信罪', icon: '盾' },
      { name: '网络暴力', icon: '证' },
      { name: '校园霸凌', icon: '护' }
    ],
    activeCategory: '全部',
    videos: [],
    filteredVideos: [],
    nickname: '游客',
    score: 0,
    level: 1,
    signed: false,
    metrics: {
      completed: 0,
      total: 0,
      answerCount: 0,
      accuracy: 0,
      favCount: 0
    }
  },

  onLoad() {
    wx.setStorageSync('allVideos', videos)
    this.refreshPage()
  },

  onShow() {
    getApp().addLog('进入页面：learn')
    this.refreshPage()
  },

  refreshPage() {
    const state = getState()
    const progress = storage.getProgress()
    const answers = storage.getAnswers()
    const answerList = Object.keys(answers).map(key => answers[key])
    const correctCount = answerList.filter(item => item.correct).length
    const list = this.decorateVideos(videos, progress)

    this.setData({
      videos: list,
      filteredVideos: this.filterVideos(list, this.data.activeCategory),
      nickname: state.nickname || '游客',
      score: state.score || 0,
      level: levelFromScore(state.score),
      signed: state.checkinDate === formatDate(),
      metrics: {
        completed: progress.completedVideos.length,
        total: videos.length,
        answerCount: answerList.length,
        accuracy: answerList.length ? Math.round((correctCount / answerList.length) * 100) : 0,
        favCount: storage.getFavorites().length
      }
    })
  },

  decorateVideos(list, progress) {
    return list.map(item => {
      const runtime = videoSource.resolveVideoSource(item)
      return {
        ...item,
        cover: resource.resolveCover(item.cover),
        tone: resource.coverTone(item.category),
        fav: isFav('video', item.id),
        completed: progress.completedVideos.includes(item.id),
        playable: runtime.canPlay,
        statusText: runtime.mode === 'localHttp' ? '本地调试' : (runtime.canPlay ? '可播放' : '待配置')
      }
    })
  },

  filterVideos(list, category) {
    if (!category || category === '全部') return list
    return list.filter(item => item.category === category)
  },

  doSign() {
    if (this.data.signed) {
      wx.showToast({ title: '今天已签到', icon: 'none' })
      return
    }

    addScore(10, { type: '签到', from: 'learn' })
    const state = getState()
    setState({
      ...state,
      checkinDate: formatDate()
    })

    wx.showToast({ title: '+10 积分', icon: 'success' })
    this.refreshPage()
  },

  changeCategory(e) {
    const category = e.currentTarget.dataset.category
    this.setData({
      activeCategory: category,
      filteredVideos: this.filterVideos(this.data.videos, category)
    })
  },

  openVideo(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({ url: `/pages/video/video?id=${encodeURIComponent(id)}` })
  },

  continueLearning() {
    const progress = storage.getProgress()
    const target = progress.lastVideoId || videos[0].id
    wx.navigateTo({ url: `/pages/video/video?id=${encodeURIComponent(target)}` })
  },

  favoriteVideo(e) {
    const id = e.currentTarget.dataset.id
    const video = videos.find(item => item.id === id)
    const res = toggleFav('video', id, video)
    wx.showToast({
      title: res.added ? '收藏成功 +1' : '已取消收藏',
      icon: 'none'
    })
    this.refreshPage()
  },

  startCategory(e) {
    const category = e.currentTarget.dataset.category
    wx.navigateTo({
      url: `/pages/question/question?mode=chapter&category=${encodeURIComponent(category)}&i=0`
    })
  },

  navigateToPoints() {
    wx.navigateTo({ url: '/pages/points/points' })
  },

  navigateToReport() {
    wx.navigateTo({ url: '/pages/report/report' })
  },

  navigateToLevel() {
    wx.navigateTo({ url: '/pages/level/level' })
  }
})
