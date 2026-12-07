import { distanceKm, getStations, mapUrl } from '../utils/youbike.js'

const MAX_RESULTS = 5

export default async (event) => {
  const { latitude, longitude } = event.message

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

    const lines = nearest.map(
      (station) =>
        `${station.name}（${station.city}，${station.distance.toFixed(2)} 公里）\n` +
        `可借 ${station.bikes} ｜ 可還 ${station.slots}\n` +
        `地圖：${mapUrl(station)}`,
    )
    await event.reply(`離你最近的 ${MAX_RESULTS} 個站點：\n\n${lines.join('\n\n')}`)
  } catch (error) {
    console.error(error.message)
    await event.reply('目前無法取得 YouBike 資料，請稍後再試')
  }
}
