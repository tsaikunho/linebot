import { distanceKm, getStations } from '../utils/youbike.js'
import { stationCarousel } from '../utils/flex.js'
import { setLocation } from '../utils/location.js'
import { showClearLocationMenu } from '../utils/richmenu.js'

const MAX_RESULTS = 5

export default async (event) => {
  const { latitude, longitude } = event.message
  const userId = event.source?.userId
  // 記住定位，之後的查詢結果會依距離排序
  setLocation(userId, latitude, longitude)
  // 設定定位後，選單的「我的定位」換成「清除定位」
  showClearLocationMenu(userId)

  try {
    const stations = await getStations()
    const nearest = stations
      .filter((station) => station.active)
      .map((station) => ({
        ...station,
        distance: distanceKm(latitude, longitude, station.lat, station.lng),
      }))
      .sort((a, b) => a.distance - b.distance)
      .slice(0, MAX_RESULTS)

    await event.reply([
      {
        type: 'text',
        text:
          `離你最近的 ${MAX_RESULTS} 個站點：\n` +
          '之後輸入站名、行政區或城市，會依你的定位距離排序（30 分鐘內有效）',
      },
      stationCarousel('附近 YouBike 站點', nearest),
    ])
  } catch (error) {
    console.error(error.message)
    await event.reply('目前無法取得 YouBike 資料，請稍後再試')
  }
}
