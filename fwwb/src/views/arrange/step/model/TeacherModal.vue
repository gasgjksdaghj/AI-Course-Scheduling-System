<template>
    <n-modal v-model:show="internalShow" preset="dialog" title="替换任教" style="width: 500px;" @update:show="handleModalClose">
      <div class="teacher-replace-container">
        <div class="filter-section">
          <div class="toggle-switch">
            <n-switch v-model:value="showFreeTeachers" />
            <span>选择该时段空闲教师</span>
          </div>
          <div class="filter-tabs">
            <n-tabs type="line" v-model:value="activeTab">
              <n-tab-pane name="same-major" tab="同专业教师" />
              <n-tab-pane name="same-course" tab="同课程教师" />
              <n-tab-pane name="same-department" tab="同系部教师" />
              <n-tab-pane name="all-teachers" tab="所有教师" />
            </n-tabs>
          </div>
          <div class="search-section">
            <n-space>
              <n-input v-model:value="searchKeyword" placeholder="查询当前标签页的关键词" style="width: 300px;" />
            </n-space>
          </div>
        </div>
        <div class="teacher-list">
          <div v-for="teacher in paginatedTeachers" :key="teacher.id" class="teacher-item">
            <label>
              <input type="radio" :value="teacher" v-model="selectedTeacher" />
              <div class="teacher-info">
                <div class="teacher-name">{{ teacher.name }} 老师</div>
                <div class="teacher-course">{{ teacher.course }}</div>
                <div class="teacher-department">{{ teacher.department }}</div>
              </div>
            </label>
          </div>
        </div>
        <div class="pagination-section">
          <n-pagination
            v-model:page="currentPage"
            :page-count="Math.ceil(filteredTeachers.length / pageSize)"
            @update:page="handlePageChange"
          />
        </div>
      </div>
      <template #action>
        <n-space justify="end">
          <n-button @click="handleCancel">取消</n-button>
          <n-button type="primary" @click="handleConfirm">确定替换任教</n-button>
        </n-space>
      </template>
    </n-modal>
  </template>
  
  <script lang="ts" setup>
  import { ref, watch, computed } from 'vue';
  import { NModal, NSwitch, NTabs, NTabPane, NInput, NSpace, NPagination } from 'naive-ui';
  
  const props = defineProps<{
    show: boolean;
    currentCourse: {
      id: number;
      name: string;
      teacher: string;
    };
  }>();
  
  const emit = defineEmits(['update:show', 'confirm']);
  
  // 内部显示状态
  const internalShow = ref(props.show);
  
  // 监听父组件传递的 show 值
  watch(() => props.show, (newValue) => {
    internalShow.value = newValue;
  });
  
  // 每个标签页的教师数据
  const teachersData = ref({
    'same-major': [
      { id: 1, name: '陈明远', course: '数据结构与算法', department: '计算机科学与技术', major: '计算机科学' },
      { id: 2, name: '周静怡', course: '人工智能导论', department: '人工智能', major: '计算机科学' }
    ],
    'same-course': [
      { id: 3, name: '赵志远', course: '数据结构与算法', department: '网络工程', major: '网络工程' },
      { id: 4, name: '张三', course: '数据结构与算法', department: '数学系', major: '数学' }
    ],
    'same-department': [
      { id: 5, name: '杨光明', course: '数据库系统', department: '计算机科学与技术', major: '软件工程' },
      { id: 6, name: '李四', course: '大学物理', department: '计算机科学与技术', major: '物理' }
    ],
    'all-teachers': [
      { id: 1, name: '陈明远', course: '数据结构与算法', department: '计算机科学与技术', major: '计算机科学' },
      { id: 2, name: '林雨薇', course: '操作系统原理', department: '软件工程', major: '软件工程' },
      { id: 3, name: '赵志远', course: '计算机网络', department: '网络工程', major: '网络工程' },
      { id: 4, name: '周静怡', course: '人工智能导论', department: '人工智能', major: '人工智能' },
      { id: 5, name: '杨光明', course: '数据库系统', department: '软件工程', major: '软件工程' },
      { id: 6, name: '张三', course: '高等数学', department: '数学系', major: '数学' },
      { id: 7, name: '李四', course: '大学物理', department: '物理系', major: '物理' }
    ]
  });
  
  // 当前激活的标签页
  const activeTab = ref('all-teachers');
  
  // 当前选中的教师
  const selectedTeacher = ref(null);
  
  // 筛选逻辑
  const showFreeTeachers = ref(false);
  const searchKeyword = ref('');
  
  // 分页逻辑
  const currentPage = ref(1);
  const pageSize = 5;
  
  // 根据当前标签页获取教师数据
  const currentTeachers = computed(() => teachersData.value[activeTab.value]);
  
  // 根据搜索关键词筛选教师数据
  const filteredTeachers = computed(() => {
    let result = currentTeachers.value;
  
    if (searchKeyword.value) {
      result = result.filter(teacher =>
        teacher.name.includes(searchKeyword.value) ||
        teacher.course.includes(searchKeyword.value) ||
        teacher.department.includes(searchKeyword.value)
      );
    }
  
    return result;
  });
  
  // 分页后的教师数据
  const paginatedTeachers = computed(() => {
    const start = (currentPage.value - 1) * pageSize;
    const end = start + pageSize;
    return filteredTeachers.value.slice(start, end);
  });
  
  // 分页切换
  const handlePageChange = (page: number) => {
    currentPage.value = page;
  };
  
  // 确认替换任教
  const handleConfirm = () => {
    if (selectedTeacher.value) {
      emit('confirm', selectedTeacher.value);
    }
    internalShow.value = false;
    emit('update:show', false);
  };
  
  // 取消操作
  const handleCancel = () => {
    internalShow.value = false;
    emit('update:show', false);
  };
  
  // 模态框关闭处理
  const handleModalClose = (value: boolean) => {
    internalShow.value = value;
    emit('update:show', value);
  };
  </script>
  
  <style scoped>
  .teacher-replace-container {
    padding: 16px;
  }
  
  .filter-section {
    margin-bottom: 16px;
  }
  
  .toggle-switch {
    margin-bottom: 8px;
    display: flex;
    align-items: center;
  }
  
  .filter-tabs {
    margin-bottom: 8px;
  }
  
  .search-section {
    display: flex;
    align-items: center;
  }
  
  .teacher-list {
    display: flex;
    flex-wrap: wrap;
    gap: 16px;
    margin-bottom: 16px;
  }
  
  .teacher-item {
    border: 1px solid #e4e7ed;
    border-radius: 4px;
    padding: 8px;
    width: 350px; /* 增加宽度 */
  }
  
  .teacher-info {
    margin-top: 4px;
  }
  
  .pagination-section {
    display: flex;
    justify-content: center;
  }
  </style>