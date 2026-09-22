// 接口请求封装
//export const BASE_URL = 'https://l8080.jim956.dpdns.org'
//export const BASE_URL = 'http://mbp.local:8080'
export const BASE_URL = 'http://l.local:8080'

function request(options) {
    return new Promise((resolve, reject) => {
        uni.request({
            url: BASE_URL + options.url,
            method: options.method || 'GET',
            data: options.data || {},
            header: {
                'Content-Type': 'application/json',
                Authorization: 'Bearer ' + (uni.getStorageSync('token') || ''),
            },
            success: (res) => {
                const body = res.data || {}
                if (res.statusCode === 401 || body.code === 401) {
                    uni.removeStorageSync('token')
                    uni.removeStorageSync('userInfo')
                    uni.reLaunch({ url: '/pages/login/login' })
                    reject(new Error(body.message || '登录已过期'))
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
                uni.showToast({ title: '网络连接失败', icon: 'none' })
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
