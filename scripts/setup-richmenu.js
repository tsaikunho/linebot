// 一次性設定腳本：建立兩個 LINE 固定選單（Rich Menu）
//   - 「我的定位」：預設選單，所有使用者都看到
//   - 「清除定位」：使用者設定定位後，由 utils/richmenu.js 為該使用者切換成這個選單
// 執行方式：node scripts/setup-richmenu.js
// 重新執行時會先刪除舊的「YouBike 選單」開頭的選單，避免留下沒有用的選單
import 'dotenv/config'
import axios from 'axios'
import fs from 'node:fs'
import { fileURLToPath } from 'node:url'
import { MENU_PREFIX, MENU_NAMES } from '../utils/richmenu.js'

const token = process.env.CHANNEL_ACCESS_TOKEN
if (!token) {
  console.error('請先在 .env 設定 CHANNEL_ACCESS_TOKEN')
  process.exit(1)
}
const auth = { authorization: `Bearer ${token}` }

// 兩個選單版面相同：左「使用說明」、右依狀態為「我的定位」或「清除定位」
const layout = (text) => ({
  size: { width: 2500, height: 843 },
  selected: true,
  chatBarText: '選單',
  areas: [
    {
      bounds: { x: 0, y: 0, width: 1250, height: 843 },
      action: { type: 'message', text: '使用說明' },
    },
    {
      bounds: { x: 1250, y: 0, width: 1250, height: 843 },
      action: { type: 'message', text: text },
    },
  ],
})

const menus = [
  // 圖片路徑以腳本所在位置為基準，從哪個資料夾執行都能找到
  {
    name: MENU_NAMES.unset,
    image: fileURLToPath(new URL('../richmenu/menu-default.png', import.meta.url)),
    text: '我的定位',
  },
  {
    name: MENU_NAMES.set,
    image: fileURLToPath(new URL('../richmenu/menu-located.png', import.meta.url)),
    text: '清除定位',
  },
]

const createMenu = async ({ name, image, text }) => {
  const { data } = await axios.post(
    'https://api.line.me/v2/bot/richmenu',
    { ...layout(text), name },
    { headers: auth },
  )
  await axios.post(
    `https://api-data.line.me/v2/bot/richmenu/${data.richMenuId}/content`,
    fs.readFileSync(image),
    { headers: { ...auth, 'content-type': 'image/png' } },
  )
  console.log(`已建立「${name}」：${data.richMenuId}`)
  return data.richMenuId
}

try {
  // 0. 刪除舊的選單
  const { data: list } = await axios.get('https://api.line.me/v2/bot/richmenu/list', {
    headers: auth,
  })
  for (const old of list.richmenus.filter((m) => m.name.startsWith(MENU_PREFIX))) {
    await axios.delete(`https://api.line.me/v2/bot/richmenu/${old.richMenuId}`, { headers: auth })
    console.log('已刪除舊選單：', old.name, old.richMenuId)
  }

  // 1. 建立兩個選單並上傳圖片
  let defaultId = null
  for (const menu of menus) {
    const id = await createMenu(menu)
    if (menu.name === MENU_NAMES.unset) defaultId = id
  }

  // 2. 「我的定位」設為所有使用者的預設選單
  await axios.post(`https://api.line.me/v2/bot/user/all/richmenu/${defaultId}`, null, {
    headers: auth,
  })
  console.log('已設為預設選單')
} catch (error) {
  console.error(
    '設定失敗：',
    error.response?.status,
    JSON.stringify(error.response?.data ?? error.message),
  )
  process.exit(1)
}
