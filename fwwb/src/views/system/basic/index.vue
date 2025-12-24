<template>
  <n-card title="基础参数设置" class="settings-card">
    <!-- 学期起止时间设置 -->
    <n-form-item label="学期起止时间设置">
      <n-date-picker
        v-model:value="termDateRange"
        type="daterange"
        clearable
        format="yyyy/MM/dd"
        style="width: 300px"
      />
    </n-form-item>

    <!-- 学期上课时间设置 -->
    <n-form-item label="学期上课时间设置">
      <n-time-picker
        v-model:value="classTime"
        format="HH:mm:ss"
        clearable
        style="width: 200px"
      />
    </n-form-item>

    <!-- 默认课程时长设置 -->
    <n-form-item label="默认课程时长设置">
      <n-select
        v-model:value="defaultCourseDuration"
        :options="courseDurationOptions"
        placeholder="请选择"
        style="width: 200px"
        clearable
      />
    </n-form-item>

    <!-- 教室容量值设置 -->
    <n-form-item label="教室容量值设置">
      <div class="flex items-center gap-2">
        <n-input-number
          v-model:value="classroomCapacity"
          :min="1"
          style="width: 100px"
        />
        <span>单位：人</span>
      </div>
    </n-form-item>

    <!-- 规章节假日设置 -->
    <n-form-item label="规章节假日设置">
      <n-input
        v-model:value="holidayDatesInput"
        placeholder="请输入日期，用逗号隔开，如：2025/01/01,2025/01/02"
        style="width: 300px"
      />
    </n-form-item>

    <!-- 按钮操作 -->
    <div class="button-group">
      <n-button @click="resetForm" type="default">重置</n-button>
      <n-button @click="saveSettings" type="primary">保存</n-button>
    </div>
  </n-card>
</template>

<script lang="ts" setup>
import { ref } from 'vue';

// 学期起止日期范围
const termDateRange = ref<[string, string] | null>(null);
// 学期上课时间
const classTime = ref<string | null>(null);
// 默认课程时长
const defaultCourseDuration = ref<string | null>(null);
// 教室容量
const classroomCapacity = ref<number>(1);
// 规章节假日日期输入框的值
const holidayDatesInput = ref<string>('');

// 默认课程时长选项
const courseDurationOptions = [
  { label: '30分钟', value: '30分钟' },
  { label: '45分钟', value: '45分钟' },
  { label: '60分钟', value: '60分钟' },
];

// 重置表单数据
const resetForm = () => {
  termDateRange.value = null;
  classTime.value = null;
  defaultCourseDuration.value = null;
  classroomCapacity.value = 1;
  holidayDatesInput.value = '';
};

// 保存设置
const saveSettings = () => {
  const holidayDates = holidayDatesInput.value.split(',').map(date => date.trim()).filter(date => date);
  console.log('保存的设置:');
  console.log('学期起止时间:', termDateRange.value);
  console.log('学期上课时间:', classTime.value);
  console.log('默认课程时长:', defaultCourseDuration.value);
  console.log('教室容量:', classroomCapacity.value);
  console.log('节假日:', holidayDates);
};
</script>

<style scoped>
.settings-card {
  max-width: 800px;
  margin: 0 auto;
}

.button-group {
  display: flex;
  gap: 10px;
  margin-top: 20px;
}
</style>