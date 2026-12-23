function getAppBaseInfoSafe() {
  if (wx.getAppBaseInfo) {
    try {
      return wx.getAppBaseInfo() || {}
    } catch (error) {
      console.warn('[system] getAppBaseInfo failed', error)
    }
  }
  return {}
}

function getWindowInfoSafe() {
  if (wx.getWindowInfo) {
    try {
      return wx.getWindowInfo() || {}
    } catch (error) {
      console.warn('[system] getWindowInfo failed', error)
    }
  }
  return {}
}

function getDeviceInfoSafe() {
  if (wx.getDeviceInfo) {
    try {
      return wx.getDeviceInfo() || {}
    } catch (error) {
      console.warn('[system] getDeviceInfo failed', error)
    }
  }
  return {}
}

function getSystemInfoCompat() {
  const appBaseInfo = getAppBaseInfoSafe()
  const windowInfo = getWindowInfoSafe()
  const deviceInfo = getDeviceInfoSafe()
  return {
    ...deviceInfo,
    ...windowInfo,
    ...appBaseInfo,
    SDKVersion: appBaseInfo.SDKVersion || '2.9.0',
    pixelRatio: windowInfo.pixelRatio || deviceInfo.pixelRatio || 1
  }
}

module.exports = {
  getAppBaseInfoSafe,
  getWindowInfoSafe,
  getDeviceInfoSafe,
  getSystemInfoCompat
}
