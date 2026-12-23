function pad(n) {
  return n < 10 ? `0${n}` : `${n}`
}

function formatDate(time) {
  const d = new Date(time || Date.now())
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

function formatPercent(value) {
  const n = Number(value || 0)
  return `${Math.round(n * 100)}%`
}

function lettersToText(letters) {
  return (Array.isArray(letters) ? letters : [letters]).filter(Boolean).join('、')
}

function optionLetter(index) {
  return ['A', 'B', 'C', 'D', 'E', 'F'][index] || `${index + 1}`
}

module.exports = {
  formatDate,
  formatPercent,
  lettersToText,
  optionLetter
}
