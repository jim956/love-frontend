// 接口请求封装
export const BASE_URL = 'https://l8080.jim956.dpdns.org'
//export const BASE_URL = 'http://mbp.local:8080'
//export const BASE_URL = 'http://l.local:8080'


// 短 token（访问凭证）与长 token（刷新凭证）存储键
const ACCESS_TOKEN_KEY = 'token'
export const REFRESH_TOKEN_KEY = 'refreshToken'

// 将响应头键统一转小写，兼容不同平台大小写差异
function lowerHeader(header) {
    const lower = {}
    if (header) {
        Object.keys(header).forEach(k => { lower[k.toLowerCase()] = header[k] })
    }
    return lower
}

// 从响应头提取新的短 token（用于滑动更新）
function pickNewAccessToken(header) {
    const h = lowerHeader(header)
    return h['newtoken'] || null
}

// 从响应头中提取长 token
function pickRefreshToken(res) {
    const h = lowerHeader(res.header)
    const fromHeader = h['refresh-token']
    if (fromHeader) return fromHeader
    return null
}

// 401 处理：在现有逻辑（清理短 token / 用户信息、跳转登录）基础上，保存长 token
function handleUnauthorized(res) {
    // 响应中若携带新的长 token 则保存；否则保留已有的长 token
    const newRefresh = pickRefreshToken(res)
    if (newRefresh) {
        uni.setStorageSync(REFRESH_TOKEN_KEY, newRefresh)
    }
    uni.removeStorageSync(ACCESS_TOKEN_KEY)
    uni.removeStorageSync('userInfo')
    uni.reLaunch({ url: '/pages/login/login' })
}

function request(options) {
    return new Promise((resolve, reject) => {
        // 业务请求默认携带短 token
        const accessToken = uni.getStorageSync(ACCESS_TOKEN_KEY) || ''
        uni.request({
            url: BASE_URL + options.url,
            method: options.method || 'GET',
            data: options.data || {},
            header: {
                'Content-Type': 'application/json',
                Authorization: 'Bearer ' + accessToken,
            },
            success: (res) => {
                const body = res.data || {}

                // 后端响应头传递了新 token → 更新本地短 token
                const newToken = pickNewAccessToken(res.header)
                if (newToken) {
                    uni.setStorageSync(ACCESS_TOKEN_KEY, newToken)
                }

                // 403：短 token 失效，使用长 token 重试一次
                if (res.statusCode === 403 || body.code === 403) {
                    const refreshToken = uni.getStorageSync(REFRESH_TOKEN_KEY) || ''
                    uni.request({
                        url: BASE_URL + options.url,
                        method: options.method || 'GET',
                        data: options.data || {},
                        header: {
                            'Content-Type': 'application/json',
                            AuthorizationRefresh: 'Bearer ' + refreshToken,
                        },
                        success: (res2) => {
                            const body2 = res2.data || {}
                            // 重试成功后若返回新短 token 也更新
                            const newToken2 = pickNewAccessToken(res2.header)
                            if (newToken2) {
                                uni.setStorageSync(ACCESS_TOKEN_KEY, newToken2)
                            }
                            // 长 token 也失效（401）→ 清理并跳转登录，保存长 token
                            if (res2.statusCode === 401 || body2.code === 401) {
                                handleUnauthorized(res2, body2)
                                reject(new Error(body2.message || '登录已失效'))
                                return
                            }
                            if (body2.code === 200) {
                                resolve(body2.data)
                            } else {
                                uni.showToast({ title: body2.message || '请求失败', icon: 'none' })
                                reject(new Error(body2.message || '请求失败'))
                            }
                        },
                        fail: (err) => {
                            uni.showToast({ title: '网络连接失败,请联系项目主', icon: 'none' })
                            reject(err)
                        },
                    })
                    return
                }

                // 401：登录失效 → 清理并跳转登录，保存长 token
                if (res.statusCode === 401 || body.code === 401) {
                    handleUnauthorized(res)
                    reject(new Error(body.message || '登录已失效'))
                    return
                }

                if (body.code === 200) {
                    resolve(body.data)
                } else {
                    uni.showToast({ title: body.message || '请求失败', icon: 'none' })
                    reject(new Error(body.message || '请求失败'))
                }
            },
            fail: (err) => {
                uni.showToast({ title: '网络连接失败,请联系项目主', icon: 'none' })
                reject(err)
            },
        })
    })
}

export const get = (url, data) => request({ url, data, method: 'GET' })
export const post = (url, data) => request({ url, data, method: 'POST' })
export const put = (url, data) => request({ url, data, method: 'PUT' })
export const del = (url, data) => request({ url, data, method: 'DELETE' })

export default request
