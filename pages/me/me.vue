<template>
    <view class="page">
        <view class="head">
            <button class="avatar-btn" hover-class="none" open-type="chooseAvatar"
                    @chooseavatar="onChooseAvatar" @click="onAvatarTap">
                <image v-if="user.avatar" :src="full(user.avatar)" class="avatar" mode="aspectFill"></image>
                <view v-else class="avatar default-avatar">
                    <text>{{ (user.nickname || 'U')[0] }}</text>
                </view>
            </button>
            <view class="name-area">
                <input class="nickname" type="nickname" :value="user.nickname"
                       placeholder="点击使用微信昵称" placeholder-style="color: rgba(255,255,255,0.7)"
                       @blur="saveNickname" />
                <text class="muted">@{{ user.username }}</text>
            </view>
        </view>

        <view class="container menu">
            <view class="menu-item card" @click="go('/pages/semester/semester')">
                <text>📆 学期与作息时间</text><text class="arrow">›</text>
            </view>
            <view class="menu-item card" @click="go('/pages/course/import')">
                <text>📥 导入课表</text><text class="arrow">›</text>
            </view>
        </view>

        <view class="container">
            <button class="logout card" @click="logout">退出登录</button>
        </view>
    </view>
</template>

<script>
import { getMe, updateMe, logout as apiLogout } from '@/api/index'
import { BASE_URL } from '@/utils/request'
import { REFRESH_TOKEN_KEY } from '@/utils/request'

export default {
    data() {
        return { user: {} }
    },
    onShow() {
        this.load()
    },
    methods: {
        full(url) {
            return url && url.startsWith('http') ? url : BASE_URL + url
        },
        async load() {
            this.user = await getMe()
        },
        saveNickname(e) {
            const nickname = e.detail.value
            if (nickname && nickname !== this.user.nickname) {
                updateMe({ nickname })
                uni.setStorageSync('userInfo', { ...this.user, nickname })
            }
        },
        // 微信头像选择按钮：支持时由 @chooseavatar 回调处理，点击事件直接忽略
        onAvatarTap() {
            let supported = false
            // #ifdef MP-WEIXIN
            supported = typeof wx !== 'undefined' && !!wx.canIUse &&
                wx.canIUse('button.open-type.chooseAvatar')
            // #endif
            // 低版本基础库不支持 chooseAvatar，回退到普通选图
            if (!supported) this.chooseAvatar()
        },
        // open-type="chooseAvatar" 回调：e.detail.avatarUrl 为头像临时文件
        // 用户可在系统面板中选「使用微信头像」，实现一键获取
        onChooseAvatar(e) {
            const tempPath = e.detail.avatarUrl
            if (tempPath) this.uploadAvatar(tempPath)
        },
        // 低版本 / 非微信端兜底：从相册选图
        chooseAvatar() {
            uni.chooseImage({
                count: 1,
                success: (res) => this.cropThenUpload(res.tempFilePaths[0]),
            })
        },
        // 先调起微信原生 1:1 裁剪，再上传；不支持裁剪时直接上传
        cropThenUpload(tempPath) {
            // #ifdef MP-WEIXIN
            if (wx.canIUse('cropImage')) {
                wx.cropImage({
                    src: tempPath,
                    cropScale: '1:1',
                    success: (r) => this.uploadAvatar(r.tempFilePath),
                    fail: (err) => {
                        // 用户主动取消不处理；其他异常兜底直接上传原图
                        if (!err || !err.errMsg || err.errMsg.indexOf('cancel') === -1) {
                            this.uploadAvatar(tempPath)
                        }
                    },
                })
                return
            }
            // #endif
            this.uploadAvatar(tempPath)
        },
        uploadAvatar(filePath) {
            uni.showLoading({ title: '上传中' })
            uni.uploadFile({
                url: BASE_URL + '/api/file/upload/profilePhoto',
                filePath, name: 'file',
                header: { Authorization: 'Bearer ' + uni.getStorageSync('token') },
                success: async (r) => {
                    const body = JSON.parse(r.data)
                    if (body.code === 200) {
                        await updateMe({ avatar: body.data.url })
                        this.load()
                    } else {
                        uni.showToast({ icon: 'none', title: body.msg || '上传失败' })
                    }
                },
                fail: () => uni.showToast({ icon: 'none', title: '上传失败' }),
                complete: () => uni.hideLoading(),
            })
        },
        go(url) {
            uni.navigateTo({ url })
        },
        logout() {
            uni.showModal({
                title: '提示', content: '确定退出登录吗？',
                success: async (r) => {
                    if (r.confirm) {
                        try {
                            await apiLogout(uni.getStorageSync(REFRESH_TOKEN_KEY))
                        } finally {
                            uni.clearStorageSync()
                            uni.reLaunch({ url: '/pages/login/login' })
                        }
                    }
                },
            })
        },
    },
}
</script>

<style scoped>
.head {
    background: linear-gradient(135deg, #FF8FA0, #FF7B89 55%, #FFB3BB);
    padding: 72rpx 48rpx 64rpx; display: flex; align-items: center;
}
.avatar-btn {
    width: 136rpx; height: 136rpx; padding: 0; margin: 0;
    background: transparent; border-radius: 50%;
    display: flex; align-items: center; justify-content: center;
}
.avatar-btn::after { border: none; }
.avatar {
    width: 128rpx; height: 128rpx; border-radius: 50%;
    border: 4rpx solid rgba(255, 255, 255, 0.7);
    box-shadow: 0 6rpx 16rpx rgba(229, 90, 106, 0.2);
}
.default-avatar {
    background: rgba(255, 255, 255, 0.3); display: flex;
    align-items: center; justify-content: center; color: #fff; font-size: 48rpx;
}
.name-area { margin-left: 28rpx; }
.nickname {
    color: #fff; font-size: 38rpx; font-weight: bold;
    border-bottom: 1rpx solid rgba(255, 255, 255, 0.4); min-width: 240rpx;
}
.muted { color: rgba(255, 255, 255, 0.85) !important; display: block; margin-top: 10rpx; }
.menu { padding-top: 32rpx; }
.menu-item {
    display: flex; justify-content: space-between; align-items: center;
    font-size: 28rpx; color: var(--color-text);
    border-radius: 20rpx;
}
.menu-item:active { opacity: 0.8; }
.arrow { color: var(--color-text-light); font-size: 40rpx; font-weight: 300; }
.logout {
    color: var(--color-danger); font-size: 28rpx;
    height: 92rpx; line-height: 35rpx;
    border: 2rpx solid rgba(229, 90, 106, 0.3);
}
.logout::after { border: none; }
.logout:active { background: rgba(229, 90, 106, 0.05); }
</style>
