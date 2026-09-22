<template>
    <view class="container">
        <view class="card">
            <view class="field">
                <text class="label">课程名称</text>
                <input v-model="form.courseName" placeholder="如：高等数学" class="input" />
            </view>
            <view class="field">
                <text class="label">授课老师</text>
                <input v-model="form.teacher" placeholder="选填" class="input" />
            </view>
            <view class="field">
                <text class="label">上课教室</text>
                <input v-model="form.classroom" placeholder="选填" class="input" />
            </view>
        </view>

        <view class="card">
            <picker mode="selector" :range="dayOptions"
                    @change="e => form.dayOfWeek = Number(e.detail.value) + 1">
                <view class="field">
                    <text class="label">星期</text>
                    <text class="value">周{{ dayOptions[form.dayOfWeek - 1] }}</text>
                    <text class="chevron">›</text>
                </view>
            </picker>
            <picker mode="selector" :range="sectionOptions"
                    @change="e => form.startSection = Number(e.detail.value) + 1">
                <view class="field">
                    <text class="label">开始节次</text>
                    <text class="value">第 {{ form.startSection }} 节</text>
                    <text class="chevron">›</text>
                </view>
            </picker>
            <picker mode="selector" :range="sectionOptions"
                    @change="e => form.endSection = Number(e.detail.value) + 1">
                <view class="field">
                    <text class="label">结束节次</text>
                    <text class="value">第 {{ form.endSection }} 节</text>
                    <text class="chevron">›</text>
                </view>
            </picker>
            <picker mode="selector" :range="weekTypeOptions"
                    @change="e => form.weekType = Number(e.detail.value)">
                <view class="field">
                    <text class="label">单双周</text>
                    <text class="value">{{ weekTypeOptions[form.weekType] }}</text>
                    <text class="chevron">›</text>
                </view>
            </picker>
            <picker mode="selector" :range="weekOptions"
                    @change="e => form.startWeek = Number(e.detail.value) + 1">
                <view class="field">
                    <text class="label">起始周</text>
                    <text class="value">第 {{ form.startWeek }} 周</text>
                    <text class="chevron">›</text>
                </view>
            </picker>
            <picker mode="selector" :range="weekOptions"
                    @change="e => form.endWeek = Number(e.detail.value) + 1">
                <view class="field">
                    <text class="label">结束周</text>
                    <text class="value">第 {{ form.endWeek }} 周</text>
                    <text class="chevron">›</text>
                </view>
            </picker>
        </view>

        <view class="card">
            <text class="label block-label">课程颜色</text>
            <view class="colors">
                <view v-for="c in colorOptions" :key="c" class="color-dot"
                      :class="{ active: form.color === c }" :style="{ background: c }"
                      @click="form.color = c"></view>
            </view>
            <view class="field switch-field">
                <text class="label">对 TA 隐藏这门课</text>
                <switch :checked="form.hidden === 1" color="#FF7B89"
                        @change="e => form.hidden = e.detail.value ? 1 : 0" />
            </view>
        </view>

        <button class="btn-primary save" @click="save">保 存</button>
    </view>
</template>

<script>
import { addCourse, updateCourse, courseDetail } from '@/api/index'

export default {
    data() {
        return {
            id: null,
            dayOptions: ['一', '二', '三', '四', '五', '六', '日'],
            sectionOptions: Array.from({ length: 12 }, (_, i) => '第' + (i + 1) + '节'),
            weekOptions: Array.from({ length: 30 }, (_, i) => '第' + (i + 1) + '周'),
            weekTypeOptions: ['每周', '单周', '双周'],
            colorOptions: ['#ff9a9a', '#9acbff', '#b5ff9a', '#ffe29a', '#d59aff', '#73c0de', '#ffb37a'],
            form: {
                courseName: '', teacher: '', classroom: '',
                dayOfWeek: 1, startSection: 1, endSection: 2,
                startWeek: 1, endWeek: 16, weekType: 0,
                color: '#73c0de', hidden: 0,
            },
        }
    },
    onLoad(options) {
        if (options.id) {
            this.id = options.id
            this.loadDetail()
        }
    },
    methods: {
        async loadDetail() {
            const data = await courseDetail(this.id)
            Object.assign(this.form, data)
        },
        async save() {
            if (!this.form.courseName) {
                uni.showToast({ title: '请填写课程名称', icon: 'none' })
                return
            }
            if (this.form.endSection < this.form.startSection) {
                uni.showToast({ title: '结束节次不能早于开始节次', icon: 'none' })
                return
            }
            const data = { ...this.form }
            if (this.id) {
                data.id = Number(this.id)
                await updateCourse(data)
            } else {
                await addCourse(data)
            }
            uni.showToast({ title: '保存成功', icon: 'success' })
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
    text-align: right;
    flex: 1;
    margin-left: 24rpx;
    font-size: 28rpx;
    color: var(--color-text);
}
.value {
    color: var(--color-text);
    font-size: 28rpx;
    margin-left: auto;
}
.chevron {
    margin-left: 10rpx;
    color: var(--color-text-light);
    font-size: 32rpx;
    line-height: 1;
}
.block-label {
    display: block;
    margin-bottom: 24rpx;
}
.colors {
    display: flex;
    flex-wrap: wrap;
    gap: 24rpx;
    padding-bottom: 8rpx;
}
.color-dot {
    width: 64rpx;
    height: 64rpx;
    border-radius: 50%;
    border: 4rpx solid transparent;
    box-sizing: border-box;
}
.color-dot.active {
    border-color: var(--color-primary);
}
.switch-field {
    margin-top: 24rpx;
}
.save {
    margin-top: 12rpx;
}
</style>
