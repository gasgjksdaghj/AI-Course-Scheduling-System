<template>
  <div class="schedule-toolbox">
    <!-- 操作按钮区域 -->
    <div class="operation-buttons">
      <div class="left-buttons">
        <n-button type="primary" @click="autoArrange">自动排课</n-button>
        <n-button type="info" @click="checkSchedule">课表检测</n-button>
        <n-button type="warning" @click="resetSchedule">重置课表</n-button>
      </div>
      <div class="right-buttons">
        <n-button type="success" @click="saveSchedule">保存课表</n-button>
        <n-button type="primary" @click="submitAllSchedules">提交课表</n-button>
      </div>
    </div>

    <!-- 班级选择区域和课表区域 -->
    <div class="class-and-schedule-container">
      <!-- 班级选择区域 -->
      <div class="class-selector">
        <div class="selector-title">班级选择:</div>
        <n-space vertical :size="12">
          <n-input v-model:value="pattern" placeholder="搜索" />
          <n-switch v-model:value="showIrrelevantNodes">
            <template #checked> 展示搜索无关的节点 </template>
            <template #unchecked> 隐藏搜索无关的节点 </template>
          </n-switch>
          <n-tree
  :show-irrelevant-nodes="showIrrelevantNodes"
  :pattern="pattern"
  :data="classTreeData"
  block-line
  selectable
  :selected-keys="[selectedClass]"
  @update:selected-keys="handleClassSelect"
/>
        </n-space>
      </div>

      <!-- 课表区域 -->
      <div class="schedule-table-container">
        <table class="schedule-table">
    <thead>
      <tr>
        <th>节次/周次</th>
        <th>节次</th> <!-- New column header -->
        <th v-for="day in dayList" :key="day">{{ day }}</th>
      </tr>
    </thead>
    <tbody>
      <template v-for="(periodGroup, periodGroupIndex) in periodGroups" :key="periodGroup.title">
        <template v-for="(period, periodIndex) in periodGroup.periods" :key="period.title">
          <tr v-for="index in period.number" :key="`${periodGroup.title}-${period.title}-${index}`">
            <td v-if="index === 1" :rowspan="period.number">{{ periodGroup.title }} {{ period.title }}</td>
            <td>{{ getPeriodNumber(periodGroupIndex, periodIndex, index) }}</td> <!-- New cell -->
            <td v-for="day in dayList" :key="`${day}-${index}`" @contextmenu.prevent="showContextMenu($event, day, periodGroupIndex, periodIndex, index)">
              <Draggable
                class="draggable-ul"
                animation="300"
                :list="getScheduleCell(day, periodGroupIndex, periodIndex, index)"
                group="courses"
                itemKey="id"
                :move="checkMove"
              >
                <template #item="{ element }">
                  <div 
                    class="cursor-move draggable-li" 
                    :class="{ 'locked-course': element.locked }"
                  >
                    {{ element.name }} ({{ element.teacher }})
                  </div>
                </template>
              </Draggable>
            </td>
          </tr>
        </template>
      </template>
    </tbody>
  </table>

      </div>
    </div>

    <!-- 课程暂放区 -->
    <div class="course-zone">
    <div class="zone-title">课程暂放区</div>
    <n-tabs type="line" animated>
      <n-tab-pane name="unscheduled" tab="待排课教学班">
        <Draggable
          class="course-list"
          animation="300"
          :list="unscheduledCourses"
          group="courses"
          itemKey="id"
          @change="handleDragChange"
          :move="checkMove"
        >
          <template #item="{ element }">
            <div class="course-item">
              {{ element.name }} ({{ element.teacher }}) - {{ element.classroom }}-{{ element.periods }}/{{ element.totalPeriods }}课时
            </div>
          </template>
        </Draggable>
      </n-tab-pane>
      <n-tab-pane name="completed" tab="已排完教学班">
        <Draggable
          class="course-list"
          animation="300"
          :list="completedCourses"
          group="courses"
          itemKey="id"
          @change="handleDragChange"
          :move="checkMove"
        >
          <template #item="{ element }">
            <div class="course-item">
              {{ element.name }} ({{ element.teacher }}) - {{ element.classroom }}-{{ element.periods }}/{{ element.totalPeriods }}课时
            </div>
          </template>
        </Draggable>
      </n-tab-pane>
      <n-tab-pane name="overtime" tab="超课时教学班">
        <Draggable
          class="course-list"
          animation="300"
          :list="overtimeCourses"
          group="courses"
          itemKey="id"
          @change="handleDragChange"
          :move="checkMove"
        >
          <template #item="{ element }">
            <div class="course-item">
              {{ element.name }} ({{ element.teacher }}) - {{ element.classroom }}-{{ element.periods }}/{{ element.totalPeriods }}课时
            </div>
          </template>
        </Draggable>
      </n-tab-pane>
    </n-tabs>
  </div>

    <!-- 右键菜单 -->
    <div v-if="contextMenuVisible" class="context-menu" :style="{ top: contextMenuTop + 'px', left: contextMenuLeft + 'px' }">
      <div @click="replaceCourseClassroom">替换课程教室</div>
      <div @click="replaceCourseTeacher">替换课程教师</div>
      <div @click="lockCourse">锁定课程</div>
      <div @click="dislockCourse">解锁课程</div>
      <div @click="removeCourse">移除课程</div>
    </div>
  </div>
  <AutoArrangeModal 
  v-model:show="showAutoArrangeModal" 
  @arrange-complete="handleArrangeComplete"
/>
  <ReplaceClassroomModal
    v-model:show="showReplaceClassroomModal"
    :currentClass="selectedClass"
    :currentTeacher="selectedCourse?.teacher"
    :currentClassroom="selectedCourse?.classroom"
    @confirm="handleClassroomReplace"
  />
  <ReplaceTeacherModal
  v-model:show="showReplaceTeacherModal"
  :currentCourse="selectedCourse || defaultCourse"
  @confirm="handleTeacherReplace"
/>
</template>

<script lang="ts" setup>
import { ref, onMounted, onUnmounted } from 'vue';
import { NButton, NTabs, NTabPane, NTree, NSpace, NInput, NSwitch, useDialog, useMessage } from 'naive-ui';
import Draggable from 'vuedraggable';
import AutoArrangeModal from './model/AutoArrangeModal.vue';
import ReplaceClassroomModal from './model/ClassroomModal.vue';
import ReplaceTeacherModal from './model/TeacherModal.vue';

const dialog = useDialog();
const message = useMessage();
const getPeriodNumber = (periodGroupIndex: number, _periodIndex: number, index: number) => {
  let periodNumber = 0;

  for (let i = 0; i < periodGroupIndex; i++) {
    periodNumber += periodGroups.value[i].periods.reduce((sum, p) => sum + p.number, 0);
  }

  periodNumber += index;
  
  return periodNumber;
};
const checkMove = (event: any) => {
  const draggedElement = event.draggedContext.element;
  if (draggedElement.locked) {
    return false;
  }

  const fromContainer = event.from;
  const toContainer = event.to;

  const isFromSchedule = fromContainer.classList.contains('draggable-ul');
  const isToCourseZone = toContainer.classList.contains('course-list');

  if (isFromSchedule && isToCourseZone) {
    return false;
  }

  if (toContainer.classList.contains('draggable-ul') && toContainer.children.length > 0) {
    return false;
  }

  return true;
};

const dayList = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];

const classTreeData = ref([
  {
    label: '2022级',
    key: '2022级',
    children: [
      { label: '计算机221班', key: '计算机221班' },
      { label: '计算机222班', key: '计算机222班' },
      { label: '计算机223班', key: '计算机223班' },
      { label: '计算机224班', key: '计算机224班' },
      { label: '计算机225班', key: '计算机225班' },
      { label: '计算机226班', key: '计算机226班' },
      { label: '计算机227班', key: '计算机227班' },
      { label: '软工221班', key: '软工221班' },
      { label: '软工222班', key: '软工222班' }
    ]
  },
  {
    label: '2023级',
    key: '2023级',
    children: [
      { label: '计算机231班', key: '计算机231班' },
      { label: '计算机232班', key: '计算机232班' },
      { label: '计算机233班', key: '计算机233班' },
      { label: '计算机234班', key: '计算机234班' },
      { label: '计算机235班', key: '计算机235班' },
      { label: '计算机236班', key: '计算机236班' },
      { label: '计算机237班', key: '计算机237班' },
      { label: '软工231班', key: '软工231班' },
      { label: '软工232班', key: '软工232班' }
    ]
  },
  {
    label: '2024级',
    key: '2024级',
    children: [
      { label: '计算机241班', key: '计算机241班' },
      { label: '计算机242班', key: '计算机242班' },
      { label: '计算机243班', key: '计算机243班' },
      { label: '计算机244班', key: '计算机244班' },
      { label: '计算机245班', key: '计算机245班' },
      { label: '计算机246班', key: '计算机246班' },
      { label: '计算机247班', key: '计算机247班' },
      { label: '软工241班', key: '软工241班' },
      { label: '软工242班', key: '软工242班' }
    ]
  },
  {
    label: '2025级',
    key: '2025级',
    children: [
      { label: '计算机251班', key: '计算机251班' },
      { label: '计算机252班', key: '计算机252班' },
      { label: '计算机253班', key: '计算机253班' },
      { label: '计算机254班', key: '计算机254班' },
      { label: '计算机255班', key: '计算机255班' },
      { label: '计算机256班', key: '计算机256班' },
      { label: '计算机257班', key: '计算机257班' },
      { label: '软工251班', key: '软工251班' },
      { label: '软工252班', key: '软工252班' }
    ]
  }
]);

const classCourses = ref<{ [key: string]: { unscheduled: Course[]; completed: Course[]; overtime: Course[] } }>({
  '计算机221班': {
    unscheduled: [
    {
    "id": 1,
    "name": "大学英语",
    "teacher": "刘小华",
    "classroom": "综合楼3 - 301",
    "periods": 0,
    "totalPeriods": 3,
    "locked": false,
    "schedulePositions": []
  },
  {
    "id": 2,
    "name": "Web服务器开发",
    "teacher": "钱小丽",
    "classroom": "综合楼4 - 102",
    "periods": 2,
    "totalPeriods": 4,
    "locked": false,
    "schedulePositions": []
  },
  {
    "id": 3,
    "name": "人工智能",
    "teacher": "刘小华",
    "classroom": "计算机楼1 - 205",
    "periods": 3,
    "totalPeriods": 3,
    "locked": false,
    "schedulePositions": []
  },
  {
    "id": 4,
    "name": "网络安全",
    "teacher": "张大力",
    "classroom": "理科楼2 - 101",
    "periods": 1,
    "totalPeriods": 2,
    "locked": true,
    "schedulePositions": []
  },
  {
    "id": 5,
    "name": "云计算与大数据",
    "teacher": "张大力",
    "classroom": "综合楼1 - 305",
    "periods": 4,
    "totalPeriods": 3,
    "locked": false,
    "schedulePositions": []
  },
  {
    "id": 6,
    "name": "网络工程",
    "teacher": "吴小杰",
    "classroom": "综合楼2 - 203",
    "periods": 0,
    "totalPeriods": 4,
    "locked": false,
    "schedulePositions": []
  }
  
    ],
    completed: [
      
    ],
    overtime: [
      
    ]
  },
  '计算机222班': {
    unscheduled: [
      {
        id: 5,
        name: '大学物理',
        teacher: '赵六',
        classroom: '综合楼3 - 302',
        periods: 0,
        totalPeriods: 3,
        locked: false,
        schedulePositions: []
      }
    ],
    completed: [
      
    ],
    overtime: [
      
    ]
  },
  '计算机223班': {
    unscheduled: [
      {
        id: 8,
        name: '网络安全',
        teacher: '张三',
        classroom: '综合楼3 - 301',
        periods: 0,
        totalPeriods: 5,
        locked: false,
        schedulePositions: []
      }
    ],
    completed: [
      
    ],
    overtime: [
      
    ]
  },
  // 添加其他班级的数据...
});

const defaultCourse = { id: -1, name: '', teacher: '' };
const selectedClass = ref();
const pattern = ref('');
const showIrrelevantNodes = ref(false);
const showReplaceClassroomModal = ref(false);
const showReplaceTeacherModal = ref(false);

onMounted(() => {
  document.addEventListener('mousedown', handleOutsideClick);
});

onUnmounted(() => {
  document.removeEventListener('mousedown', handleOutsideClick);
});

const handleOutsideClick = (event: MouseEvent) => {
  const contextMenu = document.querySelector('.context-menu');
  if (contextMenu && contextMenuVisible.value && !contextMenu.contains(event.target as Node)) {
    contextMenuVisible.value = false;
  }
};

interface Course {
  id: number;
  name: string;
  teacher: string;
  classroom: string;
  periods: number;
  totalPeriods: number;
  locked: boolean;
  schedulePositions: string[];
}

const unscheduledCourses = ref<Course[]>([]);
const completedCourses = ref<Course[]>([]);
const overtimeCourses = ref<Course[]>([]);

const isScheduleSaved = ref(false);

const handleClassSelect = (keys: string[]) => {
  if (keys.length > 0) {
    const newClass = keys[0];
    if (newClass !== selectedClass.value) {
      const currentClass = selectedClass.value;

      const hasData = Object.keys(scheduleData.value).some(key => scheduleData.value[key].length > 0);
      if (hasData && !isScheduleSaved.value) {
        dialog.warning({
          title: '警告',
          content: '当前班级的课表尚未保存或重置，是否继续切换班级？',
          positiveText: '确定',
          negativeText: '取消',
          onPositiveClick: () => {
            scheduleData.value = {};
            selectedClass.value = newClass;
            loadClassData(newClass);
            const classCoursesData = classCourses.value[newClass];
            const allCourses = [...classCoursesData.unscheduled, ...classCoursesData.completed, ...classCoursesData.overtime];
            allCourses.forEach(course => {
              course.schedulePositions.forEach(position => {
                if (!scheduleData.value[position]) {
                  scheduleData.value[position] = [];
                }
                scheduleData.value[position].push(course);
              });
            });
            isScheduleSaved.value = false;
          },
          onNegativeClick: () => {
            selectedClass.value = currentClass;
            classTreeData.value = [...classTreeData.value];
          }
        });
      } else {
        selectedClass.value = newClass;
        loadClassData(newClass);
        const classCoursesData = classCourses.value[newClass];
        const allCourses = [...classCoursesData.unscheduled, ...classCoursesData.completed, ...classCoursesData.overtime];
        allCourses.forEach(course => {
          course.schedulePositions.forEach(position => {
            if (!scheduleData.value[position]) {
              scheduleData.value[position] = [];
            }
            scheduleData.value[position].push(course);
          });
        });
        isScheduleSaved.value = false;
      }
    }
  }
};
// 加载指定班级的课程数据
const loadClassData = (classKey: string) => {
  // 如果缓存中存在指定班级的数据，直接从缓存中加载
  if (classDataCache.value[classKey]) {
    const cachedData = classDataCache.value[classKey];
    // 从缓存中提取未排课课程、已完成课程、超时课程和排课数据
    unscheduledCourses.value = [...cachedData.unscheduled];
    completedCourses.value = [...cachedData.completed];
    overtimeCourses.value = [...cachedData.overtime];
    scheduleData.value = { ...cachedData.scheduleData };
  } else {
    // 如果缓存中没有数据，则从班级课程数据中获取
    const newClassCourses = classCourses.value[classKey];
    
    // 将未排课的课程的periods字段初始化为0
    unscheduledCourses.value = newClassCourses.unscheduled.map(course => ({
      ...course,
      periods: 0
    }));
    
    // 将已完成课程的periods设置为totalPeriods
    completedCourses.value = newClassCourses.completed.map(course => ({
      ...course,
      periods: course.totalPeriods
    }));
    
    // 将超时课程的periods设置为totalPeriods + 1
    overtimeCourses.value = newClassCourses.overtime.map(course => ({
      ...course,
      periods: course.totalPeriods + 1
    }));
    
    // 初始化排课数据为空
    scheduleData.value = {};
  }
};

// 处理拖拽改变课程排课情况
const handleDragChange = (event: any) => {
  // 如果是新增课程
  if (event.added) {
    const element = event.added.element;
    // 课程的periods减少1
    element.periods -= 1;
    
    // 根据periods的值更新课程状态
    if (element.periods < element.totalPeriods) {
      unscheduledCourses.value.push({ ...element });
    } else if (element.periods === element.totalPeriods) {
      completedCourses.value.push({ ...element });
    } else {
      overtimeCourses.value.push({ ...element });
    }
  } 
  // 如果是移除课程
  else if (event.removed) {
    const element = event.removed.element;
    // 课程的periods增加1
    element.periods += 1;
    
    // 根据periods的值更新课程状态
    if (element.periods < element.totalPeriods) {
      unscheduledCourses.value.push({ ...element });
    } else if (element.periods === element.totalPeriods) {
      completedCourses.value.push({ ...element });
    } else {
      overtimeCourses.value.push({ ...element });
    }
  }
};

// 处理排课完成，更新所有班级的排课数据
const handleArrangeComplete = (arrangedSchedule: { [key: string]: { [key: string]: Course[] } }) => {
  // 遍历所有班级的排课安排
  for (const classKey in arrangedSchedule) {
    const classSchedule = arrangedSchedule[classKey];
    
    // 将当前班级的排课数据缓存到classDataCache中
    classDataCache.value[classKey] = {
      unscheduled: [],
      completed: [],
      overtime: [],
      scheduleData: classSchedule,
    };

    // 记录课程的periods信息
    const coursePeriodsMap = new Map<number, number>();

    // 遍历每个排课位置，计算每门课程的periods
    for (const key in classSchedule) {
      const courses = classSchedule[key];
      courses.forEach(course => {
        // 累加该课程的已安排periods
        if (coursePeriodsMap.has(course.id)) {
          coursePeriodsMap.set(course.id, coursePeriodsMap.get(course.id)! + 1);
        } else {
          coursePeriodsMap.set(course.id, 1);
        }
      });
    }

    // 获取当前班级的所有课程（未排课、已完成、超时）
    const allCourses = [
      ...classCourses.value[classKey].unscheduled,
      ...classCourses.value[classKey].completed,
      ...classCourses.value[classKey].overtime,
    ];

    // 遍历所有课程，更新periods并将课程添加到相应的状态数组
    allCourses.forEach(course => {
      const periods = coursePeriodsMap.get(course.id) || 0;
      const updatedCourse = { ...course, periods };

      // 根据periods更新课程状态
      if (periods < updatedCourse.totalPeriods) {
        classDataCache.value[classKey].unscheduled.push(updatedCourse);
      } else if (periods === updatedCourse.totalPeriods) {
        classDataCache.value[classKey].completed.push(updatedCourse);
      } else {
        classDataCache.value[classKey].overtime.push(updatedCourse);
      }
    });
  }

  // 如果选择了班级，更新当前班级的排课数据
  if (selectedClass.value && arrangedSchedule[selectedClass.value]) {
    const classSchedule = arrangedSchedule[selectedClass.value];
    scheduleData.value = classSchedule;

    unscheduledCourses.value = [...classDataCache.value[selectedClass.value].unscheduled];
    completedCourses.value = [...classDataCache.value[selectedClass.value].completed];
    overtimeCourses.value = [...classDataCache.value[selectedClass.value].overtime];
  }

  // 显示成功信息
  message.success('自动排课完成');
};

// 定义 PeriodGroup 类型
interface PeriodGroup {
  title: string;
  periods: Period[];
}

// 定义 Period 类型
interface Period {
  title: string;
  number: number;
}

// 原始数据
const rawData = [
  { name: '上午', number: 5, times: {} },
  { name: '下午', number: 4, times: {} },
  { name: '晚上', number: 3, times: {} }
];

// 转换函数
const convertToPeriodGroups = (rawData: { name: string; number: number; times: {} }[]) => {
  let startSection = 1;
  return rawData.map(item => {
    const endSection = startSection + item.number - 1;
    const result: PeriodGroup = {
      title: item.name,
      periods: [
        {
          title: `第${startSection} - ${endSection}节`,
          number: item.number
        }
      ]
    };
    startSection = endSection + 1;
    return result;
  });
};

// 转换后的数据
const periodGroups = ref<PeriodGroup[]>(convertToPeriodGroups(rawData));

const scheduleData = ref<{ [key: string]: Course[] }>({});

const getScheduleCell = (day: string, periodGroupIndex: number, periodIndex: number, index: number) => {
  const key = `${day}-${periodGroupIndex}-${periodIndex}-${index}`;
  if (!scheduleData.value[key]) {
    scheduleData.value[key] = [];
  }
  return scheduleData.value[key];
};

const contextMenuVisible = ref(false);
const contextMenuTop = ref(0);
const contextMenuLeft = ref(0);
const selectedCourse = ref<Course | null>(null);
const selectedCell = ref<string | null>(null);

const showContextMenu = (event: MouseEvent, day: string, periodGroupIndex: number, periodIndex: number, index: number) => {
  const cellKey = `${day}-${periodGroupIndex}-${periodIndex}-${index}`;
  const courses = getScheduleCell(day, periodGroupIndex, periodIndex, index);
  if (courses.length > 0) {
    selectedCourse.value = courses[0];
    selectedCell.value = cellKey;
    contextMenuTop.value = event.clientY;
    contextMenuLeft.value = event.clientX;
    contextMenuVisible.value = true;
  }
};

const replaceCourseClassroom = () => {
  if (selectedCourse.value) {
    showReplaceClassroomModal.value = true;
  }
};

const handleClassroomReplace = (newClassroom: string) => {
  if (selectedCourse.value) {
    selectedCourse.value.classroom = newClassroom;
    const courses = scheduleData.value[selectedCell.value!];
    if (courses) {
      const courseId = selectedCourse.value.id;
      const index = courses.findIndex(course => course.id === courseId);
      if (index !== -1) {
        courses[index].classroom = newClassroom;
      }
    }
  }
};

const handleTeacherReplace = (newTeacher: { id: number; name: string }) => {
  if (selectedCourse.value && newTeacher) {
    selectedCourse.value.teacher = newTeacher.name;
    const courses = scheduleData.value[selectedCell.value!];
    if (courses) {
      const courseId = selectedCourse.value.id;
      const index = courses.findIndex(course => course.id === courseId);
      if (index !== -1) {
        courses[index].teacher = newTeacher.name;
      }
    }
  }
};

const replaceCourseTeacher = () => {
  if (selectedCourse.value) {
    showReplaceTeacherModal.value = true;
  }
};

const lockCourse = () => {
  if (selectedCourse.value) {
    selectedCourse.value.locked = true;
    message.success(`锁定课程: ${selectedCourse.value.name}`);
  }
};

const dislockCourse = () => {
  if (selectedCourse.value) {
    selectedCourse.value.locked = false;
    message.success(`解锁课程: ${selectedCourse.value.name}`);
  }
};

const removeCourse = () => {
  if (selectedCourse.value && selectedCell.value) {
    const courses = scheduleData.value[selectedCell.value];
    if (courses) {
      const courseId = selectedCourse.value.id;
      const index = courses.findIndex(course => course.id === courseId);

      if (index !== -1) {
        courses.splice(index, 1);

        let targetCourseArray;
        let targetCourseIndex;
        if (unscheduledCourses.value.some(c => c.id === courseId)) {
          targetCourseArray = unscheduledCourses.value;
        } else if (completedCourses.value.some(c => c.id === courseId)) {
          targetCourseArray = completedCourses.value;
        } else if (overtimeCourses.value.some(c => c.id === courseId)) {
          targetCourseArray = overtimeCourses.value;
        }

        if (targetCourseArray) {
          targetCourseIndex = targetCourseArray.findIndex(c => c.id === courseId);
          if (targetCourseIndex !== -1) {
            targetCourseArray[targetCourseIndex].periods -= 1;
          }
        }

        if (targetCourseArray && targetCourseIndex !== -1) {
          const updatedCourse = targetCourseArray[targetCourseIndex];
          if (updatedCourse.periods < updatedCourse.totalPeriods) {
            const existingIndex = unscheduledCourses.value.findIndex(c => c.id === courseId);
            if (existingIndex !== -1) {
              unscheduledCourses.value[existingIndex] = { ...updatedCourse };
            } else {
              unscheduledCourses.value.push({ ...updatedCourse });
            }
            const completedIndex = completedCourses.value.findIndex(c => c.id === courseId);
            if (completedIndex !== -1) {
              completedCourses.value.splice(completedIndex, 1);
            }
            const overtimeIndex = overtimeCourses.value.findIndex(c => c.id === courseId);
            if (overtimeIndex !== -1) {
              overtimeCourses.value.splice(overtimeIndex, 1);
            }
          } else if (updatedCourse.periods === updatedCourse.totalPeriods) {
            const existingIndex = completedCourses.value.findIndex(c => c.id === courseId);
            if (existingIndex !== -1) {
              completedCourses.value[existingIndex] = { ...updatedCourse };
            } else {
              completedCourses.value.push({ ...updatedCourse });
            }
            const unscheduledIndex = unscheduledCourses.value.findIndex(c => c.id === courseId);
            if (unscheduledIndex !== -1) {
              unscheduledCourses.value.splice(unscheduledIndex, 1);
            }
            const overtimeIndex = overtimeCourses.value.findIndex(c => c.id === courseId);
            if (overtimeIndex !== -1) {
              overtimeCourses.value.splice(overtimeIndex, 1);
            }
          } else {
            const existingIndex = overtimeCourses.value.findIndex(c => c.id === courseId);
            if (existingIndex !== -1) {
              overtimeCourses.value[existingIndex] = { ...updatedCourse };
            } else {
              overtimeCourses.value.push({ ...updatedCourse });
            }
            const completedIndex = completedCourses.value.findIndex(c => c.id === courseId);
            if (completedIndex !== -1) {
              completedCourses.value.splice(completedIndex, 1);
            }
            const unscheduledIndex = unscheduledCourses.value.findIndex(c => c.id === courseId);
            if (unscheduledIndex !== -1) {
              unscheduledCourses.value.splice(unscheduledIndex, 1);
            }
          }
        }
      }
    }
    contextMenuVisible.value = false;
  }
};

const showAutoArrangeModal = ref(false);

const autoArrange = () => {
  showAutoArrangeModal.value = true;
};

const checkSchedule = () => {
  console.log('课表检测功能执行');
};

const resetSchedule = () => {
  scheduleData.value = {};
  dayList.forEach(day => {
    periodGroups.value.forEach(periodGroup => {
      periodGroup.periods.forEach(period => {
        for (let i = 1; i <= period.number; i++) {
          const key = `${day}-${periodGroup.title}-${period.title}-${i}`;
          scheduleData.value[key] = [];
        }
      });
    });
  });

  const selectedClassCourses = classCourses.value[selectedClass.value];

  unscheduledCourses.value = [
    ...selectedClassCourses.unscheduled.map(course => ({
      ...course,
      periods: 0
    })),
    ...selectedClassCourses.completed.map(course => ({
      ...course,
      periods: 0
    })),
    ...selectedClassCourses.overtime.map(course => ({
      ...course,
      periods: 0
    }))
  ];
  completedCourses.value = [];
  overtimeCourses.value = [];
};

const saveSchedule = () => {
  console.log('保存课表功能执行');
  classDataCache.value[selectedClass.value] = {
    unscheduled: [...unscheduledCourses.value],
    completed: [...completedCourses.value],
    overtime: [...overtimeCourses.value],
    scheduleData: { ...scheduleData.value }
  };
  isScheduleSaved.value = true;
  console.log(classDataCache.value);
  message.success('课表保存成功');
};

const submitAllSchedules = () => {
  console.log('提交所有班级的课表');
};

const classDataCache = ref<{ [key: string]: { unscheduled: Course[]; completed: Course[]; overtime: Course[]; scheduleData: { [key: string]: Course[] } } }>({});

</script>
<style lang="less" scoped>
.schedule-toolbox {
  width: 100%;
  padding: 16px;
}

.operation-buttons {
  margin-bottom: 16px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.left-buttons {
  display: flex;
  gap: 10px;
}

.right-buttons {
  display: flex;
  gap: 10px;
}

.class-and-schedule-container {
  display: flex;
  margin-bottom: 16px;
}

.class-selector {
  flex: 1;
  margin-right: 16px;
}

.selector-title {
  margin-bottom: 8px;
  font-weight: bold;
}

.schedule-table-container {
  flex: 4;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
}

.schedule-table {
  width: 100%;
  border-collapse: collapse;
}

th,
td {
  border: 1px solid #e4e7ed;
  padding: 8px;
  text-align: center;
  width: 80px;
  height: 40px;
}

.course-zone {
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  padding: 16px;
}

.zone-title {
  margin-bottom: 8px;
  font-weight: bold;
}

.course-list {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
}

.course-item {
  flex: 0 0 200px;
  margin: 8px;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  padding: 8px;
  box-sizing: border-box;
}

.context-menu {
  position: fixed;
  background: white;
  border: 1px solid #ccc;
  border-radius: 4px;
  padding: 8px;
  z-index: 1000;
  div {
    cursor: pointer;
    padding: 4px 8px;
    &:hover {
      background-color: #f0f0f0;
    }
  }
}
.locked-course {
  background-color: #f0f0f0; /* 灰色背景表示锁定 */
  cursor: not-allowed; /* 禁用鼠标指针 */
  opacity: 0.7; /* 降低透明度 */
}
.right-buttons {
  display: flex;
  gap: 10px;
}
</style>