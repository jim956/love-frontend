<template>
    <view class="container">
        <button class="btn-primary add" @click="goEdit()">＋ 写日记</button>

        <view v-for="d in list" :key="d.id" class="diary card" @click="goEdit(d)">
            <view class="diary-head">
                <text class="title">{{ d.title }}</text>
                <text class="muted">{{ d.diaryDate }}</text>
            </view>
            <text class="content">{{ d.content }}</text>
            <scroll-view v-if="parseImages(d.images).length" scroll-x class="img-scroll">
                <image v-for="(img, i) in parseImages(d.images)" :key="i"
                       :src="fullUrl(img)" mode="aspectFill" class="diary-img" />
            </scroll-view>
            <text class="muted author">{{ d.authorId === myId ? '我写的' : 'TA 写的' }}</text>
        </view>

        <view v-if="!list.length" class="empty">
            <text class="empty-emoji">📖</text>
            <text class="muted empty-text">还没有日记，记录下今天吧</text>
        </view>
    </view>
</template>

<script>
import { diaryList } from '@/api/index'
import { BASE_URL } from '@/utils/request'

export default {
    data() {
        return {
            list: [],
            myId: (uni.getStorageSync('userInfo') || {}).id,
        }
    },
    onShow() {
        this.load()
    },
    methods: {
        async load() {
            this.list = await diaryList()
        },
        goEdit(d) {
            uni.navigateTo({ url: '/pages/diary/edit' + (d ? '?id=' + d.id : '') })
        },
        parseImages(images) {
            if (!images) return []
            try {
                return typeof images === 'string' ? JSON.parse(images) : images
            } catch (e) {
                return []
            }
        },
        fullUrl(url) {
            return url.startsWith('http') ? url : BASE_URL + url
        },
    },
}
</script>

<style scoped>
.add { margin-bottom: 24rpx; }
.diary:active { opacity: 0.85; }
.diary-head {
    display: flex; justify-content: space-between; align-items: center;
    margin-bottom: 12rpx;
}
.title {
    font-size: 32rpx; font-weight: bold;
    color: var(--color-text);
}
.diary-head .muted { font-size: 24rpx; }
.content {
    display: -webkit-box; color: #555; font-size: 26rpx; line-height: 1.7;
    overflow: hidden; text-overflow: ellipsis;
    -webkit-line-clamp: 3; -webkit-box-orient: vertical;
}
.img-scroll { white-space: nowrap; margin-top: 16rpx; }
.diary-img {
    width: 200rpx; height: 200rpx; border-radius: 12rpx;
    margin-right: 12rpx; display: inline-block;
}
.author {
    display: block; margin-top: 16rpx; font-size: 22rpx;
    color: var(--color-text-light);
}
.empty {
    display: flex; flex-direction: column; align-items: center;
    padding: 100rpx 0;
}
.empty-emoji { font-size: 96rpx; margin-bottom: 24rpx; }
.empty-text { font-size: 26rpx; }
</style>
