const devConfig = require('./devConfig')
const resource = require('./resource')

function isPlayableRemoteUrl(url) {
  return /^(https?:\/\/|cloud:\/\/)/i.test(url || '')
}

function hasWindowsPath(url) {
  return /^[a-zA-Z]:\\/.test(url || '') || /^[a-zA-Z]:\//.test(url || '')
}

function joinUrl(baseUrl, fileName) {
  if (!baseUrl || !fileName) return ''
  const base = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`
  return `${base}${encodeURIComponent(fileName).replace(/%2F/g, '/')}`
}

function getSafePoster(poster) {
  return isPlayableRemoteUrl(poster) ? poster : ''
}

function resolveVideoSource(course, manualTempPath) {
  if (manualTempPath && !hasWindowsPath(manualTempPath)) {
    return {
      canPlay: true,
      mode: 'manualTemp',
      playableUrl: manualTempPath,
      poster: '',
      message: '正在播放手动选择的本地临时视频。'
    }
  }

  if (course && isPlayableRemoteUrl(course.streamUrl)) {
    return {
      canPlay: true,
      mode: 'remote',
      playableUrl: course.streamUrl,
      poster: getSafePoster(course.poster),
      message: '正在使用远程视频地址。'
    }
  }

  if (devConfig.videoMode === 'localHttp' && course && course.fileName) {
    return {
      canPlay: true,
      mode: 'localHttp',
      playableUrl: joinUrl(devConfig.videoBaseUrl, course.fileName),
      poster: getSafePoster(course.poster),
      message: '正在使用本机静态服务视频地址。'
    }
  }

  return {
    canPlay: false,
    mode: 'missing',
    playableUrl: '',
    poster: '',
    message: '课程暂未配置可播放视频文件。'
  }
}

function decorateCourse(course) {
  return {
    ...course,
    cover: resource.resolveCover(course.cover),
    tone: resource.coverTone(course.category)
  }
}

module.exports = {
  isPlayableRemoteUrl,
  hasWindowsPath,
  joinUrl,
  getSafePoster,
  resolveVideoSource,
  decorateCourse
}
