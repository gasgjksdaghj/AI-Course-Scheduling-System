<template>
    <n-layout>
      <n-layout-header class="header">
        <n-tabs type="segment" animated v-model:value="currentType">
          <n-tab-pane name="course" tab="课程"></n-tab-pane>
        </n-tabs>
      </n-layout-header>
      <n-layout-content class="content">
        <div class="query-panel">
          <n-space justify="space-between" align="center">
            <n-space>
              <n-select v-model:value="searchQuery.year" :options="yearOptions" placeholder="学年" style="width: 150px;"></n-select>
              <n-select v-model:value="searchQuery.term" :options="termOptions" placeholder="学期" style="width: 150px;"></n-select>
              <n-select v-model:value="searchQuery.courseType" :options="courseTypeOptions" placeholder="开课类型" style="width: 150px;"></n-select>
              <n-select v-model:value="searchQuery.courseNature" :options="courseNatureOptions" placeholder="课程性质" style="width: 150px;"></n-select>
              <n-select v-model:value="searchQuery.courseStatus" :options="courseStatusOptions" placeholder="开课状态" style="width: 150px;"></n-select>
              <n-input v-model:value="searchQuery.college" placeholder="开课学院" style="width: 150px;"></n-input>
              <n-input v-model:value="searchQuery.courseCode" placeholder="课程代码" style="width: 150px;"></n-input>
              <n-input v-model:value="searchQuery.courseName" placeholder="课程名称" style="width: 150px;"></n-input>
              <n-input v-model:value="searchQuery.teacher" placeholder="教师名称" style="width: 150px;"></n-input>
              <n-button @click="handleSearch">查询</n-button>
              <n-button @click="handleReset">重置</n-button>
            </n-space>
          </n-space>
        </div>
  
        <n-data-table
          :columns="courseColumns"
          :data="displayData"
          :row-key="(row) => row.id"
          
        />
  
        <n-space justify="space-between" align="center" style="margin-top: 16px;">
          <div>共 {{ totalCount }} 条</div>
          <n-pagination
            v-model:page="currentPage"
            :page-count="Math.ceil(totalCount / pageSize)"
            show-size-picker
            :page-sizes="[10, 20, 30, 40]"
            @update:page="handlePageChange"
            @update:page-size="handlePageSizeChange"
          />
        </n-space>
      </n-layout-content>
    </n-layout>
  </template>
  
  <script lang="ts" setup>
  import { ref, computed } from 'vue';
  import { NLayout, NLayoutHeader, NLayoutContent, NSpace, NButton, NDataTable, NInput, NSelect } from 'naive-ui';
  
  const currentType = ref<string>('course');
  const searchQuery = ref({
    year: null,
    term: null,
    courseType: null,
    courseNature: null,
    courseStatus: null,
    college: '',
    courseCode: '',
    courseName: '',
    teacher: ''
  });
  
  const yearOptions = ref([
    { label: '2024-2025', value: '2024-2025' },
    { label: '2023-2024', value: '2023-2024' }
  ]);
  
  const termOptions = ref([
    { label: '1', value: '1' },
    { label: '2', value: '2' }
  ]);
  
  const courseTypeOptions = ref([
    { label: '通识选修课', value: '通识选修课' },
    { label: '主修课程', value: '主修课程' }
  ]);
  
  const courseNatureOptions = ref([
    { label: '公共任选课', value: '公共任选课' },
    { label: '专业选修课', value: '专业选修课' },
    { label: '专业必修课', value: '专业必修课' }
  ]);
  
  const courseStatusOptions = ref([
    { label: '停开', value: '停开' },
    { label: '开课', value: '开课' }
  ]);
  
  const courseColumns = [
  { title: '学年', key: 'year', align: 'center' as const },
  { title: '学期', key: 'term', align: 'center' as const },
  { title: '开课类型', key: 'courseType', align: 'center' as const },
  { title: '课程性质', key: 'courseNature', align: 'center' as const },
  { title: '开课状态', key: 'courseStatus', align: 'center' as const },
  { title: '开课学院', key: 'college', align: 'center' as const },
  { title: '课程代码', key: 'courseCode', align: 'center' as const },
  { title: '课程名称', key: 'courseName', align: 'center' as const },
  { title: '学分', key: 'credits', align: 'center' as const },
  { title: '课程总学分', key: 'totalCredits', align: 'center' as const },
  { title: '教师名称', key: 'teacher', align: 'center' as const },
  { title: '职称', key: 'title', align: 'center' as const },
  { title: '上课时间', key: 'classTime', align: 'center' as const },
  { title: '教学地址', key: 'address', align: 'center' as const }
];
  
  const courseData = ref([
    {
      id: 1,
      year: '2024-2025',
      term: '2',
      courseType: '通识选修课',
      courseNature: '公共任选课',
      courseStatus: '停开',
      college: '信息科学与技术学院',
      courseCode: '223035001',
      courseName: '气象学与生活',
      credits: '2.0',
      totalCredits: '32',
      teacher: '徐慧燕',
      title: '副教授',
      classTime: '',
      address: ''
    },
    {
      id: 2,
      year: '2024-2025',
      term: '2',
      courseType: '主修课程',
      courseNature: '专业选修课',
      courseStatus: '开课',
      college: '信息科学与技术学院',
      courseCode: '2251401A1',
      courseName: '计算机图形学',
      credits: '2.5',
      totalCredits: '48',
      teacher: '周迪斌',
      title: '讲师',
      classTime: '星期一第8-9节(4周,7-9周)',
      address: '勤园13号'
    },
    
    // 其他课程数据...
  ]);
  
  const currentPage = ref(1);
  const pageSize = ref(10);
  const totalCount = computed(() => courseData.value.length);
  
  const filteredData = computed(() => {
    return courseData.value.filter(item => {
      return (
        (!searchQuery.value.year || item.year === searchQuery.value.year) &&
        (!searchQuery.value.term || item.term === searchQuery.value.term) &&
        (!searchQuery.value.courseType || item.courseType === searchQuery.value.courseType) &&
        (!searchQuery.value.courseNature || item.courseNature === searchQuery.value.courseNature) &&
        (!searchQuery.value.courseStatus || item.courseStatus === searchQuery.value.courseStatus) &&
        (!searchQuery.value.college || item.college.includes(searchQuery.value.college)) &&
        (!searchQuery.value.courseCode || item.courseCode.includes(searchQuery.value.courseCode)) &&
        (!searchQuery.value.courseName || item.courseName.includes(searchQuery.value.courseName)) &&
        (!searchQuery.value.teacher || item.teacher.includes(searchQuery.value.teacher))
      );
    });
  });
  
  const displayData = computed(() => {
    const start = (currentPage.value - 1) * pageSize.value;
    const end = start + pageSize.value;
    return filteredData.value.slice(start, end);
  });
  
  const handleSearch = () => {
    // 查询逻辑
  };
  
  const handleReset = () => {
    searchQuery.value = {
      year: null,
      term: null,
      courseType: null,
      courseNature: null,
      courseStatus: null,
      college: '',
      courseCode: '',
      courseName: '',
      teacher: ''
    };
  };
  
  const handlePageChange = (page: number) => {
    currentPage.value = page;
  };
  
  const handlePageSizeChange = (newPageSize: number) => {
    pageSize.value = newPageSize;
    currentPage.value = 1;
  };
  </script>
  
  <style lang="less" scoped>
  .query-panel {
    margin-bottom: 16px;
    padding: 16px;
    background-color: #fff;
    border-radius: 4px;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
  }
  
  .n-data-table {
    margin-bottom: 16px;
  }
  
  .n-pagination {
    margin-top: 16px;
  }
  </style>