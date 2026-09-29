import { get, post, put, del } from '@/utils/request'
import { BASE_URL } from '@/utils/request'

// ---------- 认证 ----------
export const login = (data) => post('/api/auth/login', data)
export const register = (data) => post('/api/auth/register', data)
export const logout = (refreshToken) => post('/api/auth/logout',refreshToken)

// ---------- 用户 ----------
export const getMe = () => get('/api/user/me')
export const updateMe = (data) => put('/api/user/me', data)

// ---------- 学期 ----------
export const getSemester = () => get('/api/semester')
export const getPartnerSemester = () => get('/api/semester/partner')
export const updateSemester = (data) => put('/api/semester', data)

// ---------- 课程 ----------
export const weekCourses = (weekNum) => get('/api/courses/week', { weekNum })
export const partnerWeekCourses = (weekNum) => get('/api/courses/partner/week', { weekNum })
export const dayCourses = (weekNum, dayOfWeek) => get('/api/courses/day', { weekNum, dayOfWeek })
export const courseDetail = (id) => get('/api/courses/' + id)
export const addCourse = (data) => post('/api/courses', data)
export const updateCourse = (data) => put('/api/courses', data)
export const deleteCourse = (id) => del('/api/courses/' + id)
export const importExcel = (filePath) => new Promise((resolve, reject) => {
    uni.uploadFile({
        url: BASE_URL + '/api/courses/import/excel',
        filePath,
        name: 'file',
        header: { Authorization: 'Bearer ' + (uni.getStorageSync('token') || '') },
        success: (res) => {
            const body = JSON.parse(res.data)
            body.code === 200 ? resolve(body.data) : reject(body)
        },
        fail: reject,
    })
})
export const importAi = (text) => post('/api/courses/import/ai', { text })

// ---------- 情侣 ----------
export const coupleInfo = () => get('/api/couple')
export const createInvite = () => post('/api/couple/invite')
export const bindCouple = (code) => post('/api/couple/bind', { code })
export const unbindCouple = () => post('/api/couple/unbind')
export const updateCouple = (data) => put('/api/couple', data)

// ---------- 共同空闲 ----------
export const freeTime = (date) => get('/api/freetime', date ? { date } : {})

// ---------- 小纸条 ----------
export const noteList = () => get('/api/notes')
export const addNote = (data) => post('/api/notes', data)
export const readNote = (id) => post('/api/notes/' + id + '/read')
export const deleteNote = (id) => del('/api/notes/' + id)

// ---------- 约会 ----------
export const dateList = () => get('/api/dates')
export const createDate = (data) => post('/api/dates', data)
export const replyDate = (id, data) => post('/api/dates/' + id + '/reply', data)
export const deleteDate = (id) => del('/api/dates/' + id)

// ---------- 心情 ----------
export const setMood = (courseId, mood) => post('/api/mood', { courseId, mood })
export const getMood = (courseId) => get('/api/mood', { courseId })

// ---------- 问候 ----------
export const greet = (type) => post('/api/greeting', { type })
export const greetingToday = () => get('/api/greeting/today')

// ---------- 纪念日 ----------
export const anniversaryList = () => get('/api/anniversaries')
export const addAnniversary = (data) => post('/api/anniversaries', data)
export const deleteAnniversary = (id) => del('/api/anniversaries/' + id)

// ---------- 日记 ----------
export const diaryList = () => get('/api/diaries')
export const addDiary = (data) => post('/api/diaries', data)
export const updateDiary = (data) => put('/api/diaries', data)
export const deleteDiary = (id) => del('/api/diaries/' + id)

// ---------- 心愿 ----------
export const wishList = () => get('/api/wishes')
export const addWish = (content) => post('/api/wishes', { content })
export const finishWish = (id, finished) => post('/api/wishes/' + id + '/finish', { finished })
export const deleteWish = (id) => del('/api/wishes/' + id)

// ---------- 消息 ----------
export const messagePage = (pageNum = 1) => get('/api/messages', { pageNum, pageSize: 20 })
export const unreadCount = () => get('/api/messages/unread-count')
export const readMessage = (id) => post('/api/messages/' + id + '/read')
export const readAllMessages = () => post('/api/messages/read-all')

// ---------- AI ----------
export const aiChat = (messages) => post('/api/ai/chat', { messages })
export const aiRecommend = () => post('/api/ai/recommend')
export const aiDailyWords = (style = '温柔') => post('/api/ai/daily-words', { style })
