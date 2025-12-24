<template>
  <n-layout>
    <n-layout-header class="header">
      <!-- Header content -->
    </n-layout-header>
    <n-layout-content class="content">
      <div class="layout-container">
        <div class="filter-and-table-container">
          <div class="left-sidebar">
            <div class="filter-section" style="position: relative;">
              <h3>筛选条件</h3>
              <n-button
                :type="currentFilter === 'class'? 'primary' : 'default'"
                @click="currentFilter = 'class'"
              >
                教学班
              </n-button>
              <n-button
                :type="currentFilter === 'teacher'? 'primary' : 'default'"
                @click="currentFilter = 'teacher'"
              >
                教师
              </n-button>
              <n-button
                size="small"
                style="position: absolute; top: 25px; right: 16px;"
                @click="resetShuttle"
              >
                重置
              </n-button>
            </div>

            <!-- 教学班筛选 -->
            <div v-if="currentFilter === 'class'" class="filter-section">
              <n-tabs type="line" animated>
                <!-- 按科目筛选 -->
                <n-tab-pane name="subject" tab="按科目筛选">
                  <n-select
                    v-model:value="selectedSubject"
                    :options="subjectOptions"
                    placeholder="请选择科目"
                    @update:value="handleSubjectChange"
                  />
                  <n-select
                    v-model:value="selectedGrade"
                    :options="gradeOptions"
                    placeholder="请选择年级"
                    @update:value="handleGradeChange"
                  />
                  <n-transfer
                    v-model:value="selectedClassTeachers"
                    :options="classTeacherOptions"
                    source-filterable
                    :render-source-list="renderClassTeacherList"
                  />
                </n-tab-pane>

                <!-- 按年级筛选 -->
                <n-tab-pane name="grade" tab="按年级筛选">
                  <n-select
                    v-model:value="selectedGrade"
                    :options="gradeOptions"
                    placeholder="请选择年级"
                    @update:value="handleGradeChange"
                  />
                  <n-select
                    v-model:value="selectedSubject"
                    :options="subjectOptions"
                    placeholder="请选择科目"
                    @update:value="handleSubjectChange"
                  />
                  <n-transfer
                    v-model:value="selectedClassTeachers"
                    :options="classTeacherOptions"
                    source-filterable
                    :render-source-list="renderClassTeacherList"
                  />
                </n-tab-pane>
              </n-tabs>
            </div>

            <!-- 教师筛选 -->
            <div v-if="currentFilter === 'teacher'" class="filter-section">
              <h3>教师筛选</h3>
              <n-select
                v-model:value="selectedSubject"
                :options="subjectOptions"
                placeholder="请选择科目"
                @update:value="handleSubjectChange"
              />
              <n-transfer
                v-model:value="selectedClassTeachers"
                :options="teacherOptions"
                source-filterable
                :render-source-list="renderTeacherList"
              />
            </div>
          </div>

          <div class="schedule-table-wrapper">
            <div class="schedule-buttons">
              <n-button
                :type="arrangeOption === 'must'? 'primary' : 'default'"
                @click="handleMustArrange"
                :disabled="!!arrangeOption"
              >
                一定排
              </n-button>
              <n-button
                :type="arrangeOption === 'not'? 'primary' : 'default'"
                @click="handleNotArrange"
                :disabled="!!arrangeOption"
              >
                不排
              </n-button>
              <n-button
                :type="arrangeOption === 'try'? 'primary' : 'default'"
                @click="handleTryArrange"
                :disabled="!!arrangeOption"
              >
                尽量排
              </n-button>
              <n-button @click="handleSave" :disabled="!canSave">保存</n-button>
              <n-button @click="handlePartialReset">重置</n-button>
            </div>
            <!-- 排课表格 -->
            <div class="schedule-table">
              <table class="schedule">
                <thead>
                  <tr>
                    <th>课次/周次</th>
                    <th v-for="day in dayList" :key="day">{{ day }}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(period, periodIndex) in periodList" :key="periodIndex">
                    <td>{{ period }}</td>
                    <td v-for="day in dayList" :key="day">
                      <n-checkbox
                        :checked="isCellChecked(periodIndex, day)"
                        @update:checked="(checked) => toggleCellCheck(periodIndex, day, checked)"
                        :disabled="!arrangeOption"
                      />
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <!-- 已设置内容 -->
        <div class="right-sidebar">
          <div class="set-content">
            <div style="display: flex; justify-content: space-between; align-items: center;">
              <h3>已设置内容</h3>
              <n-button @click="saveSetContents">保存已设置内容</n-button>
            </div>
            <table class="set-content-table">
              <thead>
                <tr>
                  <th>课次</th>
                  <th>星期</th>
                  <th>科目</th>
                  <th>年级</th>
                  <th>班级</th>
                  <th>教师</th>
                  <th>排课选项</th>
                  <th>操作</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="item in paginatedSetContents" :key="item.id">
                  <td>{{ item.period }}</td>
                  <td>{{ item.day }}</td>
                  <td>{{ item.subject }}</td>
                  <td>{{ item.grade }}</td>
                  <td>{{ item.classInfo }}</td>
                  <td>{{ item.teacher }}</td>
                  <td>{{ item.arrangeOptionText }}</td>
                  <td>
                    <n-button size="small" @click="handleDelete(item.id)">删除</n-button>
                  </td>
                </tr>
              </tbody>
            </table>
            <n-space justify="space-between" align="center" style="margin-top: 16px;">
              <div>共 {{ setContents.length }} 条</div>
              <n-pagination
                v-model:page="currentPage"
                :page-count="Math.ceil(setContents.length / pageSize)"
                @update:page="handlePageChange"
              />
            </n-space>
          </div>
        </div>
      </div>
    </n-layout-content>
  </n-layout>
</template>

<script lang="ts" setup>
import { ref, computed, h } from 'vue';
import {
  NLayout,
  NLayoutHeader,
  NLayoutContent,
  NButton,
  NSelect,
  NCheckbox,
  NTransfer,
  NTabs,
  NTabPane,
  NTree,
  NPagination,
  NSpace,
} from 'naive-ui';

const currentPage = ref(1);
const pageSize = 10; // 每页显示10条

// 星期列表
const dayList = ['星期一', '星期二', '星期三', '星期四', '星期五', '星期六', '星期日'];

const paginatedSetContents = computed(() => {
  const start = (currentPage.value - 1) * pageSize;
  const end = start + pageSize;
  return setContents.value.slice(start, end);
});

// 处理分页变化
const handlePageChange = (page: number) => {
  currentPage.value = page;
};

// 课次列表
const periodList = [
  '第1节 08:00 - 08:45',
  '第2节 08:55 - 09:40',
  '第3节 09:50 - 10:35',
  '第4节 10:55 - 11:40',
  '第5节 11:50 - 12:35',
  '第6节 14:00 - 14:45',
  '第7节 14:55 - 15:40',
  '第8节 16:00 - 16:45',
  '第9节 16:55 - 17:40',
  '第10节 18:00 - 18:45',
  '第11节 19:00 - 19:45',
  '第12节 20:00 - 20:45'
];

// 科目选项
const subjectOptions = ref([
  { label: '数学', value: '数学' },
  { label: '英语', value: '英语' },
  { label: '计算机科学', value: '计算机科学' }
]);

// 年级选项
const gradeOptions = ref([
  { label: '2023级', value: '2023级' },
  { label: '2024级', value: '2024级' }
]);

// 教师选项
const teacherOptions = ref([
  { label: '教师1', value: 'teacher1' },
  { label: '教师2', value: 'teacher2' }
]);

// 班级和老师对应关系
const classTeacherData = ref([
  { subject: '数学', grade: '2023级', class: '班级1', teacher: '教师1' },
  { subject: '数学', grade: '2023级', class: '班级2', teacher: '教师2' },
  { subject: '英语', grade: '2024级', class: '班级1', teacher: '教师1' },
  { subject: '英语', grade: '2024级', class: '班级2', teacher: '教师2' },
]);

// 当前选中的筛选条件
const currentFilter = ref('class');

// 已设置内容
const setContents = ref([
  {
    id: 1,
    period: '第1节 08:00 - 08:45',
    day: '星期一',
    subject: '英语',
    grade: '2024级',
    classInfo: '班级1',
    teacher: '教师1',
    arrangeOptionText: '尽量排'
  }
]);

// 排课表选中状态
const cellChecks = ref({});

// 判断单元格是否被选中
const isCellChecked = (periodIndex: number, day: string): boolean => {
  return cellChecks.value[`${periodIndex}-${day}`] || false;
};

// 切换单元格选中状态
const toggleCellCheck = (periodIndex: number, day: string, checked: boolean) => {
  if (arrangeOption.value) {
    cellChecks.value[`${periodIndex}-${day}`] = checked;
  }
};

// 当前选中的科目
const selectedSubject = ref('');
// 当前选中的年级
const selectedGrade = ref('');
// 当前选中的班级和老师
const selectedClassTeachers = ref([]);

// 根据科目和年级筛选班级和老师
const classTeacherOptions = computed(() => {
  return classTeacherData.value
    .filter(item => item.subject === selectedSubject.value && item.grade === selectedGrade.value)
    .map(item => ({
      label: `${item.class} - ${item.teacher}`,
      value: `${item.subject}#${item.class}#${item.teacher}`
    }));
});

// 处理科目选择
const handleSubjectChange = (value: string) => {
  selectedSubject.value = value;
  selectedClassTeachers.value = []; // 清空已选
};

// 处理年级选择
const handleGradeChange = (value: string) => {
  selectedGrade.value = value;
  selectedClassTeachers.value = []; // 清空已选
};

// 自定义班级和老师穿梭框渲染
const renderClassTeacherList = ({ onCheck, pattern }) => {
  return h(NTree, {
    style: 'margin: 0 4px;',
    keyField: 'value',
    checkable: true,
    selectable: false,
    blockLine: true,
    checkOnClick: true,
    data: classTeacherOptions.value,
    pattern,
    checkedKeys: selectedClassTeachers.value,
    onUpdateCheckedKeys: (checkedKeys: Array<string | number>) => {
      onCheck(checkedKeys);
    }
  });
};

// 自定义教师穿梭框渲染
const renderTeacherList = ({ onCheck, pattern }) => {
  return h(NTree, {
    style: 'margin: 0 4px;',
    keyField: 'value',
    checkable: true,
    selectable: false,
    blockLine: true,
    checkOnClick: true,
    data: teacherOptions.value,
    pattern,
    checkedKeys: selectedClassTeachers.value,
    onUpdateCheckedKeys: (checkedKeys: Array<string | number>) => {
      onCheck(checkedKeys);
    }
  });
};

// 排课选项
const arrangeOption = ref('');

// 一定排按钮点击处理函数
const handleMustArrange = () => {
  arrangeOption.value = 'must';
};

// 不排按钮点击处理函数
const handleNotArrange = () => {
  arrangeOption.value = 'not';
};

// 尽量排按钮点击处理函数
const handleTryArrange = () => {
  arrangeOption.value = 'try';
};

// 保存按钮是否可点击的计算属性
const canSave = computed(() => {
  const hasShuttleContent = selectedClassTeachers.value.length > 0;
  const hasTableSelection = Object.values(cellChecks.value).some(Boolean);
  return hasShuttleContent && hasTableSelection;
});

// 保存按钮点击处理函数
const handleSave = () => {
  console.log('保存按钮被点击');
  const optionText = {
    must: '一定排',
    not: '不排',
    try: '尽量排'
  }[arrangeOption.value] || '未知排课选项'; // 添加默认值

  for (const key in cellChecks.value) {
    if (cellChecks.value[key]) {
      const [periodIndex, day] = key.split('-');
      const period = periodList[Number(periodIndex)];
      for (const selected of selectedClassTeachers.value) {
        // 类型断言，确保 selected 是字符串类型
        const selectedStr = selected as string; 
        const [subject, classInfo, teacher] = selectedStr.split('#');
        const newId = setContents.value.length + 1;
        setContents.value.push({
          id: newId,
          period,
          day,
          subject,
          grade: selectedGrade.value,
          classInfo,
          teacher,
          arrangeOptionText: optionText
        });
      }
    }
  }
};

// 重置穿梭框
const resetShuttle = () => {
  selectedClassTeachers.value = [];
  selectedSubject.value = '';
  selectedGrade.value = '';
};

// 部分重置（不重置穿梭框）
const handlePartialReset = () => {
  console.log('重置（不重置穿梭框）按钮被点击');
  cellChecks.value = {};
  arrangeOption.value = '';
};

// 删除已设置内容项的处理函数
const handleDelete = (id: number) => {
  setContents.value = setContents.value.filter(item => item.id !== id);
};

// 保存已设置内容的函数
const saveSetContents = () => {
  console.log('保存已设置内容按钮被点击');
  // 这里可以添加具体的保存逻辑，比如发送数据到后端
};
</script>
<style>
/* 布局内容区域样式 */
.n-layout-content.content {
  padding: 16px;
  margin-top: 16px;
}

/* 整体布局容器样式 */
.layout-container {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

/* 筛选与表格容器样式 */
.filter-and-table-container {
  display: flex;
  gap: 16px;
}

/* 左侧边栏样式 */
.left-sidebar {
  width: 30%;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  padding: 16px;
  position: relative;
}

/* 筛选部分样式 */
.filter-section {
  margin-bottom: 16px;
}

/* 筛选条件区域内按钮样式 */
.filter-section n-button {
  margin-right: 8px;
}

/* 排课表格包装器样式 */
.schedule-table-wrapper {
  flex: 1;
}

/* 排课按钮区域样式 */
.schedule-buttons {
  display: flex;
  gap: 10px;
  margin-bottom: 10px;
}

/* 排课表格样式 */
.schedule-table {
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  overflow: hidden;
}

/* 排课表格具体样式 */
.schedule {
  width: 100%;
  border-collapse: collapse;
}

/* 排课表格表头和单元格样式 */
.schedule th,
.schedule td {
  border: 1px solid #e4e7ed;
  padding: 8px;
  text-align: center;
}

/* 右侧边栏样式 */
.right-sidebar {
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  padding: 16px;
}

/* 已设置内容区域样式 */
.set-content {
  margin-bottom: 16px;
}

/* 已设置内容表格样式 */
.set-content-table {
  width: 100%;
  border-collapse: collapse;
  margin-top: 16px;
}

/* 已设置内容表格表头样式 */
.set-content-table th {
  background-color: #f5f7fa;
  border: 1px solid #e4e7ed;
  padding: 12px 8px;
  text-align: left;
  font-weight: 600;
}

/* 已设置内容表格单元格样式 */
.set-content-table td {
  border: 1px solid #e4e7ed;
  padding: 10px 8px;
  text-align: left;
}

/* 已设置内容表格行悬停样式 */
.set-content-table tr:hover {
  background-color: #fafafa;
}

/* 设置内容项样式 */
.set-content-item {
  margin-bottom: 16px;
  display: flex;
  gap: 10px;
  align-items: center;
}

/* 设置内容项输入框样式 */
.set-content-item .n-input {
  height: 32px;
  padding: 4px 8px;
  box-sizing: border-box;
}

/* 设置内容项按钮样式 */
.set-content-item .n-button {
  height: 32px;
}

/* 设置内容表单项样式 */
.set-content .n-form-item {
  margin-bottom: 12px;
}

/* 设置内容表单项输入框样式 */
.set-content .n-form-item .n-input {
  border: 1px solid #d9d9d9;
  border-radius: 4px;
  transition: border-color 0.3s;
}

/* 设置内容表单项输入框悬停样式 */
.set-content .n-form-item .n-input:hover {
  border-color: #40a9ff;
}

/* 设置内容表单项输入框聚焦样式 */
.set-content .n-form-item .n-input:focus {
  border-color: #40a9ff;
  box-shadow: 0 0 0 2px rgba(24, 144, 255, 0.2);
  outline: none;
}

/* 分页区域样式 */
.n-space {
  margin-top: 16px;
}

/* 筛选区域右上角重置按钮样式 */
.filter-section n-button[style*="position: absolute"] {
  background-color: #f0f0f0;
  border: 1px solid #ccc;
  color: #333;
  transition: background-color 0.3s, border-color 0.3s;
}

/* 筛选区域右上角重置按钮悬停样式 */
.filter-section n-button[style*="position: absolute"]:hover {
  background-color: #e0e0e0;
  border-color: #bbb;
}
</style>