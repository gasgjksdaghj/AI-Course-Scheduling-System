<template>
  <div>
    <!-- 筛选按钮组 -->
    <n-button-group>
      <n-button @click="filterCourses('all')">全部</n-button>
      <!-- 动态生成筛选按钮 -->
      <n-button v-for="group in coursesData" :key="group.year" @click="filterCourses(group.year)">
        {{ group.year }}
      </n-button>
    </n-button-group>
    <!-- 课程信息展示区域 -->
    <div class="year-container">
      <div v-for="(yearGroup, index) in filteredCourses" :key="index" class="year-box">
        <div class="year-header">
          <span>{{ yearGroup.year }} 级</span>
          <n-button size="small" type="info" @click="toggleEditMode(yearGroup.year)" plain>
            {{ editMode[yearGroup.year] ? '完成' : '编辑' }}
          </n-button>
        </div>
        <div class="course-list">
          <div v-for="(course, courseIndex) in yearGroup.courses" :key="courseIndex" class="course-item">
            <span @dblclick="editCourse(yearGroup.year, courseIndex, editMode[yearGroup.year])">{{ course }}</span>
            <n-icon
              v-if="editMode[yearGroup.year]"
              class="delete-icon"
              @click="removeCourse(yearGroup.year, courseIndex)"
            >
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
                <path d="M20 20L4 4m16 0L4 20" stroke="currentColor" stroke-width="3" />
              </svg>
            </n-icon>
          </div>
          <n-button type="primary" size="small" @click="() => { currentYear = yearGroup.year; showAddCourseModal = true }">+</n-button>
        </div>
      </div>
      <!-- 保存按钮移动到这里 -->
      <n-button type="primary" class="save-button" @click="saveData">保存</n-button>
    </div>
    <n-modal
      v-model:show="showAddCourseModal"
      class="custom-card"
      preset="card"
      :style="bodyStyle"
      title="添加课程"
      size="small"
      :bordered="false"
      :segmented="segmented"
    >
      <!-- 给输入框添加 class -->
      <input v-model="newCourseName" type="text" placeholder="请输入课程名称" class="course-input" />
      <template #footer>
        <div class="modal-footer">
          <n-button @click="addCourseToYear(currentYear)">添加</n-button>
          <n-button @click="showAddCourseModal = false">取消</n-button>
        </div>
      </template>
    </n-modal>
  </div>
</template>

<script lang="ts" setup>
import { ref } from 'vue';
import { NButton, NButtonGroup, NIcon, NModal, useNotification } from 'naive-ui';

// 模拟课程数据结构
const coursesData = [
  { year: '2022', courses: ['Web 服务器开发', '大学英语', '人工智能', '网络安全', '云计算与大数据', '网络工程'] },
  { year: '2023', courses: ['Web 服务器开发', '大学英语', '人工智能', '网络安全', '云计算与大数据', '网络工程'] },
  { year: '2024', courses: ['Web 服务器开发', '大学英语', '人工智能', '网络安全', '云计算与大数据', '网络工程'] },
  { year: '2025', courses: ['Web 服务器开发', '大学英语', '人工智能', '网络安全', '云计算与大数据', '网络工程'] },
];

// 筛选后的课程数据
const filteredCourses = ref(coursesData);

// 编辑模式状态
const editMode = ref({});

// 筛选课程函数
const filterCourses = (filter) => {
  if (filter === 'all') {
    filteredCourses.value = coursesData;
  } else {
    filteredCourses.value = coursesData.filter(group => group.year === filter);
  }
};

// 使用通知
const notification = useNotification();

// 切换编辑模式
const toggleEditMode = (year) => {
  if (!editMode.value[year]) {
    editMode.value[year] = false;
  }
  editMode.value[year] = !editMode.value[year];

  if (editMode.value[year]) {
    notification.info({
      title: '编辑提示',
      content: '点击×号删除，双击编辑'
    });
  }
};

// 移除课程
const removeCourse = (year, courseIndex) => {
  const yearGroup = filteredCourses.value.find(group => group.year === year);
  if (yearGroup) {
    yearGroup.courses.splice(courseIndex, 1);
  }
};

// 编辑课程
const editCourse = (year, courseIndex, isEditMode) => {
  if (isEditMode) {
    const yearGroup = filteredCourses.value.find(group => group.year === year);
    if (yearGroup) {
      const newCourseName = prompt('请输入新的课程名称', yearGroup.courses[courseIndex]);
      if (newCourseName) {
        yearGroup.courses[courseIndex] = newCourseName;
      }
    }
  }
};

// 添加课程相关
const showAddCourseModal = ref(false);
const newCourseName = ref('');
const currentYear = ref('');

const addCourseToYear = (year) => {
  if (newCourseName.value) {
    const yearGroup = filteredCourses.value.find(group => group.year === year);
    if (yearGroup) {
      yearGroup.courses.push(newCourseName.value);
    }
    newCourseName.value = '';
    showAddCourseModal.value = false;
  }
};

// 保存数据函数
const saveData = () => {
  // 这里可以添加实际的保存逻辑，比如发送到服务器
  console.log('保存的数据:', filteredCourses.value);
  notification.success({
    title: '保存成功',
    content: '数据已成功保存'
  });
};

const bodyStyle = {
  width: '600px'
};
const segmented = {
  content: 'soft',
  footer: 'soft'
} as const;
</script>

<style lang="less" scoped>
.year-container {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
  margin-top: 20px;
  position: relative; /* 新增，用于定位保存按钮 */
}

.year-box {
  display: flex;
  flex-direction: column;
  width: 500px;
  margin: 10px 190px 10px 10px;
}

.year-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.course-list {
  border: 1px solid #ccc;
  border-radius: 5px;
  padding: 10px;
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
}

.course-item {
  padding: 5px;
  border: 1px solid #ddd;
  border-radius: 3px;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
  position: relative;
  /* 添加以下样式确保删除图标不被遮挡 */
  overflow: visible; 
}

.delete-icon {
  position: absolute;
  top: -8px;
  right: -8px;
  cursor: pointer;
  color: red;
  font-size: 16px; /* 可以调整图标的大小 */
  z-index: 1; /* 确保图标显示在其他元素之上 */
}

/* 去掉编辑按钮的边框 */
.n-button--info[plain] {
  border: none;
  box-shadow: none;
  color: #1989fa;
  padding: 0;
}
.modal-footer {
  display: flex;
  justify-content: space-between;
  width: 100%;
}

.cancel-button {
  margin-left: 0;
}

.add-button {
  margin-right: 0;
}

/* 设置输入框的宽度 */
.course-input {
  width: 100%;
  box-sizing: border-box;
}

/* 保存按钮样式 */
.save-button {
  position: absolute;
  bottom: 10px;
  right: 10px;
}
</style>