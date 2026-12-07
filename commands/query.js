import { getStations, mapUrl } from '../utils/youbike.js'
import { HELP_TEXT } from './help.js'

const MAX_RESULTS = 10

// 使用者可能輸入的城市名稱
const CITY_ALIASES = {
  新北: '新北市',
  新北市: '新北市',
  臺北: '臺北市',
  臺北市: '臺北市',
}

const formatStation = (station) => {
  const status = station.active ? '' : '（暫停營運）'
  return (
    `${station.name}（${station.area}）\n` +
    `可借 ${station.bikes} ｜ 可還 ${station.slots}${status}\n` +
    `地圖：${mapUrl(station)}`
  )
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

  const shown = matched.slice(0, MAX_RESULTS).map(formatStation)
  const more =
    matched.length > MAX_RESULTS
      ? `\n…還有 ${matched.length - MAX_RESULTS} 站，請輸入更精確的站名`
      : ''
  await event.reply(`「${title}」共 ${matched.length} 站\n\n${shown.join('\n\n')}${more}`)
}
