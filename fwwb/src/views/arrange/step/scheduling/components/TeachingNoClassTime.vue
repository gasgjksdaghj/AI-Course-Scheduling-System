<template>
  <div class="class-non-teaching-time">
    <div class="header">
      <h2>教学班不排课时间</h2>
      <div class="filter-and-search">
        <n-space>
          <div class="filter-box selected">选中</div>
          <div class="filter-box unselected">未选中</div>
          <div class="filter-box set">已设置</div>
          <n-input placeholder="输入教学班名称搜索" style="width: 200px;" v-model:value="searchQuery"></n-input>
        </n-space>
      </div>
      <div class="course-categories">
        <n-space>
          <n-button type="primary" size="small" @click="toggleSelectAllCourses">全选</n-button>
          <n-button
            v-for="course in Object.keys(courseClassMap)"
            :key="course"
            :type="selectedCourses.includes(course)? 'primary' : 'default'"
            size="small"
            @click="toggleCourseSelection(course)"
          >
            {{ course }}
          </n-button>
        </n-space>
      </div>
    </div>
    <div class="class-list">
      <n-space wrap>
        <n-button type="primary" size="small" @click="toggleSelectAllClasses">全选</n-button>
        <n-button
          v-for="classItem in filteredClasses"
          :key="classItem"
          :type="getClassButtonType(classItem)"
          size="small"
          @click="toggleClassSelection(classItem)"
          :class="{ 'set-class': setClasses.includes(classItem) }"
        >
          {{ classItem }}
        </n-button>
      </n-space>
    </div>
    <div class="schedule-settings">
      <div class="schedule-header">
        <n-table :bordered="false" :single-line="false" style="width: 100%;">
          <thead>
            <tr>
              <th>课次/周次</th>
              <th v-for="day in dayList" :key="day">{{ day }}</th>
            </tr>
          </thead>
        </n-table>
      </div>
      <div class="schedule-body">
        <n-table :bordered="false" :single-line="false" style="width: 100%;">
          <tbody>
            <tr v-for="(period, periodIndex) in periodList" :key="periodIndex">
              <td>{{ period }}</td>
              <td v-for="day in dayList" :key="day">
                <n-checkbox
                  :checked="isCellSelected(periodIndex, day)"
                  @update:checked="(checked) => toggleCellSelection(periodIndex, day, checked)"
                />
              </td>
            </tr>
          </tbody>
        </n-table>
      </div>
    </div>
    <div style="text-align: right; margin-top: 16px;">
      <n-button type="primary" size="small" @click="saveSettings">保存</n-button>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref, computed } from 'vue';
import { NButton, NInput, NTable, NSpace, NCheckbox, useMessage } from 'naive-ui';

const message = useMessage();

// 教学班列表
const classList = [
  'Python#计算机2023级01班', 'Python#计算机2023级02班', 'Java#计算机2023级01班', 'Java#计算机2023级02班',
  '数据结构#计算机2023级01班', '数据结构#计算机2023级02班', '操作系统#计算机2023级01班', '操作系统#计算机2023级02班',
  '计算机网络#计算机2023级01班', '计算机网络#计算机2023级02班', '数据库原理#计算机2023级01班', '数据库原理#计算机2023级02班',
  '软件工程#计算机2023级01班', '软件工程#计算机2023级02班', '人工智能#计算机2023级01班', '人工智能#计算机2023级02班'
];

// 星期列表
const dayList = ['星期一', '星期二', '星期三', '星期四', '星期五', '星期六', '星期日'];

// 课次列表
const periodList = [
  '第1节 08:00 - 08:45', '第2节 08:55 - 09:40', '第3节 09:50 - 10:35', '第4节 10:55 - 11:40',
  '第5节 11:50 - 12:35', '第6节 14:00 - 14:45', '第7节 14:55 - 15:40', '第8节 16:00 - 16:45',
  '第9节 16:55 - 17:40', '第10节 18:00 - 18:45', '第11节 19:00 - 19:45', '第12节 20:00 - 20:45'
];

// 模拟从后端获取的课程和对应的教学班数据
const courseClassMap = ref<Record<string, string[]>>({
  'Python': ['Python#计算机2023级01班', 'Python#计算机2023级02班'],
  'Java': ['Java#计算机2023级01班', 'Java#计算机2023级02班'],
  '数据结构': ['数据结构#计算机2023级01班', '数据结构#计算机2023级02班'],
  '操作系统': ['操作系统#计算机2023级01班', '操作系统#计算机2023级02班'],
  '计算机网络': ['计算机网络#计算机2023级01班', '计算机网络#计算机2023级02班'],
  '数据库原理': ['数据库原理#计算机2023级01班', '数据库原理#计算机2023级02班'],
  '软件工程': ['软件工程#计算机2023级01班', '软件工程#计算机2023级02班'],
  '人工智能': ['人工智能#计算机2023级01班', '人工智能#计算机2023级02班']
});

// 选中的课程列表
const selectedCourses = ref<string[]>([]);

// 选中的教学班列表
const selectedClasses = ref<string[]>([]);

// 已设置的教学班列表（有变色的数据格）
const setClasses = ref<string[]>([]);

// 表格中选中的数据格
const selectedCells = ref<Record<string, boolean>>({});

// 搜索查询
const searchQuery = ref('');

// 根据选中的课程动态显示教学班列表
const filteredClasses = computed(() => {
  let classes: string[] = [];
  if (selectedCourses.value.length > 0) {
    selectedCourses.value.forEach(course => {
      classes = [...new Set([...classes, ...courseClassMap.value[course]])];
    });
  } else {
    classes = classList;
  }
  return classes.filter(classItem =>
    classItem.toLowerCase().includes(searchQuery.value.toLowerCase())
  );
});

// 获取教学班按钮的样式
const getClassButtonType = (classItem: string) => {
  if (selectedClasses.value.includes(classItem)) {
    return 'primary'; // 选中
  } else {
    return 'default'; // 未选中
  }
};

// 判断某个格子是否被选中
const isCellSelected = (periodIndex: number, day: string) => {
  return selectedClasses.value.some(classItem => selectedCells.value[`${periodIndex}-${day}-${classItem}`]);
};

// 切换格子选中状态
const toggleCellSelection = (periodIndex: number, day: string, checked: boolean) => {
  selectedClasses.value.forEach(classItem => {
    const key = `${periodIndex}-${day}-${classItem}`;
    if (checked) {
      selectedCells.value[key] = true;
      if (!setClasses.value.includes(classItem)) {
        setClasses.value.push(classItem);
      }
    } else {
      delete selectedCells.value[key];
      if (!Object.keys(selectedCells.value).some(k => k.includes(classItem))) {
        setClasses.value = setClasses.value.filter(c => c!== classItem);
      }
    }
  });
};

// 切换课程选中状态
const toggleCourseSelection = (course: string) => {
  if (selectedCourses.value.includes(course)) {
    selectedCourses.value = selectedCourses.value.filter(c => c!== course);
  } else {
    selectedCourses.value.push(course);
  }
};

// 全选/取消全选课程
const toggleSelectAllCourses = () => {
  if (selectedCourses.value.length === Object.keys(courseClassMap.value).length) {
    selectedCourses.value = [];
  } else {
    selectedCourses.value = Object.keys(courseClassMap.value);
  }
};

// 切换教学班选中状态
const toggleClassSelection = (classItem: string) => {
  if (selectedClasses.value.includes(classItem)) {
    selectedClasses.value = selectedClasses.value.filter(c => c!== classItem);
  } else {
    selectedClasses.value.push(classItem);
  }
};

// 全选/取消全选教学班
const toggleSelectAllClasses = () => {
  if (selectedClasses.value.length === filteredClasses.value.length) {
    selectedClasses.value = [];
  } else {
    selectedClasses.value = [...filteredClasses.value];
  }
};

// 保存设置的方法
const saveSettings = () => {
  console.log('已配置的教学班打钩信息：');
  for (const key in selectedCells.value) {
    if (selectedCells.value[key]) {
      const [periodIndex, day, classItem] = key.split('-');
      console.log(`教学班: ${classItem}, 课次: ${periodList[parseInt(periodIndex)]}, 星期: ${day}`);
    }
  }
  message.success('保存成功');
};
</script>

<style lang="less" scoped>
.class-non-teaching-time {
  padding: 16px;
}

.header {
  margin-bottom: 16px;
}

.filter-and-search {
  margin-bottom: 16px;
}

.filter-box {
  padding: 8px 16px;
  border-radius: 4px;
  font-size: 14px;
  font-weight: bold;
  &.selected {
    background-color: #3875ef;
    color: white;
  }
  &.unselected {
    background-color: #e6f7ff;
    color: #333;
  }
  &.set {
    border: 2px solid #ffe58f;
    color: #333;
  }
}

.course-categories {
  margin-bottom: 16px;
}

.class-list {
  margin-bottom: 16px;
}

.schedule-settings {
  border: 1px solid #e4e7ed;
  border-radius: 4px;
}

.schedule-header {
  background-color: #f4f5f7;
}

.n-table {
  table-layout: fixed; /* 固定表格布局 */
  width: 100%; /* 确保表格宽度占满父容器 */
  border-collapse: collapse; /* 合并边框 */
}

.n-table th,
.n-table td {
  min-width: 100px; /* 设置最小宽度 */
  max-width: 200px; /* 设置最大宽度 */
  word-break: break-word; /* 在单词内部断行 */
  overflow-wrap: break-word; /* 防止内容溢出 */
  white-space: normal; /* 允许内容自动换行 */
  text-align: center; /* 水平居中对齐 */
  vertical-align: middle; /* 垂直居中对齐 */
  border: 1px solid #e4e7ed; /* 统一边框样式 */
}

.n-button {
  margin-right: 8px;
  margin-bottom: 8px;

  &.set-class {
    border: 2px solid #ffe58f;
  }
}
</style>