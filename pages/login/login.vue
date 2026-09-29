<template>
    <view class="login-page">
        <view class="logo">
            <text class="logo-emoji">💕</text>
            <text class="logo-title">情侣课程表</text>
            <text class="logo-sub">和 TA 一起安排每一周</text>
        </view>

        <view class="form card">
            <view class="input-item">
                <text class="input-label">用户名</text>
                <input v-model="form.username" placeholder="请输入用户名" class="input" />
            </view>
            <view class="input-item">
                <text class="input-label">密码</text>
                <input v-model="form.password" placeholder="请输入密码" password class="input" />
            </view>
            <button class="btn-primary submit" :loading="loading" @click="onLogin">登 录</button>
            <view class="to-register">
                <text class="muted">还没有账号？</text>
                <text class="link" @click="goRegister">立即注册</text>
            </view>
        </view>
    </view>
</template>

<script>
import { login } from '@/api/index'

export default {
    data() {
        return {
            form: { username: '', password: '' },
            loading: false,
        }
    },
    methods: {
        async onLogin() {
            if (!this.form.username || !this.form.password) {
                uni.showToast({ title: '请输入用户名和密码', icon: 'none' })
                return
            }
            this.loading = true
            try {
                const data = await login(this.form)
                uni.setStorageSync('token', data.token)
                uni.setStorageSync('refreshToken', data.refreshToken)
                uni.setStorageSync('userInfo', data.user)
                uni.switchTab({ url: '/pages/schedule/schedule' })
            } finally {
                this.loading = false
            }
        },
        goRegister() {
            uni.navigateTo({ url: '/pages/register/register' })
        },
    },
	onShow() {
		uni.hideHomeButton()
	},
}
</script>

<style scoped>
.login-page {
    min-height: 100vh;
    padding: 120rpx 48rpx;
    background: linear-gradient(180deg, #FFE3E8 0%, #FFF5F5 42%, #FFF5F5 100%);
    box-sizing: border-box;
}
.logo {
    text-align: center;
    margin-bottom: 70rpx;
}
.logo-emoji {
    font-size: 100rpx;
}
.logo-title {
    display: block;
    font-size: 46rpx;
    font-weight: bold;
    color: var(--color-primary);
    margin-top: 20rpx;
}
.logo-sub {
    display: block;
    color: var(--color-text-secondary);
    font-size: 26rpx;
    margin-top: 12rpx;
}
.form {
    padding: 48rpx 36rpx 40rpx;
    border-radius: 28rpx;
}
.input-item {
    margin-bottom: 32rpx;
}
.input-label {
    font-size: 26rpx;
    color: var(--color-text-secondary);
    margin-bottom: 14rpx;
    display: block;
    font-weight: 600;
}
.input {
    border-radius: 16rpx;
    padding: 22rpx 24rpx;
    background: #FAFAFA;
}
.submit {
    margin-top: 28rpx;
}
.to-register {
    display: flex;
    align-items: center;
    justify-content: center;
    margin-top: 32rpx;
}
.link {
    color: var(--color-primary);
    margin-left: 8rpx;
    font-weight: 600;
}
</style>
