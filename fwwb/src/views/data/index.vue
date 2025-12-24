<template>
  <n-layout>
    <n-layout-header class="header">
  <n-tabs type="segment" animated v-model:value="currentType">
    <n-tab-pane name="department" tab="院系"></n-tab-pane>
    <n-tab-pane name="major" tab="专业"></n-tab-pane>
    <n-tab-pane name="grade" tab="年级"></n-tab-pane>
    <n-tab-pane name="course" tab="课程"></n-tab-pane>
    <n-tab-pane name="teacher" tab="教师"></n-tab-pane>
    <n-tab-pane name="classroom" tab="教室"></n-tab-pane>
    <n-tab-pane name="class" tab="班级"></n-tab-pane>
  </n-tabs>
</n-layout-header>
    <n-layout-content class="content">
      <n-space justify="space-between" align="center" style="margin-bottom: 16px;">
        <n-space>
          <n-input v-model:value="searchQuery" placeholder="请输入查询条件" />
          <n-select v-model:value="searchType" :options="getSearchTypeOptions" placeholder="请选择类别" style="width: 200px;"></n-select>
          <n-button @click="handleSearch">查询</n-button>
          <n-button @click="handleReset">重置</n-button>
        </n-space>
      </n-space>
      <n-space justify="start" align="center" style="margin-bottom: 16px;">
        <n-button type="primary" @click="handleAdd">新建</n-button>
        <n-button @click="handleBatchImport">批量导入</n-button>
        <n-button type="error" @click="handleBatchDelete">批量删除</n-button>
        <input type="file" ref="fileInput" style="display: none;" @change="handleFileUpload" accept=".xlsx,.xls" />
      </n-space>
      <n-data-table
        :columns="currentColumns"
        :data="displayData"
        :row-key="(row) => row.id"
      />
      <n-space justify="space-between" align="center" style="margin-top: 16px;">
        <div>共 {{ totalCount }} 条</div>
        <n-pagination
          v-model:page="currentPage"
          :page-count="Math.ceil(totalCount / pageSize)"
          show-size-picker
          :page-sizes="[10, 20, 30, 40]"
          @update:page="handlePageChange"
          @update:page-size="handlePageSizeChange"
        />
      </n-space>
    </n-layout-content>
  </n-layout>
  <n-modal
    v-model:show="showModal"
    preset="dialog"
    title="确认"
    :content="isBatchDelete ? '你确认要批量删除这些数据吗？' : '你确认要删除这条数据吗？'"
    positive-text="确认"
    negative-text="取消"
    @positive-click="submitCallback"
    @negative-click="cancelCallback"
  />
  <DepartmentModal v-if="currentType === 'department'" v-model:show="addModalVisible" mode="create" @submit="handleDepartmentSubmit"/>
  <MajorModal v-if="currentType ==='major'" v-model:show="addModalVisible" mode="create" @submit="handleMajorSubmit"/>
  <GradeModal v-if="currentType === 'grade'" v-model:show="addModalVisible" mode="create" @submit="handleGradeSubmit"/>
  <CourseModal v-if="currentType === 'course'" v-model:show="addModalVisible" mode="create" @submit="handleCourseSubmit"/>
  <TeacherModal v-if="currentType === 'teacher'" v-model:show="addModalVisible" mode="create" @submit="handleTeacherSubmit"/>
  <ClassroomModal v-if="currentType === 'classroom'" v-model:show="addModalVisible" mode="create" @submit="handleClassroomSubmit"/>
  <ClassModal v-if="currentType === 'class'" v-model:show="addModalVisible" mode="create" @submit="handleClassSubmit"/>

  <!-- 编辑模态框 -->
  <DepartmentModal v-if="currentType === 'department'" v-model:show="editModalVisible" mode="edit" :initialData="currentEditData" @submit="handleDepartmentEditSubmit"/>
  <MajorModal v-if="currentType ==='major'" v-model:show="editModalVisible" mode="edit" :initialData="currentEditData" @submit="handleMajorEditSubmit"/>
  <GradeModal v-if="currentType === 'grade'" v-model:show="editModalVisible" mode="edit" :initialData="currentEditData" @submit="handleGradeEditSubmit"/>
  <CourseModal v-if="currentType === 'course'" v-model:show="editModalVisible" mode="edit" :initialData="currentEditData" @submit="handleCourseEditSubmit"/>
  <TeacherModal v-if="currentType === 'teacher'" v-model:show="editModalVisible" mode="edit" :initialData="currentEditData" @submit="handleTeacherEditSubmit"/>
  <ClassroomModal v-if="currentType === 'classroom'" v-model:show="editModalVisible" mode="edit" :initialData="currentEditData" @submit="handleClassroomEditSubmit"/>
  <ClassModal v-if="currentType === 'class'" v-model:show="editModalVisible" mode="edit" :initialData="currentEditData" @submit="handleClassEditSubmit"/>
</template>

<script lang="ts" setup>
import { ref, computed,h,watch} from 'vue';
import { NLayout, NLayoutHeader, NLayoutContent, NSpace, NButton, NDataTable, NInput, NSelect, NCheckbox, NPagination } from 'naive-ui';
import { useMessage } from 'naive-ui';
import DepartmentModal from './model/DepartmentModal.vue';
import MajorModal from './model/MajorModal.vue';
import GradeModal from './model/GradeModal.vue';
import CourseModal from './model/CourseModal.vue';
import TeacherModal from './model/TeacherModal.vue';
import ClassroomModal from './model/ClassroomModal.vue';
import ClassModal from './model/ClassModal.vue';
const message = useMessage();
const showModal = ref(false);
const addModalVisible = ref(false);
const deleteRowId = ref<number | null>(null); // 用于存储要删除的行的ID
const isBatchDelete = ref(false); // 用于区分是单个删除还是批量删除
const searchQuery = ref('');
const searchType = ref('');
const isSearchClicked = ref(false);
const selectedRows = ref<number[]>([]);
const currentType = ref<string>('department'); // 当前选中的数据类型
const allChecked = ref(false); // 全选状态
// 定义数据结构类型
const editModalVisible = ref(false);
const currentEditData = ref<any>(null);
const currentPage = ref(1);
const pageSize = ref(10); // 使用 ref 创建响应式变量
const totalCount = computed(() => filteredData.value.length);
type Department = {
  id: number;
  contactCode: string;
  contactName: string;
  contactType: string;
  admin: string;
  contactInfo: string;
  actions: string;
};

type Major = {
  id: number;
  belongTo: string;
  majorCode: string;
  majorName: string;
  majorType: string;
  majorDescription: string;
  actions: string;
};

type Grade = {
  id: number;
  belongTo: string;
  gradeName: string;
  level: string;
  startYear: string;
  endYear: string;
  subject: string;
  actions: string;
};

type Course = {
  id: number;
  courseCode: string;
  courseName: string;
  courseType: string;
  courseDescription: string;
  actions: string;
};

type Teacher = {
  id: number;
  teacherId: string;
  teacherName: string;
  gender: string;
  contactInfo: string;
  teachingType: string;
  isActive: string;
  actions: string;
};

type Classroom = {
  id: number;
  belongTo: string;
  building: string;
  step: number;
  roomNumber: string;
  capacity: number;
  actions: string;
};

type Class = {
  id: number;
  belongTo: string;
  className: string;
  grade: string;
  major: string;
  headTeacher: string;
  number: number;
  actions: string;
};

// 定义列和数据
const departmentColumns = [
  {
    title: () => h(NCheckbox, {
      checked: allChecked.value,
      onUpdateChecked: handleAllCheckedChange
    }),
    key: 'selected',
    align: 'center',
    type:'check',
    render: (row: Department) =>
      h(NCheckbox, {
        checked: selectedRows.value.includes(row.id),
        onUpdateChecked: (checked: boolean) => {
          if (checked) {
            selectedRows.value.push(row.id);
          } else {
            selectedRows.value = selectedRows.value.filter(id => id !== row.id);
          }
        }
      })
  },
  { title: '序号', key: 'id' , align: 'center'},
  { title: '院系编码', key: 'contactCode' , align: 'center'},
  { title: '院系名称', key: 'contactName' , align: 'center'},
  { title: '院系类别', key: 'contactType' , align: 'center'},
  { title: '管理员', key: 'admin' , align: 'center'},
  { title: '联系方式', key: 'contactInfo' , align: 'center'},
  {
    title: '操作',
    key: 'actions',
    align: 'center',
    render: (row: Department) =>
      h(
        NSpace,
        { justify: "center" }, // 添加水平居中属性
        [
          h(NButton, {
            type: 'primary',
            size: 'small',
            onClick: () => handleActionClick('禁排设置', row)
          }, '禁排设置'),
          h(NButton, {
            type: 'warning',
            size: 'small',
            onClick: () => handleActionClick('编辑', row)
          }, '编辑'),
          h(NButton, {
            type: 'error',
            size: 'small',
            onClick: () => handleActionClick('删除', row)
          }, '删除')
        ]
      )
  }
] as any;

const majorColumns = [
{
  title: () => h(NCheckbox, {
      checked: allChecked.value,
      onUpdateChecked: handleAllCheckedChange
    }),
    key: 'selected',
    align: 'center',
    render: (row: Major) =>
      h(NCheckbox, {
        checked: selectedRows.value.includes(row.id),
        onUpdateChecked: (checked: boolean) => {
          if (checked) {
            selectedRows.value.push(row.id);
          } else {
            selectedRows.value = selectedRows.value.filter(id => id !== row.id);
          }
        }
      })
  },
  { title: '序号', key: 'id', align: 'center' },
  { title: '所属院系', key: 'belongTo' , align: 'center'},
  { title: '专业编码', key: 'majorCode' , align: 'center'},
  { title: '专业名称', key: 'majorName' , align: 'center'},
  { title: '专业类别', key: 'majorType' , align: 'center'},
  { title: '专业描述', key: 'majorDescription' , align: 'center'},
  {
    title: '操作',
    key: 'actions',
    align: 'center',
    render: (row: Major) =>
      h(
        NSpace,
        { justify: "center" }, // 添加水平居中属性
        [
          h(NButton, {
            type: 'primary',
            size: 'small',
            onClick: () => handleActionClick('禁排设置', row)
          }, '禁排设置'),
          h(NButton, {
            type: 'warning',
            size: 'small',
            onClick: () => handleActionClick('编辑', row)
          }, '编辑'),
          h(NButton, {
            type: 'error',
            size: 'small',
            onClick: () => handleActionClick('删除', row)
          }, '删除')
        ]
      )
  }
] as any;

const gradeColumns = [
{
  title: () => h(NCheckbox, {
      checked: allChecked.value,
      onUpdateChecked: handleAllCheckedChange
    }),
    key: 'selected',
    align: 'center',
    render: (row: Grade) =>
      h(NCheckbox, {
        checked: selectedRows.value.includes(row.id),
        onUpdateChecked: (checked: boolean) => {
          if (checked) {
            selectedRows.value.push(row.id);
          } else {
            selectedRows.value = selectedRows.value.filter(id => id !== row.id);
          }
        }
      })
  },
  { title: '序号', key: 'id' , align: 'center'},
  { title: '所属院系', key: 'belongTo' , align: 'center'},
  { title: '年级名', key: 'gradeName' , align: 'center'},
  { title: '级别', key: 'level' , align: 'center'},
  { title: '开始年份', key: 'startYear', align: 'center' },
  { title: '结束年份', key: 'endYear' , align: 'center'},
  { title: '学制', key: 'subject' , align: 'center'},
  {
    title: '操作',
    key: 'actions',
    align: 'center',
    render: (row: Grade) =>
      h(
        NSpace,
        { justify: "center" }, // 添加水平居中属性
        [
          h(NButton, {
            type: 'primary',
            size: 'small',
            onClick: () => handleActionClick('禁排设置', row)
          }, '禁排设置'),
          h(NButton, {
            type: 'warning',
            size: 'small',
            onClick: () => handleActionClick('编辑', row)
          }, '编辑'),
          h(NButton, {
            type: 'error',
            size: 'small',
            onClick: () => handleActionClick('删除', row)
          }, '删除')
        ]
      )
  }
] as any;

const courseColumns = [
{
  title: () => h(NCheckbox, {
      checked: allChecked.value,
      onUpdateChecked: handleAllCheckedChange
    }),
    key: 'selected',
    align: 'center',
    render: (row: Course) =>
      h(NCheckbox, {
        checked: selectedRows.value.includes(row.id),
        onUpdateChecked: (checked: boolean) => {
          if (checked) {
            selectedRows.value.push(row.id);
          } else {
            selectedRows.value = selectedRows.value.filter(id => id !== row.id);
          }
        }
      })
  },
  { title: '序号', key: 'id' , align: 'center'},
  { title: '课程编码', key: 'courseCode', align: 'center' },
  { title: '课程名称', key: 'courseName' , align: 'center'},
  { title: '课程类别', key: 'courseType', align: 'center' },
  { title: '课程简介', key: 'courseDescription', align: 'center'},
  {
    title: '操作',
    key: 'actions',
    align: 'center',
    render: (row: Course) =>
      h(
        NSpace,
        { justify: "center" }, // 添加水平居中属性
        [
          h(NButton, {
            type: 'primary',
            size: 'small',
            onClick: () => handleActionClick('禁排设置', row)
          }, '禁排设置'),
          h(NButton, {
            type: 'warning',
            size: 'small',
            onClick: () => handleActionClick('编辑', row)
          }, '编辑'),
          h(NButton, {
            type: 'error',
            size: 'small',
            onClick: () => handleActionClick('删除', row)
          }, '删除')
        ]
      )
  }
] as any;

const teacherColumns = [
{
  title: () => h(NCheckbox, {
      checked: allChecked.value,
      onUpdateChecked: handleAllCheckedChange
    }),
    key: 'selected',
    align: 'center',
    render: (row: Teacher) =>
      h(NCheckbox, {
        checked: selectedRows.value.includes(row.id),
        onUpdateChecked: (checked: boolean) => {
          if (checked) {
            selectedRows.value.push(row.id);
          } else {
            selectedRows.value = selectedRows.value.filter(id => id !== row.id);
          }
        }
      })
  },
  { title: '序号', key: 'id' , align: 'center'},
  { title: '教工号', key: 'teacherId', align: 'center' },
  { title: '教师姓名', key: 'teacherName', align: 'center' },
  { title: '性别', key: 'gender' , align: 'center'},
  { title: '联系方式', key: 'contactInfo', align: 'center' },
  { title: '教学类别', key: 'teachingType' , align: 'center'},
  { title: '是否在职', key: 'isActive' , align: 'center'},
  {
    title: '操作',
    key: 'actions',
    align: 'center',
    render: (row: Teacher) =>
      h(
        NSpace,
        { justify: "center" }, // 添加水平居中属性
        [
          h(NButton, {
            type: 'primary',
            size: 'small',
            onClick: () => handleActionClick('禁排设置', row)
          }, '禁排设置'),
          h(NButton, {
            type: 'warning',
            size: 'small',
            onClick: () => handleActionClick('编辑', row)
          }, '编辑'),
          h(NButton, {
            type: 'error',
            size: 'small',
            onClick: () => handleActionClick('删除', row)
          }, '删除')
        ]
      )
  }
] as any;

const classroomColumns = [
{
  title: () => h(NCheckbox, {
      checked: allChecked.value,
      onUpdateChecked: handleAllCheckedChange
    }),
    key: 'selected',
    align: 'center',
    render: (row: Classroom) =>
      h(NCheckbox, {
        checked: selectedRows.value.includes(row.id),
        onUpdateChecked: (checked: boolean) => {
          if (checked) {
            selectedRows.value.push(row.id);
          } else {
            selectedRows.value = selectedRows.value.filter(id => id !== row.id);
          }
        }
      })
  },
  { title: '序号', key: 'id', align: 'center' },
  { title: '所属院系', key: 'belongTo', align: 'center' },
  { title: '教学楼', key: 'building' , align: 'center'},
  { title: '教室楼层', key: 'step' },
  { title: '教室门牌号', key: 'roomNumber' , align: 'center'},
  { title: '容纳人数', key: 'capacity' , align: 'center'},
  {
    title: '操作',
    key: 'actions',
    align: 'center',
    render: (row: Classroom) =>
      h(
        NSpace,
        { justify: "center" }, // 添加水平居中属性
        [
          h(NButton, {
            type: 'primary',
            size: 'small',
            onClick: () => handleActionClick('禁排设置', row)
          }, '禁排设置'),
          h(NButton, {
            type: 'warning',
            size: 'small',
            onClick: () => handleActionClick('编辑', row)
          }, '编辑'),
          h(NButton, {
            type: 'error',
            size: 'small',
            onClick: () => handleActionClick('删除', row)
          }, '删除')
        ]
      )
  }
] as any;

const classColumns = [
{
  title: () => h(NCheckbox, {
      checked: allChecked.value,
      onUpdateChecked: handleAllCheckedChange
    }),
    key: 'selected',
    align: 'center',
    render: (row: Class) =>
      h(NCheckbox, {
        checked: selectedRows.value.includes(row.id),
        onUpdateChecked: (checked: boolean) => {
          if (checked) {
            selectedRows.value.push(row.id);
          } else {
            selectedRows.value = selectedRows.value.filter(id => id !== row.id);
          }
        }
      })
  },
  { title: '序号', key: 'id' , align: 'center'},
  { title: '所属院系', key: 'belongTo', align: 'center'},
  { title: '班级名称', key: 'className' , align: 'center'},
  { title: '所属年级', key: 'grade' , align: 'center'},
  { title: '所属专业', key: 'major' , align: 'center'},
  { title: '班级人数', key: 'number' , align: 'center'},
  { title: '班主任', key: 'headTeacher' , align: 'center'},
  {
    title: '操作',
    key: 'actions',
    align: 'center',
    render: (row: Class) =>
      h(
        NSpace,
        { justify: "center" }, // 添加水平居中属性
        [
          h(NButton, {
            type: 'primary',
            size: 'small',
            onClick: () => handleActionClick('禁排设置', row)
          }, '禁排设置'),
          h(NButton, {
            type: 'warning',
            size: 'small',
            onClick: () => handleActionClick('编辑', row)
          }, '编辑'),
          h(NButton, {
            type: 'error',
            size: 'small',
            onClick: () => handleActionClick('删除', row)
          }, '删除')
        ]
      )
  }
] as any;

// 定义数据
const departmentData = ref<Department[]>([
  { id: 1, contactCode: 'jiyiabjk', contactName: '医学院', contactType: '英语1', admin: 'John', contactInfo: '13939539399', actions: '资料设置 编辑 删除' },
  { id: 2, contactCode: 'cadajokk', contactName: '大数据学院', contactType: '英语2', admin: 'admin', contactInfo: '13939539399', actions: '资料设置 编辑 删除' }
]);

const majorData = ref<Major[]>([
  { id: 1, belongTo: '医学院', majorCode: 'jiyiabjk', majorName: '医学检验技术', majorType: '英语1', majorDescription: '专业描述专业描述', actions: '资料设置 编辑 删除' },
  { id: 2, belongTo: '医学院', majorCode: 'cadajokk', majorName: '康复医学', majorType: '英语2', majorDescription: '专业描述专业描述', actions: '资料设置 编辑 删除' }
]);

const gradeData = ref<Grade[]>([
  { id: 1, belongTo: '医学院', gradeName: '大一', level: '2020级', startYear: '2020年', endYear: '2020年', subject: '4', actions: '资料设置 编辑 删除' },
  { id: 2, belongTo: '医学院', gradeName: '大二', level: '2021级', startYear: '2020年', endYear: '2021年', subject: '4', actions: '资料设置 编辑 删除' }
]);

const courseData = ref<Course[]>([
  { id: 1, courseCode: '医院', courseName: '医学院', courseType: '英语1', courseDescription: '身份证', actions: '资料设置 编辑 删除' },
  { id: 2, courseCode: '医院', courseName: '康复医学', courseType: '英语2', courseDescription: '身份证', actions: '资料设置 编辑 删除' }
]);

const teacherData = ref<Teacher[]>([
  { id: 1, teacherId: '教工', teacherName: '月', gender: '男', contactInfo: '13838358388', teachingType: '英语1', isActive: '是', actions: '资料设置 编辑 删除' },
  { id: 2, teacherId: '教工', teacherName: '年初', gender: '女', contactInfo: '13838358388', teachingType: '英语2', isActive: '是', actions: '资料设置 编辑 删除' }
]);

const classroomData = ref<Classroom[]>([
  { id: 1, belongTo: '医学院', building: '综合楼', step: 3, roomNumber: '301', capacity: 150, actions: '资料设置 编辑 删除' },
  { id: 2, belongTo: '医学院', building: '教学楼', step: 2, roomNumber: '202', capacity: 200, actions: '资料设置 编辑 删除' }
]);

const classData = ref<Class[]>([
  { id: 1, belongTo: '医学院', className: '临床1班', grade: '大一', major: '医学检验技术', number: 30, headTeacher: '张老师', actions: '资料设置 编辑 删除' },
  { id: 2, belongTo: '医学院', className: '康复1班', grade: '大二', major: '康复医学', number: 33, headTeacher: '李老师', actions: '资料设置 编辑 删除' }
]);

// 定义当前列和数据
const currentColumns = ref(departmentColumns);
const currentData = ref<Department[] | Major[] | Grade[] | Course[] | Teacher[] | Classroom[] | Class[]>(departmentData.value);

// 在原有导入和变量声明之后
const getSearchTypeOptions = computed(() => {
    switch (currentType.value) {
        case 'department':
            return [
                { label: '请选择类型', value: '' },
                { label: '院系编码', value: 'contactCode' },
                { label: '院系名称', value: 'contactName' },
                { label: '院系类别', value: 'contactType' },
                { label: '管理员', value: 'admin' },
                { label: '联系方式', value: 'contactInfo' }
            ];
        case'major':
            return [
                { label: '请选择类型', value: '' },
                { label: '所属院系', value: 'belongTo' },
                { label: '专业编码', value:'majorCode' },
                { label: '专业名称', value:'majorName' },
                { label: '专业类别', value:'majorType' },
                { label: '专业描述', value:'majorDescription' }
            ];
        case 'grade':
            return [
                { label: '请选择类型', value: '' },
                { label: '所属院系', value: 'belongTo' },
                { label: '年级名', value: 'gradeName' },
                { label: '级别', value: 'level' },
                { label: '开始年份', value:'startYear' },
                { label: '结束年份', value: 'endYear' },
                { label: '学制', value:'subject' }
            ];
        case 'course':
            return [
                { label: '请选择类型', value: '' },
                { label: '课程编码', value: 'courseCode' },
                { label: '课程名称', value: 'courseName' },
                { label: '课程类别', value: 'courseType' },
                { label: '课程简介', value: 'courseDescription' }
            ];
        case 'teacher':
            return [
                { label: '请选择类型', value: '' },
                { label: '教工号', value: 'teacherId' },
                { label: '教师姓名', value: 'teacherName' },
                { label: '性别', value: 'gender' },
                { label: '联系方式', value: 'contactInfo' },
                { label: '教学类别', value: 'teachingType' },
                { label: '是否在职', value: 'isActive' }
            ];
        case 'classroom':
            return [
                { label: '请选择类型', value: '' },
                { label: '所属院系', value: 'belongTo' },
                { label: '教学楼', value: 'building' },
                { label: '教室楼层', value:'step' },
                { label: '教室门牌号', value: 'roomNumber' },
                { label: '容纳人数', value: 'capacity' }
            ];
        case 'class':
            return [
                { label: '请选择类型', value: '' },
                { label: '所属院系', value: 'belongTo' },
                { label: '班级名称', value: 'className' },
                { label: '所属年级', value: 'grade' },
                { label: '所属专业', value:'major' },
                { label: '班级人数', value: 'number' },
                { label: '班主任', value: 'headTeacher' }
            ];
        default:
            return [];
    }
});
// 处理分页变化的函数
const handlePageChange = (page: number) => {
  currentPage.value = page;
};
// 过滤数据
const filteredData = computed(() => {
  let dataToFilter = currentData.value;
  if (searchType.value ==='major') {
    dataToFilter = majorData.value;
  } else if (searchType.value === 'grade') {
    dataToFilter = gradeData.value;
  } else if (searchType.value === 'course') {
    dataToFilter = courseData.value;
  } else if (searchType.value === 'teacher') {
    dataToFilter = teacherData.value;
  } else if (searchType.value === 'classroom') {
    dataToFilter = classroomData.value;
  } else if (searchType.value === 'class') {
    dataToFilter = classData.value;
  }
  return dataToFilter.filter(item => {
    if (!searchType.value) {
      return true;
    }
    return String(item[searchType.value]).toLowerCase().includes(searchQuery.value.toLowerCase());
  });
});

// 分页显示数据
const displayData = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value;
  const end = start + pageSize.value;
  return filteredData.value.slice(start, end);
});

const handlePageSizeChange = (newPageSize: number) => {
    pageSize.value = newPageSize;
    currentPage.value = 1; // 切换页面大小后，重置到第一页
};
// 切换数据
watch(currentType, (newType) => {
  switch (newType) {
    case 'department':
      currentColumns.value = departmentColumns;
      currentData.value = departmentData.value;
      break;
    case 'major':
      currentColumns.value = majorColumns;
      currentData.value = majorData.value;
      break;
    case 'grade':
      currentColumns.value = gradeColumns;
      currentData.value = gradeData.value;
      break;
    case 'course':
      currentColumns.value = courseColumns;
      currentData.value = courseData.value;
      break;
    case 'teacher':
      currentColumns.value = teacherColumns;
      currentData.value = teacherData.value;
      break;
    case 'classroom':
      currentColumns.value = classroomColumns;
      currentData.value = classroomData.value;
      break;
    case 'class':
      currentColumns.value = classColumns;
      currentData.value = classData.value;
      break;
  }
  isSearchClicked.value = false;
  allChecked.value = false;
  searchType.value = ''; // 重置查询类型
  searchQuery.value = ''; // 重置查询内容
});

// 操作函数
const handleAdd = () => {
  addModalVisible.value = true;
};

const fileInput = ref<HTMLInputElement | null>(null);
const handleBatchImport = () => {
  if (fileInput.value) {
    fileInput.value.click();
  }
};
import * as XLSX from 'xlsx';
const handleFileUpload = (event: Event) => {
  const input = event.target as HTMLInputElement;
  if (input.files && input.files[0]) {
    const file = input.files[0];
    const reader = new FileReader();
    reader.onload = (e) => {
      const data = e.target?.result;
      const workbook = XLSX.read(data, { type: 'binary' });
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      const json = XLSX.utils.sheet_to_json(worksheet) as any[];

      switch (currentType.value) {
        case 'department':
          const newDepartments = json.map((item, index) => ({
            id: departmentData.value.length + index + 1,
            contactCode: item['院系编码'],
            contactName: item['院系名称'],
            contactType: item['院系类别'],
            admin: item['管理员'],
            contactInfo: item['联系方式'],
            actions: '资料设置 编辑 删除'
          }));
          departmentData.value.push(...newDepartments);
          message.success('院系批量导入成功');
          break;
        case'major':
          const newMajors = json.map((item, index) => ({
            id: majorData.value.length + index + 1,
            belongTo: item['所属院系'],
            majorCode: item['专业编码'],
            majorName: item['专业名称'],
            majorType: item['专业类别'],
            majorDescription: item['专业描述'],
            actions: '资料设置 编辑 删除'
          }));
          majorData.value.push(...newMajors);
          message.success('专业批量导入成功');
          break;
        case 'grade':
          const newGrades = json.map((item, index) => ({
            id: gradeData.value.length + index + 1,
            belongTo: item['所属院系'],
            gradeName: item['年级名'],
            level: item['级别'],
            startYear: item['开始年份'],
            endYear: item['结束年份'],
            subject: item['学制'],
            actions: '资料设置 编辑 删除'
          }));
          gradeData.value.push(...newGrades);
          message.success('年级批量导入成功');
          break;
        case 'course':
          const newCourses = json.map((item, index) => ({
            id: courseData.value.length + index + 1,
            courseCode: item['课程编码'],
            courseName: item['课程名称'],
            courseType: item['课程类别'],
            courseDescription: item['课程简介'],
            actions: '资料设置 编辑 删除'
          }));
          courseData.value.push(...newCourses);
          message.success('课程批量导入成功');
          break;
        case 'teacher':
          const newTeachers = json.map((item, index) => ({
            id: teacherData.value.length + index + 1,
            teacherId: item['教工号'],
            teacherName: item['教师姓名'],
            gender: item['性别'],
            contactInfo: item['联系方式'],
            teachingType: item['教学类别'],
            isActive: item['是否在职'],
            actions: '资料设置 编辑 删除'
          }));
          teacherData.value.push(...newTeachers);
          message.success('教师批量导入成功');
          break;
        case 'classroom':
          const newClassrooms = json.map((item, index) => ({
            id: classroomData.value.length + index + 1,
            belongTo: item['所属院系'],
            building: item['教学楼'],
            step: item['教室楼层'],
            roomNumber: item['教室门牌号'],
            capacity: item['容纳人数'],
            actions: '资料设置 编辑 删除'
          }));
          classroomData.value.push(...newClassrooms);
          message.success('教室批量导入成功');
          break;
        case 'class':
          const newClasses = json.map((item, index) => ({
            id: classData.value.length + index + 1,
            belongTo: item['所属院系'],
            className: item['班级名称'],
            grade: item['所属年级'],
            major: item['所属专业'],
            headTeacher: item['班主任'],
            number: item['班级人数'],
            actions: '资料设置 编辑 删除'
          }));
          classData.value.push(...newClasses);
          message.success('班级批量导入成功');
          break;
      }
    };
    reader.readAsBinaryString(file);
    input.value = '';
  }
};

// 批量删除操作
const handleBatchDelete = () => {
  isBatchDelete.value = true;
  showModal.value = true;
};
// 确认删除操作

const submitCallback = () => {
  if (isBatchDelete.value) {
    // 批量删除逻辑
    selectedRows.value.forEach(id => {
      const index = currentData.value.findIndex(item => item.id === id);
      if (index!== -1) {
        currentData.value.splice(index, 1);
      }
    });
    selectedRows.value = []; // 清空选中的行
  } else {
    // 单个删除逻辑
    const index = currentData.value.findIndex((item) => item.id === deleteRowId.value);
    if (index!== -1) {
      currentData.value.splice(index, 1);
    }
  }
  // 重新分配序号
  reassignIds();
  message.success('删除成功');
  showModal.value = false;
};

// 取消删除操作
const cancelCallback = () => {
  message.info('取消删除');
  showModal.value = false;
};
const handleSearch = () => {
  isSearchClicked.value = true;
};

const handleReset = () => {
  searchQuery.value = '';
  searchType.value = '';
  isSearchClicked.value = false;
};
// 处理不同操作的函数
const handleExclusionSetting = (row: Department | any) => {
  console.log('禁排设置操作，当前行数据：', row);
  // 在这里实现禁排设置的具体逻辑，例如弹出模态框进行设置
};


const handleEdit = (row: any) => {
  if (currentType.value === 'class') {
    currentEditData.value = { ...row };
    editModalVisible.value = true;
  }
  else if (currentType.value === 'classroom') {
    currentEditData.value = { ...row };
    editModalVisible.value = true;
  }
  else if (currentType.value === 'course') {
    currentEditData.value = { ...row };
    editModalVisible.value = true;
  }
  else if (currentType.value === 'department') {
    currentEditData.value = { ...row };
    editModalVisible.value = true;
  }
  else if (currentType.value === 'grade') {
    currentEditData.value = { ...row };
    editModalVisible.value = true;
  }
  else if (currentType.value === 'major') {
    currentEditData.value = { ...row };
    editModalVisible.value = true;
  }
  else if (currentType.value === 'teacher') {
    currentEditData.value = { ...row };
    editModalVisible.value = true;
  }
};

// 删除操作
const handleDelete = (row: Department | any) => {
  deleteRowId.value = row.id;
  isBatchDelete.value = false;
  showModal.value = true;
};

// 统一的操作处理函数
const handleActionClick = (action: string, row: Department | any) => {
  switch (action) {
    case '禁排设置':
      handleExclusionSetting(row);
      break;
    case '编辑':
      handleEdit(row);
      break;
    case '删除':
      handleDelete(row);
      break;
    default:
      break;
  }
};


// 处理全选复选框状态改变
const handleAllCheckedChange = (checked: boolean) => {
  if (checked) {
    selectedRows.value = displayData.value.map(item => item.id);
  } else {
    selectedRows.value = [];
  }
  allChecked.value = checked;
};
// 处理院系提交
const handleDepartmentSubmit = (newDepartment: any) => {
  const newId = departmentData.value.length + 1;
  departmentData.value.push({
    id: newId,
    contactCode: newDepartment.contactCode,
    contactName: newDepartment.contactName,
    contactType: newDepartment.contactType,
    admin: newDepartment.admin,
    contactInfo: newDepartment.contactInfo,
    actions: '资料设置 编辑 删除',
  });
  message.success('院系添加成功');
};

// 处理专业提交
const handleMajorSubmit = (newMajor: any) => {
  const newId = majorData.value.length + 1;
  majorData.value.push({
    id: newId,
    belongTo: newMajor.belongTo,
    majorCode: newMajor.majorCode,
    majorName: newMajor.majorName,
    majorType: newMajor.majorType,
    majorDescription: newMajor.majorDescription,
    actions: '资料设置 编辑 删除',
  });
  message.success('专业添加成功');
};

// 处理年级提交
const handleGradeSubmit = (newGrade: any) => {
  const newId = gradeData.value.length + 1;
  gradeData.value.push({
    id: newId,
    belongTo: newGrade.belongTo,
    gradeName: newGrade.gradeName,
    level: newGrade.level,
    startYear: newGrade.startYear,
    endYear: newGrade.endYear,
    subject: newGrade.subject,
    actions: '资料设置 编辑 删除',
  });
  message.success('年级添加成功');
};

// 处理课程提交
const handleCourseSubmit = (newCourse: any) => {
  const newId = courseData.value.length + 1;
  courseData.value.push({
    id: newId,
    courseCode: newCourse.courseCode,
    courseName: newCourse.courseName,
    courseType: newCourse.courseType,
    courseDescription: newCourse.courseDescription,
    actions: '资料设置 编辑 删除',
  });
  message.success('课程添加成功');
};

// 处理教师提交
const handleTeacherSubmit = (newTeacher: any) => {
  const newId = teacherData.value.length + 1;
  teacherData.value.push({
    id: newId,
    teacherId: newTeacher.teacherId,
    teacherName: newTeacher.teacherName,
    gender: newTeacher.gender,
    contactInfo: newTeacher.contactInfo,
    teachingType: newTeacher.teachingType,
    isActive: newTeacher.isActive,
    actions: '资料设置 编辑 删除',
  });
  message.success('教师添加成功');
};

// 处理教室提交
const handleClassroomSubmit = (newClassroom: any) => {
  const newId = classroomData.value.length + 1;
  classroomData.value.push({
    id: newId,
    belongTo: newClassroom.belongTo,
    building: newClassroom.building,
    step: newClassroom.step,
    roomNumber: newClassroom.roomNumber,
    capacity: newClassroom.capacity,
    actions: '资料设置 编辑 删除',
  });
  message.success('教室添加成功');
};

// 处理班级提交
const handleClassSubmit = (newClass: any) => {
  const newId = classData.value.length + 1;
  classData.value.push({
    id: newId,
    belongTo: newClass.belongTo,
    className: newClass.className,
    grade: newClass.grade,
    major: newClass.major,
    headTeacher: newClass.headTeacher,
    number: newClass.number,
    actions: '资料设置 编辑 删除',
  });
  message.success('班级添加成功');
};
// 重新分配序号的函数
const reassignIds = () => {
  switch (currentType.value) {
    case 'department':
      departmentData.value.forEach((item, index) => {
        item.id = index + 1;
      });
      break;
    case 'major':
      majorData.value.forEach((item, index) => {
        item.id = index + 1;
      });
      break;
    case 'grade':
      gradeData.value.forEach((item, index) => {
        item.id = index + 1;
      });
      break;
    case 'course':
      courseData.value.forEach((item, index) => {
        item.id = index + 1;
      });
      break;
    case 'teacher':
      teacherData.value.forEach((item, index) => {
        item.id = index + 1;
      });
      break;
    case 'classroom':
      classroomData.value.forEach((item, index) => {
        item.id = index + 1;
      });
      break;
    case 'class':
      classData.value.forEach((item, index) => {
        item.id = index + 1;
      });
      break;
  }
};
const handleClassEditSubmit = (updatedClass: Class) => {
  const index = classData.value.findIndex((item) => item.id === updatedClass.id);
  if (index!== -1) {
    classData.value[index] = { ...updatedClass };
    currentData.value = classData.value; // 更新当前显示的数据
    reassignIds(); // 重新分配序号
    message.success('班级信息更新成功');
  }
  editModalVisible.value = false;
};
const handleClassroomEditSubmit = (updatedClassroom: any) => {
  const index = classroomData.value.findIndex((item) => item.id === updatedClassroom.id);
  if (index!== -1) {
    classroomData.value[index] = { ...updatedClassroom };
    currentData.value = classroomData.value; // 更新当前显示的数据
    reassignIds(); // 重新分配序号
    message.success('教室信息更新成功');
  }
  editModalVisible.value = false;
};
const handleCourseEditSubmit = (updatedCourse: any) => {
  const index = courseData.value.findIndex((item) => item.id === updatedCourse.id);
  if (index!== -1) {
    courseData.value[index] = { ...updatedCourse };
    currentData.value = courseData.value; // 更新当前显示的数据
    reassignIds(); // 重新分配序号
    message.success('教室信息更新成功');
  }
  editModalVisible.value = false;
};
const handleDepartmentEditSubmit = (updatedDepartment: any) => {
  const index = departmentData.value.findIndex((item) => item.id === updatedDepartment.id);
  if (index!== -1) {
    departmentData.value[index] = { ...updatedDepartment };
    currentData.value = departmentData.value; // 更新当前显示的数据
    reassignIds(); // 重新分配序号
    message.success('教室信息更新成功');
  }
  editModalVisible.value = false;
};
const handleMajorEditSubmit = (updatedMajor: any) => {
  const index = majorData.value.findIndex((item) => item.id === updatedMajor.id);
  if (index!== -1) {
    majorData.value[index] = { ...updatedMajor };
    currentData.value = majorData.value; // 更新当前显示的数据
    reassignIds(); // 重新分配序号
    message.success('教室信息更新成功');
  }
  editModalVisible.value = false;
};
const handleGradeEditSubmit = (updatedGrade: any) => {
  const index = gradeData.value.findIndex((item) => item.id === updatedGrade.id);
  if (index!== -1) {
    gradeData.value[index] = { ...updatedGrade };
    currentData.value = gradeData.value; // 更新当前显示的数据
    reassignIds(); // 重新分配序号
    message.success('教室信息更新成功');
  }
  editModalVisible.value = false;
};
const handleTeacherEditSubmit = (updatedTeacher: any) => {
  const index = teacherData.value.findIndex((item) => item.id === updatedTeacher.id);
  if (index!== -1) {
    teacherData.value[index] = { ...updatedTeacher };
    currentData.value = teacherData.value; // 更新当前显示的数据
    reassignIds(); // 重新分配序号
    message.success('教室信息更新成功');
  }
  editModalVisible.value = false;
};
</script>

<style lang="less" scoped>
.n-layout-header.header {
  padding: 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid #dcdfe6; /* 底部边框 */
}

.n-layout-content.content {
  padding: 16px;
  margin-top: 16px; /* 与 header 的间距 */
}

.nav-button {
  flex: 1; /* 每个按钮平均分配宽度 */
  height: 100%; /* 按钮高度与导航栏高度一致 */
  border: 1px solid #dcdfe6; /* 添加边框 */
  font-weight: bold; /* 按钮文字加粗 */
  text-align: center; /* 文字居中 */
  line-height: 40px; /* 调整行高以适应按钮高度 */
  margin: 0 8px; /* 按钮之间的间距 */
}

.nav-button:hover {
  background-color: #f5f5f5; /* 鼠标悬停时的背景颜色 */
}

.nav-button.active {
  background-color: #f5f5f5; /* 当前选中的按钮背景颜色 */
}
</style>