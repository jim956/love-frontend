<template>
    <view class="container">
        <view class="card">
            <view class="field">
                <text class="label">标题</text>
                <input v-model="form.title" placeholder="今天发生了什么" class="input" />
            </view>
            
            <view class="field">
                <text class="label">日期</text>
                <picker mode="date" class="field-right"
                        @change="e => form.diaryDate = e.detail.value">
                    <text class="value">{{ form.diaryDate }}</text>
                </picker>
            </view>
            <textarea v-model="form.content" class="textarea" placeholder="写下你们的故事..."
                      maxlength="5000" />

            <view class="img-area">
                <image v-for="(img, i) in images" :key="i" :src="full(img)" mode="aspectFill"
                       class="preview" @click="removeImg(i)"></image>
                <view class="add-img" @click="chooseImage" v-if="images.length < 6">＋</view>
            </view>
        </view>
        <view class="btns">
            <button class="btn del" @click="remove" v-if="id">删除</button>
            <button class="btn-primary save" @click="save">保 存</button>
        </view>
    </view>
</template>

<script>
import { addDiary, updateDiary, diaryList, deleteDiary } from '@/api/index'
import { BASE_URL } from '@/utils/request'

function today() {
    const d = new Date()
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export default {
    data() {
        return {
            id: null,
            form: { title: '', content: '', diaryDate: today(), images: '' },
            images: [],
        }
    },
    onLoad(options) {
        if (options.id) {
            this.id = options.id
            this.load()
        }
    },
    methods: {
        full(url) {
            return url.startsWith('http') ? url : BASE_URL + url
        },
        async load() {
            const all = await diaryList()
            const d = all.find(x => String(x.id) === String(this.id))
            if (d) {
                Object.assign(this.form, d)
                try {
                    this.images = d.images ? JSON.parse(d.images) : []
                } catch (e) {
                    this.images = []
                }
            }
        },
        chooseImage() {
            uni.chooseImage({
                count: 6 - this.images.length,
                success: async (res) => {
                    uni.showLoading({ title: '上传中' })
                    try {
                        for (const path of res.tempFilePaths) {
                            const url = await this.uploadOne(path)
                            this.images.push(url)
                        }
                    } finally {
                        uni.hideLoading()
                    }
                },
            })
        },
        uploadOne(filePath) {
            return new Promise((resolve, reject) => {
                uni.uploadFile({
                    url: BASE_URL + '/api/file/upload',
                    filePath, name: 'file',
                    header: { Authorization: 'Bearer ' + uni.getStorageSync('token') },
                    success: (res) => {
                        const body = JSON.parse(res.data)
                        body.code === 200 ? resolve(body.data.url) : reject(body)
                    },
                    fail: reject,
                })
            })
        },
        removeImg(i) {
            this.images.splice(i, 1)
        },
        async save() {
            if (!this.form.title) {
                uni.showToast({ title: '请填写标题', icon: 'none' })
                return
            }
            const data = { ...this.form, images: JSON.stringify(this.images) }
            if (this.id) {
                data.id = Number(this.id)
                await updateDiary(data)
            } else {
                await addDiary(data)
            }
            uni.showToast({ title: '已保存', icon: 'success' })
            setTimeout(() => uni.navigateBack(), 500)
        },
        async remove() {
            uni.showModal({
                title: '提示', content: '删除这篇日记？',
                success: async (r) => {
                    if (r.confirm) {
                        await deleteDiary(this.id)
                        uni.navigateBack()
                    }
                },
            })
        },
    },
}
</script>

<style scoped>
.field {
    display: flex; align-items: center; justify-content: space-between;
    padding: 22rpx 0; border-bottom: 1rpx solid #F5EBEB;
}
.field:last-child { border-bottom: none; }
.label { color: var(--color-text); font-size: 28rpx; }
.input {
    flex: 1; text-align: right; margin-left: 24rpx;
    font-size: 28rpx; color: var(--color-text);
}
.value {
    font-size: 28rpx;
    color: var(--color-text);
}
.field-right {
    display: flex; align-items: center;
    margin-left: auto;
}
.textarea {
    width: 100%; height: 400rpx; background: #FAFAFA; border-radius: 12rpx;
    padding: 20rpx; box-sizing: border-box; margin-top: 24rpx; font-size: 28rpx;
}
.img-area {
    display: flex; flex-wrap: wrap; gap: 16rpx; margin-top: 24rpx;
}
.preview { width: 150rpx; height: 150rpx; border-radius: 12rpx; }
.preview:active { opacity: 0.85; }
.add-img {
    width: 150rpx; height: 150rpx;
    border: 2rpx dashed rgba(255, 123, 137, 0.4);
    border-radius: 12rpx;
    display: flex; align-items: center; justify-content: center;
    color: var(--color-primary); font-size: 50rpx;
    background: #FFF9FA; box-sizing: border-box;
}
.add-img:active { opacity: 0.85; }
.btns { display: flex; gap: 20rpx; margin-top: 12rpx; }
.del {
    flex: 1; background: #fff; color: var(--color-danger);
    border: 1rpx solid rgba(229, 90, 106, 0.35); border-radius: 44rpx;
    height: 96rpx; line-height: 1.4; font-size: 30rpx;
    padding: 0; margin: 0;
}
.del::after { border: none; }
.del:active { opacity: 0.85; }
.save { flex: 2; width: auto; }
</style>
