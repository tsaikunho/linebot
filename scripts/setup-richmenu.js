// 一次性設定腳本：建立 LINE 固定選單（Rich Menu）並設為所有使用者的預設選單
// 執行方式：node scripts/setup-richmenu.js
// 選單為 2500x1686，六格：上排兩格、下排三格，按鈕會送出對應的文字，由 index.js 處理
// 重新執行時會先刪除舊的「YouBike 選單」，避免留下沒有用的選單
import 'dotenv/config'
import axios from 'axios'
import fs from 'node:fs'

const MENU_NAME = 'YouBike 選單'

const token = process.env.CHANNEL_ACCESS_TOKEN
if (!token) {
  console.error('請先在 .env 設定 CHANNEL_ACCESS_TOKEN')
  process.exit(1)
}
const auth = { authorization: `Bearer ${token}` }

const menu = {
  size: { width: 2500, height: 1686 },
  selected: true,
  name: MENU_NAME,
  chatBarText: '選單',
  areas: [
    {
      bounds: { x: 0, y: 0, width: 1250, height: 843 },
      action: { type: 'message', text: '使用說明' },
    },
    {
      bounds: { x: 1250, y: 0, width: 1250, height: 843 },
      action: { type: 'message', text: '我的定位' },
    },
    {
      bounds: { x: 0, y: 843, width: 833, height: 843 },
      action: { type: 'message', text: '新北市' },
    },
    {
      bounds: { x: 833, y: 843, width: 834, height: 843 },
      action: { type: 'message', text: '臺北市' },
    },
    {
      bounds: { x: 1667, y: 843, width: 833, height: 843 },
      action: { type: 'message', text: '清除定位' },
    },
  ],
}

try {
  // 0. 刪除舊的同名選單
  const { data: list } = await axios.get('https://api.line.me/v2/bot/richmenu/list', {
    headers: auth,
  })
  for (const old of list.richmenus.filter((m) => m.name === MENU_NAME)) {
    await axios.delete(`https://api.line.me/v2/bot/richmenu/${old.richMenuId}`, { headers: auth })
    console.log('已刪除舊選單：', old.richMenuId)
  }

  // 1. 建立選單，取得 richMenuId
  const { data: created } = await axios.post('https://api.line.me/v2/bot/richmenu', menu, {
    headers: auth,
  })
  const richMenuId = created.richMenuId

  // 2. 上傳選單圖片
  await axios.post(
    `https://api-data.line.me/v2/bot/richmenu/${richMenuId}/content`,
    fs.readFileSync('richmenu/menu.png'),
    { headers: { ...auth, 'content-type': 'image/png' } },
  )

  // 3. 設為所有使用者的預設選單
  await axios.post(`https://api.line.me/v2/bot/user/all/richmenu/${richMenuId}`, null, {
    headers: auth,
  })

  console.log('固定選單已設定完成，richMenuId:', richMenuId)
} catch (error) {
  console.error(
    '設定失敗：',
    error.response?.status,
    JSON.stringify(error.response?.data ?? error.message),
  )
  process.exit(1)
}
