<template>
  <div class="teaching-plan-container">
    <div class="header">周教学计划表</div>
    <n-table :bordered="false" :single-line="false">
      <thead>
        <tr>
          <th>课程</th>
          <th>统一设置</th>
          <th v-for="grade in paginatedGradeList" :key="grade">{{ grade }}</th>
        </tr>
        <tr>
          <th>课时统计</th>
          <th>{{ unifiedSettingStat }}</th>
          <th v-for="grade in paginatedGradeList" :key="grade">{{ totalHours[grade] }}</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(course, index) in courseList" :key="index">
          <td>{{ course.name }}</td>
          <td>
            <n-input-number
              v-model:value="course.unifiedSetting"
              @update:value="(value) => updateAll(course, value)"
              :min="0"
            ></n-input-number>
          </td>
          <td v-for="grade in paginatedGradeList" :key="grade">
            <n-input-number v-model:value="course[grade]" :min="0"></n-input-number>
          </td>
        </tr>
      </tbody>
    </n-table>
    <n-space justify="space-between" align="center" style="margin-top: 16px;">
      <div></div>
      <n-pagination
        v-model:page="currentPage"
        :page-count="Math.ceil(gradeList.length / pageSize)"
        @update:page="handlePageChange"
      />
    </n-space>
    <div class="save-button-container">
      <n-button type="primary" @click="saveData">保存</n-button>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref, computed } from 'vue';
import { NInputNumber, NTable, NButton, NSpace, NPagination } from 'naive-ui';

// 年级列表
const gradeList = ['2025级', '2024级', '2023级', '2022级',];

// 模拟课程列表数据
const courseList = ref([
  {
    name: '大学英语',
    unifiedSetting: 0,
    ...gradeList.reduce((acc, grade) => ({ ...acc, [grade]: 0 }), {}),
  },
  {
    name: 'Web服务器开发',
    unifiedSetting: 0,
    ...gradeList.reduce((acc, grade) => ({ ...acc, [grade]: 0 }), {}),
  },
  {
    name: '网络安全',
    unifiedSetting: 0,
    ...gradeList.reduce((acc, grade) => ({ ...acc, [grade]: 0 }), {}),
  },
  {
    name: '网络工程',
    unifiedSetting: 0,
    ...gradeList.reduce((acc, grade) => ({ ...acc, [grade]: 0 }), {}),
  },
  {
    name: '人工智能',
    unifiedSetting: 0,
    ...gradeList.reduce((acc, grade) => ({ ...acc, [grade]: 0 }), {}),
  },
  {
    name: '云计算与大数据',
    unifiedSetting: 0,
    ...gradeList.reduce((acc, grade) => ({ ...acc, [grade]: 0 }), {}),
  },
]);

// 统一设置的课时统计
const unifiedSettingStat = ref('/');

// 课时统计数据，使用计算属性
const totalHours = computed(() => {
  const result = {};
  gradeList.forEach((grade) => {
    result[grade] = courseList.value.reduce((sum, course) => sum + (Number(course[grade]) || 0), 0);
  });
  return result;
});

// 更新所有列的值
const updateAll = (course, value) => {
  console.log('更新统一设置:', value);
  gradeList.forEach((grade) => {
    course[grade] = value;
    console.log(`更新 ${course.name} 的 ${grade} 课时为:`, course[grade]);
  });
  // 更新统一设置的值
  course.unifiedSetting = value;
};

// 保存数据
const saveData = () => {
  console.log('保存数据');
  console.log('课程列表:', courseList.value);
  console.log('课时统计:', totalHours.value);
};

// 分页相关
const currentPage = ref(1);
const pageSize = ref(5);

const paginatedGradeList = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value;
  const end = start + pageSize.value;
  return gradeList.slice(start, end);
});

const handlePageChange = (page: number) => {
  currentPage.value = page;
};

</script>

<style lang="less" scoped>
.teaching-plan-container {
  display: flex;
  flex-direction: column;
  gap: 10px; /* 添加间距 */
  padding: 10px;
}

.header {
  font-size: 18px;
  font-weight: bold;
}

.save-button-container {
  text-align: right; /* 将按钮对齐到右侧 */
}
</style>