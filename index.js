import 'dotenv/config'
import linebot from 'linebot'
import queryStations from './commands/query.js'
import nearbyStations from './commands/nearby.js'
import {
  CLEAR_LOCATION_WORDS,
  GREETING_WORDS,
  HELP_TEXT,
  HELP_WORDS,
  MY_LOCATION_WORDS,
} from './commands/help.js'
import { clearLocation } from './utils/location.js'
import { showDefaultMenu } from './utils/richmenu.js'

const bot = linebot({
  channelId: process.env.CHANNEL_ID,
  channelSecret: process.env.CHANNEL_SECRET,
  channelAccessToken: process.env.CHANNEL_ACCESS_TOKEN,
})

bot.on('message', (event) => {
  if (event.message.type === 'location') {
    nearbyStations(event)
    return
  }

  if (event.message.type !== 'text') {
    event.reply('目前只支援文字與位置訊息。\n\n' + HELP_TEXT)
    return
  }

  const text = event.message.text.trim()
  const lower = text.toLowerCase()
  if (GREETING_WORDS.includes(lower)) {
    event.reply('哈囉！我可以查 YouBike 站點的可借車數與可還車位。\n\n' + HELP_TEXT)
  } else if (HELP_WORDS.includes(lower)) {
    event.reply(HELP_TEXT)
  } else if (MY_LOCATION_WORDS.includes(text)) {
    // 快速選單按鈕：直接開啟 LINE 的定位選點畫面
    event.reply({
      type: 'text',
      text: '請點下方按鈕，在地圖上選擇你的位置並傳送，之後的查詢會依距離排序',
      quickReply: {
        items: [
          {
            type: 'action',
            action: { type: 'location', label: '選擇我的位置' },
          },
        ],
      },
    })
  } else if (CLEAR_LOCATION_WORDS.includes(text)) {
    clearLocation(event.source?.userId)
    // 選單切回「我的定位」
    showDefaultMenu(event.source?.userId)
    event.reply('已清除定位，查詢結果將依站點順序顯示')
  } else {
    queryStations(event, text)
  }
})

bot.listen('/', process.env.PORT || 3000, () => {
  console.log('機器人啟動')
})
