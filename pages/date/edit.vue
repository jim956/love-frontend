<template>
    <view class="container">
        <view class="card">
            <view class="field">
                <text class="label">约会主题</text>
                <input v-model="form.title" placeholder="如：一起吃火锅" class="input" />
            </view>
            <view class="field">
                <text class="label">日期</text>
                <picker mode="date" class="field-right" :value="form.planDate"
                        @change="e => form.planDate = e.detail.value">
                    <text class="value">{{ form.planDate }}</text>
                    <text class="arrow">›</text>
                </picker>
            </view>
            <view class="field">
                <text class="label">开始时间</text>
                <picker mode="time" class="field-right"
                        @change="e => form.startTime = e.detail.value">
                    <text class="value">{{ form.startTime || '选择时间' }}</text>
                    <text class="arrow">›</text>
                </picker>
            </view>
            <view class="field">
                <text class="label">结束时间</text>
                <picker mode="time" class="field-right"
                        @change="e => form.endTime = e.detail.value">
                    <text class="value">{{ form.endTime || '选择时间' }}</text>
                    <text class="arrow">›</text>
                </picker>
            </view>
            <view class="field">
                <text class="label">地点</text>
                <input v-model="form.location" placeholder="选填" class="input" />
            </view>
            <view class="field column">
                <text class="label">备注</text>
                <textarea v-model="form.remark" placeholder="想对 TA 说的话（选填）" class="textarea" />
            </view>
        </view>
        <button class="btn-primary" @click="save">发 送 邀 请</button>
    </view>
</template>

<script>
import { createDate } from '@/api/index'

function today() {
    const d = new Date()
    const m = String(d.getMonth() + 1).padStart(2, '0')
    return `${d.getFullYear()}-${m}-${String(d.getDate()).padStart(2, '0')}`
}

export default {
    data() {
        return {
            form: { title: '', planDate: today(), startTime: '', endTime: '', location: '', remark: '' },
        }
    },
    onLoad(options) {
        if (options.date) this.form.planDate = options.date
        if (options.start) this.form.startTime = options.start
        if (options.end) this.form.endTime = options.end
    },
    methods: {
        async save() {
            if (!this.form.title) {
                uni.showToast({ title: '请填写约会主题', icon: 'none' })
                return
            }
            await createDate(this.form)
            uni.showToast({ title: '邀请已发送', icon: 'success' })
            setTimeout(() => uni.navigateBack(), 500)
        },
    },
}
</script>

<style scoped>
.field {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 22rpx 0;
    border-bottom: 1rpx solid #F5EBEB;
}

.field:last-child {
    border-bottom: none;
}

.label {
    font-size: 28rpx;
    color: #555;
    flex-shrink: 0;
}

.input {
    flex: 1;
    text-align: right;
    margin-left: 24rpx;
    font-size: 28rpx;
    color: var(--color-text);
    background: transparent;
    border: none;
}

.field-right {
    display: flex;
    align-items: center;
    margin-left: auto;
}

.value {
    font-size: 28rpx;
    color: var(--color-text);
    text-align: right;
}

.arrow {
    font-size: 30rpx;
    color: var(--color-text-light);
    margin-left: 10rpx;
}

.column {
    flex-direction: column;
    align-items: stretch;
}

.textarea {
    width: 100%;
    margin-top: 18rpx;
    background: #FAFAFA;
    border-radius: 12rpx;
    padding: 20rpx;
    box-sizing: border-box;
    height: 180rpx;
    font-size: 26rpx;
    line-height: 1.6;
}
</style>
