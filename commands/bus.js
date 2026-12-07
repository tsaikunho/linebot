import { tdxGet } from '../utils/tdx.js'

// 車站動態的 StopStatus 代碼對應文字
const STOP_STATUS = {
  0: '正常',
  1: '尚未發車',
  2: '交管不停靠',
  3: '末班車已過',
  4: '今日未營運',
}

// EstimateTime 單位是秒，轉成人看得懂的文字
const formatEta = (item) => {
  if (typeof item.EstimateTime !== 'number') {
    return STOP_STATUS[item.StopStatus] ?? '無資料'
  }
  if (item.EstimateTime < 60) {
    return '即將進站'
  }
  return `${Math.round(item.EstimateTime / 60)} 分鐘`
}

export default async (event) => {
  const keyword = event.message.text.replace(/^公車/, '').trim()
  if (!keyword) {
    await event.reply('請輸入站牌名稱，例如：公車 台大醫院')
    return
  }

  try {
    const city = process.env.TDX_CITY || 'Taipei'
    // OData 字串要把單引號重複一次，避免查詢語法被破壞
    const safeKeyword = keyword.replace(/'/g, "''")
    const list = await tdxGet(`/Bus/EstimatedTimeOfArrival/City/${city}`, {
      $filter: `contains(StopName/Zh_tw,'${safeKeyword}')`,
      $top: 10,
    })

    if (list.length === 0) {
      await event.reply(`找不到含有「${keyword}」的站牌`)
      return
    }

    const lines = list.map(
      (item) => `${item.RouteName.Zh_tw}｜${item.StopName.Zh_tw}｜${formatEta(item)}`,
    )
    await event.reply(`「${keyword}」公車到站時間：\n${lines.join('\n')}`)
  } catch (error) {
    console.error(error.response?.status, error.message)
    await event.reply('查詢失敗，請稍後再試')
  }
}
