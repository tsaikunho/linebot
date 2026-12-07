import { mapUrl } from './youbike.js'

// 單一站點的卡片：站名、城市與行政區、可借／可還數量，底部有地圖按鈕
const stationBubble = (station) => ({
  type: 'bubble',
  body: {
    type: 'box',
    layout: 'vertical',
    spacing: 'sm',
    contents: [
      { type: 'text', text: station.name, weight: 'bold', size: 'lg', wrap: true },
      { type: 'text', text: `${station.city}・${station.area}`, size: 'sm', color: '#888888' },
      {
        type: 'text',
        text: `🚲 可借 ${station.bikes} ｜ 🅿️ 可還 ${station.slots}`,
        size: 'md',
        margin: 'md',
      },
      ...(station.distance === undefined
        ? []
        : [{ type: 'text', text: `👣 距離 ${station.distance.toFixed(2)} 公里`, size: 'sm' }]),
      ...(station.active ? [] : [{ type: 'text', text: '暫停營運', size: 'sm', color: '#ff5555' }]),
    ],
  },
  footer: {
    type: 'box',
    layout: 'vertical',
    contents: [
      {
        // 卡通風圓角按鈕：📍 小圖示 + 文字，整顆可點擊
        type: 'box',
        layout: 'horizontal',
        justifyContent: 'center',
        alignItems: 'center',
        spacing: 'sm',
        backgroundColor: '#FFB703',
        cornerRadius: '20px',
        paddingAll: 'md',
        action: { type: 'uri', label: '在地圖上查看', uri: mapUrl(station) },
        contents: [
          { type: 'text', text: '📍', size: 'md', flex: 0 },
          { type: 'text', text: '在地圖上查看', size: 'sm', weight: 'bold', color: '#23233B', flex: 0 },
        ],
      },
    ],
  },
})

/**
 * 把多個站點包成 Flex 輪播訊息（LINE 單次最多 12 張卡片）
 * @param {string} altText 無法顯示 Flex 時的替代文字
 * @param {Array} stations 站點資料
 */
export const stationCarousel = (altText, stations) => ({
  type: 'flex',
  altText,
  contents: {
    type: 'carousel',
    contents: stations.map(stationBubble),
  },
})
