<template>
    <view class="container">
        <button class="btn-primary add" @click="goEdit">＋ 添加纪念日</button>

        <view v-for="a in list" :key="a.id" class="anni card">
            <view class="anni-main">
                <text class="title">🎂 {{ a.title }}</text>
                <text class="date">{{ a.targetDate }}{{ a.repeatYearly ? '（每年）' : '' }}</text>
            </view>
            <view class="days">
                <text v-if="a.elapsedDays >= 0" class="day-num">{{ a.elapsedDays }}</text>
                <text v-if="a.elapsedDays >= 0" class="muted">已过天数</text>
                <text v-if="a.nextDays > 0" class="day-num countdown">{{ a.nextDays }}</text>
                <text v-if="a.nextDays > 0" class="muted">天后到来</text>
            </view>
            <text class="del-btn" @click="remove(a)">删除</text>
        </view>

        <view v-if="!list.length" class="empty">
            <text class="empty-emoji">🎂</text>
            <text class="muted empty-text">还没有纪念日</text>
        </view>
    </view>
</template>

<script>
import { anniversaryList, deleteAnniversary } from '@/api/index'

export default {
    data() {
        return { list: [] }
    },
    onShow() {
        this.load()
    },
    methods: {
        async load() {
            this.list = await anniversaryList()
        },
        goEdit() {
            uni.navigateTo({ url: '/pages/anniversary/edit' })
        },
        remove(a) {
            uni.showModal({
                title: '提示', content: '删除「' + a.title + '」？',
                success: async (r) => {
                    if (r.confirm) {
                        await deleteAnniversary(a.id)
                        this.load()
                    }
                },
            })
        },
    },
}
</script>

<style scoped>
.add { margin-bottom: 24rpx; }
.anni { position: relative; }
.anni-main { margin-bottom: 16rpx; padding-right: 120rpx; }
.title {
    font-size: 32rpx; font-weight: bold; display: block;
    color: var(--color-text);
}
.date {
    color: var(--color-text-secondary); font-size: 24rpx;
    margin-top: 8rpx; display: block;
}
.days { display: flex; align-items: baseline; gap: 12rpx; }
.day-num {
    font-size: 40rpx; font-weight: bold;
    color: var(--color-primary);
}
.countdown { margin-left: 24rpx; }
.del-btn {
    position: absolute; right: 28rpx; top: 28rpx;
    color: var(--color-danger); font-size: 24rpx;
    background: #fff; padding: 8rpx 22rpx;
    border: 1rpx solid rgba(229, 90, 106, 0.28);
    border-radius: 30rpx;
}
.del-btn:active { opacity: 0.85; }
.empty {
    display: flex; flex-direction: column; align-items: center;
    padding: 100rpx 0;
}
.empty-emoji { font-size: 96rpx; margin-bottom: 24rpx; }
.empty-text { font-size: 26rpx; }
</style>
