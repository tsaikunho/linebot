# YouBike 即時查詢機器人

在 LINE 輸入站名、行政區或城市，就能查詢 YouBike 站點的可借車數與可還車位，也可以傳送位置查詢附近站點。目前支援新北市與臺北市。

## 機器人好友 ID

請填入你的 LINE 官方帳號基本資料中的 Basic ID：`@______`

## 連接的公開資料來源

- 新北市 YouBike 2.0 即時資料（政府資料開放平台）
  https://data.gov.tw/dataset/146969
- 臺北市 YouBike 2.0 即時資料（臺北市資料大統整）
  https://data.taipei/dataset/detail?id=c6bc8aed-557d-41d5-bfb1-8da24f78f2fb

兩個來源都不需要金鑰，程式以 axios 發送 HTTP 請求，並快取 60 秒。

## 使用說明

| 使用者輸入 | 機器人動作 |
| --- | --- |
| 哈囉、你好、hi | 顯示歡迎訊息與使用說明 |
| 幫助、說明 | 顯示使用說明 |
| 板橋車站 | 列出站名包含「板橋車站」的站點 |
| 板橋 | 模糊搜尋，列出站名包含「板橋」的站點 |
| 板橋區 | 列出板橋區所有站點（需輸入完整行政區名稱） |
| 新北市、臺北市 | 列出該城市站點（每次最多顯示 10 站） |
| 傳送位置 | 列出離你最近的 5 個營運中站點與距離，並記住定位 30 分鐘 |
| 定位後的站名、行政區、城市查詢 | 結果依你的定位由近到遠排序，並顯示距離 |
| 清除定位 | 取消距離排序 |
| 查無結果的文字 | 提示可以輸入的格式 |

每個站點顯示可借車數與可還車位，並附上 Google 地圖連結，點開即可查看位置。「臺」與「台」都可以輸入。

## 專案結構

```
index.js              LINE webhook 與訊息分派
commands/help.js      說明文字與問候詞
commands/query.js     文字查詢（城市 / 行政區 / 站名模糊搜尋）
commands/nearby.js    位置查詢附近站點
utils/youbike.js      抓取並統一兩個城市的資料格式、快取、距離計算
```

## 聊天室固定選單

聊天室底部有固定選單，按「使用說明」會顯示使用說明，按「清除定位」會取消距離排序。選單是設定在 LINE 官方帳號上，只需要設定一次：

```bash
node scripts/setup-richmenu.js
```

腳本會讀取 `.env` 的 `CHANNEL_ACCESS_TOKEN`，上傳 `richmenu/menu.png`，並設為所有使用者的預設選單。想更換圖片或文字，修改圖片後重新執行即可（舊選單會被新的預設選單取代）。

## 環境變數

複製 `.env.sample` 為 `.env` 並填入 LINE 的設定：

| 變數 | 說明 |
| --- | --- |
| `CHANNEL_ID` `CHANNEL_SECRET` `CHANNEL_ACCESS_TOKEN` | LINE Developers 的 Messaging API 設定 |

`.env` 已列入 `.gitignore`，不會上傳到 GitHub。

## 本機執行

```bash
npm install
npm start
```

## 部署到 Render

1. 在 Render 建立 Web Service，連接此 GitHub 儲存庫。
2. Build Command：`npm install`
3. Start Command：`npm start`
4. 在 Environment 填入 LINE 的環境變數。
5. 將 LINE Developers 的 Webhook URL 設為 `https://<你的服務>.onrender.com/`，並開啟 Use webhook。
