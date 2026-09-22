<template>
    <view class="page">
        <view class="date-bar">
            <view class="date-arrow" @click="changeDate(-1)">‹</view>
            <view class="date-info">
                <text class="date-text">{{ date }}</text>
                <text class="muted">周{{ dayText }}</text>
            </view>
            <view class="date-arrow" @click="changeDate(1)">›</view>
        </view>

        <view class="container">
            <view v-if="vo.blocks && vo.blocks.length" class="block-list">
                <view v-for="(b, i) in vo.blocks" :key="i" class="block card">
                    <view class="block-left">
                        <text class="block-time">{{ b.startTime }}</text>
                        <text class="block-time"> - {{ b.endTime }}</text>
                    </view>
                    <view class="block-right">
                        <text class="free-tag">共同空闲</text>
                        <text class="go-date" @click="goCreateDate(b)">约 TA ›</text>
                    </view>
                </view>
            </view>
            <view v-else class="empty card">
                <text class="empty-emoji">📚</text>
                <text>这一天你们没有共同空闲时段，换一天看看吧</text>
            </view>
        </view>
    </view>
</template>

<script>
import { freeTime } from '@/api/index'

function fmt(d) {
    const m = String(d.getMonth() + 1).padStart(2, '0')
    const day = String(d.getDate()).padStart(2, '0')
    return `${d.getFullYear()}-${m}-${day}`
}

export default {
    data() {
        return {
            date: fmt(new Date()),
            dayMap: ['一', '二', '三', '四', '五', '六', '日'],
            vo: {},
        }
    },
    computed: {
        dayText() {
            const dow = new Date(this.date).getDay()
            return this.dayMap[dow === 0 ? 6 : dow - 1]
        },
    },
    onLoad(options) {
        if (options.date) {
            this.date = options.date
        }
        this.load()
    },
    methods: {
        async load() {
            this.vo = await freeTime(this.date)
        },
        async changeDate(step) {
            const d = new Date(this.date)
            d.setDate(d.getDate() + step)
            this.date = fmt(d)
            this.load()
        },
        goCreateDate(block) {
            uni.navigateTo({
                url: `/pages/date/edit?date=${this.date}&start=${block.startTime || ''}&end=${block.endTime || ''}`,
            })
        },
    },
}
</script>

<style scoped>
.date-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 20rpx 40rpx;
    background: #fff;
}
.date-arrow {
    font-size: 56rpx;
    color: var(--color-primary);
    width: 80rpx;
    text-align: center;
}
.date-arrow:active {
    opacity: 0.85;
}
.date-info {
    text-align: center;
}
.date-text {
    display: block;
    font-size: 32rpx;
    font-weight: bold;
    color: var(--color-text);
}
.block {
    display: flex;
    justify-content: space-between;
    align-items: center;
}
.block-left {
    display: flex;
    align-items: baseline;
}
.block-time {
    font-size: 36rpx;
    font-weight: bold;
    color: var(--color-text);
}
.block-right {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
}
.free-tag {
    background: #E9FBEF;
    color: #22A05A;
    font-size: 22rpx;
    padding: 6rpx 18rpx;
    border-radius: 20rpx;
}
.go-date {
    margin-top: 12rpx;
    color: var(--color-primary);
    font-size: 26rpx;
}
.go-date:active {
    opacity: 0.85;
}
.empty {
    text-align: center;
    padding: 100rpx 40rpx;
    color: var(--color-text-secondary);
}
.empty-emoji {
    display: block;
    font-size: 80rpx;
    margin-bottom: 24rpx;
}
</style>
