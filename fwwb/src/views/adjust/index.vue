<template>
  <n-layout>
    <n-layout-header class="header">
      <!-- Header content -->
    </n-layout-header>
    <n-layout-content class="content">
      <!-- 教师调课申请部分 -->
      <div class="teacher-course-adjustment-container">
        <div class="teacher-course-adjustment-title">教师调课申请</div>
        <div class="teacher-course-adjustment">
          <div
            v-for="(item, index) in paginatedTeacherCourseAdjustmentData"
            :key="index"
            class="adjustment-item"
            :class="{ 'animate-left': animateLeft }"
          >
            <div class="adjustment-title">调课申请</div>
            <div class="adjustment-info">
              <div>教师：{{ item.teacher }}</div>
              <div>调课时间：{{ item.adjustmentTime }}</div>
              <div>调课申请详情描述：{{ item.description }}</div>
            </div>
            <div class="adjustment-actions">
              <n-button type="primary" @click="handleApprove(index)">批准</n-button>
              <n-button @click="handleReject(index)">驳回</n-button>
            </div>
          </div>
          <!-- 省略号指示器 -->
          <div v-if="teacherCourseAdjustmentData.length > 5" class="ellipsis-indicator">...</div>
        </div>
        <n-space justify="space-between" align="center" style="margin-top: 16px;">
          <div>共 {{ teacherCourseAdjustmentData.length }} 条</div>
          <n-pagination
            v-model:page="teacherCurrentPage"
            :page-count="Math.ceil(teacherCourseAdjustmentData.length / teacherPageSize)"
            @update:page="handleTeacherPageChange"
          />
        </n-space>
      </div>

      <!-- 新增间隔区域 -->
      <div class="separator" />

      <!-- 冲突检测与处理表格部分 -->
      <div class="conflict-detection-container">
        <div class="conflict-detection-title">冲突监测和处理</div>
        <n-data-table :columns="conflictColumns" :data="paginatedConflictData" :row-key="(row) => row.id" />
        <n-space justify="space-between" align="center" style="margin-top: 16px;">
          <div>共 {{ conflictData.length }} 条</div>
          <n-pagination
            v-model:page="conflictCurrentPage"
            :page-count="Math.ceil(conflictData.length / conflictPageSize)"
            show-size-picker
            :page-sizes="[10, 20, 30, 40]"
            @update:page="handleConflictPageSizeChange"
            @update:page-size="handleConflictPageSizeChange"
          />
        </n-space>
      </div>
    </n-layout-content>
  </n-layout>
  <n-modal v-model:show="showModal" preset="dialog" :title="modalTitle" :content="modalContent" positive-text="确认" negative-text="取消" @positive-click="submitCallback" @negative-click="cancelCallback" />
</template>

<script lang="ts" setup>
import { ref, computed, h } from 'vue';
import { NLayout, NLayoutHeader, NLayoutContent, NSpace, NButton, NDataTable, NModal, NPagination } from 'naive-ui';
import { useMessage } from 'naive-ui';

const message = useMessage();
const showModal = ref(false);

// 教师调课申请数据模拟
const teacherCourseAdjustmentData = ref([
  {
    teacher: '王小明',
    adjustmentTime: '2024-10-12 09:00:00',
    description: '因参加国际学术会议，申请将2024年10月12日的课程调整到10月13日'
  },
  {
    teacher: '李华',
    adjustmentTime: '2024-10-15 10:00:00',
    description: '因健康问题，申请将2024年10月15日的课程调整到10月16日'
  },
  {
    teacher: '赵丽',
    adjustmentTime: '2024-10-18 11:00:00',
    description: '因家庭紧急事务，申请将2024年10月18日的课程调整到10月19日'
  },
  {
    teacher: '孙强',
    adjustmentTime: '2024-10-22 12:00:00',
    description: '因参加专业培训，申请将2024年10月22日的课程调整到10月23日'
  },
  {
    teacher: '周梅',
    adjustmentTime: '2024-10-25 13:00:00',
    description: '因学术交流，申请将2024年10月25日的课程调整到10月26日'
  },
  {
    teacher: '吴刚',
    adjustmentTime: '2024-10-28 14:00:00',
    description: '因个人原因，申请将2024年10月28日的课程调整到10月29日'
  }
]);

const teacherCurrentPage = ref(1);
const teacherPageSize = 5; // 每页固定显示5个

const paginatedTeacherCourseAdjustmentData = computed(() => {
  const start = (teacherCurrentPage.value - 1) * teacherPageSize;
  const end = start + teacherPageSize;
  return teacherCourseAdjustmentData.value.slice(start, end);
});

const handleTeacherPageChange = (page: number) => {
  teacherCurrentPage.value = page;
};

// 冲突检测与处理数据模拟
type Conflict = {
  id: number;
  conflictType: string;
  description: string;
  priority: string;
};

const conflictData = ref<Conflict[]>([
  {
    id: 1,
    conflictType: '教师申请',
    description: '王小明教师在同一时间被分配了两门课程',
    priority: '优先处理王小明的调课申请'
  },
  {
    id: 2,
    conflictType: '教室分配',
    description: '101教室在同一时间被分配给了两个不同的课程',
    priority: '优先使用101教室的课程A'
  },
  {
    id: 3,
    conflictType: '课程时间',
    description: '两门课程的时间安排冲突',
    priority: '优先调整课程B的时间'
  },
  {
    id: 4,
    conflictType: '教师申请',
    description: '李华教师在同一时间被分配了两门课程',
    priority: '优先处理李华的调课申请'
  },
  {
    id: 5,
    conflictType: '教室分配',
    description: '102教室在同一时间被分配给了两个不同的课程',
    priority: '优先使用102教室的课程C'
  }
]);

const conflictCurrentPage = ref(1);
const conflictPageSize = ref(10);

const paginatedConflictData = computed(() => {
  const start = (conflictCurrentPage.value - 1) * conflictPageSize.value;
  const end = start + conflictPageSize.value;
  return conflictData.value.slice(start, end);
});

const handleConflictPageSizeChange = (newPageSize: number) => {
  conflictPageSize.value = newPageSize;
  conflictCurrentPage.value = 1; // 切换页面大小后重置到第一页
};

const conflictColumns = [
  {
    title: '序号',
    key: 'id',
    align: 'center',
    render: (_row: Conflict, index: number) => index + 1
  },
  {
    title: '冲突类型',
    key: 'conflictType',
    align: 'center'
  },
  {
    title: '详情描述',
    key: 'description',
    align: 'center'
  },
  {
    title: '优先级',
    key: 'priority',
    align: 'center'
  },
  {
    title: '操作',
    key: 'actions',
    align: 'center',
    render: (row: Conflict) =>
      h(
        NSpace,
        { justify: "center" },
        [
          h('span', {
            style: { cursor: 'pointer', color: '#409EFF' },
            onClick: () => handleView(row)
          }, '查看'),
          h('span', {
            style: { cursor: 'pointer', color: '#409EFF' },
            onClick: () => handleGenerateSolution(row)
          }, '生成解决方案')
        ]
      )
  }
] as any;

const handleView = (row: Conflict) => {
  // 查看操作逻辑
  showModal.value = true;
  modalTitle.value = '查看冲突';
  modalContent.value = row.description;
};

const handleGenerateSolution = (row: Conflict) => {
  // 生成解决方案操作逻辑
  showModal.value = true;
  modalTitle.value = '生成解决方案';
  modalContent.value = `正在为冲突 ${row.id} 生成解决方案...`;
};

const handleApprove = (index: number) => {
  // 批准操作逻辑
  const realIndex = (teacherCurrentPage.value - 1) * teacherPageSize + index;
  teacherCourseAdjustmentData.value.splice(realIndex, 1);
  animateLeft.value = true; // 触发动画
  setTimeout(() => {
    animateLeft.value = false; // 动画结束后重置
  }, 300);
};

const handleReject = (index: number) => {
  // 驳回操作逻辑
  const realIndex = (teacherCurrentPage.value - 1) * teacherPageSize + index;
  teacherCourseAdjustmentData.value.splice(realIndex, 1);
  animateLeft.value = true; // 触发动画
  setTimeout(() => {
    animateLeft.value = false; // 动画结束后重置
  }, 300);
};

const submitCallback = () => {
  message.success('操作成功');
  showModal.value = false;
};

const cancelCallback = () => {
  message.info('操作取消');
  showModal.value = false;
};

const modalTitle = ref('操作确认');
const modalContent = ref('你确认要进行此操作吗？');

const animateLeft = ref(false); // 控制动画的变量
</script>

<style lang="less" scoped>
.n-layout-content.content {
  padding: 16px;
  margin-top: 16px;
}

.teacher-course-adjustment-container {
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  padding: 16px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.04);
}

.teacher-course-adjustment-title {
  font-size: 18px;
  font-weight: bold;
  margin-bottom: 10px;
  color: #333;
}

.teacher-course-adjustment {
  display: flex;
  flex-wrap: nowrap;
  overflow-x: hidden;
  gap: 16px;
  transition: transform 0.3s ease;
}

.adjustment-item {
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  padding: 16px;
  width: 280px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.04);
  transition: transform 0.3s ease;
}

.adjustment-item.animate-left {
  transform: translateX(-100%);
}

.adjustment-title {
  font-size: 16px;
  font-weight: bold;
  margin-bottom: 10px;
  color: #333;
}

.adjustment-info div {
  margin-bottom: 5px;
}

.adjustment-actions {
  margin-top: 10px;
  display: flex;
  gap: 10px;
}

.n-button.primary {
  background-color: #409EFF;
  color: white;
}

.n-button {
  border-radius: 4px;
}

.ellipsis-indicator {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  color: #999;
}

/* 新增间隔区域样式 */
.separator {
  height: 20px;
  background-color: #f0f0f0; /* 灰色背景 */
  margin: 20px 0;
}

.conflict-detection-container {
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  padding: 16px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.04);
}

.conflict-detection-title {
  font-size: 18px;
  font-weight: bold;
  margin-bottom: 10px;
  color: #333;
}
</style>