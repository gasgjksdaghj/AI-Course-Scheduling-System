<template>
  <n-layout>
    <n-layout-header class="header">
      <div class="button-group">
        <n-button type="primary" @click="handleAdd">新建</n-button>
        <n-button type="error" @click="handleDelete" style="margin-left: 5px;">删除</n-button>
      </div>
    </n-layout-header>
    <n-layout-content class="content">
      <n-tabs type="segment" animated v-model:value="activeGrade">
        <n-tab-pane
          v-for="(gradeInfo, index) in gradeAndCourseList"
          :key="index"
          :name="gradeInfo.grade"
          :tab="gradeInfo.grade"
        >
          <n-card>
            <n-tabs type="line" animated v-model:value="activeCourse">
              <n-tab-pane
                v-for="(course, courseIndex) in gradeInfo.courses"
                :key="courseIndex"
                :name="course.name"
                :tab="course.name"
              >
                <n-table :bordered="false" :single-line="false">
                  <thead>
                    <tr>
                      <th>
                        <n-checkbox
                          :checked="allChecked"
                          @update:checked="handleAllCheckedChange"
                        />
                      </th>
                      <th>序号</th>
                      <th>教学班</th>
                      <th>课时分</th>
                      <th>固定单双周上课设置</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="(classInfo, classIndex) in paginatedClasses" :key="classIndex">
                      <td>
                        <n-checkbox
                          :checked="classInfo.checked"
                          @update:checked="(checked) => handleCheckedChange(classInfo, checked)"
                        />
                      </td>
                      <td>{{ (currentPage - 1) * pageSize + classIndex + 1 }}</td>
                      <td>
                        <!-- 使用自定义方法更新拼接后的值 -->
                        <n-input
                          :value="getClassName(course, classInfo)"
                          @update:value="(value) => updateClassName(course, classInfo, value)"
                          placeholder="编辑班级"
                        />
                      </td>
                      <td>
                        <n-input-number v-model:value="classInfo.hours" :min="0" />
                      </td>
                      <td>
                        <n-radio-group v-model:value="classInfo.weekSetting">
                          <n-radio value="no">不设置</n-radio>
                          <n-radio value="single">单周</n-radio>
                          <n-radio value="double">双周</n-radio>
                        </n-radio-group>
                      </td>
                    </tr>
                  </tbody>
                </n-table>
                <div class="table-footer">
                  <div class="left">共{{ totalCount }} 条</div>
                  <div class="right">
                    <n-pagination
                      v-model:page="currentPage"
                      :page-count="Math.ceil(currentCourseClasses.length / pageSize)"
                      show-size-picker
                      :page-sizes="[10, 20, 30, 40]"
                      @update:page="handlePageChange"
                      @update:page-size="handlePageSizeChange"
                    />
                  </div>
                </div>
              </n-tab-pane>
            </n-tabs>
          </n-card>
        </n-tab-pane>
      </n-tabs>
    </n-layout-content>
    <n-layout-footer class="footer">
      <n-button type="primary" @click="handleSave" class="save-button">保存</n-button>
    </n-layout-footer>
  </n-layout>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import { NLayout, NLayoutHeader, NLayoutContent, NLayoutFooter, NTable, NTabs, NTabPane, NPagination, NButton, NInput, NInputNumber, NRadio, NRadioGroup, NCard, NCheckbox } from 'naive-ui';

// Common courses for all grades
const commonCourses = [
  'Web服务器开发',
  '大学英语',
  '人工智能',
  '网络安全',
  '云计算与大数据',
  '网络工程'
];

// Function to create default classes for a course
const createDefaultClasses = () => [
  { name: '1班', hours: 1, weekSetting: 'single', checked: false },
  { name: '2班', hours: 1, weekSetting: 'single', checked: false }
];

const gradeAndCourseList = ref([
  {
    grade: '2025级',
    courses: commonCourses.map(course => ({
      name: course,
      classes: createDefaultClasses()
    }))
  },
  {
    grade: '2024级',
    courses: commonCourses.map(course => ({
      name: course,
      classes: createDefaultClasses()
    }))
  },
  {
    grade: '2023级',
    courses: commonCourses.map(course => ({
      name: course,
      classes: createDefaultClasses()
    }))
  },
  {
    grade: '2022级',
    courses: commonCourses.map(course => ({
      name: course,
      classes: createDefaultClasses()
    }))
  }
]);

// Rest of the script remains the same
const activeGrade = ref(gradeAndCourseList.value[0].grade);
const activeCourse = ref(gradeAndCourseList.value[0].courses[0].name);
const currentPage = ref(1);
const pageSize = ref(10);

// 获取当前课程的班级数据
const currentCourseClasses = computed(() => {
  const gradeInfo = gradeAndCourseList.value.find(gradeInfo => gradeInfo.grade === activeGrade.value);
  if (!gradeInfo) return [];
  const course = gradeInfo.courses.find(course => course.name === activeCourse.value);
  return course? course.classes : [];
});

// 分页后的班级数据
const paginatedClasses = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value;
  const end = start + pageSize.value;
  return currentCourseClasses.value.slice(start, end);
});

// 总条数（当前课程的班级数量）
const totalCount = computed(() => currentCourseClasses.value.length);

const allChecked = ref(false);

// 全选/全不选
const handleAllCheckedChange = (checked: boolean) => {
  currentCourseClasses.value.forEach(classInfo => {
    classInfo.checked = checked;
  });
  allChecked.value = checked;
};

// 单选
const handleCheckedChange = (classInfo: { checked: boolean }, checked: boolean) => {
  classInfo.checked = checked;
  // 检查是否所有复选框都被选中
  allChecked.value = currentCourseClasses.value.every(classInfo => classInfo.checked);
};

// 分页切换
const handlePageChange = (page: number) => {
  currentPage.value = page;
};

// 切换每页条数
const handlePageSizeChange = (newPageSize: number) => {
  pageSize.value = newPageSize;
  currentPage.value = 1; // 切换页面大小后重置到第一页
};

// 删除选中项
const handleDelete = () => {
  const gradeInfo = gradeAndCourseList.value.find(gradeInfo => gradeInfo.grade === activeGrade.value);
  if (!gradeInfo) return;

  const course = gradeInfo.courses.find(course => course.name === activeCourse.value);
  if (!course) return;

  // 过滤掉选中的班级
  course.classes = course.classes.filter(classInfo => !classInfo.checked);
  allChecked.value = false; // 重置全选状态
};

// 新建项
const handleAdd = () => {
  const gradeInfo = gradeAndCourseList.value.find(gradeInfo => gradeInfo.grade === activeGrade.value);
  if (!gradeInfo) return;

  const course = gradeInfo.courses.find(course => course.name === activeCourse.value);
  if (!course) return;

  // 添加新班级，教学班为空
  course.classes.push({
    name: '',
    hours: 0,
    weekSetting: 'no',
    checked: false
  });

  // 重置分页
  currentPage.value = 1;
};

// 保存数据
const handleSave = () => {
  // 保存数据的逻辑
  console.log('保存数据', gradeAndCourseList.value);
};

// 获取拼接后的班级名称
const getClassName = (course: { name: string }, classInfo: { name: string }) => {
  return `${course.name}#${classInfo.name}`;
};

// 更新拼接后的班级名称
const updateClassName = (course: { name: string }, classInfo: { name: string }, value: string) => {
  const parts = value.split('#');
  if (parts.length === 2) {
    course.name = parts[0];
    classInfo.name = parts[1];
  }
};

watch(activeGrade, () => {
  const gradeInfo = gradeAndCourseList.value.find(grade => grade.grade === activeGrade.value);
  if (gradeInfo && gradeInfo.courses.length > 0) {
    activeCourse.value = gradeInfo.courses[0].name;
  }
});
</script>

<style scoped lang="less">
.header {
  padding: 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid #dcdfe6; /* 底部边框 */
}

.button-group {
  display: flex;
  align-items: center;
}

.content {
  padding: 16px;
  margin-top: 16px;
}

.footer {
  padding: 16px;
  display: flex;
  justify-content: flex-end;
  align-items: flex-end;
  border-top: 1px solid #dcdfe6; /* 顶部边框 */
}

.table-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 16px;
}

.left {
  float: left;
}

.right {
  float: right;
}

.save-button {
  margin-left: auto;
}

/* 修改为使用 :deep() 选择器 */
:deep(.n-table th),
:deep(.n-table td) {
  text-align: center;
}
</style>