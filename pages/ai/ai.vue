<template>
    <view class="page">
        <scroll-view scroll-y class="msg-scroll" :scroll-into-view="anchor">
            <view class="welcome card" v-if="messages.length < 1">
                <text class="welcome-title">嗨，我是你的恋爱军师 💘</text>
                <text class="muted">我知道你们今天的课表和空闲时间，有什么尽管问我～</text>
                <button class="recommend-btn" @click="getRecommend">📅 根据空闲时间智能推荐约会</button>
            </view>

            <view v-for="(m, i) in messages" :key="i" :id="'m' + i" class="msg-item">
                <view v-if="m.role === 'ai'" class="ai-bubble">
                    <text class="avatar">🤖</text>
                    <text class="bubble">{{ m.content }}</text>
                </view>
                <view v-else class="user-bubble">
                    <text class="bubble">{{ m.content }}</text>
                </view>
            </view>
        </scroll-view>

        <view class="input-bar">
            <input v-model="input" class="msg-input" placeholder="问点什么..." confirm-type="send"
                   @confirm="send" />
            <button class="send-btn" @click="send">发送</button>
        </view>
    </view>
</template>

<script>
import { aiChat, aiRecommend } from '@/api/index'

export default {
    data() {
        return {
            messages: [],
            input: '',
            anchor: '',
        }
    },
    methods: {
        ask(text) {
            this.input = text
            this.send()
        },
        async send() {
            const text = this.input.trim()
            if (!text) return
            this.messages.push({ role: 'user', content: text })
            this.input = ''
            await this.$nextTick()
            this.anchor = 'm' + (this.messages.length - 1)

            try {
                const data = await aiChat(this.messages)
                this.messages.push({ role: 'ai', content: data.reply })
            } catch (e) {
                this.messages.push({ role: 'ai', content: '我现在有点忙，稍后再聊呀～' })
            }
            await this.$nextTick()
            this.anchor = 'm' + (this.messages.length - 1)
        },
        async getRecommend() {
            uni.showLoading({ title: '策划中...' })
            try {
                const data = await aiRecommend()
                const list = data.suggestions || []
                const text = list.map((s, i) =>
                    `${i + 1}. ${s.title}\n⏰ ${s.planTime}\n💡 ${s.reason}`).join('\n\n')
                this.messages.push({
                    role: 'ai',
                    content: '我从你们未来 7 天的共同空闲里挑了 3 个方案：\n\n' + text,
                })
                await this.$nextTick()
                this.anchor = 'm' + (this.messages.length - 1)
            } finally {
                uni.hideLoading()
            }
        },
    },
}
</script>

<style scoped>
.page { display: flex; flex-direction: column; height: 100vh; background: var(--color-bg); }
.msg-scroll { flex: 1; padding: 24rpx; box-sizing: border-box; }
.welcome { text-align: center; padding: 40rpx 28rpx; border-radius: 28rpx; }
.welcome-title { display: block; font-size: 34rpx; font-weight: bold; margin-bottom: 12rpx; color: var(--color-text); }
.recommend-btn {
    height: 84rpx; line-height: 84rpx;
    background: linear-gradient(135deg, #FF7B89, #FFB3BB); color: #fff;
    border-radius: 42rpx; font-size: 26rpx; font-weight: 600;
    box-shadow: 0 6rpx 16rpx rgba(255, 123, 137, 0.3);
	margin-top: 40rpx;
}
.recommend-btn::after { border: none; }
.recommend-btn:active { opacity: 0.85; }
.msg-item { margin-bottom: 28rpx; }
.ai-bubble { display: flex; align-items: flex-start; }
.avatar { font-size: 44rpx; margin-right: 14rpx; line-height: 1.3; }
.bubble {
    background: #fff; padding: 22rpx 26rpx; border-radius: 8rpx 24rpx 24rpx 24rpx;
    font-size: 28rpx; line-height: 1.6; max-width: 520rpx; white-space: pre-wrap;
    box-shadow: 0 4rpx 16rpx rgba(255, 123, 137, 0.1);
    color: var(--color-text);
}
.user-bubble { display: flex; justify-content: flex-end; }
.user-bubble .bubble {
    background: linear-gradient(135deg, #FF7B89, #FF9AA6); color: #fff;
    border-radius: 24rpx 8rpx 24rpx 24rpx;
    box-shadow: 0 4rpx 16rpx rgba(255, 123, 137, 0.25);
}
.input-bar {
    display: flex; gap: 16rpx; padding: 16rpx 24rpx 24rpx;
    background: #fff; align-items: center;
    box-shadow: 0 -2rpx 12rpx rgba(255, 123, 137, 0.08);
}
.msg-input {
    flex: 1; background: #F5F5F5; border-radius: 40rpx;
    padding: 20rpx 28rpx;
}
.send-btn {
    background: linear-gradient(135deg, #FF7B89, #FFB3BB); color: #fff; border-radius: 40rpx;
    font-size: 28rpx; font-weight: 600; padding: 0 40rpx; height: 72rpx; line-height: 72rpx;
}
.send-btn::after { border: none; }
.send-btn:active { opacity: 0.85; }
</style>
