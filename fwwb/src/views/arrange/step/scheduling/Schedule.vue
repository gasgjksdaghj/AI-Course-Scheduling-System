<template>
  <div class="schedule-container">
    <!-- 课表表格部分 -->
    <div class="schedule-table">
      <table>
        <thead>
          <tr>
            <th style="width: 120px; vertical-align: middle; text-align: center;">节次/周次</th>
            <th v-for="day in visibleDays" :key="day" class="weekday-col">{{ day }}</th>
          </tr>
        </thead>
        <tbody>
          <template v-for="(period, periodIndex) in visiblePeriods">
            <tr v-for="index in period.number" :key="`${period.name}-${index}`">
              <td v-if="index  === 1" :rowspan="period.number">
                {{ period.name }} {{ getStartSection(periodIndex) }}-{{ getStartSection(periodIndex) + period.number - 1 }}节
              </td>
              <td v-for="day in visibleDays" :key="`${day}-${index}`" class="weekday-col">
                <input type="text" v-model="period.times[day][index - 1]" placeholder="00:00-00:00" />
              </td>
            </tr>
          </template>
        </tbody>
      </table>
    </div>

    <!-- 课表轮次和课程时间设置部分 -->
    <div class="schedule-settings">
      <!-- 大框部分 -->
      <div class="settings-wrapper">
        <div class="settings-header">
          <h1 style="font-weight: bold; display: inline-block;">课表设置</h1>
          <button class="reset-button" @click="resetSettings">重置</button>
        </div>
        <!-- 第一个课表轮次设置 -->
        <div class="schedule-rotation">
          <h3 style="font-weight: bold;">课表轮次设置</h3>
          <div class="radio-group">
            <label v-for="rotation in rotations" :key="rotation">
              <input type="radio" v-model="selectedRotation" :value="rotation" />
              {{ rotation }}
            </label>
          </div>
        </div>

        <!-- 第二个课表轮次设置 -->
        <div class="schedule-periods">
          <h3 style="font-weight: bold;">选择时间段</h3>
          <div v-for="(period, index) in periods" :key="index" class="period-row">
            <label>{{ period.name }}:</label>
            <input type="number" v-model="period.number" min="0" placeholder="请输入节数" />
          </div>
        </div>

        <!-- 课程时间设置 -->
        <div class="time-settings">
          <h3 style="font-weight: bold;">课程时间设置</h3>
          <div>
            <label>课程时长：</label>
            <input type="number" placeholder="请输入时长" min="0" v-model="courseDuration" />
          </div>
          <div style="margin-top: 16px;">
            <label>课间时长：</label>
            <input type="number" placeholder="请输入时长" min="0" v-model="breakDuration" />
          </div>
        </div>
        <button class="save-button" @click="saveSettings">保存</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';

interface Period {
  name: string;
  number: number;
  times: Record<string, string[]>;
}

const days = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
const rotations = ['周一到周五', '周一到周日'];

// 定义时间段数据结构，包含名称、节数和时间
const periods = ref<Period[]>([
  { name: '上午', number: 5, times: {} },
  { name: '下午', number: 4, times: {} },
  { name: '晚上', number: 3, times: {} }
]);

// 初始化时间段时间数据
days.forEach(day => {
  periods.value.forEach(period => {
    period.times[day] = Array(period.number).fill('00:00-00:00');
  });
});

const selectedRotation = ref(rotations[0]);
const courseDuration = ref<number | null>(null);
const breakDuration = ref<number | null>(null);

// 计算属性，根据选择的课表轮次显示相应的天数
const visibleDays = computed(() => {
  return selectedRotation.value === '周一到周五' ? days.slice(0, 5) : days;
});

// 计算属性，根据输入的节数显示相应的时间段信息
const visiblePeriods = computed(() => {
  return periods.value.map(period => ({
    name: period.name,
    number: period.number,
    times: period.times
  }));
});

// 计算当前时间段的起始节次
const getStartSection = (periodIndex: number) => {
  let startSection = 1;
  for (let i = 0; i < periodIndex; i++) {
    startSection += periods.value[i].number;
  }
  return startSection;
};

// 重置设置的函数
const resetSettings = () => {
  selectedRotation.value = rotations[0];
  courseDuration.value = null;
  breakDuration.value = null;
  // 明确重置每个时间段的节数
  periods.value = [
    { name: '上午', number: 5, times: {} },
    { name: '下午', number: 4, times: {} },
    { name: '晚上', number: 3, times: {} }
  ];
  days.forEach(day => {
    periods.value.forEach(period => {
      period.times[day] = Array(period.number).fill('00:00-00:00');
    });
  });
};

// 保存设置的函数，这里可以添加实际的保存逻辑
const saveSettings = () => {
  console.log('保存设置：', {
    selectedRotation: selectedRotation.value,
    courseDuration: courseDuration.value,
    breakDuration: breakDuration.value,
    periods: periods.value
  });
};
</script>

<style scoped lang="less">
.schedule-container {
  display: flex;
  gap: 20px;
  padding: 20px;
}

.schedule-table {
  flex: 1;
  border: 1px solid #dcdfe6;
  padding: 16px;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.schedule-settings {
  width: 300px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.settings-wrapper {
  border: 1px solid #dcdfe6;
  padding: 16px;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  position: relative;
  padding-bottom: 60px; /* 为保存按钮留出更多空间 */
}

.settings-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.reset-button {
  background-color: #f56c6c;
  color: white;
  border: none;
  padding: 6px 12px;
  border-radius: 4px;
  cursor: pointer;
}

.save-button {
  background-color: #409eff;
  color: white;
  border: none;
  padding: 6px 12px;
  border-radius: 4px;
  cursor: pointer;
  position: absolute;
  bottom: 10px; /* 调整保存按钮的位置 */
  right: 16px;
}

.schedule-rotation,
.schedule-periods,
.time-settings {
  border: none;
  padding: 0;
  box-shadow: none;
}

h1 {
  font-size: 20px;
  color: #333;
}

h3 {
  margin-top: 0;
  margin-bottom: 16px;
  font-size: 16px;
  color: #333;
}

label {
  display: inline-block;
  margin-bottom: 8px;
  font-size: 14px;
  color: #555;
}

input[type="radio"],
input[type="checkbox"] {
  margin-right: 8px;
}

input[type="number"],
input[type="text"] {
  width: 100%;
  padding: 8px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  font-size: 14px;
  background-color: transparent; /* 去除输入框背景颜色 */
}

table {
  width: 100%;
  border-collapse: collapse;
}

th,
td {
  border: 1px solid #dcdfe6;
  padding: 12px;
  text-align: center;
  font-size: 14px;
}

th {
  font-weight: bold;
  color: #333;
}

.weekday-col {
  width: calc(100% / var(--visible-days)); /* 动态计算宽度 */
  height: 40px;
}

.radio-group {
  display: flex;
  gap: 16px;
}

.period-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}
</style>