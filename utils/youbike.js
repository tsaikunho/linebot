import axios from 'axios'

// 新北市與臺北市 YouBike 2.0 即時資料，兩邊欄位名稱不同，統一轉成同一種格式
const SOURCES = [
  {
    city: '新北市',
    url: 'https://data.ntpc.gov.tw/api/datasets/010e5b15-3823-4b20-b401-b1cf000550c5/json?page=0&size=5000',
    parse: (item) => ({
      lat: Number(item.lat),
      lng: Number(item.lng),
      bikes: Number(item.sbi_quantity),
      slots: Number(item.bemp),
      active: item.act === '1',
    }),
  },
  {
    city: '臺北市',
    url: 'https://tcgbusfs.blob.core.windows.net/dotapp/youbike/v2/youbike_immediate.json',
    parse: (item) => ({
      lat: Number(item.latitude),
      lng: Number(item.longitude),
      bikes: Number(item.available_rent_bikes),
      slots: Number(item.available_return_bikes),
      active: item.act === '1',
    }),
  },
]

const CACHE_MS = 60 * 1000
let cache = { at: 0, stations: [] }

const toStation = (source, item) => ({
  city: source.city,
  name: item.sna.replace('YouBike2.0_', ''),
  area: item.sarea,
  address: item.ar,
  ...source.parse(item),
})

/**
 * 取得兩個城市的所有站點（快取 60 秒）
 * 其中一個來源失敗時，仍回傳另一個城市的資料
 * @returns {Promise<Array<{city: string, name: string, area: string, address: string, lat: number, lng: number, bikes: number, slots: number, active: boolean}>>}
 */
export const getStations = async () => {
  if (Date.now() - cache.at < CACHE_MS && cache.stations.length > 0) {
    return cache.stations
  }

  const results = await Promise.allSettled(
    SOURCES.map(async (source) => {
      const { data } = await axios.get(source.url, { timeout: 15000 })
      return data.map((item) => toStation(source, item))
    }),
  )

  const stations = results.flatMap((result) => (result.status === 'fulfilled' ? result.value : []))
  results
    .filter((result) => result.status === 'rejected')
    .forEach((result) => console.error('YouBike 資料取得失敗：', result.reason.message))

  if (stations.length === 0) {
    throw new Error('所有 YouBike 資料來源都無法取得')
  }

  cache = { at: Date.now(), stations }
  return stations
}

/**
 * 產生 Google 地圖連結，點開即可看到站點位置
 */
export const mapUrl = (station) =>
  `https://www.google.com/maps/search/?api=1&query=${station.lat},${station.lng}`

/**
 * 計算兩點之間的直線距離（公里）
 */
export const distanceKm = (lat1, lng1, lat2, lng2) => {
  const toRad = (deg) => (deg * Math.PI) / 180
  const dLat = toRad(lat2 - lat1)
  const dLng = toRad(lng2 - lng1)
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2
  return 2 * 6371 * Math.asin(Math.sqrt(a))
}
