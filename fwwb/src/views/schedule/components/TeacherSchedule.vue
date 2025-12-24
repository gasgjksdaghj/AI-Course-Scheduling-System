<template>
    <div>
        <!-- 新增的学年和学期筛选框，放在最上方并居中 -->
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
                                :type="selectedGrade.includes(grade.value) ? 'primary' : 'default'"
                                @click="toggleGrade(grade.value)"
                                class="custom-button"
                            >
                                {{ grade.label }}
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
                                :type="selectedWeek === week.value ? 'primary' : 'default'"
                                @click="selectedWeek = week.value"
                                class="custom-button"
                            >
                                {{ week.label }}
                            </n-button>
                        </div>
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
                <div class="schedule-container">
                    <div class="tree-container">
                        <n-h5>选择教师：</n-h5>
                        <n-input
                            v-model:value="searchQuery"
                            placeholder="请输入教师名称"
                            style="width: 200px; margin-bottom: 10px;"
                        />
                        <n-tree
                            block-line
                            cascade
                            checkable
                            :selectable="false"
                            :data="filteredTreeData"
                            :default-expanded-keys="defaultExpandedKeys"
                            v-model:checked-keys="selectedTeachers"
                            draggable
                            @node-drop="handleNodeDrop"
                            style="width: 100%;"
                        />
                    </div>
                    <table class="schedule-table">
                        <thead>
                            <tr>
                                <th>教师</th>
                                <th v-for="period in periodOptions" :key="period">{{ period }}</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-for="(teacher, teacherIndex) in filteredTeacherData" :key="teacherIndex">
                                <td>{{ teacher.name }}</td>
                                <td v-for="(periodItem, periodIndex) in teacher.schedule[selectedWeek]" :key="periodIndex">
                                    <div v-if="periodItem.courseName && isGradeMatch(periodItem.className)">
                                        {{ formatClassInfo(periodItem) }}
                                    </div>
                                    <div v-else></div>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </n-card>
        </n-space>
    </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { NCard, NSpace, NButton, NInput, NTree, NSelect } from 'naive-ui';
import * as XLSX from 'xlsx';
import html2pdf from 'html2pdf.js';

// 学年和学期选项
const academicYearOptions = [
    { label: '2023-2024', value: '2023-2024' },
    { label: '2022-2023', value: '2022-2023' },
    { label: '2021-2022', value: '2021-2022' },
];

const semesterOptions = [
    { label: '秋季学期', value: 'fall' },
    { label: '春季学期', value: 'spring' },
];

const selectedAcademicYear = ref('2023-2024');
const selectedSemester = ref('fall');

// 展示年级选项
const gradeOptions = [
    { label: '全选', value: '全选' },
    { label: '2023级', value: '2023' },
    { label: '2024级', value: '2024' },
    { label: '2025级', value: '2025' },
    { label: '2022级', value: '2022' },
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

// 教师树形数据
const treeData = [
    { label: '刘小华', key: '刘小华' },
    { label: '张大力', key: '张大力' },
    { label: '吴小杰', key: '吴小杰' },
];

// 时间段选项
const periodOptions = [
    '上1', '上2', '上3', '上4', '上5', '下1', '下2', '下3',
];

// 模拟教师课表数据
const teacherData = [
    {
        name: '刘小华',
        schedule: {
            monday: [
                { courseName: '人工智能', classroom: '西楼1 - 205', className: ' 人工智能#1班/计算机221班' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
            ],
            tuesday: [
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
            ],
            wednesday: [
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
            ],
            thursday: [
                { courseName: '大学英语', classroom: '综合楼3 - 301', className: '大学英语#1班/计算机221班，计算机225班' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
            ],
            friday: [
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
            ],
            saturday: [
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
            ],
            sunday: [
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
            ],
        },
    },
    {
        name: '张大力',
        schedule: {
            monday: [
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
            ],
            tuesday: [
                { courseName: '医学', classroom: '南楼401', className: '医学#1班/计算机221班，计算机225班' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '高级', classroom: '北楼501', className: '高级#1班/计算机221班，计算机225班' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
            ],
            wednesday: [
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
            ],
            thursday: [
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
            ],
            friday: [
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
            ],
            saturday: [
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
            ],
            sunday: [
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
            ],
        },
    },
    {
        name: '吴小杰',
        schedule: {
            monday: [
                { courseName: '电力', classroom: '东楼101', className: '电力#1班/计算机221班，计算机225班' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
            ],
            tuesday: [
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
            ],
            wednesday: [
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
            ],
            thursday: [
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
            ],
            friday: [
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
            ],
            saturday: [
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
            ],
            sunday: [
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
                { courseName: '', classroom: '', className: '' },
            ],
        },
    },
];

// 默认选中全选年级
const selectedGrade = ref<string[]>(gradeOptions.filter(grade => grade.value !== '全选').map(grade => grade.value));
selectedGrade.value.push('全选');
const selectedWeek = ref('monday'); // 默认选中星期一
const selectedTeachers = ref<string[]>([]); // 选中的教师
const searchQuery = ref(''); // 教师查询输入框的值
const defaultExpandedKeys = ref<string[]>(treeData.map(item => item.key)); // 默认展开的树节点

// 过滤后的树形数据
const filteredTreeData = computed(() => {
    if (!searchQuery.value) return treeData;
    return treeData.filter(item => item.label.toLowerCase().includes(searchQuery.value.toLowerCase()));
});

// 判断班级是否符合所选年级
const isGradeMatch = (className: string) => {
    if (selectedGrade.value.includes('全选')) return true;
    return selectedGrade.value.some(grade => className.includes(grade));
};

// 过滤后的教师课表数据
const filteredTeacherData = computed(() => {
    return teacherData.filter(teacher => {
        const teacherMatch = selectedTeachers.value.length === 0 || selectedTeachers.value.includes(teacher.name);
        const hasMatchingSchedule = teacher.schedule[selectedWeek.value].some(periodItem => 
            periodItem.courseName && isGradeMatch(periodItem.className)
        );
        return teacherMatch && hasMatchingSchedule;
    }).map(teacher => ({
        ...teacher,
        schedule: {
            [selectedWeek.value]: teacher.schedule[selectedWeek.value].map(periodItem => (periodItem.courseName && isGradeMatch(periodItem.className) ? periodItem : { ...periodItem, visible: false }))
        }
    }));
});

// 格式化班级信息
const formatClassInfo = (periodItem: { courseName: string; classroom: string; className: string }) => {
    const [building, room] = periodItem.classroom.split(/(\d+)/);
    return `${periodItem.courseName} ${periodItem.className} ${building}楼${room}`;
};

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

// 查询按钮点击事件
const handleQuery = () => {
    console.log('查询条件：', {
        selectedAcademicYear: selectedAcademicYear.value,
        selectedSemester: selectedSemester.value,
        selectedGrade: selectedGrade.value,
        selectedWeek: selectedWeek.value,
        selectedTeachers: selectedTeachers.value,
    });
};

// 重置按钮点击事件
const handleReset = () => {
    selectedAcademicYear.value = '2023-2024';
    selectedSemester.value = 'fall';
    selectedGrade.value = gradeOptions.filter(grade => grade.value !== '全选').map(grade => grade.value);
    selectedGrade.value.push('全选');
    selectedWeek.value = 'monday';
    selectedTeachers.value = [];
    searchQuery.value = '';
};

// 导出到 Excel
const exportToExcel = () => {
    const data: Array<Array<string>> = [];
    const header = ['教师', ...periodOptions];
    data.push(header);
    filteredTeacherData.value.forEach((teacher) => {
        const row: string[] = [teacher.name];
        teacher.schedule[selectedWeek.value].forEach((periodItem) => {
            if (periodItem.courseName && periodItem.visible) {
                const [building, room] = periodItem.classroom.split(/(\d+)/);
                row.push(`${periodItem.courseName} ${periodItem.className} ${building}楼${room}`);
            } else {
                row.push('');
            }
        });
        data.push(row);
    });
    const worksheet = XLSX.utils.aoa_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, '教师课表');
    XLSX.writeFile(workbook, '教师课表.xlsx');
};

// 导出为 PDF
const exportToPdf = () => {
    const element = document.querySelector('.schedule-table');
    if (element) {
        html2pdf()
            .from(element)
            .save('教师课表.pdf');
    }
};

// 处理节点拖放事件
const handleNodeDrop = (event: any) => {
    console.log('节点拖放事件:', event);
    // 这里可以添加具体的处理逻辑，例如更新数据等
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

.query-reset-buttons {
    display: flex;
    justify-content: flex-end;
    gap: 10px;
    margin-top: 10px;
}

.schedule-container {
    display: flex;
    justify-content: space-between;
}

.tree-container {
    width: 200px;
    margin-right: 20px;
}
</style>