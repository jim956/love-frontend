<template>
    <view class="container">
        <!-- AI 文本导入 -->
        <view class="card">
            <view class="card-head">
                <text class="title">🤖 AI 智能导入</text>
                <text class="muted">粘贴课表文字，自动解析</text>
            </view>
            <textarea v-model="text" class="textarea"
                      placeholder="示例：&#10;周一 1-2节 高等数学 王老师 A101 1-16周&#10;周二 5-6节 大学英语 李老师 B203 单周&#10;周三 3-4节 程序设计 实验楼302"></textarea>
            <button class="btn-primary" :loading="aiLoading" @click="aiImport">解析并导入</button>
        </view>

        <!-- Excel 导入 -->
        <view class="card">
            <view class="card-head">
                <text class="title">📊 Excel 批量导入</text>
                <text class="muted">按模板整理后选择文件</text>
            </view>
            <view class="tpl-tip">
                <text>表头列顺序（第一行）：</text>
                <text class="tpl-cols">课程名 | 老师 | 教室 | 星期 | 开始节次 | 结束节次 | 起始周 | 结束周 | 单双周 | 颜色</text>
            </view>
            <button class="excel-btn" @click="chooseExcel">选择 Excel 文件</button>
        </view>
    </view>
</template>

<script>
import { importAi, importExcel } from '@/api/index'

export default {
    data() {
        return {
            text: '',
            aiLoading: false,
        }
    },
    methods: {
        async aiImport() {
            if (!this.text.trim()) {
                uni.showToast({ title: '请粘贴课表文本', icon: 'none' })
                return
            }
            this.aiLoading = true
            try {
                const res = await importAi(this.text)
                uni.showModal({
                    title: '导入成功', content: `共导入 ${res.count} 门课程`,
                    showCancel: false,
                    success: () => uni.navigateBack(),
                })
            } finally {
                this.aiLoading = false
            }
        },
        chooseExcel() {
            uni.chooseMessageFile({
                count: 1,
                type: 'file',
                extension: ['xlsx', 'xls'],
                success: async (res) => {
                    uni.showLoading({ title: '导入中...' })
                    try {
                        const data = await importExcel(res.tempFiles[0].path)
                        uni.showModal({
                            title: '导入成功', content: `共导入 ${data.count} 门课程`,
                            showCancel: false,
                            success: () => uni.navigateBack(),
                        })
                    } finally {
                        uni.hideLoading()
                    }
                },
            })
        },
    },
}
</script>

<style scoped>
.card-head {
    display: flex;
    flex-direction: column;
    margin-bottom: 20rpx;
}
.title {
    font-size: 30rpx;
    font-weight: bold;
    color: var(--color-text);
    display: block;
    margin-bottom: 6rpx;
}
.textarea {
    width: 100%;
    height: 280rpx;
    background: #FAFAFA;
    border-radius: var(--radius-sm);
    padding: 20rpx;
    box-sizing: border-box;
    font-size: 26rpx;
    color: var(--color-text);
    margin-bottom: 24rpx;
}
.tpl-tip {
    background: #FFF8F9;
    border-radius: var(--radius-sm);
    padding: 20rpx;
    font-size: 24rpx;
    color: var(--color-text-secondary);
    margin-bottom: 24rpx;
    line-height: 1.8;
}
.tpl-cols {
    color: var(--color-primary);
}
.excel-btn {
    height: 88rpx;
    line-height: 86rpx;
    background: #fff;
    color: var(--color-primary);
    border: 1rpx solid var(--color-primary-light);
    border-radius: 44rpx;
    font-size: 28rpx;
    padding: 0;
    margin: 0;
}
.excel-btn::after {
    border: none;
}
.excel-btn:active {
    opacity: 0.85;
}
</style>
