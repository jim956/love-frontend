<template>
    <view class="container">
        <view class="card">
            <view class="field">
                <text class="label">名称</text>
                <input v-model="form.title" placeholder="如：TA的生日" class="input" />
            </view>
            <view class="field">
                <text class="label">日期</text>
                <picker mode="date" class="field-right" fields="day" @change="e => form.targetDate = e.detail.value">
                    <text class="value">{{ form.targetDate || '选择日期' }}</text>
                </picker>
            </view>
            <view class="field">
                <text class="label">每年重复提醒</text>
                <switch :checked="form.repeatYearly === 1" color="#FF7B89"
                    @change="e => form.repeatYearly = e.detail.value ? 1 : 0" />
            </view>
        </view>
        <button class="btn-primary" @click="save">保 存</button>
    </view>
</template>

<script>
import { addAnniversary } from '@/api/index'

export default {
    data() {
        return {
            form: { title: '', targetDate: '', repeatYearly: 1 },
        }
    },
    methods: {
        async save() {
            if (!this.form.title || !this.form.targetDate) {
                uni.showToast({ title: '请填写名称和日期', icon: 'none' })
                return
            }
            await addAnniversary(this.form)
            uni.showToast({ title: '已保存', icon: 'success' })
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
    color: var(--color-text);
    font-size: 28rpx;
}

.input {
    flex: 1;
    text-align: right;
    margin-left: 24rpx;
    font-size: 28rpx;
    color: var(--color-text);
}

.value {
    font-size: 28rpx;
    color: var(--color-text);
}

.field-right {
    display: flex;
    align-items: center;
    margin-left: auto;
}
</style>
