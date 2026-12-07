import 'dotenv/config'
import linebot from 'linebot'
import commandBus from './commands/bus.js'

const HELP_TEXT = '使用說明：\n輸入「公車 站牌名稱」查詢公車預估到站時間\n例如：公車 台大醫院'

const bot = linebot({
  channelId: process.env.CHANNEL_ID,
  channelSecret: process.env.CHANNEL_SECRET,
  channelAccessToken: process.env.CHANNEL_ACCESS_TOKEN,
})

bot.on('message', (event) => {
  if (event.message.type !== 'text') {
    event.reply('目前只支援文字訊息。' + HELP_TEXT)
    return
  }

  const text = event.message.text.trim()
  if (text.startsWith('公車')) {
    commandBus(event)
  } else {
    event.reply(HELP_TEXT)
  }
})

bot.listen('/', process.env.PORT || 3000, () => {
  console.log('機器人啟動')
})
