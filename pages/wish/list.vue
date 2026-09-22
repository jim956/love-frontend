<template>
    <view class="container">
        <view class="card add-card">
            <input v-model="content" placeholder="想和 TA 一起做的事..." class="add-input"
                   confirm-type="done" @confirm="add" />
            <button class="add-btn" @click="add">添加</button>
        </view>

        <view class="stats muted">
            <text>共 {{ list.length }} 个心愿</text>
            <text>已完成 {{ list.filter(w => w.status === 1).length }} 个</text>
        </view>

        <view v-for="w in list" :key="w.id" class="wish card">
            <view class="wish-main" @click="toggle(w)">
                <text class="check">{{ w.status ? '✅' : '⭕' }}</text>
                <text class="wish-content" :class="{ done: w.status === 1 }">{{ w.content }}</text>
            </view>
            <text class="del" @click="remove(w)">删除</text>
        </view>

        <view v-if="!list.length" class="empty">
            <text class="empty-emoji">🌟</text>
            <text class="muted empty-text">还没有心愿，写下第一个吧</text>
        </view>
    </view>
</template>

<script>
import { wishList, addWish, finishWish, deleteWish } from '@/api/index'

export default {
    data() {
        return { list: [], content: '' }
    },
    onShow() {
        this.load()
    },
    methods: {
        async load() {
            this.list = await wishList()
        },
        async add() {
            if (!this.content.trim()) {
                uni.showToast({ title: '内容不能为空', icon: 'none' })
                return
            }
            await addWish(this.content.trim())
            this.content = ''
            this.load()
        },
        async toggle(w) {
            await finishWish(w.id, w.status !== 1)
            this.load()
        },
        remove(w) {
            uni.showModal({
                title: '提示', content: '删除这个心愿？',
                success: async (r) => {
                    if (r.confirm) {
                        await deleteWish(w.id)
                        this.load()
                    }
                },
            })
        },
    },
}
</script>

<style scoped>
.add-card { display: flex; gap: 16rpx; align-items: center; }
.add-input {
    flex: 1; background: #FAFAFA; border-radius: 36rpx;
    padding: 18rpx 28rpx; font-size: 28rpx;
    color: var(--color-text);
}
.add-btn {
    background: linear-gradient(135deg, #FF7B89, #FFB3BB);
    color: #fff; border-radius: 36rpx;
    font-size: 26rpx; padding: 0 36rpx;
    height: 64rpx; line-height: 64rpx;
    margin: 0; border: none;
    box-shadow: 0 4rpx 12rpx rgba(255, 123, 137, 0.3);
}
.add-btn::after { border: none; }
.add-btn:active { opacity: 0.85; }
.stats {
    display: flex; justify-content: space-between;
    padding: 0 8rpx; margin-bottom: 20rpx;
    font-size: 24rpx; color: var(--color-text-light);
}
.wish {
    display: flex; align-items: center; justify-content: space-between;
}
.wish-main { flex: 1; display: flex; align-items: center; }
.wish-main:active { opacity: 0.85; }
.check { margin-right: 20rpx; font-size: 32rpx; }
.wish-content { font-size: 30rpx; color: var(--color-text); }
.wish-content.done {
    color: var(--color-text-light);
    text-decoration: line-through;
}
.del {
    color: var(--color-danger); font-size: 24rpx;
    padding-left: 20rpx;
}
.del:active { opacity: 0.85; }
.empty {
    display: flex; flex-direction: column; align-items: center;
    padding: 100rpx 0;
}
.empty-emoji { font-size: 96rpx; margin-bottom: 24rpx; }
.empty-text { font-size: 26rpx; }
</style>
