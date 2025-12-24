<template>
    <div class="preference-settings">
        <div class="header">
            <h2>选择课程</h2>
            <div class="filter-and-search">
                <n-space>
                    <n-select
                        v-model:value="selectedCourse"
                        :options="courseOptions"
                        style="width: 200px;"
                        placeholder="选择课程"
                        @update:value="handleCourseChange"
                    ></n-select>
                </n-space>
            </div>
        </div>
        <div class="schedule-settings">
            <div class="schedule-header">
                <n-table :bordered="false" :single-line="false" style="width: 100%;">
                    <thead>
                        <tr>
                            <th>节次/周次</th>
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
        <div class="preferences"style="position: relative;top:20px;">
            <label><h2>空间偏好</h2></label>
            <n-space vertical>
                <div v-for="(preference, index) in spacePreferenceList" :key="index" class="preference-row">
                    <n-select
                        v-model:value="preference.campus"
                        :options="campusOptions"
                        style="width: 150px;"
                        placeholder="选择校区"
                        @update:value="(value) => handleCampusChange(index, value)"
                    />
                    <n-select
                        v-model:value="preference.building"
                        :options="getBuildingOptions(preference.campus)"
                        style="width: 150px;position: relative;left:20px;"
                        placeholder="选择楼栋"
                        @update:value="(value) => handleBuildingChange(index, value)"
                    />
                    <n-select
                        v-model:value="preference.floor"
                        :options="getFloorOptions(preference.campus, preference.building)"
                        style="width: 150px;position: relative;left:40px;"
                        placeholder="选择楼层"
                        @update:value="(value) => handleFloorChange(index, value)"
                    />
                    <n-select
                        v-model:value="preference.classroom"
                        :options="getClassroomOptions(preference.campus, preference.building, preference.floor)"
                        style="width: 150px;position: relative;left:60px;"
                        placeholder="选择教室"
                    />
                    <n-button type="primary" size="small" @click="removeSpacePreference(index)" style="position: relative;top:5px;left:80px;">删除</n-button>
                </div>
                <n-button type="primary" size="small" @click="addSpacePreference">新建</n-button>
            </n-space>
        </div>
        <div style="text-align: right; margin-top: 16px;">
            <n-button type="error" size="small" @click="resetSettings"style="position: relative;left:-20px;">重置</n-button>
            <n-button type="primary" size="small" @click="saveSettings"style="position: relative;left:20px;">保存</n-button>
        </div>
    </div>
</template>

<script lang="ts" setup>
import { ref, watch } from 'vue';
import { NButton, NTable, NSpace, NCheckbox, NSelect, useMessage } from 'naive-ui';

const message = useMessage();

// 星期列表
const dayList = ['星期一', '星期二', '星期三', '星期四', '星期五', '星期六', '星期日'];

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

// 课程选项
const courseOptions = [
    { label: '大学英语', value: 'College English' },
    { label: '计算机网络', value: 'Computer Network' },
    { label: '网络安全', value: 'Network Security' },
    { label: '网络工程', value: 'Network Engineering' },
    { label: '人工智能', value: 'Artificial Intelligence' }
];

// 模拟传入的课程偏好数据，包含时间偏好和空间偏好
const initialCoursePreferences = {
    'College English': {
        spacePreference: [
            { campus: '校区A', building: '楼栋1', floor: '1层', classroom: '教室101' }
        ],
        selectedCells: {
            '0-星期一': true,
            '1-星期二': true
        }
    },
    'Computer Network': {
        spacePreference: [
            { campus: '校区B', building: '楼栋2', floor: '2层', classroom: '教室201' }
        ],
        selectedCells: {
            '2-星期三': true,
            '3-星期四': true
        }
    }
};

// 选中的课程
const selectedCourse = ref(courseOptions[0].value);

// 校区选项
const campusOptions = [
    { label: '校区A', value: '校区A' },
    { label: '校区B', value: '校区B' },
    { label: '校区C', value: '校区C' }
];

// 模拟校区 - 楼栋 - 楼层 - 教室的关联数据
const campusBuildingMap = {
    '校区A': ['楼栋1', '楼栋2'],
    '校区B': ['楼栋2', '楼栋3'],
    '校区C': ['楼栋3']
};

const buildingFloorMap = {
    '校区A-楼栋1': ['1层', '2层'],
    '校区A-楼栋2': ['2层', '3层'],
    '校区B-楼栋2': ['1层', '3层'],
    '校区B-楼栋3': ['2层'],
    '校区C-楼栋3': ['1层']
};

const floorClassroomMap = {
    '校区A-楼栋1-1层': ['教室101', '教室102'],
    '校区A-楼栋1-2层': ['教室201'],
    '校区A-楼栋2-2层': ['教室202'],
    '校区A-楼栋2-3层': ['教室301'],
    '校区B-楼栋2-1层': ['教室103'],
    '校区B-楼栋2-3层': ['教室302'],
    '校区B-楼栋3-2层': ['教室203'],
    '校区C-楼栋3-1层': ['教室104']
};

// 选中的空间偏好列表
const spacePreferenceList = ref([
    {
        campus: campusOptions[0].value,
        building: '',
        floor: '',
        classroom: ''
    }
]);

// 每个课程的偏好设置
const coursePreferences = ref<Record<string, { spacePreference: { campus: string; building: string; floor: string; classroom: string }[]; selectedCells: Record<string, boolean> }>>({});

// 初始化每个课程的偏好设置，结合传入的数据
courseOptions.forEach(course => {
    coursePreferences.value[course.value] = {
        spacePreference: initialCoursePreferences[course.value]?.spacePreference || [
            {
                campus: campusOptions[0].value,
                building: '',
                floor: '',
                classroom: ''
            }
        ],
        selectedCells: {
            ...initialCoursePreferences[course.value]?.selectedCells || {}
        }
    };
});

// 当前选中的课程的时间偏好
const selectedCells = ref<Record<string, boolean>>({});

// 判断某个格子是否被选中
const isCellSelected = (periodIndex: number, day: string) => {
    return selectedCells.value[`${periodIndex}-${day}`] || false;
};

// 切换格子选中状态
const toggleCellSelection = (periodIndex: number, day: string, checked: boolean) => {
    const key = `${periodIndex}-${day}`;
    if (checked) {
        selectedCells.value[key] = true;
    } else {
        delete selectedCells.value[key];
    }
};

// 处理课程切换
const handleCourseChange = (courseValue: string) => {
    // 清空当前的选中状态
    selectedCells.value = {};

    // 获取新课程的偏好设置
    const preferences = coursePreferences.value[courseValue];

    // 如果新课程有时间偏好，则更新selectedCells
    if (preferences.selectedCells) {
        selectedCells.value = { ...preferences.selectedCells };
    }

    // 更新空间偏好
    spacePreferenceList.value = preferences.spacePreference.map(pref => ({
        campus: pref.campus,
        building: pref.building,
        floor: pref.floor,
        classroom: pref.classroom
    }));
};

// 添加空间偏好
const addSpacePreference = () => {
    spacePreferenceList.value.push({
        campus: campusOptions[0].value,
        building: '',
        floor: '',
        classroom: ''
    });
};

// 删除空间偏好
const removeSpacePreference = (index) => {
    spacePreferenceList.value.splice(index, 1);
};

// 处理校区选择变化
const handleCampusChange = (index: number, campus: string) => {
    spacePreferenceList.value[index].building = '';
    spacePreferenceList.value[index].floor = '';
    spacePreferenceList.value[index].classroom = '';
};

// 处理楼栋选择变化
const handleBuildingChange = (index: number, building: string) => {
    spacePreferenceList.value[index].floor = '';
    spacePreferenceList.value[index].classroom = '';
};

// 处理楼层选择变化
const handleFloorChange = (index: number, floor: string) => {
    spacePreferenceList.value[index].classroom = '';
};

// 根据校区获取楼栋选项
const getBuildingOptions = (campus: string) => {
    return (campusBuildingMap[campus] || []).map(building => ({ label: building, value: building }));
};

// 根据校区和楼栋获取楼层选项
const getFloorOptions = (campus: string, building: string) => {
    return (buildingFloorMap[`${campus}-${building}`] || []).map(floor => ({ label: floor, value: floor }));
};

// 根据校区、楼栋和楼层获取教室选项
const getClassroomOptions = (campus: string, building: string, floor: string) => {
    return (floorClassroomMap[`${campus}-${building}-${floor}`] || []).map(classroom => ({ label: classroom, value: classroom }));
};

// 重置设置
const resetSettings = () => {
    // 获取当前选中课程的偏好设置
    const currentCoursePreferences = coursePreferences.value[selectedCourse.value];

    // 重置空间偏好为默认值
    currentCoursePreferences.spacePreference = [
        {
            campus: campusOptions[0].value,
            building: '',
            floor: '',
            classroom: ''
        }
    ];
    spacePreferenceList.value = [
        {
            campus: campusOptions[0].value,
            building: '',
            floor: '',
            classroom: ''
        }
    ];

    // 清空时间偏好
    currentCoursePreferences.selectedCells = {};
    selectedCells.value = {};

    message.success('设置已重置');
};

// 保存设置
const saveSettings = () => {
    const preferences = coursePreferences.value[selectedCourse.value];
    preferences.spacePreference = spacePreferenceList.value.map(p => ({
        campus: p.campus,
        building: p.building,
        floor: p.floor,
        classroom: p.classroom
    }));
    preferences.selectedCells = { ...selectedCells.value };
    message.success('设置已保存');
};

// 在页面加载时，根据初始选中的课程设置初始状态
watch(selectedCourse, () => {
    const preferences = coursePreferences.value[selectedCourse.value];
    spacePreferenceList.value = preferences.spacePreference.map(pref => ({
        campus: pref.campus,
        building: pref.building,
        floor: pref.floor,
        classroom: pref.classroom
    }));
    selectedCells.value = { ...preferences.selectedCells };
}, { immediate: true });
</script>

<style lang="less" scoped>
.preference-settings {
    padding: 16px;
}

.header {
    margin-bottom: 16px;
}

.filter-and-search {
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
}

.preferences label {
    display: block;
    margin-bottom: 8px;
}

.preferences div.preference-row {
    display: flex;
    align-items: center;
    margin-bottom: 8px;
}

.preferences n-button {
    margin-left: 8px;
}
</style>