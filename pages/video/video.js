const videos = require('../../data/videos')
const storage = require('../../utils/storage')
const videoSource = require('../../utils/videoSource')
const { toggleFav, isFav } = require('../../utils/fav')
const { getState, levelFromScore, addScore } = require('../../utils/state')

Page({
  _videoLoadingTimer: null,

  data: {
    course: null,
    runtime: null,
    playableUrl: '',
    safePoster: '',
    statusLabel: '待配置',
    hasStarted: false,
    videoReady: false,
    loading: false,
    videoError: false,
    errorVisible: false,
    errorReasons: [],
    manualTempPath: '',
    likes: 0,
    isFav: false,
    nickname: '游客',
    score: 0,
    level: 1
  },

  onLoad(options) {
    const id = decodeURIComponent(options.id || '')
    const title = decodeURIComponent(options.title || '')
    const course = videos.find(item => item.id === id) || videos.find(item => item.title === title) || videos[0]

    if (!course) {
      wx.showToast({ title: '课程不存在', icon: 'none' })
      return
    }

    const stats = storage.getVideoStats()[course.id] || { likes: 0 }
    storage.markVideoViewed(course.id, course.category)

    this.setData({
      course: videoSource.decorateCourse(course),
      likes: stats.likes || 0,
      isFav: isFav('video', course.id)
    })
    this.applyRuntime('')
  },

  onShow() {
    const s = getState()
    this.setData({
      nickname: s.nickname,
      score: s.score,
      level: levelFromScore(s.score)
    })
  },

  onUnload() {
    this.clearVideoLoadingTimer()
  },

  clearVideoLoadingTimer() {
    if (this._videoLoadingTimer) {
      clearTimeout(this._videoLoadingTimer)
      this._videoLoadingTimer = null
    }
  },

  beginVideoLoading() {
    this.clearVideoLoadingTimer()
    this.setData({
      loading: true,
      videoError: false,
      errorVisible: false
    })
    this._videoLoadingTimer = setTimeout(() => {
      this._videoLoadingTimer = null
      if (!this.data.videoReady) {
        console.warn('[video] loading timeout', this.data.course && this.data.course.id)
        this.setData({
          loading: false,
          videoError: true,
          errorVisible: true,
          errorReasons: this.defaultErrorReasons()
        })
      }
    }, 8000)
  },

  applyRuntime(manualTempPath) {
    const runtime = videoSource.resolveVideoSource(this.data.course, manualTempPath)
    const statusLabel = runtime.mode === 'localHttp'
      ? '本机静态服务'
      : runtime.mode === 'manualTemp'
        ? '本地临时视频'
        : runtime.mode === 'remote'
          ? '远程视频'
          : '待配置'

    this.setData({
      runtime,
      playableUrl: runtime.playableUrl,
      safePoster: runtime.poster || '',
      statusLabel,
      manualTempPath: manualTempPath || '',
      videoReady: false,
      loading: false,
      videoError: !runtime.canPlay,
      errorVisible: !runtime.canPlay,
      errorReasons: runtime.canPlay ? [] : this.defaultErrorReasons()
    })

    console.log('[video] runtime resolved', {
      id: this.data.course.id,
      title: this.data.course.title,
      runtime
    })
  },

  defaultErrorReasons() {
    return [
      '请确认本机静态服务是否已启动',
      '请确认视频文件是否存在于 static/videos/',
      '请确认 utils/devConfig.js 中的 videoBaseUrl 是否正确',
      '请确认 mp4 编码为 H.264 + AAC'
    ]
  },

  goBack() {
    const pages = getCurrentPages()
    if (pages.length > 1) {
      wx.navigateBack({ delta: 1 })
    } else {
      wx.switchTab({ url: '/pages/learn/learn' })
    }
  },

  backLearn() {
    wx.switchTab({ url: '/pages/learn/learn' })
  },

  startPlayback() {
    if (!this.data.runtime || !this.data.runtime.canPlay) {
      this.setData({
        errorVisible: true,
        errorReasons: this.defaultErrorReasons()
      })
      return
    }

    this.setData({
      hasStarted: true
    })
    this.beginVideoLoading()
    console.log('[video] start playback', this.data.playableUrl)
  },

  reloadVideo() {
    this.clearVideoLoadingTimer()
    this.applyRuntime(this.data.manualTempPath)
    this.setData({
      hasStarted: true
    })
    this.beginVideoLoading()
    console.log('[video] reload', this.data.playableUrl)
  },

  chooseLocalVideo() {
    const useMessageFile = () => {
      if (!wx.chooseMessageFile) {
        wx.showToast({ title: '当前环境不支持文件选择', icon: 'none' })
        return
      }
      wx.chooseMessageFile({
        count: 1,
        type: 'video',
        success: res => {
          const file = res.tempFiles && res.tempFiles[0]
          if (file && file.path) this.useManualVideo(file.path)
        },
        fail: err => {
          console.warn('[video] chooseMessageFile failed', err)
        }
      })
    }

    wx.chooseVideo({
      sourceType: ['album'],
      compressed: false,
      success: res => {
        this.useManualVideo(res.tempFilePath)
      },
      fail: err => {
        console.warn('[video] chooseVideo failed, fallback to chooseMessageFile', err)
        useMessageFile()
      }
    })
  },

  useManualVideo(tempFilePath) {
    if (!tempFilePath) return
    this.applyRuntime(tempFilePath)
    this.setData({
      hasStarted: true
    })
    this.beginVideoLoading()
    console.log('[video] manual temp video selected', tempFilePath)
  },

  likeVideo() {
    const likes = storage.likeVideo(this.data.course.id)
    this.setData({ likes })
    wx.showToast({ title: '已点赞', icon: 'success' })
  },

  favoriteVideo() {
    const course = this.data.course
    const res = toggleFav('video', course.id, course)
    this.setData({ isFav: res.added })
    wx.showToast({ title: res.added ? '收藏成功 +1' : '已取消收藏', icon: 'none' })
  },

  startQuestion() {
    wx.navigateTo({
      url: `/pages/question/question?mode=chapter&category=${encodeURIComponent(this.data.course.category)}&i=0`
    })
  },

  videoPlay() {
    console.log('[video] play', this.data.course.id, this.data.playableUrl)
    this.clearVideoLoadingTimer()
    this.setData({ loading: false, videoError: false, errorVisible: false })
  },

  videoLoadedMetadata(e) {
    console.log('[video] loadedmetadata', this.data.course.id, e.detail)
    this.clearVideoLoadingTimer()
    this.setData({ loading: false, videoReady: true, videoError: false, errorVisible: false })
  },

  videoWaiting(e) {
    console.log('[video] waiting', this.data.course.id, e.detail)
    this.beginVideoLoading()
  },

  videoEnded() {
    console.log('[video] ended', this.data.course.id)
    const progress = storage.getProgress()
    const alreadyCompleted = progress.completedVideos.includes(this.data.course.id)
    storage.markVideoCompleted(this.data.course.id, this.data.course.category)
    if (!alreadyCompleted) {
      addScore(3, {
        type: '观看课程',
        from: 'video',
        refId: this.data.course.id
      })
      wx.showToast({ title: '课程完成 +3', icon: 'success' })
    }
  },

  videoErrorCallback(e) {
    console.error('[video] error', this.data.course.id, e.detail)
    this.clearVideoLoadingTimer()
    this.setData({
      loading: false,
      videoReady: false,
      videoError: true,
      errorVisible: true,
      errorReasons: this.defaultErrorReasons()
    })
  }
})
