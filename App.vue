<script>
export default {
    onLaunch() {
        const token = uni.getStorageSync('token')
        if (!token) {
            uni.reLaunch({ url: '/pages/login/login' })
        }
    },
}
</script>

<style>
/* ========================================
   全局主题（参照 example「北极熊与小企鹅」）
   ======================================== */
page {
    /* 色彩系统 */
    --color-primary: #FF7B89;
    --color-primary-light: #FFB3BB;
    --color-primary-dark: #E55A6A;
    --color-blue: #8BB8EA;
    --color-blue-light: #B8D4F2;
    --color-bg: #FFF5F5;
    --color-card: #FFFFFF;
    --color-text: #333333;
    --color-text-secondary: #888888;
    --color-text-light: #BBBBBB;
    --color-border: #F0E0E0;
    --color-success: #7BC67E;
    --color-warning: #F4C542;
    --color-danger: #E55A6A;

    /* 圆角 */
    --radius-sm: 12rpx;
    --radius-md: 20rpx;
    --radius-lg: 28rpx;

    background-color: var(--color-bg);
    font-size: 28rpx;
    color: var(--color-text);
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC',
        'Hiragino Sans GB', 'Microsoft YaHei', sans-serif;
    line-height: 1.6;
}

.container {
    padding: 24rpx;
}

/* 卡片 */
.card {
    background: #fff;
    border-radius: 20rpx;
    padding: 28rpx;
    margin-bottom: 24rpx;
    box-shadow: 0 4rpx 20rpx rgba(255, 123, 137, 0.12);
}

/* 主按钮（渐变胶囊） */
.btn-primary {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    height: 96rpx;
    line-height: 1.4;
    background: linear-gradient(135deg, #FF7B89, #FFB3BB);
    color: #fff;
    font-size: 32rpx;
    font-weight: 600;
    border-radius: 28rpx;
    border: none;
    box-shadow: 0 6rpx 20rpx rgba(255, 123, 137, 0.3);
    padding: 0;
    margin: 0;
}

.btn-primary::after {
    border: none;
}

.btn-primary:active {
    opacity: 0.85;
    transform: scale(0.98);
}

.btn-primary[disabled] {
    opacity: 0.55;
    color: #fff;
    background: linear-gradient(135deg, #FFB3BB, #FFD0D6);
    box-shadow: none;
}

.muted {
    color: var(--color-text-secondary);
    font-size: 24rpx;
}

.row {
    display: flex;
    align-items: center;
}

.space-between {
    justify-content: space-between;
}
</style>
