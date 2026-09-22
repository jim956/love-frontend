<template>
    <view class="container" v-if="course">
        <view class="card head-card" :style="{ background: course.color }">
            <view class="head-deco deco1"></view>
            <view class="head-deco deco2"></view>
            <text class="c-name">{{ course.courseName }}</text>
            <text class="c-week">{{ weekText }}</text>
        </view>

        <view class="card info-card">
            <view class="info-row"><text class="muted">星期</text><text>周{{ dayText }}</text></view>
            <view class="info-row"><text class="muted">节次</text><text>第 {{ course.startSection }}-{{ course.endSection }} 节</text></view>
            <view class="info-row"><text class="muted">老师</text><text>{{ course.teacher || '—' }}</text></view>
            <view class="info-row"><text class="muted">教室</text><text>{{ course.classroom || '—' }}</text></view>
            <view class="info-row"><text class="muted">对TA</text><text>{{ course.hidden ? '已隐藏' : '可见' }}</text></view>
        </view>

        <view class="card">
            <text class="muted mood-title">这节课的心情</text>
            <view class="mood-row">
                <view v-for="m in moods" :key="m" class="mood-item"
                      :class="{ active: currentMood === m }" @click="setMood(m)">
                    <text class="mood-emoji">{{ m }}</text>
                </view>
            </view>
        </view>

        <view class="btns">
            <button class="btn edit" @click="edit">编辑</button>
            <button class="btn del" @click="del">删除</button>
        </view>
    </view>
</template>

<script>
import { courseDetail, deleteCourse, setMood as apiSetMood, getMood } from '@/api/index'

export default {
    data() {
        return {
            id: null,
            course: null,
            moods: ['😫', '😐', '😊', '🥱', '🤯', '❤️'],
            currentMood: '',
            dayMap: ['一', '二', '三', '四', '五', '六', '日'],
        }
    },
    computed: {
        dayText() {
            return this.dayMap[this.course.dayOfWeek - 1]
        },
        weekText() {
            const type = ['每周', '单周', '双周'][this.course.weekType] || '每周'
            return `第${this.course.startWeek}-${this.course.endWeek}周 · ${type}`
        },
    },
    onLoad(options) {
        this.id = options.id
        this.load()
    },
    methods: {
        async load() {
            this.course = await courseDetail(this.id)
            const moodData = await getMood(this.id)
            this.currentMood = moodData.mood || ''
        },
        async setMood(m) {
            this.currentMood = m
            await apiSetMood(this.id, m)
            uni.showToast({ title: '心情已更新', icon: 'none' })
        },
        edit() {
            uni.navigateTo({ url: '/pages/course/edit?id=' + this.id })
        },
        del() {
            uni.showModal({
                title: '提示', content: '确定删除这门课程吗？',
                success: async (r) => {
                    if (r.confirm) {
                        await deleteCourse(this.id)
                        uni.navigateBack()
                    }
                },
            })
        },
    },
}
</script>

<style scoped>
.head-card {
    position: relative;
    overflow: hidden;
    padding: 48rpx 32rpx;
    border-radius: var(--radius-lg);
}
.head-deco {
    position: absolute;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.14);
}
.deco1 {
    width: 180rpx;
    height: 180rpx;
    top: -70rpx;
    right: -40rpx;
}
.deco2 {
    width: 110rpx;
    height: 110rpx;
    bottom: -50rpx;
    right: 100rpx;
    background: rgba(255, 255, 255, 0.1);
}
.c-name {
    position: relative;
    display: block;
    color: #fff;
    font-size: 40rpx;
    font-weight: bold;
}
.c-week {
    position: relative;
    display: block;
    color: rgba(255, 255, 255, 0.9);
    margin-top: 12rpx;
    font-size: 26rpx;
}
.info-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 22rpx 0;
    border-bottom: 1rpx solid #F5EBEB;
}
.info-row:last-child {
    border-bottom: none;
}
.info-row text:last-child {
    color: var(--color-text);
    font-size: 28rpx;
}
.mood-title {
    display: block;
    margin-bottom: 20rpx;
}
.mood-row {
    display: flex;
    justify-content: space-between;
}
.mood-item {
    width: 80rpx;
    height: 80rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 50%;
    background: #FAFAFA;
}
.mood-item.active {
    background: #FFE3E9;
    box-shadow: 0 0 0 3rpx var(--color-primary);
}
.mood-item:active {
    opacity: 0.85;
}
.mood-emoji {
    font-size: 40rpx;
}
.btns {
    display: flex;
    gap: 24rpx;
    margin-top: 8rpx;
}
.btn {
    flex: 1;
    height: 88rpx;
    line-height: 86rpx;
    border-radius: 44rpx;
    font-size: 28rpx;
    padding: 0;
    margin: 0;
}
.btn::after {
    border: none;
}
.edit {
    background: #fff;
    color: var(--color-primary);
    border: 1rpx solid var(--color-primary-light);
}
.del {
    background: #fff;
    color: var(--color-danger);
    border: 1rpx solid #F5C6CB;
}
.edit:active,
.del:active {
    opacity: 0.85;
}
</style>
