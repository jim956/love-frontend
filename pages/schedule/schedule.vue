<template>
	<view class="page">
		<!-- 周切换 -->
		<view class="week-bar">
			<view class="week-arrow" @click="changeWeek(-1)">‹</view>
			<view class="week-info" @click="backCurrent">
				<text class="week-text">第 {{ weekNum }} 周</text>
				<text class="muted week-tip">{{ isCurrent ? '本周' : '点我回到本周' }}</text>
			</view>
			<view class="week-arrow" @click="changeWeek(1)">›</view>
		</view>

		<!-- 星期表头 -->
		<view class="day-header">
			<view class="time-col"></view>
			<view v-for="(d, i) in days" :key="i" class="day-col" :class="{ today: isCurrent && i + 1 === todayDow }">
				<text class="date-text">{{ weekDates[i] }}</text>
				<text class="day-name">{{ d }}</text>
			</view>
		</view>

		<!-- 课表网格 -->
		<scroll-view scroll-y class="grid-scroll">
			<view class="grid" :style="{ height: sectionCount * 100 + 'rpx' }">
				<!-- 左侧时间列 -->
				<view v-for="s in sections" :key="'t' + s.index" class="time-cell"
					:style="{ top: (s.index - 1) * 100 + 'rpx' }">
					<text class="time-start">{{ s.start }}</text>
					<text class="time-end">{{ s.end }}</text>
				</view>
				<!-- 网格线 -->
				<view v-for="i in sectionCount" :key="'line' + i" class="grid-row"
					:style="{ top: (i - 1) * 100 + 'rpx' }"></view>
				<!-- 课程块 -->
				<view v-for="c in courses" :key="c.id" class="course-block" :style="blockStyle(c)" @click="goDetail(c)">
					<text class="course-name">{{ c.courseName }}</text>
					<text class="course-place" v-if="c.endSection - c.startSection > 0">{{ c.classroom || '' }}</text>
				</view>
			</view>
		</scroll-view>

		<view class="actions">
			<button class="action-btn" @click="goImport">导入课表</button>
			<button class="action-btn add" @click="goEdit()">＋ 添加课程</button>
		</view>
	</view>
</template>

<script>
	import {
		weekCourses,
		getSemester
	} from '@/api/index'

	export default {
		data() {
			return {
				days: ['一', '二', '三', '四', '五', '六', '日'],
				weekNum: null,
				currentWeek: 1,
				sectionCount: 11,
				courses: [],
				sections: [],
				startDate: '',
				todayDow: new Date().getDay() === 0 ? 7 : new Date().getDay(),
			}
		},
		computed: {
			isCurrent() {
				return this.weekNum === this.currentWeek
			},
			weekDates() {
				// 根据开学日期和当前周数，计算本周周一到周日的日期（M/D 格式）
				const dates = []
				if (!this.startDate || !this.weekNum) {
					return ['', '', '', '', '', '', '']
				}
				const monday = new Date(this.startDate)
				monday.setDate(monday.getDate() + (this.weekNum - 1) * 7)
				for (let i = 0; i < 7; i++) {
					const d = new Date(monday)
					d.setDate(monday.getDate() + i)
					dates.push(`${d.getMonth() + 1}/${d.getDate()}`)
				}
				return dates
			},
		},
		onShow() {
			this.loadData()
		},
		methods: {
			async loadData() {
				const semester = await getSemester()
				this.sectionCount = semester.sectionCount || 11
				try {
					this.sections = semester.sections ? JSON.parse(semester.sections) : []
				} catch (e) {
					this.sections = []
				}
				this.startDate = semester.startDate
				this.currentWeek = this.calcWeek(semester.startDate)
				if (!this.weekNum) {
					this.weekNum = this.currentWeek
				}
				this.courses = await weekCourses(this.weekNum)
			},
			calcWeek(startDate) {
				const start = new Date(startDate)
				const now = new Date()
				const diff = Math.floor((now - start) / (24 * 3600 * 1000))
				return Math.max(Math.floor(diff / 7) + 1, 1)
			},
			async changeWeek(step) {
				this.weekNum += step
				if (this.weekNum < 1) {
					this.weekNum = 1
					return
				}
				this.courses = await weekCourses(this.weekNum)
			},
			backCurrent() {
				if (!this.isCurrent) {
					this.weekNum = this.currentWeek
					this.loadData()
				}
			},
			blockStyle(c) {
				const timeCol = 70
				const dayCol = 90
				return `left:${timeCol + (c.dayOfWeek - 1) * dayCol}rpx;top:${(c.startSection - 1) * 100}rpx;` +
					`width:${dayCol - 4}rpx;height:${(c.endSection - c.startSection + 1) * 100 - 6}rpx;background:${c.color}`
			},
			goDetail(c) {
				uni.navigateTo({
					url: '/pages/course/detail?id=' + c.id
				})
			},
			goEdit() {
				uni.navigateTo({
					url: '/pages/course/edit'
				})
			},
			goImport() {
				uni.navigateTo({
					url: '/pages/course/import'
				})
			},
		},
	}
</script>

<style scoped>
	.page {
		display: flex;
		flex-direction: column;
		height: 100vh;
		width: 100%;
		overflow-x: hidden;
	}
	
	.week-bar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 18rpx 40rpx;
		background: #fff;
		box-shadow: 0 2rpx 12rpx rgba(255, 123, 137, 0.08);
	}
	
	.week-arrow {
		font-size: 56rpx;
		color: var(--color-primary);
		width: 80rpx;
		text-align: center;
		line-height: 1;
	}
	
	.week-arrow:active {
		opacity: 0.6;
	}
	
	.week-info {
		text-align: center;
	}
	
	.week-text {
		font-size: 32rpx;
		font-weight: bold;
		color: var(--color-text);
	}
	
	.week-tip {
		display: block;
		margin-top: 4rpx;
	}
	
	.day-header {
		display: flex;
		background: #fff;
		padding: 12rpx 24rpx 16rpx;
		justify-content: center;
	}
	
	.time-col {
		width: 110rpx;
		flex-shrink: 0;
	}
	
	.day-col {
		width: 90rpx;
		text-align: center;
		flex-shrink: 0;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
	}
	
	.day-col.today .day-name {
		color: #fff;
		background: var(--color-primary);
		border-radius: 50%;
		padding: 6rpx 14rpx;
		box-shadow: 0 4rpx 10rpx rgba(255, 123, 137, 0.35);
	}
	
	.date-text {
		font-size: 20rpx;
		color: var(--color-text-light);
		margin-bottom: 6rpx;
	}
	
	.day-col.today .date-text {
		color: var(--color-primary);
		font-weight: bold;
	}
	
	.day-name {
		font-size: 26rpx;
		color: var(--color-text-secondary);
	}
	
	.grid-scroll {
		flex: 1;
		padding: 0 24rpx;
		min-height: 0;
	}
	
	.grid {
		position: relative;
		width: 700rpx;
		margin: 0 auto;
	}
	
	.grid-row {
		position: absolute;
		left: 70rpx;
		width: 630rpx;
		height: 100rpx;
		border-bottom: 1rpx solid #F5EBEB;
		border-left: 1rpx solid #F8F0F0;
	}
	
	.time-cell {
		position: absolute;
		left: 0;
		width: 0rpx;
		height: 100rpx;
		box-sizing: border-box;
		padding: 10rpx 4rpx;
		display: flex;
		flex-direction: column;
		justify-content: center;
		align-items: center;
		border-bottom: 1rpx solid #F5EBEB;
		border-right: 1rpx solid #F5EBEB;
	}
	
	.time-start {
		font-size: 20rpx;
		color: var(--color-text-secondary);
		line-height: 1.2;
	}
	
	.time-end {
		font-size: 18rpx;
		color: var(--color-text-light);
		line-height: 1.2;
		margin-top: 4rpx;
	}
	
	.course-block {
		position: absolute;
		border-radius: 12rpx;
		padding: 8rpx 6rpx;
		box-sizing: border-box;
		overflow: hidden;
		display: flex;
		flex-direction: column;
		box-shadow: 0 4rpx 10rpx rgba(0, 0, 0, 0.08);
	}
	
	.course-block:active {
		opacity: 0.85;
	}
	
	.course-name {
		color: #fff;
		font-size: 20rpx;
		line-height: 1.3;
		font-weight: 600;
	}
	
	.course-place {
		color: rgba(255, 255, 255, 0.9);
		font-size: 18rpx;
		margin-top: 4rpx;
	}
	
	.actions {
		display: flex;
		padding: 16rpx 24rpx 36rpx;
		gap: 20rpx;
	}
	
	.action-btn {
		flex: 1;
		font-size: 26rpx;
		font-weight: 600;
		border-radius: 40rpx;
		background: #fff;
		color: var(--color-primary);
		border: 2rpx solid var(--color-primary-light);
		padding: 0;
	}
	
	.action-btn::after {
		border: none;
	}
	
	.action-btn:active {
		opacity: 0.8;
	}
	
	.action-btn.add {
		background: linear-gradient(135deg, #FF7B89, #FFB3BB);
		color: #fff;
		box-shadow: 0 6rpx 16rpx rgba(255, 123, 137, 0.3);
	}
</style>