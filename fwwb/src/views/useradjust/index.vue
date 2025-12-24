<template>
  <div class="teacher-non-teaching-time">
    <!-- 课表和按钮外层框 -->
    <div class="outer-container">
      <!-- 课表区域 -->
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
                <td
                  v-for="day in dayList"
                  :key="day"
                  @contextmenu.prevent="showContextMenu($event, day, periodIndex)"
                  :class="{ 'moved-cell': hasMovedCourse(day, periodIndex) }"
                >
                  <draggable
                    v-model="scheduleData[`${day}-${periodIndex}`]"
                    group="courses"
                    @start="onDragStart($event)"
                    @end="onDragEnd($event)"
                    item-key="id"
                  >
                    <template #item="{ element }">
                      <div
                        class="course-item"
                        :style="{ backgroundColor: getBackgroundColor(element) }"
                      >
                        {{ element.name }} ({{ element.teacher }})<br>{{ element.classroom }}
                      </div>
                    </template>
                  </draggable>
                </td>
              </tr>
            </tbody>
          </n-table>
        </div>
      </div>

      <!-- 保存和重置按钮 -->
      <div style="display: flex; justify-content: flex-end; margin-top: 16px;">
        <n-button type="default" size="small" @click="resetSettings">重置</n-button>
        <n-button type="primary" size="small" @click="saveSettings">保存</n-button>
      </div>
    </div>

    <!-- 右键菜单 -->
    <div v-if="contextMenuVisible" class="context-menu" :style="{ top: contextMenuTop + 'px', left: contextMenuLeft + 'px' }">
      <div @click="handleSpaceUnreasonable">空间不合理</div>
      <div @click="handleOther">其他</div>
    </div>

    <!-- 模态框：空间不合理 -->
    <n-modal v-model:show="showSpaceUnreasonableModal" preset="card" style="width: 50%">
      <n-card title="空间不合理" :bordered="false" size="huge" role="dialog" aria-modal="true">
        <div>
          <p style="margin-bottom: 5px;">请选择希望换到的教室</p>
          <div class="select-container">
            <n-select
              v-model:value="selectedCampus"
              :options="campusOptions"
              @update:value="handleCampusChange"
              placeholder="请选择校区"
              style="width: 120px; margin-right: 10px;"
            />
            <n-select
              v-model:value="selectedBuilding"
              :options="buildingOptions"
              @update:value="handleBuildingChange"
              placeholder="请选择楼"
              style="width: 120px; margin-right: 10px;"
            />
            <n-select
              v-model:value="selectedFloor"
              :options="floorOptions"
              @update:value="handleFloorChange"
              placeholder="请选择层"
              style="width: 120px; margin-right: 10px;"
            />
            <n-select
              v-model:value="selectedClassroom"
              :options="classroomOptions"
              placeholder="请选择教室"
              style="width: 120px;"
            />
          </div>
        </div>
        <template #footer>
          <n-button @click="showSpaceUnreasonableModal = false">取消</n-button>
          <n-button type="primary" :disabled="isSpaceUnreasonableDisabled" @click="confirmSpaceUnreasonable">确认</n-button>
        </template>
      </n-card>
    </n-modal>

    <!-- 模态框：其他 -->
    <n-modal v-model:show="showOtherModal" preset="card" style="width: 50%">
      <n-card title="其他" :bordered="false" size="huge" role="dialog" aria-modal="true">
        <n-input v-model:value="otherReason" placeholder="请输入" />
        <template #footer>
          <n-button @click="showOtherModal = false">取消</n-button>
          <n-button type="primary" :disabled="isOtherDisabled" @click="confirmOther">确认</n-button>
        </template>
      </n-card>
    </n-modal>
  </div>
</template>
<script lang="ts" setup>
import { NButton, NTable, NModal, NCard, NSelect, NInput, useMessage, useNotification } from 'naive-ui';
import { ref, onMounted, onUnmounted, computed } from 'vue';
import draggable from 'vuedraggable';
const notification = useNotification();
const message = useMessage();
onMounted(() => {
  document.addEventListener('mousedown', handleOutsideClick);
  // 页面加载时显示通知
  notification.create({
    title: '操作提示',
    description: '如果您对时间不满意，可以拖拽到你期望的时间上；也可以右键进行空间不满意以及其他的反馈',
    meta: new Date().toLocaleString(),
    onAfterLeave: () => {
      message.success('已查看提示');
    }
  });
});
// 星期列表
const dayList = ['星期一', '星期二', '星期三', '星期四', '星期五', '星期六', '星期日'];

// 课次列表
const periodList = [
  '第1节 08:00 - 08:45', '第2节 08:55 - 09:40', '第3节 09:50 - 10:35', '第4节 10:55 - 11:40',
  '第5节 11:50 - 12:35', '第6节 14:00 - 14:45', '第7节 14:55 - 15:40', '第8节 16:00 - 16:45',
  '第9节 16:55 - 17:40', '第10节 18:00 - 18:45', '第11节 19:00 - 19:45', '第12节 20:00 - 20:45'
];

// 定义课程对象的类型
type Course = {
  id: number;
  name: string;
  teacher: string;
  classroom: string;
  day: string;
  periodIndex: number;
  originalPosition?: string;
  dragged?: boolean;
  spaceUnreasonable?: { campus: string; building: string; floor: string; classroom: string }; // 空间不合理数据
  otherReason?: string; // 其他数据
};

// 课程数据，包含固定的星期和课次信息
const courses = ref<Course[]>([
  { id: 1, name: '计算机网络', teacher: '张三', classroom: '综合楼3-301', day: '星期一', periodIndex: 0 },
  { id: 2, name: '组成原理', teacher: '李四', classroom: '综合楼3-302', day: '星期二', periodIndex: 1 },
  { id: 3, name: '数据结构', teacher: '王五', classroom: '综合楼3-303', day: '星期三', periodIndex: 2 },
  { id: 4, name: '操作系统', teacher: '赵六', classroom: '综合楼3-304', day: '星期四', periodIndex: 3 },
  // 添加更多课程...
]);

// 课表数据
const scheduleData = ref<{ [key: string]: Course[] }>({});

// 初始化课表数据
const initializeScheduleData = () => {
  dayList.forEach(day => {
    periodList.forEach((_, periodIndex) => {
      scheduleData.value[`${day}-${periodIndex}`] = [];
    });
  });

  // 将课程数据放入课表中
  courses.value.forEach(course => {
    const key = `${course.day}-${course.periodIndex}`;
    course.originalPosition = key; // 记录初始位置
    scheduleData.value[key].push(course);
  });
};

initializeScheduleData();

// 保存设置的方法
const saveSettings = () => {
  // 遍历所有课程数据
  courses.value.forEach(course => {
    const currentPosition = Object.entries(scheduleData.value).find(([, value]) =>
      value.some(item => item.id === course.id)
    )?.[0];

    // 输出课程的时间信息
    console.log(`课程名称：${course.name}`);
    console.log(`时间：${currentPosition}`);

    // 输出空间不合理数据
    if (course.spaceUnreasonable) {
      console.log('空间不合理数据：', course.spaceUnreasonable);
    } 
    else {
      console.log('空间不合理数据：无');
    }

    // 输出其他数据
    if (course.otherReason) {
      console.log('其他数据：', course.otherReason);
    } 
    else {
      console.log('其他数据：无');
    }

    console.log('-----------------------------');
  });

  message.success('保存成功');
};

// 重置设置的方法
const resetSettings = () => {
  initializeScheduleData();
  message.success('课表已重置');
};

// 右键菜单逻辑
const contextMenuVisible = ref(false);
const contextMenuTop = ref(0);
const contextMenuLeft = ref(0);
const showSpaceUnreasonableModal = ref(false);
const showOtherModal = ref(false);

// 在右键菜单中设置选中的课程 ID
const showContextMenu = (event: MouseEvent, day: string, periodIndex: number) => {
  const coursesInCell = scheduleData.value[`${day}-${periodIndex}`];
  if (coursesInCell.length > 0) {
    selectedCourseId.value = coursesInCell[0].id;
    contextMenuTop.value = event.clientY;
    contextMenuLeft.value = event.clientX;
    contextMenuVisible.value = true;
  }
};

const handleSpaceUnreasonable = () => {
  showSpaceUnreasonableModal.value = true;
  contextMenuVisible.value = false;
};

const handleOther = () => {
  showOtherModal.value = true;
  contextMenuVisible.value = false;
};

// 点击外部关闭右键菜单
const handleOutsideClick = (event: MouseEvent) => {
  const contextMenu = document.querySelector('.context-menu');
  if (contextMenu && contextMenuVisible.value && !contextMenu.contains(event.target as Node)) {
    contextMenuVisible.value = false;
  }
};

onMounted(() => {
  document.addEventListener('mousedown', handleOutsideClick);
});

onUnmounted(() => {
  document.removeEventListener('mousedown', handleOutsideClick);
});

// 拖拽开始事件
const onDragStart = (event: any) => {
  const draggedItem = event.item as Course;
  draggedItem.dragged = true;
};

// 拖拽结束事件
const onDragEnd = (event: any) => {
  const draggedItem = event.item as Course;
  draggedItem.dragged = false;
};

// 获取背景颜色
const getBackgroundColor = (element: Course) => {
  const currentPosition = Object.entries(scheduleData.value).find(([, value]) =>
    value.some(item => item.id === element.id)
  )?.[0];
  if (element.dragged) {
    return '#e6f7ff'; // 拖拽时的颜色
  } else if (currentPosition === element.originalPosition) {
    return '#fdfdfd'; // 初始颜色
  } else {
    return '#fff6cc'; // 拖拽后的颜色
  }
};

// 判断该单元格是否有移动后的课程
const hasMovedCourse = (day: string, periodIndex: number) => {
  const coursesInCell = scheduleData.value[`${day}-${periodIndex}`];
  return coursesInCell.some(course => course.originalPosition !== `${day}-${periodIndex}`);
};

// 模态框：空间不合理
const selectedCampus = ref(''); // 选择的校区
const selectedBuilding = ref(''); // 选择的楼
const selectedFloor = ref(''); // 选择的层
const selectedClassroom = ref(''); // 选择的教室

const campusOptions = ref([
  { label: '一校区', value: 'one' },
  { label: '二校区', value: 'two' }
]); // 校区选项

const buildingOptions = ref([
  { label: '一号楼', value: 'building1' },
  { label: '二号楼', value: 'building2' }
]); // 楼选项

const floorOptions = ref([
  { label: '一层', value: 'floor1' },
  { label: '二层', value: 'floor2' }
]); // 层选项

const classroomOptions = ref([
  { label: '一教室', value: 'class1' },
  { label: '二教室', value: 'class2' }
]); // 教室选项

// 校区对应的楼、层、教室数据
const campusData = ref({
  one: {
    buildings: [
      { label: '一号楼', value: 'building1', floors: [{ label: '一层', value: 'floor1', classrooms: [{ label: '一教室', value: 'class1' }] }] },
      { label: '二号楼', value: 'building2', floors: [{ label: '一层', value: 'floor1', classrooms: [{ label: '二教室', value: 'class2' }] }] }
    ]
  },
  two: {
    buildings: [
      { label: '三号楼', value: 'building3', floors: [{ label: '一层', value: 'floor1', classrooms: [{ label: '三教室', value: 'class3' }] }] },
      { label: '四号楼', value: 'building4', floors: [{ label: '一层', value: 'floor1', classrooms: [{ label: '四教室', value: 'class4' }] }] }
    ]
  }
});

// 更新楼选项
const handleCampusChange = (value: string) => {
  const selectedCampusData = campusData.value[value];
  buildingOptions.value = selectedCampusData.buildings.map(b => ({ label: b.label, value: b.value }));
  selectedBuilding.value = '';
  floorOptions.value = [];
  classroomOptions.value = [];
};

// 更新层选项
const handleBuildingChange = (value: string) => {
  const selectedCampusData = campusData.value[selectedCampus.value];
  const selectedBuildingData = selectedCampusData.buildings.find(b => b.value === value);
  if (selectedBuildingData) {
    floorOptions.value = selectedBuildingData.floors.map(f => ({ label: f.label, value: f.value }));
    selectedFloor.value = '';
    classroomOptions.value = [];
  }
};

// 更新教室选项
const handleFloorChange = (value: string) => {
  const selectedCampusData = campusData.value[selectedCampus.value];
  const selectedBuildingData = selectedCampusData.buildings.find(b => b.value === selectedBuilding.value);
  if (selectedBuildingData) {
    const selectedFloorData = selectedBuildingData.floors.find(f => f.value === value);
    if (selectedFloorData) {
      classroomOptions.value = selectedFloorData.classrooms.map(c => ({ label: c.label, value: c.value }));
      selectedClassroom.value = '';
    }
  }
};

const otherReason = ref(''); // 其他原因

const confirmSpaceUnreasonable = () => {
  const selectedCourse = courses.value.find(course => course.id === selectedCourseId.value);
  if (selectedCourse) {
    selectedCourse.spaceUnreasonable = {
      campus: selectedCampus.value,
      building: selectedBuilding.value,
      floor: selectedFloor.value,
      classroom: selectedClassroom.value
    };
  }
  message.success(`已选择校区：${selectedCampus.value}，楼：${selectedBuilding.value}，层：${selectedFloor.value}，教室：${selectedClassroom.value}`);
  showSpaceUnreasonableModal.value = false;
};

const confirmOther = () => {
  const selectedCourse = courses.value.find(course => course.id === selectedCourseId.value);
  if (selectedCourse) {
    selectedCourse.otherReason = otherReason.value;
  }
  message.success(`其他原因：${otherReason.value}`);
  showOtherModal.value = false;
};

// 判断空间不合理模态框的确定按钮是否禁用
const isSpaceUnreasonableDisabled = computed(() => {
  return!selectedCampus.value ||!selectedBuilding.value ||!selectedFloor.value ||!selectedClassroom.value;
});

// 判断其他模态框的确定按钮是否禁用
const isOtherDisabled = computed(() => {
  return!otherReason.value;
});

// 记录当前选中的课程 ID
const selectedCourseId = ref<number | null>(null);


</script>
<style lang="less" scoped>
.teacher-non-teaching-time {
  padding: 16px;
}

.outer-container {
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  padding: 16px;
}

.schedule-settings {
  border: 1px solid #e4e7ed;
  border-radius: 4px;
}

.schedule-header {
  background-color: #f4f5f7;
}

.n-table {
  table-layout: fixed;
  width: 100%;
  border-collapse: collapse;
}

.n-table th,
.n-table td {
  min-width: 100px;
  max-width: 200px;
  word-break: break-word;
  overflow-wrap: break-word;
  white-space: normal;
  text-align: center;
  vertical-align: middle;
  border: 1px solid #e4e7ed;
}

.course-item {
  padding: 8px;
  margin: 4px;
  border-radius: 4px;
  cursor: move;
}

.n-button {
  margin-right: 8px;
  margin-bottom: 8px;

  &.set-teacher {
    border: 2px solid #ffe58f;
  }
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

.moved-cell {
  background-color: #fff6cc; /* 拖拽后单元格的背景颜色，与课程项一致 */
}

.select-container {
  display: flex;
  align-items: center;
}
</style>