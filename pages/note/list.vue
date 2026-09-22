<template>
    <view class="container">
        <!-- 写纸条 -->
        <view class="card write-card" v-if="showWrite">
            <textarea v-model="content" class="textarea" placeholder="写点什么贴在 TA 的课上..." maxlength="500" />
            <picker mode="selector" :range="courseNames" @change="pickCourse" class="course-picker">
                <view class="picker-inner">
                    <text class="picker-label">贴在哪节课</text>
                    <view class="picker-right">
                        <text class="picker-value">{{ selectedCourseName || '不指定课程' }}</text>
                        <text class="picker-arrow">›</text>
                    </view>
                </view>
            </picker>
            <button class="btn-primary send" @click="send">贴 出 去</button>
        </view>

        <button class="write-toggle" @click="showWrite = !showWrite">
            {{ showWrite ? '收起' : '＋ 给 TA 写纸条' }}
        </button>

        <!-- 纸条列表 -->
        <view v-for="n in notes" :key="n.id" class="note card" @click="open(n)">
            <view class="note-head">
                <text class="from">{{ mine(n.fromUserId) ? '我 → TA' : 'TA → 我' }}</text>
                <text class="unread" v-if="!mine(n.fromUserId) && !n.isRead">未读</text>
            </view>
            <text class="note-content">{{ n.content }}</text>
            <text class="muted time">{{ n.createTime }}</text>
        </view>
        <view v-if="!notes.length" class="empty">
            <text class="empty-emoji">💌</text>
            <text class="empty-text">还没有小纸条，写第一张吧</text>
        </view>
    </view>
</template>

<script>
import { noteList, addNote, readNote, partnerWeekCourses, getSemester } from '@/api/index'

export default {
    data() {
        return {
            notes: [],
            showWrite: false,
            content: '',
            partnerCourses: [],
            courseNames: ['不指定课程'],
            selectedId: null,
            selectedCourseName: '',
            myId: (uni.getStorageSync('userInfo') || {}).id,
        }
    },
    onShow() {
        this.load()
    },
    methods: {
        mine(id) {
            return id === this.myId
        },
        async load() {
            this.notes = await noteList()
            const semester = await getSemester()
            const week = this.calcWeek(semester.startDate)
            this.partnerCourses = await partnerWeekCourses(week)
            this.courseNames = ['不指定课程'].concat(
                this.partnerCourses.map(c => `${c.courseName} 周${'一二三四五六日'[c.dayOfWeek - 1]} 第${c.startSection}节`)
            )
        },
        calcWeek(startDate) {
            const diff = Math.floor((new Date() - new Date(startDate)) / 86400000)
            return Math.max(Math.floor(diff / 7) + 1, 1)
        },
        pickCourse(e) {
            const idx = Number(e.detail.value)
            if (idx === 0) {
                this.selectedId = null
                this.selectedCourseName = ''
            } else {
                const c = this.partnerCourses[idx - 1]
                this.selectedId = c.id
                this.selectedCourseName = this.courseNames[idx]
            }
        },
        async send() {
            if (!this.content.trim()) {
                uni.showToast({ title: '内容不能为空', icon: 'none' })
                return
            }
            await addNote({ content: this.content, courseId: this.selectedId })
            this.content = ''
            this.selectedId = null
            this.selectedCourseName = ''
            this.showWrite = false
            uni.showToast({ title: 'TA 会看到的', icon: 'success' })
            this.load()
        },
        async open(n) {
            if (!this.mine(n.fromUserId) && !n.isRead) {
                await readNote(n.id)
                this.load()
            }
        },
    },
}
</script>

<style scoped>
.write-card {
    padding: 28rpx;
}

.textarea {
    width: 100%;
    height: 220rpx;
    background: #FAFAFA;
    border-radius: 12rpx;
    padding: 24rpx;
    box-sizing: border-box;
    font-size: 28rpx;
    line-height: 1.6;
}

.course-picker {
    margin-top: 8rpx;
    border-top: 1rpx solid #F5EBEB;
}

.picker-inner {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 26rpx 0;
}

.picker-label {
    font-size: 28rpx;
    color: var(--color-text-secondary);
}

.picker-right {
    display: flex;
    align-items: center;
}

.picker-value {
    font-size: 28rpx;
    color: var(--color-primary);
    max-width: 420rpx;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
}

.picker-arrow {
    font-size: 30rpx;
    color: var(--color-primary-light);
    margin-left: 10rpx;
}

.send {
    margin-top: 12rpx;
}

.write-toggle {
    width: 100%;
    height: 88rpx;
    line-height: 88rpx;
    background: #fff;
    color: var(--color-primary);
    font-size: 30rpx;
    font-weight: 600;
    border: 2rpx solid var(--color-primary-light);
    border-radius: 44rpx;
    padding: 0;
    margin: 0 0 24rpx;
}

.write-toggle::after {
    border: none;
}

.write-toggle:active {
    opacity: 0.85;
}

.note-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 14rpx;
}

.from {
    font-size: 24rpx;
    color: var(--color-primary);
    font-weight: 600;
}

.unread {
    background: var(--color-primary);
    color: #fff;
    font-size: 20rpx;
    line-height: 1;
    padding: 8rpx 16rpx;
    border-radius: 18rpx;
}

.note-content {
    display: block;
    font-size: 28rpx;
    color: var(--color-text);
    line-height: 1.6;
    margin-bottom: 14rpx;
}

.time {
    font-size: 22rpx;
    color: var(--color-text-light);
}

.empty {
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 100rpx 0;
}

.empty-emoji {
    font-size: 96rpx;
    line-height: 1;
    margin-bottom: 24rpx;
}

.empty-text {
    font-size: 26rpx;
    color: var(--color-text-secondary);
}
</style>
