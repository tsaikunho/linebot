import { distanceKm, getStations } from '../utils/youbike.js'
import { stationCarousel } from '../utils/flex.js'
import { getLocation } from '../utils/location.js'
import { HELP_TEXT } from './help.js'

const MAX_RESULTS = 10

// 使用者可能輸入的城市名稱
const CITY_ALIASES = {
  新北: '新北市',
  新北市: '新北市',
  臺北: '臺北市',
  臺北市: '臺北市',
}

/**
 * 依使用者輸入查詢站點，優先順序：城市 → 行政區（完整名稱，例如「板橋區」）→ 站名模糊搜尋
 */
export default async (event, rawText) => {
  // 使用者可能打「台北」，統一改成資料中使用的「臺」
  const keyword = rawText.trim().replace(/台/g, '臺')
  if (!keyword) {
    await event.reply(HELP_TEXT)
    return
  }

  let stations
  try {
    stations = await getStations()
  } catch (error) {
    console.error(error.message)
    await event.reply('目前無法取得 YouBike 資料，請稍後再試')
    return
  }

  let matched
  let title
  const city = CITY_ALIASES[keyword]
  if (city) {
    matched = stations.filter((station) => station.city === city)
    title = city
  } else {
    matched = stations.filter((station) => station.area === keyword)
    title = keyword
    if (matched.length === 0) {
      matched = stations.filter((station) => station.name.includes(keyword))
    }
  }

  if (matched.length === 0) {
    await event.reply(
      `查無「${rawText.trim()}」相關站點\n` +
        '請試試：站名（例如 板橋車站）、行政區（例如 板橋區）或城市（新北市、臺北市）',
    )
    return
  }

  // 有最近傳來的定位（30 分鐘內）時，依距離由近到遠排序
  const saved = getLocation(event.source?.userId)
  let sortNote = ''
  if (saved) {
    matched = matched
      .map((station) => ({
        ...station,
        distance: distanceKm(saved.latitude, saved.longitude, station.lat, station.lng),
      }))
      .sort((a, b) => a.distance - b.distance)
    sortNote = '（已依你的定位距離排序）'
  }

  const shown = matched.slice(0, MAX_RESULTS)
  const messages = [
    { type: 'text', text: `「${title}」共 ${matched.length} 站${sortNote}` },
    stationCarousel(`「${title}」站點查詢結果`, shown),
  ]
  if (matched.length > MAX_RESULTS) {
    messages.push({
      type: 'text',
      text: `…還有 ${matched.length - MAX_RESULTS} 站，請輸入更精確的站名`,
    })
  }
  await event.reply(messages)
}
