// 三个题库
const baoxin = require('./questions_baoxin.js');
const wangbao = require('./questions_wangbao.js');
const bullying = require('./questions_bullying.js');

// 合并所有题库
const allQuestions = [...baoxin, ...wangbao, ...bullying];

module.exports = allQuestions;