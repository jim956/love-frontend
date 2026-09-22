<template>
    <view class="container">
        <view class="head">
            <text class="unread-text">未读 {{ unread }} 条</text>
            <text class="read-all" @click="readAll">全部已读</text>
        </view>

        <view v-for="m in list" :key="m.id" class="msg card" @click="open(m)">
            <view class="dot" v-if="!m.isRead"></view>
            <view class="msg-body">
                <view class="msg-top">
                    <text class="title">{{ m.title || typeText[m.type] || '通知' }}</text>
                    <text class="muted time">{{ fmtTime(m.createTime) }}</text>
                </view>
                <text class="content">{{ m.content }}</text>
            </view>
        </view>

        <view v-if="!list.length" class="empty">
            <text class="empty-emoji">🔔</text>
            <text class="muted">暂无消息</text>
        </view>

        <view class="more" v-if="list.length >= page * 20">
            <button class="more-btn" @click="loadMore">加载更多</button>
        </view>
    </view>
</template>

<script>
import { messagePage, unreadCount, readMessage, readAllMessages } from '@/api/index'

export default {
    data() {
        return {
            list: [],
            unread: 0,
            page: 1,
            typeText: { note: '课程小纸条', date: '约会通知', anniversary: '纪念日', system: '系统通知' },
        }
    },
    onShow() {
        this.page = 1
        this.load()
    },
    methods: {
        async load() {
            const res = await messagePage(this.page)
            this.list = res.records
            this.unread = await unreadCount().then(d => d.count)
        },
        async loadMore() {
            this.page += 1
            const res = await messagePage(this.page)
            this.list = this.list.concat(res.records)
        },
        async open(m) {
            if (!m.isRead) {
                await readMessage(m.id)
                this.load()
            }
        },
        async readAll() {
            await readAllMessages()
            this.load()
        },
        fmtTime(t) {
            return t ? t.replace('T', ' ').substring(0, 16) : ''
        },
    },
}
</script>

<style scoped>
.head {
    display: flex; justify-content: space-between; align-items: center;
    padding: 8rpx 8rpx 20rpx;
}
.unread-text { color: var(--color-primary); font-size: 26rpx; font-weight: 600; }
.read-all { color: var(--color-text-secondary); font-size: 26rpx; }
.read-all:active { opacity: 0.6; }
.msg {
    display: flex; align-items: flex-start;
    border-radius: 20rpx;
}
.msg:active { opacity: 0.85; }
.dot {
    width: 16rpx; height: 16rpx; border-radius: 50%;
    background: var(--color-primary); margin: 16rpx 16rpx 0 0;
    flex-shrink: 0;
    box-shadow: 0 0 6rpx rgba(255, 123, 137, 0.5);
}
.msg-body { flex: 1; min-width: 0; }
.msg-top {
    display: flex; justify-content: space-between; align-items: center;
    margin-bottom: 10rpx;
}
.title { font-weight: bold; font-size: 28rpx; color: var(--color-text); }
.time { font-size: 22rpx; flex-shrink: 0; margin-left: 16rpx; }
.content { color: var(--color-text-secondary); font-size: 26rpx; line-height: 1.6; }
.empty { text-align: center; padding: 160rpx 0; }
.empty-emoji { display: block; font-size: 96rpx; margin-bottom: 20rpx; }
.more { margin-top: 12rpx; }
.more-btn {
    height: 80rpx; line-height: 80rpx;
    background: #fff; color: var(--color-primary);
    border: 2rpx solid var(--color-primary-light);
    border-radius: 40rpx; font-size: 26rpx;
}
.more-btn::after { border: none; }
.more-btn:active { opacity: 0.8; }
</style>
