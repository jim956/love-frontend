<template>
    <view class="container">
        <button class="btn-primary add" @click="goEdit()">＋ 发起约会</button>

        <view v-for="d in list" :key="d.id" class="date card">
            <view class="date-top">
                <text class="title">{{ d.title }}</text>
                <text class="status" :class="'s' + d.status">{{ statusText[d.status] }}</text>
            </view>
            <text class="meta">📅 {{ d.planDate }} {{ d.startTime || '' }}{{ d.endTime ? '-' + d.endTime : '' }}</text>
            <text class="meta" v-if="d.location">📍 {{ d.location }}</text>
            <text class="meta muted" v-if="d.remark">{{ d.remark }}</text>
            <text class="meta reply" v-if="d.reply">回复：{{ d.reply }}</text>

            <view class="ops" v-if="d.status === 0 && d.initiatorId !== myId">
                <button class="op accept" @click="reply(d, true)">接受</button>
                <button class="op reject" @click="reply(d, false)">去不了</button>
            </view>
            <view class="ops" v-if="d.initiatorId === myId">
                <button class="op del" @click="remove(d)">删除</button>
            </view>
        </view>

        <view v-if="!list.length" class="empty">
            <text class="empty-emoji">🗓️</text>
            <text class="empty-text">还没有约会计划</text>
        </view>
    </view>
</template>

<script>
import { dateList, replyDate, deleteDate } from '@/api/index'

export default {
    data() {
        return {
            list: [],
            statusText: ['待回复', '已接受', '已拒绝'],
            myId: (uni.getStorageSync('userInfo') || {}).id,
        }
    },
    onShow() {
        this.load()
    },
    methods: {
        async load() {
            this.list = await dateList()
        },
        goEdit() {
            uni.navigateTo({ url: '/pages/date/edit' })
        },
        reply(d, accept) {
            uni.showModal({
                title: accept ? '接受约会' : '无法赴约',
                editable: true, placeholderText: '留句话给 TA（选填）',
                success: async (r) => {
                    if (r.confirm) {
                        await replyDate(d.id, { accept, reply: r.content || '' })
                        this.load()
                    }
                },
            })
        },
        remove(d) {
            uni.showModal({
                title: '提示', content: '删除这条约会计划？',
                success: async (r) => {
                    if (r.confirm) {
                        await deleteDate(d.id)
                        this.load()
                    }
                },
            })
        },
    },
}
</script>

<style scoped>
.add {
    margin-bottom: 24rpx;
}

.date-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 14rpx;
}

.title {
    font-size: 32rpx;
    font-weight: 700;
    color: var(--color-text);
}

.status {
    font-size: 22rpx;
    line-height: 1;
    padding: 8rpx 18rpx;
    border-radius: 18rpx;
    flex-shrink: 0;
}

.s0 {
    background: #FFF4E0;
    color: #E8932B;
}

.s1 {
    background: #E9FBEF;
    color: #22A05A;
}

.s2 {
    background: #F2F2F2;
    color: #999;
}

.meta {
    display: block;
    font-size: 26rpx;
    color: #555;
    line-height: 1.9;
}

.reply {
    color: var(--color-primary);
}

.ops {
    display: flex;
    gap: 20rpx;
    margin-top: 20rpx;
}

.op {
    flex: 1;
    height: 76rpx;
    line-height: 76rpx;
    font-size: 26rpx;
    border-radius: 38rpx;
    padding: 0;
    border: none;
}

.op::after {
    border: none;
}

.op:active {
    opacity: 0.85;
}

.accept {
    background: var(--color-primary);
    color: #fff;
    box-shadow: 0 4rpx 14rpx rgba(255, 123, 137, 0.3);
}

.reject {
    background: #F2F2F2;
    color: #888;
}

.del {
    background: #FFF0F0;
    color: var(--color-danger);
}

.empty {
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 100rpx 0;
}

.empty-emoji {
    font-size: 96rpx;
    line-height: 1;
    margin-bottom: 24rpx;
}

.empty-text {
    font-size: 26rpx;
    color: var(--color-text-secondary);
}
</style>
