function isHttps(url) {
  return /^https:\/\//i.test(url || '')
}

function hasWindowsPath(url) {
  return /^[a-zA-Z]:\\/.test(url || '') || /^[a-zA-Z]:\//.test(url || '')
}

function normalizeProjectPath(url) {
  if (!url) return ''
  let value = String(url).replace(/\\/g, '/').trim()
  if (hasWindowsPath(value)) return ''
  if (value.indexOf('static/') === 0) {
    value = `/${value}`
  }
  return value
}

function resolveCover(cover) {
  return normalizeProjectPath(cover)
}

function coverTone(category) {
  if (category === '帮信罪') return 'blue'
  if (category === '网络暴力') return 'green'
  if (category === '校园霸凌') return 'gold'
  return 'blue'
}

module.exports = {
  isHttps,
  hasWindowsPath,
  normalizeProjectPath,
  resolveCover,
  coverTone
}
