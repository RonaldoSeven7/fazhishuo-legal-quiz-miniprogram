const KEYS = {
  STATE: 'state',
  ANSWERS: 'answers',
  LEGACY_ANSWERS: 'ans',
  FAVORITES: 'favorites',
  LEGACY_FAVORITES: 'fav',
  POINT_DETAILS: 'pointDetails',
  PROGRESS: 'learningProgress',
  VIDEO_STATS: 'videoStats'
}

const DEFAULT_STATE = {
  isGuest: true,
  nickname: '游客',
  score: 0,
  checkinDate: '',
  watchCountToday: 0
}

function safeGet(key, fallback) {
  try {
    const value = wx.getStorageSync(key)
    if (value === '' || value === undefined || value === null) return fallback
    return value
  } catch (error) {
    console.warn(`[storage] read ${key} failed`, error)
    return fallback
  }
}

function safeSet(key, value) {
  try {
    wx.setStorageSync(key, value)
  } catch (error) {
    console.warn(`[storage] write ${key} failed`, error)
  }
}

function safeRemove(key) {
  try {
    wx.removeStorageSync(key)
  } catch (error) {
    console.warn(`[storage] remove ${key} failed`, error)
  }
}

function pad(n) {
  return n < 10 ? `0${n}` : `${n}`
}

function formatTime(time) {
  const d = new Date(time || Date.now())
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

function normalizeLetters(value) {
  const list = Array.isArray(value) ? value : [value]
  return list
    .filter(Boolean)
    .map(item => String(item).toUpperCase())
    .sort()
}

function sameLetters(a, b) {
  const left = normalizeLetters(a)
  const right = normalizeLetters(b)
  if (left.length !== right.length) return false
  return left.every((item, index) => item === right[index])
}

function questionKey(question) {
  const category = question.category || '全部'
  return `${category}:${question.id}`
}

function getState() {
  const state = {
    ...DEFAULT_STATE,
    ...(safeGet(KEYS.STATE, {}) || {})
  }
  safeSet(KEYS.STATE, state)
  return state
}

function setState(next) {
  const state = {
    ...DEFAULT_STATE,
    ...(next || {})
  }
  safeSet(KEYS.STATE, state)
  return state
}

function addPointDetail(detail) {
  const list = getPointDetails()
  const value = Number(detail.value !== undefined ? detail.value : detail.score || 0)
  const time = detail.time || Date.now()
  list.unshift({
    id: `${time}-${Math.random().toString(16).slice(2)}`,
    type: detail.type || '积分',
    value,
    from: detail.from || '',
    refId: detail.refId || '',
    time,
    timeText: formatTime(time)
  })
  safeSet(KEYS.POINT_DETAILS, list)
  return list
}

function getPointDetails() {
  const list = safeGet(KEYS.POINT_DETAILS, []) || []
  return list.map(item => {
    const time = item.time || Date.now()
    return {
      ...item,
      value: Number(item.value !== undefined ? item.value : item.score || 0),
      time,
      timeText: item.timeText || formatTime(time)
    }
  })
}

function addScore(value, meta) {
  const state = getState()
  const delta = Number(value || 0)
  const next = setState({
    ...state,
    score: Math.max(0, Number(state.score || 0) + delta)
  })

  if (meta && meta.type && delta !== 0) {
    addPointDetail({
      type: meta.type,
      value: delta,
      from: meta.from || '',
      refId: meta.refId || ''
    })
  }

  return next
}

function getAnswers() {
  const answers = safeGet(KEYS.ANSWERS, null)
  if (answers) return answers

  const legacy = safeGet(KEYS.LEGACY_ANSWERS, {}) || {}
  safeSet(KEYS.ANSWERS, legacy)
  return legacy
}

function setAnswers(answers) {
  safeSet(KEYS.ANSWERS, answers || {})
  safeRemove(KEYS.LEGACY_ANSWERS)
  return answers || {}
}

function saveAnswer(question, selectedLetters) {
  const answers = getAnswers()
  const key = questionKey(question)
  const selected = normalizeLetters(selectedLetters)
  const correctAnswer = normalizeLetters(question.answer)
  const correct = sameLetters(selected, correctAnswer)
  const previous = answers[key]

  answers[key] = {
    key,
    qid: question.id,
    category: question.category || '全部',
    stem: question.stem,
    selected,
    correctAnswer,
    correct,
    isMultiple: correctAnswer.length > 1,
    updatedAt: Date.now()
  }

  setAnswers(answers)
  return { record: answers[key], previous }
}

function clearAnswersByCategory(category) {
  const answers = getAnswers()
  Object.keys(answers).forEach(key => {
    if (!category || key.indexOf(`${category}:`) === 0) {
      delete answers[key]
    }
  })
  setAnswers(answers)
}

function getFavorites() {
  const favorites = safeGet(KEYS.FAVORITES, null)
  if (favorites) return favorites

  const legacy = safeGet(KEYS.LEGACY_FAVORITES, []) || []
  const normalized = legacy.map(item => ({
    type: item.type,
    id: item.id,
    title: item.title || '',
    category: item.category || '',
    cover: item.cover || '',
    createdAt: item.createdAt || Date.now()
  }))
  safeSet(KEYS.FAVORITES, normalized)
  return normalized
}

function setFavorites(list) {
  safeSet(KEYS.FAVORITES, list || [])
  safeRemove(KEYS.LEGACY_FAVORITES)
  return list || []
}

function findFavorite(type, id) {
  return getFavorites().find(item => item.type === type && item.id === id)
}

function toggleFavorite(type, id, payload) {
  const list = getFavorites()
  const index = list.findIndex(item => item.type === type && item.id === id)

  if (index >= 0) {
    list.splice(index, 1)
    setFavorites(list)
    return { added: false, favorites: list }
  }

  list.unshift({
    type,
    id,
    title: payload && payload.title ? payload.title : '',
    category: payload && payload.category ? payload.category : '',
    cover: payload && payload.cover ? payload.cover : '',
    createdAt: Date.now()
  })
  setFavorites(list)
  return { added: true, favorites: list }
}

function getProgress() {
  return {
    completedVideos: [],
    courseViews: {},
    lastVideoId: '',
    lastCategory: '',
    ...(safeGet(KEYS.PROGRESS, {}) || {})
  }
}

function setProgress(progress) {
  safeSet(KEYS.PROGRESS, progress || {})
  return progress || {}
}

function markVideoViewed(videoId, category) {
  const progress = getProgress()
  progress.lastVideoId = videoId
  progress.lastCategory = category || ''
  progress.courseViews[videoId] = (progress.courseViews[videoId] || 0) + 1
  setProgress(progress)
  return progress
}

function markVideoCompleted(videoId, category) {
  const progress = markVideoViewed(videoId, category)
  if (!progress.completedVideos.includes(videoId)) {
    progress.completedVideos.push(videoId)
  }
  setProgress(progress)
  return progress
}

function getVideoStats() {
  return safeGet(KEYS.VIDEO_STATS, {}) || {}
}

function setVideoStats(stats) {
  safeSet(KEYS.VIDEO_STATS, stats || {})
  return stats || {}
}

function likeVideo(videoId) {
  const stats = getVideoStats()
  const item = stats[videoId] || { likes: 0 }
  item.likes = (item.likes || 0) + 1
  stats[videoId] = item
  setVideoStats(stats)
  return item.likes
}

module.exports = {
  KEYS,
  DEFAULT_STATE,
  getState,
  setState,
  addScore,
  getPointDetails,
  addPointDetail,
  getAnswers,
  setAnswers,
  saveAnswer,
  clearAnswersByCategory,
  normalizeLetters,
  sameLetters,
  questionKey,
  getFavorites,
  setFavorites,
  findFavorite,
  toggleFavorite,
  getProgress,
  setProgress,
  markVideoViewed,
  markVideoCompleted,
  getVideoStats,
  likeVideo,
  formatTime
}
