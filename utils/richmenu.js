import axios from 'axios'

// 選單名稱，與 scripts/setup-richmenu.js 建立時使用的名稱一致
export const MENU_PREFIX = 'YouBike 選單'
export const MENU_NAMES = {
  unset: `${MENU_PREFIX} - 我的定位`, // 預設選單（沒有定位時）
  set: `${MENU_PREFIX} - 清除定位`, // 設定定位後切換的選單
}

const auth = () => ({ authorization: `Bearer ${process.env.CHANNEL_ACCESS_TOKEN}` })

// 依名稱找到選單 ID，只查一次後快取
let menuIds = null
const getMenuIds = async () => {
  if (menuIds) return menuIds
  const { data } = await axios.get('https://api.line.me/v2/bot/richmenu/list', {
    headers: auth(),
  })
  const findId = (name) => data.richmenus.find((m) => m.name === name)?.richMenuId
  menuIds = { set: findId(MENU_NAMES.set) }
  return menuIds
}

/**
 * 設定定位後，把該使用者的選單換成「清除定位」
 */
export const showClearLocationMenu = async (userId) => {
  if (!userId) return
  try {
    const { set } = await getMenuIds()
    if (set) {
      await axios.post(`https://api.line.me/v2/bot/user/${userId}/richmenu/${set}`, null, {
        headers: auth(),
      })
    }
  } catch (error) {
    console.error('切換選單失敗：', error.response?.status, error.message)
  }
}

/**
 * 清除定位後，取消該使用者的個別選單，回到預設的「我的定位」
 */
export const showDefaultMenu = async (userId) => {
  if (!userId) return
  try {
    await axios.delete(`https://api.line.me/v2/bot/user/${userId}/richmenu`, {
      headers: auth(),
    })
  } catch (error) {
    console.error('還原選單失敗：', error.response?.status, error.message)
  }
}
