<template>
    <view class="container">
        <view class="card status-card">
            <view class="people">
                <view class="person">
                    <text class="emoji">{{ status.myMorning ? '🌅' : '🌙' }}</text>
                    <text class="state">我 早安 {{ status.myMorning ? '✓' : '' }}</text>
                </view>
                <view class="heart">💕</view>
                <view class="person">
                    <text class="emoji">{{ status.taMorning ? '🌅' : '🌙' }}</text>
                    <text class="state">TA 早安 {{ status.taMorning ? '✓' : '' }}</text>
                </view>
            </view>
            <view class="streak-row muted">
                <text>我的早安连续 {{ status.morningStreak || 0 }} 天</text>
                <text>晚安连续 {{ status.nightStreak || 0 }} 天</text>
            </view>
        </view>

        <view class="greet-btns">
            <button class="greet-btn morning" @click="greet(1)"
                    :disabled="status.myMorning">🌅 早安打卡</button>
            <button class="greet-btn night" @click="greet(2)"
                    :disabled="status.myNight">🌙 晚安打卡</button>
        </view>
    </view>
</template>

<script>
import { greet, greetingToday } from '@/api/index'

export default {
    data() {
        return { status: {} }
    },
    onShow() {
        this.load()
    },
    methods: {
        async load() {
            this.status = await greetingToday()
        },
        async greet(type) {
            await greet(type)
            uni.showToast({ title: '打卡成功', icon: 'success' })
            this.load()
        },
    },
}
</script>

<style scoped>
.status-card {
    padding: 32rpx 28rpx 28rpx;
}

.people {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 12rpx 40rpx 28rpx;
}

.person {
    display: flex;
    flex-direction: column;
    align-items: center;
}

.emoji {
    font-size: 72rpx;
    line-height: 1;
    margin-bottom: 14rpx;
}

.state {
    font-size: 26rpx;
    color: #555;
}

.heart {
    position: absolute;
    left: 50%;
    top: 36rpx;
    transform: translateX(-50%);
    font-size: 34rpx;
    line-height: 1;
}

.streak-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-top: 1rpx solid #F5EBEB;
    padding-top: 24rpx;
    font-size: 24rpx;
}

.greet-btns {
    display: flex;
    gap: 20rpx;
    margin-top: 8rpx;
}

.greet-btn {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    height: 96rpx;
    line-height: 1;
    border-radius: 48rpx;
    font-size: 28rpx;
    font-weight: 600;
    color: #fff;
    padding: 0;
    border: none;
}

.greet-btn::after {
    border: none;
}

.greet-btn:active {
    opacity: 0.85;
}

.morning {
    background: linear-gradient(135deg, #FFC46B, #FF9D4D);
    box-shadow: 0 6rpx 18rpx rgba(255, 157, 77, 0.35);
}

.night {
    background: linear-gradient(135deg, #7B8CFF, #5B6BE8);
    box-shadow: 0 6rpx 18rpx rgba(91, 107, 232, 0.35);
}

.greet-btn[disabled] {
    opacity: 0.5;
    box-shadow: none;
}
</style>
