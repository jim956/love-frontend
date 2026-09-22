<template>
    <view class="page">
        <!-- 未绑定 -->
        <view v-if="!bound" class="bind-area container">
            <view class="bind-card card">
                <text class="bind-emoji">💌</text>
                <text class="bind-title">绑定你的 TA</text>
                <text class="muted">把配对码发给 TA，或输入 TA 的配对码</text>

                <button class="code-btn" @click="genCode" v-if="!myCode">生成我的配对码</button>
                <view v-if="myCode" class="my-code">
                    <text class="muted">我的配对码（有效期内可重复使用）</text>
                    <text class="code-text">{{ myCode }}</text>
                </view>

                <view class="divider"><text class="muted">或者</text></view>

                <view class="bind-input-row">
                    <input v-model="inputCode" placeholder="输入 TA 的配对码" class="bind-input"
                           maxlength="6" />
                    <button class="bind-btn" @click="doBind">绑定</button>
                </view>
            </view>
        </view>

        <!-- 已绑定 -->
        <view v-else>
            <view class="love-head">
                <text class="love-emoji">💕</text>
                <text class="love-days">{{ loveDays }} 天</text>
                <text class="love-tip">你们已经在一起</text>
                <picker mode="date" class="love-date-picker" :value="togetherDate"
                        @change="onDateChange">
                    <view class="love-date-row">
                        <text class="love-date">恋爱日：{{ togetherDate || '未设置' }}</text>
                        <text class="love-date-edit">修改 ›</text>
                    </view>
                </picker>
            </view>

            <view class="grid container">
                <view v-for="m in menus" :key="m.url" class="grid-item card"
                      @click="go(m.url)">
                    <text class="grid-emoji">{{ m.icon }}</text>
                    <text class="grid-name">{{ m.name }}</text>
                </view>
            </view>

            <view class="container">
                <button class="unbind" @click="doUnbind">解除绑定</button>
            </view>
        </view>
    </view>
</template>

<script>
import { coupleInfo, createInvite, bindCouple, unbindCouple, updateCouple } from '@/api/index'

export default {
    data() {
        return {
            bound: false,
            loveDays: 0,
            togetherDate: '',
            myCode: '',
            inputCode: '',
            menus: [
                { icon: '📅', name: 'TA的课表', url: '/pages/couple/partner' },
                { icon: '🆓', name: '共同空闲', url: '/pages/couple/freetime' },
                { icon: '📝', name: '课程小纸条', url: '/pages/note/list' },
                { icon: '💑', name: '约会计划', url: '/pages/date/list' },
                { icon: '🌞', name: '每日问候', url: '/pages/greeting/greeting' },
                { icon: '🎂', name: '纪念日', url: '/pages/anniversary/list' },
                { icon: '📖', name: '恋爱日记', url: '/pages/diary/list' },
                { icon: '⭐', name: '心愿清单', url: '/pages/wish/list' },
            ],
        }
    },
    onShow() {
        this.load()
    },
    methods: {
        async load() {
            const info = await coupleInfo()
            this.bound = info.bound
            this.loveDays = info.loveDays || 0
            if (info.couple) {
                this.togetherDate = info.couple.togetherDate || ''
            }
            if (info.couple && info.couple.status === 0) {
                this.myCode = info.couple.inviteCode
            }
        },
        async genCode() {
            const res = await createInvite()
            this.myCode = res.code
        },
        async doBind() {
            if (!this.inputCode.trim()) {
                uni.showToast({ title: '请输入配对码', icon: 'none' })
                return
            }
            await bindCouple(this.inputCode.trim())
            uni.showToast({ title: '绑定成功', icon: 'success' })
            this.load()
        },
        async onDateChange(e) {
            const date = e.detail.value
            if (!date) return
            uni.showModal({
                title: '修改恋爱日',
                content: `将恋爱日设为 ${date}，相恋天数会重新计算，确定吗？`,
                success: async (r) => {
                    if (r.confirm) {
                        await updateCouple({ togetherDate: date })
                        uni.showToast({ title: '已修改', icon: 'success' })
                        this.load()
                    }
                },
            })
        },
        doUnbind() {
            uni.showModal({
                title: '提示', content: '确定解除情侣绑定吗？解绑后将停止共享',
                success: async (r) => {
                    if (r.confirm) {
                        await unbindCouple()
                        this.myCode = ''
                        this.load()
                    }
                },
            })
        },
        go(url) {
            uni.navigateTo({ url })
        },
    },
}
</script>

<style scoped>
.bind-area {
    padding-top: 60rpx;
}
.bind-card {
    text-align: center;
    padding: 56rpx 40rpx;
    border-radius: 28rpx;
}
.bind-emoji {
    font-size: 88rpx;
}
.bind-title {
    display: block;
    font-size: 36rpx;
    font-weight: bold;
    margin: 20rpx 0 12rpx;
    color: var(--color-text);
}
.code-btn {
    margin-top: 36rpx;
    height: 88rpx;
    line-height: 88rpx;
    background: linear-gradient(135deg, #FF7B89, #FFB3BB);
    color: #fff;
    border-radius: 44rpx;
    box-shadow: 0 6rpx 16rpx rgba(255, 123, 137, 0.3);
}
.code-btn::after {
    border: none;
}
.code-btn:active {
    opacity: 0.85;
}
.my-code {
    margin-top: 36rpx;
}
.code-text {
    display: block;
    font-size: 72rpx;
    font-weight: bold;
    letter-spacing: 12rpx;
    color: var(--color-primary);
    margin-top: 12rpx;
}
.divider {
    margin: 36rpx 0;
}
.bind-input-row {
    display: flex;
    gap: 16rpx;
    align-items: center;
}
.bind-input {
    flex: 1;
    background: #FAFAFA;
    border-radius: 44rpx;
    padding: 20rpx 28rpx;
    border: 2rpx solid #F5EBEB;
}
.bind-btn {
    background: linear-gradient(135deg, #FF7B89, #FFB3BB);
    color: #fff;
    border-radius: 44rpx;
    font-size: 28rpx;
    padding: 0 40rpx;
    height: 76rpx;
    line-height: 76rpx;
}
.bind-btn::after {
    border: none;
}
.bind-btn:active {
    opacity: 0.85;
}
.love-head {
    position: relative;
    background: linear-gradient(135deg, #FF8FA0, #FF7B89 55%, #FFB3BB);
    padding: 64rpx 0 56rpx;
    text-align: center;
    overflow: hidden;
}
.love-emoji {
    font-size: 76rpx;
}
.love-days {
    display: block;
    color: #fff;
    font-size: 72rpx;
    font-weight: bold;
    margin-top: 12rpx;
    line-height: 1.1;
}
.love-tip {
    color: rgba(255, 255, 255, 0.92);
    font-size: 26rpx;
}
.love-date-picker {
    margin-top: 24rpx;
}
.love-date-row {
    display: inline-flex;
    align-items: center;
    background: rgba(255, 255, 255, 0.22);
    padding: 10rpx 28rpx;
    border-radius: 30rpx;
}
.love-date {
    color: #fff;
    font-size: 24rpx;
}
.love-date-edit {
    color: #fff;
    font-size: 22rpx;
    margin-left: 12rpx;
    opacity: 0.9;
}
.grid {
    display: flex;
    flex-wrap: wrap;
    gap: 20rpx;
    padding-top: 28rpx;
}
.grid-item {
    width: calc((100% - 40rpx) / 3);
    margin-bottom: 0;
    text-align: center;
    padding: 36rpx 0;
    box-sizing: border-box;
    border-radius: 20rpx;
}
.grid-item:active {
    opacity: 0.8;
    transform: scale(0.97);
}
.grid-emoji {
    font-size: 52rpx;
}
.grid-name {
    display: block;
    margin-top: 12rpx;
    font-size: 26rpx;
    color: var(--color-text);
    font-weight: 600;
}
.unbind {
    background: #fff;
    color: var(--color-danger);
    border: 2rpx solid rgba(229, 90, 106, 0.3);
    border-radius: 44rpx;
    font-size: 28rpx;
    height: 88rpx;
    line-height: 88rpx;
}
.unbind::after {
    border: none;
}
.unbind:active {
    background: rgba(229, 90, 106, 0.05);
}
</style>
