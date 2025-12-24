<template>
  <n-layout-content class="content">
    <n-tabs type="segment" animated v-model:value="activeTab">
      <!-- 任课视角 -->
      <n-tab-pane name="teacher" tab="任课视角">
        <n-space>
          <n-select
            v-model:value="selectedGrades"
            multiple
            placeholder="选择年级"
            :options="gradeOptions"
            style="width: 200px;"
          />
          <n-button @click="fetchData">查询</n-button>
        </n-space>
        <n-table :bordered="false" :single-line="false">
          <thead>
            <tr>
              <th>年级</th>
              <th>班级名称</th>
              <th v-for="subject in paginatedSubjects" :key="subject">{{ subject }}</th>
            </tr>
          </thead>
          <tbody>
            <template v-for="(grade) in filteredTeacherData" :key="grade.grade">
              <tr v-for="(classInfo, classIndex) in grade.classes" :key="classIndex">
                <td v-if="classIndex === 0" :rowspan="grade.classes.length">{{ grade.grade }}</td>
                <td>{{ classInfo.className }}</td>
                <td v-for="(subject, subjectIndex) in paginatedSubjects" :key="subjectIndex">
                  <n-input
                    v-model:value="classInfo.teachers[subject]"
                    placeholder="输入教师名称"
                    @blur="saveTeacher(classInfo, subject)"
                  />
                </td>
              </tr>
            </template>
          </tbody>
        </n-table>
        <n-space justify="space-between" align="center" style="margin-top: 16px;">
          <div>共 {{ dynamicSubjects.length }} 列</div>
          <n-pagination
            v-model:page="teacherSubjectCurrentPage"
            :page-count="Math.ceil(dynamicSubjects.length / teacherSubjectPageSize)"
            @update:page="handleTeacherSubjectPageChange"
          />
        </n-space>
      </n-tab-pane>

      <!-- 班级视角 -->
      <n-tab-pane name="class" tab="班级视角">
        <n-space>
          <n-select
            v-model:value="selectedClassGrades"
            multiple
            placeholder="选择年级"
            :options="classGradeOptions"
            style="width: 200px;"
          />
          <n-input v-model:value="classSearchQuery" placeholder="输入教学班名称" style="width: 200px;" />
          <n-button @click="fetchClassData">查询</n-button>
        </n-space>
        <n-table :bordered="false" :single-line="false">
          <thead>
            <tr>
              <th>年级</th>
              <th>教学班</th>
              <th>包含班级</th>
              <th>教师</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            <template v-for="(item, index) in paginatedClassData" :key="index">
              <tr v-if="index === 0 || paginatedClassData[index - 1].grade !== item.grade">
                <td :rowspan="countFilteredClasses(item.grade)">{{ item.grade }}</td>
                <td>{{ item.teachingClassName }}</td>
                <td>{{ item.includedClasses.join(', ') }}</td>
                <td>{{ item.teacher }}</td>
                <td>
                  <n-button text type="primary" size="small" @click="showEditClassModal(item)">编辑</n-button>
                  <n-button text type="error" size="small" @click="showDeleteModal(item)">删除</n-button>
                </td>
              </tr>
              <tr v-else>
                <td>{{ item.teachingClassName }}</td>
                <td>{{ item.includedClasses.join(', ') }}</td>
                <td>{{ item.teacher }}</td>
                <td>
                  <n-button text type="primary" size="small" @click="showEditClassModal(item)">编辑</n-button>
                  <n-button text type="error" size="small" @click="showDeleteModal(item)">删除</n-button>
                </td>
              </tr>
            </template>
          </tbody>
        </n-table>
        <n-space justify="space-between" align="center" style="margin-top: 16px;">
          <div>共 {{ filteredClassData.length }} 条</div>
          <n-pagination
            v-model:page="classCurrentPage"
            :page-count="Math.ceil(filteredClassData.length / classPageSize)"
            show-size-picker
            :page-sizes="[10, 20, 30, 40]"
            @update:page="handleClassPageChange"
            @update:page-size="handleClassPageSizeChange"
          />
        </n-space>
      </n-tab-pane>

      <!-- 教师视角 -->
      <n-tab-pane name="subject" tab="教师视角">
        <n-space>
          <n-input v-model:value="teacherSearchQuery" placeholder="输入教师名称" style="width: 200px;" />
          <n-button @click="fetchTeacherData">查询</n-button>
        </n-space>
        <n-table :bordered="false" :single-line="false">
          <thead>
            <tr>
              <th>教师</th>
              <th>任教安排</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(item, index) in paginatedSubjectData" :key="index">
              <td>{{ item.teacher }}</td>
              <td>{{ item.assignments.join(', ') }}</td>
              <td>
                <n-button text type="primary" size="small" @click="showEditTeacherModal(item)">编辑</n-button>
                <n-button text type="error" size="small" @click="showDeleteModal(item)">删除</n-button>
              </td>
            </tr>
          </tbody>
        </n-table>
        <n-space justify="space-between" align="center" style="margin-top: 16px;">
          <div>共 {{ filteredSubjectData.length }} 条</div>
          <n-pagination
            v-model:page="subjectCurrentPage"
            :page-count="Math.ceil(filteredSubjectData.length / subjectPageSize)"
            show-size-picker
            :page-sizes="[10, 20, 30, 40]"
            @update:page="handleSubjectPageChange"
            @update:page-size="handleSubjectPageSizeChange"
          />
        </n-space>
      </n-tab-pane>
    </n-tabs>

    <!-- 删除确认模态框 -->
    <n-modal
      v-model:show="showDeleteModalVisible"
      :mask-closable="false"
      preset="dialog"
      title="确认删除"
      content="你确认要删除这条记录吗？"
      positive-text="确认"
      negative-text="取消"
      @positive-click="confirmDelete"
      @negative-click="cancelDelete"
    />

    <!-- 编辑班级模态框 -->
    <n-modal v-model:show="showEditClassModalVisible">
      <n-card style="width: 600px;" title="编辑教学班">
        <n-form>
          <n-form-item label="教学班名称">
            <n-input 
              v-model:value="currentEditClass.teachingClassName" 
              placeholder="教学班名称" 
              disabled
            />
          </n-form-item>
          <n-form-item label="包含班级">
            <n-input 
              v-model:value="currentEditClass.includedClassesStr" 
              placeholder="输入包含班级，多个班级用逗号分隔" 
            />
          </n-form-item>
          <n-form-item label="教师">
            <n-input v-model:value="currentEditClass.teacher" placeholder="输入教师名称" />
          </n-form-item>
          <n-button type="primary" @click="saveEditClass">保存</n-button>
        </n-form>
      </n-card>
    </n-modal>

    <!-- 教师视角模态框 -->
    <n-modal v-model:show="showEditTeacherModalVisible">
      <n-card style="width: 600px;" title="编辑教师">
        <n-form>
          <n-form-item label="教师名称">
            <n-input v-model:value="currentEditTeacher.teacher" placeholder="输入教师名称" disabled />
          </n-form-item>
          <n-form-item label="任教安排">
            <n-input v-model:value="currentEditTeacher.assignmentsStr" type="textarea" placeholder="输入任教安排" />
          </n-form-item>
          <n-button type="primary" @click="saveEditTeacher">保存</n-button>
        </n-form>
      </n-card>
    </n-modal>
  </n-layout-content>
  <!-- 保存按钮 -->
  <div class="save-button-container">
    <n-button type="primary" @click="saveAllChanges">保存</n-button>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { NLayoutContent, NTabs, NTabPane, NTable, NButton, NSelect, NSpace, NInput, NModal, NCard, NForm, NFormItem, NPagination } from 'naive-ui';
import { useMessage } from 'naive-ui';

const message = useMessage();

const activeTab = ref('teacher');

// 虚拟教师姓名列表
const virtualTeachers = [
  '王小明', '李小红', '张大力', '刘小华', '陈小云',
  '赵小刚', '钱小丽', '孙小强', '周小兰', '吴小杰'
];

// 随机获取虚拟教师姓名
const getRandomTeacher = () => {
  return virtualTeachers[Math.floor(Math.random() * virtualTeachers.length)];
};

// 任课视角数据
const teacherData = ref([
  {
    grade: '2022级',
    classes: [
      { className: '计算机221班', teachers: {} },
      { className: '计算机222班', teachers: {} },
      { className: '计算机223班', teachers: {} },
      { className: '计算机224班', teachers: {} },
      { className: '计算机225班', teachers: {} },
      { className: '计算机226班', teachers: {} },
      { className: '计算机227班', teachers: {} },
      { className: '软工221班', teachers: {} },
      { className: '软工222班', teachers: {} }
    ]
  },
  {
    grade: '2023级',
    classes: [
      { className: '计算机231班', teachers: {} },
      { className: '计算机232班', teachers: {} },
      { className: '计算机233班', teachers: {} },
      { className: '计算机234班', teachers: {} },
      { className: '计算机235班', teachers: {} },
      { className: '计算机236班', teachers: {} },
      { className: '计算机237班', teachers: {} },
      { className: '软工231班', teachers: {} },
      { className: '软工232班', teachers: {} }
    ]
  },
  {
    grade: '2024级',
    classes: [
      { className: '计算机241班', teachers: {} },
      { className: '计算机242班', teachers: {} },
      { className: '计算机243班', teachers: {} },
      { className: '计算机244班', teachers: {} },
      { className: '计算机245班', teachers: {} },
      { className: '计算机246班', teachers: {} },
      { className: '计算机247班', teachers: {} },
      { className: '软工241班', teachers: {} },
      { className: '软工242班', teachers: {} }
    ]
  },
  {
    grade: '2025级',
    classes: [
      { className: '计算机251班', teachers: {} },
      { className: '计算机252班', teachers: {} },
      { className: '计算机253班', teachers: {} },
      { className: '计算机254班', teachers: {} },
      { className: '计算机255班', teachers: {} },
      { className: '计算机256班', teachers: {} },
      { className: '计算机257班', teachers: {} },
      { className: '软工251班', teachers: {} },
      { className: '软工252班', teachers: {} }
    ]
  }
]);

// 科目列表
const dynamicSubjects = ref([
  'Web 服务器开发',
  '大学英语',
  '人工智能',
  '网络安全',
  '云计算与大数据',
  '网络工程'
]);

// 初始化教师数据 - 为每个班级的每个科目分配随机教师
teacherData.value.forEach(grade => {
  grade.classes.forEach(classInfo => {
    dynamicSubjects.value.forEach(subject => {
      classInfo.teachers[subject] = getRandomTeacher();
    });
  });
});

// 班级视角数据
const classData = ref([
  { 
    grade: '2022级', 
    teachingClassName: 'Web 服务器开发#1班', 
    includedClasses: ['计算机221班', '计算机222班'],
    teacher: '王小明'
  },
  { 
    grade: '2022级', 
    teachingClassName: '大学英语#1班', 
    includedClasses: ['计算机223班', '计算机224班'],
    teacher: '李小红'
  },
  { 
    grade: '2022级', 
    teachingClassName: '人工智能#1班', 
    includedClasses: ['计算机225班', '计算机226班'],
    teacher: '张大力'
  },
  { 
    grade: '2022级', 
    teachingClassName: '网络安全#1班', 
    includedClasses: ['计算机227班', '软工221班'],
    teacher: '刘小华'
  },
  { 
    grade: '2022级', 
    teachingClassName: '云计算与大数据#1班', 
    includedClasses: ['软工222班'],
    teacher: '陈小云'
  },
  { 
    grade: '2022级', 
    teachingClassName: '网络工程#1班', 
    includedClasses: ['计算机221班', '计算机222班'],
    teacher: '赵小刚'
  },
  { 
    grade: '2023级', 
    teachingClassName: 'Web 服务器开发#1班', 
    includedClasses: ['计算机231班', '计算机232班'],
    teacher: '钱小丽'
  },
  { 
    grade: '2023级', 
    teachingClassName: '大学英语#1班', 
    includedClasses: ['计算机233班', '计算机234班'],
    teacher: '孙小强'
  },
  { 
    grade: '2023级', 
    teachingClassName: '人工智能#1班', 
    includedClasses: ['计算机235班', '计算机236班'],
    teacher: '周小兰'
  },
  { 
    grade: '2023级', 
    teachingClassName: '网络安全#1班', 
    includedClasses: ['计算机237班', '软工231班'],
    teacher: '吴小杰'
  },
  { 
    grade: '2023级', 
    teachingClassName: '云计算与大数据#1班', 
    includedClasses: ['软工232班'],
    teacher: '王小明'
  },
  { 
    grade: '2023级', 
    teachingClassName: '网络工程#1班', 
    includedClasses: ['计算机231班', '计算机232班'],
    teacher: '李小红'
  }
]);

// 教师视角数据
const subjectData = ref([
  { teacher: '王小明', assignments: ['Web 服务器开发#1班', '人工智能#1班'] },
  { teacher: '李小红', assignments: ['网络安全#1班', '云计算与大数据#1班'] },
  { teacher: '张大力', assignments: ['大学英语#1班', '网络工程#1班'] },
  { teacher: '刘小华', assignments: ['人工智能#1班', '网络安全#1班'] }
]);

// 年级选项
const gradeOptions = ref([
  { label: '2022级', value: '2022级' },
  { label: '2023级', value: '2023级' },
  { label: '2024级', value: '2024级' },
  { label: '2025级', value: '2025级' }
]);

// 选中的年级
const selectedGrades = ref<string[]>([]);

// 过滤后的教师数据
const filteredTeacherData = computed(() => {
  return selectedGrades.value.length === 0 ? teacherData.value : teacherData.value.filter(grade => selectedGrades.value.includes(grade.grade));
});

// 查询数据
const fetchData = () => {
  message.success('查询成功');
};

// 班级视角年级选项
const classGradeOptions = ref([...new Set(classData.value.map(item => item.grade))].map(grade => ({
  label: grade,
  value: grade
})));

// 班级视角选中的年级
const selectedClassGrades = ref<string[]>([]);

// 班级查询输入框
const classSearchQuery = ref('');

// 过滤后的班级数据
const filteredClassData = computed(() => {
  let filteredData = selectedClassGrades.value.length === 0 ? classData.value : classData.value.filter(item => selectedClassGrades.value.includes(item.grade));
  if (classSearchQuery.value) {
    filteredData = filteredData.filter(item => item.teachingClassName.includes(classSearchQuery.value));
  }
  return filteredData;
});

// 计算每个年级在过滤后班级数量
const countFilteredClasses = (grade: string) => {
  return filteredClassData.value.filter(item => item.grade === grade).length;
};

// 班级视角查询数据
const fetchClassData = () => {
  message.success('查询成功');
};

// 教师查询输入框
const teacherSearchQuery = ref('');

// 过滤后的教师数据
const filteredSubjectData = computed(() => {
  if (teacherSearchQuery.value) {
    return subjectData.value.filter(item => item.teacher.includes(teacherSearchQuery.value));
  }
  return subjectData.value;
});

// 教师视角查询数据
const fetchTeacherData = () => {
  message.success('查询成功');
};

// 删除确认模态框
const showDeleteModalVisible = ref(false);
const itemToDelete = ref<any>(null);

const showDeleteModal = (item: any) => {
  itemToDelete.value = item;
  showDeleteModalVisible.value = true;
};

const confirmDelete = () => {
  // 班级视角删除逻辑
  if (classData.value.some(item => item === itemToDelete.value)) {
    const index = classData.value.findIndex(item => item === itemToDelete.value);
    if (index !== -1) {
      classData.value.splice(index, 1);
    }
  }
  // 教师视角删除逻辑
  if (subjectData.value.some(item => item === itemToDelete.value)) {
    const index = subjectData.value.findIndex(item => item === itemToDelete.value);
    if (index !== -1) {
      subjectData.value.splice(index, 1);
    }
  }
  message.success('删除成功');
  showDeleteModalVisible.value = false;
};

const cancelDelete = () => {
  message.info('取消删除');
  showDeleteModalVisible.value = false;
};

// 编辑班级模态框
const showEditClassModalVisible = ref(false);
const currentEditClass = ref<any>({
  teachingClassName: '',
  includedClasses: [],
  includedClassesStr: '',
  teacher: ''
});

const showEditClassModal = (item: any) => {
  currentEditClass.value = {
    ...item,
    includedClassesStr: item.includedClasses.join(', ')
  };
  showEditClassModalVisible.value = true;
};

const saveEditClass = () => {
  if (currentEditClass.value) {
    const index = classData.value.findIndex(item => item.teachingClassName === currentEditClass.value.teachingClassName);
    if (index !== -1) {
      // 处理包含班级字符串
      currentEditClass.value.includedClasses = currentEditClass.value.includedClassesStr
        .split(',')
        .map((cls: string) => cls.trim())
        .filter((cls: string) => cls);
      
      classData.value[index] = { ...currentEditClass.value };
      message.success('保存成功');
    } else {
      message.error('未找到对应的教学班');
    }
  }
  showEditClassModalVisible.value = false;
};

// 编辑教师模态框
const showEditTeacherModalVisible = ref(false);
const currentEditTeacher = ref<any>({
  teacher: '',
  assignments: [],
  assignmentsStr: ''
});

const showEditTeacherModal = (item: any) => {
  currentEditTeacher.value = {
    ...item,
    assignmentsStr: item.assignments.join(', ')
  };
  showEditTeacherModalVisible.value = true;
};

const saveEditTeacher = () => {
  if (currentEditTeacher.value) {
    const index = subjectData.value.findIndex(item => item.teacher === currentEditTeacher.value.teacher);
    if (index !== -1) {
      currentEditTeacher.value.assignments = currentEditTeacher.value.assignmentsStr.split(', ');
      subjectData.value[index] = { ...currentEditTeacher.value };
      message.success('保存成功');
    }
  }
  showEditTeacherModalVisible.value = false;
};

// 任课视角分页逻辑
const teacherSubjectCurrentPage = ref(1);
const teacherSubjectPageSize = 4;

const paginatedSubjects = computed(() => {
  const start = (teacherSubjectCurrentPage.value - 1) * teacherSubjectPageSize;
  const end = start + teacherSubjectPageSize;
  return dynamicSubjects.value.slice(start, end);
});

const handleTeacherSubjectPageChange = (page: number) => {
  teacherSubjectCurrentPage.value = page;
};

// 班级视角分页逻辑
const classCurrentPage = ref(1);
const classPageSize = ref(10);

const paginatedClassData = computed(() => {
  const start = (classCurrentPage.value - 1) * classPageSize.value;
  const end = start + classPageSize.value;
  return filteredClassData.value.slice(start, end);
});

const handleClassPageChange = (page: number) => {
  classCurrentPage.value = page;
};

const handleClassPageSizeChange = (newPageSize: number) => {
  classPageSize.value = newPageSize;
  classCurrentPage.value = 1;
};

// 教师视角分页逻辑
const subjectCurrentPage = ref(1);
const subjectPageSize = ref(10);

const paginatedSubjectData = computed(() => {
  const start = (subjectCurrentPage.value - 1) * subjectPageSize.value;
  const end = start + subjectPageSize.value;
  return filteredSubjectData.value.slice(start, end);
});

const handleSubjectPageChange = (page: number) => {
  subjectCurrentPage.value = page;
};

const handleSubjectPageSizeChange = (newPageSize: number) => {
  subjectPageSize.value = newPageSize;
  subjectCurrentPage.value = 1;
};

const saveTeacher = (classInfo: any, subject: string) => {
  const teacherName = classInfo.teachers[subject];
  if (teacherName) {
    message.success(`${classInfo.className}的${subject}教师已保存`);
  }
};

// 保存所有更改
const saveAllChanges = () => {
  message.success('所有更改已保存');
};
</script>

<style scoped lang="less">
.content {
  padding: 70px;
  position: relative;
}

.n-table {
  width: 100%;
  margin-top: 16px;
  text-align: center;
}

.n-button {
  margin-right: 8px;
}

.n-button.text {
  border: none;
  background: none;
  padding: 0;
}

.save-button-container {
  position: absolute;
  bottom: 30px;
  right: 30px;
}
</style>