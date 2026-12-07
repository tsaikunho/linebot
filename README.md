# LINE 公車查詢機器人

輸入站牌名稱，機器人回覆該站牌經過的公車預估到站時間。

## 機器人好友 ID

請填入你的 LINE 官方帳號基本資料中的 Basic ID：`@______`

## 連接的公開資料來源

- **TDX 運輸資料流通服務**（交通部）
  - 公車預估到站：`/Bus/EstimatedTimeOfArrival/City/{城市代碼}`
  - 以 OAuth2 client_credentials 取得 access token

## 使用說明

1. 加入機器人好友。
2. 輸入 `公車 站牌名稱`，例如：`公車 台大醫院`
3. 機器人回覆最多 10 筆：路線、站牌、預估到站時間。
4. 輸入其他文字會顯示使用說明。

## 環境變數

複製 `.env.sample` 為 `.env` 並填入：

| 變數 | 說明 |
| --- | --- |
| `CHANNEL_ID` `CHANNEL_SECRET` `CHANNEL_ACCESS_TOKEN` | LINE Developers 的 Messaging API 設定 |
| `TDX_CLIENT_ID` `TDX_CLIENT_SECRET` | TDX 平台申請的 API 金鑰 |
| `TDX_CITY` | 城市代碼，預設 `Taipei`（例如 `NewTaipei`、`Taichung`） |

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
4. 在 Environment 填入上面的環境變數。
5. 將 LINE Developers 的 Webhook URL 設為 `https://<你的服務>.onrender.com/`，並開啟 Use webhook。
