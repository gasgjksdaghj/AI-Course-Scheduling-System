<template>
  <div class="teacher-non-teaching-time">
    <div class="header">
      <h2>教师不排课时间</h2>
      <div class="filter-and-search">
        <n-space>
          <div class="filter-box selected">选中</div>
          <div class="filter-box unselected">未选中</div>
          <div class="filter-box set">已设置</div>
          <n-input placeholder="输入教师姓名搜索" style="width: 200px;" v-model:value="searchQuery"></n-input>
        </n-space>
      </div>
      <div class="course-categories">
        <n-space>
          <n-button type="primary" size="small" @click="toggleSelectAllCourses">全选</n-button>
          <n-button
            v-for="course in Object.keys(courseTeacherMap)"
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
    <div class="teacher-list">
      <n-space wrap>
        <n-button type="primary" size="small" @click="toggleSelectAllTeachers">全选</n-button>
        <n-button
          v-for="teacher in filteredTeachers"
          :key="teacher"
          :type="getTeacherButtonType(teacher)"
          size="small"
          @click="toggleTeacherSelection(teacher)"
          :class="{ 'set-teacher': setTeachers.includes(teacher) }"
        >
          {{ teacher }}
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

// 教师列表
const teacherList = [
  '王晓明', '李海燕', '张建国', '刘雅思', '陈志强', '赵美玲', '孙文婷', '周雪梅', '吴俊杰', '郑翠华',
  '黄建华', '马云飞', '朱婷婷', '徐国强', '杨雪琴', '林志远', '胡晓芳', '高明英', '董文静', '曾庆华'
];

// 星期列表
const dayList = ['星期一', '星期二', '星期三', '星期四', '星期五', '星期六', '星期日'];

// 课次列表
const periodList = [
  '第1节 08:00 - 08:45', '第2节 08:55 - 09:40', '第3节 09:50 - 10:35', '第4节 10:55 - 11:40',
  '第5节 11:50 - 12:35', '第6节 14:00 - 14:45', '第7节 14:55 - 15:40', '第8节 16:00 - 16:45',
  '第9节 16:55 - 17:40', '第10节 18:00 - 18:45', '第11节 19:00 - 19:45', '第12节 20:00 - 20:45'
];

// 模拟从后端获取的课程和对应的教师数据
const courseTeacherMap = ref<Record<string, string[]>>({
  '计算机科学与技术': ['王晓明', '李海燕'],
  '数学': ['张建国', '刘雅思'],
  '语言程序设计': ['陈志强', '赵美玲'],
  '数据结构': ['孙文婷', '周雪梅'],
  'Java程序设计': ['吴俊杰', '郑翠华'],
  'Python编程': ['黄建华', '马云飞'],
  '操作系统': ['朱婷婷', '徐国强'],
  '计算机网络': ['杨雪琴', '林志远'],
  '数据库原理': ['胡晓芳', '高明英'],
  '软件工程': ['董文静', '曾庆华'],
  '人工智能': ['王晓明', '张建国']
});

// 选中的课程列表
const selectedCourses = ref<string[]>([]);

// 选中的教师列表
const selectedTeachers = ref<string[]>([]);

// 已设置的教师列表（有变色的数据格）
const setTeachers = ref<string[]>([]);

// 表格中选中的数据格
const selectedCells = ref<Record<string, boolean>>({});

// 搜索查询
const searchQuery = ref('');

// 根据选中的课程动态显示教师列表
const filteredTeachers = computed(() => {
  let teachers: string[] = [];
  if (selectedCourses.value.length > 0) {
    selectedCourses.value.forEach(course => {
      teachers = [...new Set([...teachers, ...courseTeacherMap.value[course]])];
    });
  } else {
    teachers = teacherList;
  }
  return teachers.filter(teacher =>
    teacher.toLowerCase().includes(searchQuery.value.toLowerCase())
  );
});

// 获取教师按钮的样式
const getTeacherButtonType = (teacher: string) => {
  if (selectedTeachers.value.includes(teacher)) {
    return 'primary'; // 选中
  } else {
    return 'default'; // 未选中
  }
};

// 判断某个格子是否被选中
const isCellSelected = (periodIndex: number, day: string) => {
  return selectedTeachers.value.some(teacher => selectedCells.value[`${periodIndex}-${day}-${teacher}`]);
};

// 切换格子选中状态
const toggleCellSelection = (periodIndex: number, day: string, checked: boolean) => {
  selectedTeachers.value.forEach(teacher => {
    const key = `${periodIndex}-${day}-${teacher}`;
    if (checked) {
      selectedCells.value[key] = true;
      if (!setTeachers.value.includes(teacher)) {
        setTeachers.value.push(teacher);
      }
    } else {
      delete selectedCells.value[key];
      if (!Object.keys(selectedCells.value).some(k => k.includes(teacher))) {
        setTeachers.value = setTeachers.value.filter(t => t!== teacher);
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
  if (selectedCourses.value.length === Object.keys(courseTeacherMap.value).length) {
    selectedCourses.value = [];
  } else {
    selectedCourses.value = Object.keys(courseTeacherMap.value);
  }
};

// 切换教师选中状态
const toggleTeacherSelection = (teacher: string) => {
  if (selectedTeachers.value.includes(teacher)) {
    selectedTeachers.value = selectedTeachers.value.filter(t => t!== teacher);
  } else {
    selectedTeachers.value.push(teacher);
  }
};

// 全选/取消全选教师
const toggleSelectAllTeachers = () => {
  if (selectedTeachers.value.length === filteredTeachers.value.length) {
    selectedTeachers.value = [];
  } else {
    selectedTeachers.value = [...filteredTeachers.value];
  }
};

// 保存设置的方法
const saveSettings = () => {
  console.log('已配置的教师打钩信息：');
  for (const key in selectedCells.value) {
    if (selectedCells.value[key]) {
      const [periodIndex, day, teacher] = key.split('-');
      console.log(`教师: ${teacher}, 课次: ${periodList[parseInt(periodIndex)]}, 星期: ${day}`);
    }
  }
  message.success('保存成功');
};
</script>

<style lang="less" scoped>
.teacher-non-teaching-time {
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

.teacher-list {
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

  &.set-teacher {
    border: 2px solid #ffe58f;
  }
}
</style>