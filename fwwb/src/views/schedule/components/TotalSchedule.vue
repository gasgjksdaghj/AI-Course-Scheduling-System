<template>
  <div>
    <n-card style="text-align: center; margin-bottom: 16px;">
            <div class="option-group" style="justify-content: center; display: flex; gap: 30px;">
                <div style="display: flex; align-items: center;">
                    <n-h5 style="display: flex; position: relative; top: 7px; margin-right: 10px;">学年：</n-h5>
                    <n-select
                        v-model:value="selectedAcademicYear"
                        :options="academicYearOptions"
                        style="width: 150px;"
                    />
                </div>
                <div style="display: flex; align-items: center;">
                    <n-h5 style="display: flex; position: relative; top: 7px; margin-right: 10px;">学期：</n-h5>
                    <n-select
                        v-model:value="selectedSemester"
                        :options="semesterOptions"
                        style="width: 150px;"
                    />
                </div>
            </div>
        </n-card>
    <n-space vertical>
      <n-card style="position: relative;">
        <!-- 导出按钮 -->
        <div style="position: absolute; top: 10px; right: 10px; display: flex; gap: 10px;">
                    <n-button type="success" @click="exportToExcel">导出为Excel</n-button>
                    <n-button type="error" @click="exportToPdf">导出为PDF</n-button>
                </div>
        <n-space vertical>
          <!-- 展现年级 -->
          <div class="option-group">
            <n-h5 style="display: flex; position: relative; top: 7px;">展现年级：</n-h5>
            <div class="button-container">
              <n-button
                v-for="grade in gradeOptions"
                :key="grade.value"
                :type="selectedGrade.includes(grade.value)? 'primary' : 'default'"
                @click="toggleGrade(grade.value)"
                class="custom-button"
              >
                {{ grade.label }}
              </n-button>
            </div>
          </div>
          <!-- 展现科目 -->
          <div class="option-group">
            <n-h5 style="display: flex; position: relative; top: 7px;">展现科目：</n-h5>
            <div class="button-container">
              <n-button
                v-for="subject in subjectOptions"
                :key="subject.value"
                :type="selectedSubject.includes(subject.value)? 'primary' : 'default'"
                @click="toggleSubject(subject.value)"
                class="custom-button"
              >
                {{ subject.label }}
              </n-button>
            </div>
          </div>
          <!-- 展现周次 -->
          <div class="option-group">
            <n-h5 style="display: flex; position: relative; top: 7px;">展现周次：</n-h5>
            <div class="button-container">
              <n-button
                v-for="week in weekOptions"
                :key="week.value"
                :type="selectedWeek === week.value? 'primary' : 'default'"
                @click="selectedWeek = week.value"
                class="custom-button"
              >
                {{ week.label }}
              </n-button>
            </div>
          </div>
          <!-- 班级查询 -->
          <div class="option-group">
            <n-h5 style="color: rgb(0, 128, 255); display: flex; position: relative; top: 7px;">班级查询：</n-h5>
            <n-input
              v-model:value="classQuery"
              placeholder="请输入班级名称"
              style="width: 200px;"
            />
          </div>
          <!-- 查询和重置按钮 -->
          <div class="query-reset-buttons">
            <n-button type="primary" @click="handleQuery">查询</n-button>
            <n-button @click="handleReset">重置</n-button>
          </div>
        </n-space>
      </n-card>
      <!-- 课表展示区域 -->
      <n-card>
        <table class="schedule-table">
          <thead>
            <tr>
              <th>班级</th>
              <th v-for="period in periodOptions" :key="period">{{ period }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(classItem, classIndex) in filteredClassData" :key="classIndex">
              <td>{{ classItem.name }}</td>
              <td v-for="(periodItem, periodIndex) in classItem.schedule[selectedWeek]" :key="periodIndex">
                <div v-if="periodItem.courseName">{{ periodItem.courseName }}{{ periodItem.classroom }}</div>
                <div v-else></div>
              </td>
            </tr>
          </tbody>
        </table>
      </n-card>
    </n-space>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { NCard, NSpace, NButton, NInput } from 'naive-ui';
import * as XLSX from 'xlsx';
import html2pdf from 'html2pdf.js';
const selectedAcademicYear = ref('2023-2024');
const selectedSemester = ref('fall');
const academicYearOptions = [
    { label: '2023-2024', value: '2023-2024' },
    { label: '2022-2023', value: '2022-2023' },
    { label: '2021-2022', value: '2021-2022' },
];

const semesterOptions = [
    { label: '秋季学期', value: 'fall' },
    { label: '春季学期', value: 'spring' },
];
const exportToPdf = () => {
    const element = document.querySelector('.schedule-table');
    if (element) {
        html2pdf()
            .from(element)
            .save('总课表.pdf');
    }
};
const selectedWeek = ref('monday');

// 展示年级选项
const gradeOptions = [
  { label: '全选', value: '全选' },
  { label: '2022级', value: '2022' },
  { label: '2023级', value: '2023' },
  { label: '2024级', value: '2024' },
  { label: '2025级', value: '2025' },
  
];

// 展示周次选项
const weekOptions = [
  { label: '星期一', value: 'monday' },
  { label: '星期二', value: 'tuesday' },
  { label: '星期三', value: 'wednesday' },
  { label: '星期四', value: 'thursday' },
  { label: '星期五', value: 'friday' },
  { label: '星期六', value: 'saturday' },
  { label: '星期日', value: 'sunday' },
];

// 展示科目选项
const subjectOptions = [
  { label: '全选', value: '全选' },
  { label: '文学', value: '文学' },
  { label: '医学', value: '医学' },
  { label: '数学', value: '数学' },
  { label: '高级', value: '高级' },
  { label: '电力', value: '电力' },
];

// 时间段选项
const periodOptions = [
  '上1', '上2', '上3', '上4', '上5', '下1', '下2', '下3' ,'下4','晚1' ,'晚2','晚3' ,
];

const classData = [
  {
    name: '计算机221班',
    schedule: {
      monday: [
        { courseName: '人工智能/刘小华', classroom: '西楼101' },
        { courseName: '人工智能/刘小华', classroom: '西楼101' },
        { courseName: '人工智能/刘小华', classroom: '西楼101' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '网络安全/张大力', classroom: '西楼102' },
        { courseName: '网络安全/张大力', classroom: '西楼102' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
      ],
      tuesday: [
        { courseName: '网络工程/王小杰', classroom: '南楼401' },
        { courseName: '网络工程/王小杰', classroom: '南楼401' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '网络工程/王小杰', classroom: '南楼401' },
        { courseName: '网络工程/王小杰', classroom: '南楼401' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
      ],
      wednesday: [
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: 'Web服务器开发/钱小丽', classroom: '东楼101' },
        { courseName: 'Web服务器开发/钱小丽', classroom: '东楼101' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: 'Web服务器开发/钱小丽', classroom: '东楼101' },
        { courseName: 'Web服务器开发/钱小丽', classroom: '东楼101' },
        { courseName: '', classroom: '' },
      ],
      thursday: [
      { courseName: '大学英语/刘小华', classroom: '北楼101' },
      { courseName: '大学英语/刘小华', classroom: '北楼101' },
      { courseName: '大学英语/刘小华', classroom: '北楼101' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
      ],
      friday: [
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '云计算与大数据/张大力', classroom: '东楼203' },
        { courseName: '云计算与大数据/张大力', classroom: '东楼203' },
        { courseName: '云计算与大数据/张大力', classroom: '东楼203' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
      ],
      saturday: [
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
      ],
      sunday: [
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
      ],
    },
  },
  {
    name: '计算机222班',
    schedule: {
      monday: [
        { courseName: '人工智能/刘小华', classroom: '西楼101' },
        { courseName: '人工智能/刘小华', classroom: '西楼101' },
        { courseName: '人工智能/刘小华', classroom: '西楼101' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '网络安全/张大力', classroom: '西楼102' },
        { courseName: '网络安全/张大力', classroom: '西楼102' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
      ],
      tuesday: [
        { courseName: '网络工程/王小杰', classroom: '南楼401' },
        { courseName: '网络工程/王小杰', classroom: '南楼401' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '网络工程/王小杰', classroom: '南楼401' },
        { courseName: '网络工程/王小杰', classroom: '南楼401' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
      ],
      wednesday: [
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: 'Web服务器开发/钱小丽', classroom: '东楼101' },
        { courseName: 'Web服务器开发/钱小丽', classroom: '东楼101' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: 'Web服务器开发/钱小丽', classroom: '东楼101' },
        { courseName: 'Web服务器开发/钱小丽', classroom: '东楼101' },
        { courseName: '', classroom: '' },
      ],
      thursday: [
      { courseName: '大学英语/刘小华', classroom: '北楼101' },
      { courseName: '大学英语/刘小华', classroom: '北楼101' },
      { courseName: '大学英语/刘小华', classroom: '北楼101' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
      ],
      friday: [
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '云计算与大数据/张大力', classroom: '东楼203' },
        { courseName: '云计算与大数据/张大力', classroom: '东楼203' },
        { courseName: '云计算与大数据/张大力', classroom: '东楼203' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
      ],
      saturday: [
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
      ],
      sunday: [
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
      ],
    },
  },
  {
    name: '计算机223班',
    schedule: {
      monday: [
        { courseName: '人工智能/刘小华', classroom: '西楼101' },
        { courseName: '人工智能/刘小华', classroom: '西楼101' },
        { courseName: '人工智能/刘小华', classroom: '西楼101' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '网络安全/张大力', classroom: '西楼102' },
        { courseName: '网络安全/张大力', classroom: '西楼102' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
      ],
      tuesday: [
        { courseName: '网络工程/王小杰', classroom: '南楼401' },
        { courseName: '网络工程/王小杰', classroom: '南楼401' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '网络工程/王小杰', classroom: '南楼401' },
        { courseName: '网络工程/王小杰', classroom: '南楼401' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
      ],
      wednesday: [
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: 'Web服务器开发/钱小丽', classroom: '东楼101' },
        { courseName: 'Web服务器开发/钱小丽', classroom: '东楼101' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: 'Web服务器开发/钱小丽', classroom: '东楼101' },
        { courseName: 'Web服务器开发/钱小丽', classroom: '东楼101' },
        { courseName: '', classroom: '' },
      ],
      thursday: [
      { courseName: '大学英语/刘小华', classroom: '北楼101' },
      { courseName: '大学英语/刘小华', classroom: '北楼101' },
      { courseName: '大学英语/刘小华', classroom: '北楼101' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
      ],
      friday: [
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '云计算与大数据/张大力', classroom: '东楼203' },
        { courseName: '云计算与大数据/张大力', classroom: '东楼203' },
        { courseName: '云计算与大数据/张大力', classroom: '东楼203' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
      ],
      saturday: [
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
      ],
      sunday: [
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
        { courseName: '', classroom: '' },
      ],
    },
  },
];
// 默认选中全选、全选、星期一
const selectedGrade = ref<string[]>(gradeOptions.filter(grade => grade.value !== '全选').map(grade => grade.value));
selectedGrade.value.push('全选');
const selectedSubject = ref<string[]>(subjectOptions.filter(subject => subject.value !== '全选').map(subject => subject.value));
selectedSubject.value.push('全选');
const classQuery = ref(''); // 班级查询输入框的值

const filteredClassData = ref(classData);

// 切换年级
const toggleGrade = (value: string) => {
  const nonAllGradeOptions = gradeOptions.filter(grade => grade.value !== '全选');
  if (value === '全选') {
    if (selectedGrade.value.includes('全选')) {
      selectedGrade.value = [];
    } else {
      selectedGrade.value = nonAllGradeOptions.map(grade => grade.value);
      selectedGrade.value.push('全选');
    }
  } else {
    const index = selectedGrade.value.indexOf(value);
    if (index > -1) {
      selectedGrade.value.splice(index, 1);
      if (selectedGrade.value.includes('全选')) {
        selectedGrade.value.splice(selectedGrade.value.indexOf('全选'), 1);
      }
    } else {
      selectedGrade.value.push(value);
      if (selectedGrade.value.length === nonAllGradeOptions.length) {
        selectedGrade.value.push('全选');
      }
    }
  }
};

// 切换科目
const toggleSubject = (value: string) => {
  const nonAllSubjectOptions = subjectOptions.filter(subject => subject.value !== '全选');
  if (value === '全选') {
    if (selectedSubject.value.includes('全选')) {
      selectedSubject.value = [];
    } else {
      selectedSubject.value = nonAllSubjectOptions.map(subject => subject.value);
      selectedSubject.value.push('全选');
    }
  } else {
    const index = selectedSubject.value.indexOf(value);
    if (index > -1) {
      selectedSubject.value.splice(index, 1);
      if (selectedSubject.value.includes('全选')) {
        selectedSubject.value.splice(selectedSubject.value.indexOf('全选'), 1);
      }
    } else {
      selectedSubject.value.push(value);
      if (selectedSubject.value.length === nonAllSubjectOptions.length) {
        selectedSubject.value.push('全选');
      }
    }
  }
};

// 查询按钮点击事件
const handleQuery = () => {
  console.log('查询条件：', {
    selectedGrade: selectedGrade.value,
    selectedSubject: selectedSubject.value,
    classQuery: classQuery.value,
  });

  filteredClassData.value = classData
    .filter((classItem) => {
      // 根据年级过滤
      const gradeMatch = selectedGrade.value.includes('全选') || selectedGrade.value.includes(classItem.name.slice(0, 4));
      // 根据班级查询过滤
      const classMatch = !classQuery.value || classItem.name.includes(classQuery.value);
      return gradeMatch && classMatch;
    })
    .map((classItem) => {
      // 根据科目过滤每个时间段的内容
      const filteredSchedule = classItem.schedule[selectedWeek.value].map((periodItem) => {
        if (selectedSubject.value.includes('全选') || selectedSubject.value.includes(periodItem.courseName)) {
          return periodItem;
        } else {
          return { courseName: '', classroom: '' }; // 如果不符合条件，返回空内容
        }
      });
      return {
        ...classItem,
        schedule: {
          ...classItem.schedule,
          [selectedWeek.value]: filteredSchedule,
        },
      };
    });
};

// 重置按钮点击事件
const handleReset = () => {
  selectedGrade.value = gradeOptions.filter(grade => grade.value !== '全选').map(grade => grade.value);
  selectedGrade.value.push('全选');
  selectedSubject.value = subjectOptions.filter(subject => subject.value !== '全选').map(subject => subject.value);
  selectedSubject.value.push('全选');
  classQuery.value = '';
  selectedWeek.value = 'monday'; // 重置星期选择为星期一
  filteredClassData.value = classData;
};

// 导出到 Excel
const exportToExcel = () => {
  const data: Array<Array<string>> = [];
  const header = ['班级', ...periodOptions];
  data.push(header);
  filteredClassData.value.forEach((classItem) => {
    const row: string[] = [classItem.name];
    classItem.schedule[selectedWeek.value].forEach((periodItem) => {
      if (periodItem.courseName) {
        row.push(`${periodItem.courseName}\n${periodItem.classroom}`);
      } else {
        row.push('');
      }
    });
    data.push(row);
  });
  const worksheet = XLSX.utils.aoa_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, '课表');
  XLSX.writeFile(workbook, '课表.xlsx');
};
</script>

<style scoped lang="less">
.schedule-table {
    width: 100%;
    border-collapse: collapse;
}

.schedule-table th,
.schedule-table td {
    border: 1px solid #ccc;
    padding: 8px;
    text-align: center;
}

.option-group {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 10px;
}

.button-container {
    display: flex;
    gap: 15px;
    flex-wrap: wrap;
}

.custom-button {
    border-radius: 50%;
    padding: 10px 20px;
    font-size: 16px;
    font-weight: 600;
    transition: background-color 0.3s;
}

.custom-button.n-button--primary {
    background-color: rgb(0, 128, 255);
    color: white;
}

.class-and-date {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 20px;
}

.class-select-container {
    display: flex;
    align-items: center;
    gap: 10px;
}

.date-select-container {
    display: flex;
    align-items: center;
    gap: 10px;
}

.date-tabs {
    width: 300px;
}

.query-reset-buttons {
    display: flex;
    justify-content: flex-end;
    gap: 10px;
    margin-top: 10px;
}
</style>