<template>
    <view class="register-page">
        <view class="header">
            <text class="title">创建账号</text>
            <text class="muted">注册后即可生成配对码，邀请 TA 绑定</text>
        </view>

        <view class="form card">
            <view class="input-item">
                <text class="input-label">用户名</text>
                <input v-model="form.username" placeholder="至少3个字符" class="input" />
            </view>
            <view class="input-item">
                <text class="input-label">密码</text>
                <input v-model="form.password" placeholder="至少6位" password class="input" />
            </view>
            <view class="input-item">
                <text class="input-label">确认密码</text>
                <input v-model="confirm" placeholder="再次输入密码" password class="input" />
            </view>
            <button class="btn-primary submit" :loading="loading" @click="onRegister">注 册</button>
        </view>
    </view>
</template>

<script>
import { register, login } from '@/api/index'

export default {
    data() {
        return {
            form: { username: '', password: '' },
            confirm: '',
            loading: false,
        }
    },
    methods: {
        async onRegister() {
            if (!this.form.username || this.form.username.length < 3) {
                uni.showToast({ title: '用户名至少3个字符', icon: 'none' })
                return
            }
            if (!this.form.password || this.form.password.length < 6) {
                uni.showToast({ title: '密码至少6位', icon: 'none' })
                return
            }
            if (this.form.password !== this.confirm) {
                uni.showToast({ title: '两次密码不一致', icon: 'none' })
                return
            }
            this.loading = true
            try {
                await register(this.form)
                const data = await login(this.form)
                uni.setStorageSync('token', data.token)
                if (data.refreshToken) uni.setStorageSync('refreshToken', data.refreshToken)
                uni.setStorageSync('userInfo', data.user)
                uni.showToast({ title: '注册成功', icon: 'success' })
                setTimeout(() => {
                    uni.switchTab({ url: '/pages/schedule/schedule' })
                }, 600)
            } finally {
                this.loading = false
            }
        },
    },
}
</script>

<style scoped>
.register-page {
    min-height: 100vh;
    padding: 80rpx 48rpx;
    background: linear-gradient(180deg, #FFE3E8 0%, #FFF5F5 38%, #FFF5F5 100%);
    box-sizing: border-box;
}
.header {
    margin-bottom: 44rpx;
}
.title {
    display: block;
    font-size: 44rpx;
    font-weight: bold;
    color: var(--color-text);
    margin-bottom: 14rpx;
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
</style>
