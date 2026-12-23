const storage = require('./storage')
const { addScore } = require('./state')

function getFav() {
  return storage.getFavorites()
}

function isFav(type, id) {
  return !!storage.findFavorite(type, id)
}

function toggleFav(type, id, payload) {
  const res = storage.toggleFavorite(type, id, payload)

  if (res.added) {
    addScore(1, {
      type: type === 'question' ? '收藏题目' : '收藏课程',
      from: type,
      refId: id
    })
  }

  return res
}

module.exports = {
  getFav,
  isFav,
  toggleFav
}
