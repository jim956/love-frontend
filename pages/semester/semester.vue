<template>
    <view class="container">
        <view class="card">
            <view class="field">
                <text class="label">学期名称</text>
                <input v-model="form.termName" class="input" />
            </view>
            <view class="field">
                <text class="label">开学日期（第一周周一）</text>
                <picker mode="date" class="field-right" fields="day"
                        @change="e => form.startDate = e.detail.value">
                    <text class="value">{{ form.startDate }}</text>
                </picker>
            </view>
            <view class="field">
                <text class="label">总周数</text>
                <input v-model.number="form.totalWeeks" type="number" class="input short" />
            </view>
            <view class="field">
                <text class="label">每天节次数量</text>
                <input v-model.number="form.sectionCount" type="number" class="input short" />
            </view>
        </view>

        <view class="card">
            <view class="sec-head">
                <text class="label">作息时间（每节课起止时刻）</text>
                <text class="muted">用于空闲时间与课表展示</text>
            </view>
            <view v-for="(s, i) in sections" :key="i" class="sec-row">
                <text class="sec-index">第{{ s.index }}节</text>
                <picker mode="time" class="time-picker" @change="e => s.start = e.detail.value">
                    <text class="time-val">{{ s.start }}</text>
                </picker>
                <text>-</text>
                <picker mode="time" class="time-picker" @change="e => s.end = e.detail.value">
                    <text class="time-val">{{ s.end }}</text>
                </picker>
            </view>
        </view>

        <button class="btn-primary" @click="save">保 存</button>
    </view>
</template>

<script>
import { getSemester, updateSemester } from '@/api/index'

export default {
    data() {
        return {
            form: { termName: '', startDate: '', totalWeeks: 20, sectionCount: 11 },
            sections: [],
        }
    },
    onLoad() {
        this.load()
    },
    methods: {
        async load() {
            const data = await getSemester()
            this.form = {
                termName: data.termName,
                startDate: data.startDate,
                totalWeeks: data.totalWeeks,
                sectionCount: data.sectionCount,
            }
            try {
                this.sections = JSON.parse(data.sections)
            } catch (e) {
                this.sections = []
            }
        },
        async save() {
            await updateSemester({
                ...this.form,
                sections: JSON.stringify(this.sections),
            })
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

.field-right {
    display: flex;
    align-items: center;
    margin-left: auto;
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

.input.short {
    width: 140rpx;
    flex: none;
}

.value {
    font-size: 28rpx;
    color: var(--color-text);
}

.sec-head {
    margin-bottom: 8rpx;
}

.sec-head .label {
    display: block;
    margin-bottom: 6rpx;
}

.sec-head .muted {
    font-size: 22rpx;
    color: var(--color-text-light);
}

.sec-row {
    display: flex;
    align-items: center;
    gap: 16rpx;
    padding: 20rpx 0;
    border-bottom: 1rpx solid #F8F8F8;
}

.sec-row:last-child {
    border-bottom: none;
}

.sec-index {
    width: 100rpx;
    color: var(--color-text-secondary);
    font-size: 26rpx;
}

.time-picker {
    background: #FAFAFA;
    border-radius: 12rpx;
    padding: 12rpx 24rpx;
}

.time-val {
    font-size: 26rpx;
    color: var(--color-text);
}
</style>
