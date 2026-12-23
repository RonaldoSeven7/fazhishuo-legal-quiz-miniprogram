const storage = require('./storage')

function getState() {
  return storage.getState()
}

function setState(next) {
  return storage.setState(next)
}

function addScore(n, meta) {
  return storage.addScore(n, meta).score
}

function levelFromScore(score) {
  return 1 + Math.floor(Number(score || 0) / 100)
}

module.exports = {
  getState,
  setState,
  addScore,
  levelFromScore
}
