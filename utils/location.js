// 記住每位使用者最近傳來的定位，用於查詢結果依距離排序
// 存在記憶體中，超過 30 分鐘自動失效；機器人重新啟動後會清空
const TTL_MS = 30 * 60 * 1000
const locations = new Map()

export const setLocation = (userId, latitude, longitude) => {
  if (!userId) return
  locations.set(userId, { latitude, longitude, at: Date.now() })
}

export const getLocation = (userId) => {
  const saved = locations.get(userId)
  if (!saved) return null
  if (Date.now() - saved.at > TTL_MS) {
    locations.delete(userId)
    return null
  }
  return saved
}

export const clearLocation = (userId) => {
  locations.delete(userId)
}
