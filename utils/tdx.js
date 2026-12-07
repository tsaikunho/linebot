import axios from 'axios'

// TDX 使用 OAuth2 client_credentials 取得 access token，有效期約 1 天
const TOKEN_URL =
  'https://tdx.transportdata.tw/auth/realms/TDXConnect/protocol/openid-connect/token'
const API_BASE = 'https://tdx.transportdata.tw/api/basic/v2'

let cache = { token: null, expiresAt: 0 }

const getToken = async () => {
  // 快取 token，過期前 10 分鐘才重新取得，避免超過 token 端點的呼叫次數限制
  if (cache.token && Date.now() < cache.expiresAt) {
    return cache.token
  }
  const body = new URLSearchParams({
    grant_type: 'client_credentials',
    client_id: process.env.TDX_CLIENT_ID,
    client_secret: process.env.TDX_CLIENT_SECRET,
  })
  const { data } = await axios.post(TOKEN_URL, body, {
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
  })
  cache = {
    token: data.access_token,
    expiresAt: Date.now() + (data.expires_in - 600) * 1000,
  }
  return cache.token
}

/**
 * 呼叫 TDX API
 * @param {string} path 例如 /Bus/EstimatedTimeOfArrival/City/Taipei
 * @param {object} params OData 查詢參數，例如 $filter、$top
 * @returns {Promise<any>} 回傳的 JSON 資料
 */
export const tdxGet = async (path, params = {}) => {
  const token = await getToken()
  const { data } = await axios.get(`${API_BASE}${path}`, {
    params: { ...params, $format: 'JSON' },
    headers: { authorization: `Bearer ${token}` },
  })
  return data
}
