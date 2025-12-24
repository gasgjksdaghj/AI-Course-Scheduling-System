<template>
  <n-layout>
    <n-layout-header class="header">
      <!-- Header content -->
    </n-layout-header>
    <n-layout-content class="content">
      <!-- 资源管理部分 -->
      <div class="section">
        <div class="section-title">资源管理</div>
        <n-space justify="start" align="center" style="margin-bottom: 16px;">
          <n-button type="primary" @click="handleUpload">上传</n-button>
          <n-button type="error" @click="handleDeleteResource">删除</n-button>
          <input type="file" ref="fileInput" style="display: none;" @change="handleFileUpload" accept=".docx, .xlsx, .pptx" />
        </n-space>
        <n-data-table :columns="resourceColumns" :data="paginatedResourceData" :row-key="(row) => row.id" />
        <n-space justify="space-between" align="center" style="margin-top: 16px;">
          <div>共 {{ totalResourceCount }} 条</div>
          <n-pagination
            v-model:page="currentResourcePage"
            :page-count="Math.ceil(totalResourceCount / resourcePageSize)"
            show-size-picker
            :page-sizes="[10, 20, 30, 40]"
            @update:page="handleResourcePageChange"
            @update:page-size="handleResourcePageSizeChange"
          />
        </n-space>
      </div>

      <!-- 分隔线 -->
      <div class="separator"></div>

      <!-- 反馈与优化部分 -->
      <div class="section">
        <div class="section-title">反馈与优化</div>
        <n-space justify="start" align="center" style="margin-bottom: 16px;">
          <n-button type="primary" @click="handleAddFeedback">新建</n-button>
          <n-button type="error" @click="handleDeleteFeedback">删除</n-button>
        </n-space>
        <n-data-table :columns="feedbackColumns" :data="paginatedFeedbackData" :row-key="(row) => row.id" />
        <n-space justify="space-between" align="center" style="margin-top: 16px;">
          <div>共 {{ totalFeedbackCount }} 条</div>
          <n-pagination
            v-model:page="currentFeedbackPage"
            :page-count="Math.ceil(totalFeedbackCount / feedbackPageSize)"
            show-size-picker
            :page-sizes="[10, 20, 30, 40]"
            @update:page="handleFeedbackPageChange"
            @update:page-size="handleFeedbackPageSizeChange"
          />
        </n-space>
      </div>
    </n-layout-content>
  </n-layout>
  <n-modal v-model:show="showModal" preset="dialog" title="确认" :content="isBatchDelete ? '你确认要批量删除这些数据吗？' : '你确认要删除这条数据吗？'" positive-text="确认" negative-text="取消" @positive-click="submitCallback" @negative-click="cancelCallback" />
  <UserModal
    v-model:show="addModalVisible"
    mode="create"
    @submit="handleUserSubmit"
  />
  <UserModal
    v-model:show="editModalVisible"
    mode="edit"
    :initialData="currentEditData"
    @submit="handleEditSubmit"
  />
</template>

<script lang="ts" setup>
import { ref, computed, h } from 'vue';
import { NLayout, NLayoutHeader, NLayoutContent, NSpace, NButton, NDataTable, NInput, NCheckbox, NPagination, NModal } from 'naive-ui';
import { useMessage } from 'naive-ui';
import * as XLSX from 'xlsx';
import UserModal from './model/UserModal.vue';

const message = useMessage();
const showModal = ref(false);
const addModalVisible = ref(false);
const editModalVisible = ref(false);
const currentEditData = ref<any>(null);
const deleteRowId = ref<number | null>(null);
const isBatchDelete = ref(false);
const selectedRows = ref<number[]>([]);
const allChecked = ref(false);
const fileInput = ref<HTMLInputElement | null>(null);
const selectedResourceRows = ref<number[]>([]);
const allResourceChecked = ref(false);
const isDeletingResource = ref(false);

type Resource = {
  id: number;
  name: string;
  type: string;
  uploadTime: string;
  file?: File; // 新增字段，用于存储文件对象
};

type Feedback = {
  id: number;
  name: string;
  sender: string;
  sendTime: string;
  content: string; // 新增字段
};

const resourceColumns = [
  {
    title: () => h(NCheckbox, {
      checked: allResourceChecked.value,
      onUpdateChecked: handleAllResourceCheckedChange
    }),
    key: 'selected',
    align: 'center' as 'center',
    render: (row: Resource) =>
      h(NCheckbox, {
        checked: selectedResourceRows.value.includes(row.id),
        onUpdateChecked: (checked: boolean) => {
          if (checked) {
            selectedResourceRows.value.push(row.id);
          } else {
            selectedResourceRows.value = selectedResourceRows.value.filter(id => id!== row.id);
          }
        }
      })
  },
  { title: '序号', key: 'id', align: 'center' as 'center' },
  {
    title: '名称',
    key: 'name',
    align: 'center' as 'center',
    render: (row: Resource) =>
      h(
        'a',
        {
          href: row.file ? URL.createObjectURL(row.file) : '#',
          download: row.file ? row.name : undefined,
          style: { color: '#409EFF', textDecoration: 'none' },
          onClick: (e: Event) => {
            if (!row.file) {
              e.preventDefault();
              message.warning('文件未上传');
            }
          }
        },
        row.name
      )
  },
  { title: '类型', key: 'type', align: 'center' as 'center' },
  { title: '上传时间', key: 'uploadTime', align: 'center' as 'center' },
  {
    title: '操作',
    key: 'actions',
    align: 'center' as 'center',
    render: (row: Resource) =>
      h(
        NSpace,
        { justify: "center" },
        [
          h(NButton, {
            type: 'error',
            size: 'small',
            onClick: () => {
              isDeletingResource.value = true;
              handleDeleteResourceRow(row);
            }
          }, '删除'),
        ]
      )
  }
];

const feedbackColumns = [
  {
    title: () => h(NCheckbox, {
      checked: allChecked.value,
      onUpdateChecked: handleAllCheckedChange
    }),
    key: 'selected',
    align: 'center' as 'center',
    render: (row: Feedback) =>
      h(NCheckbox, {
        checked: selectedRows.value.includes(row.id),
        onUpdateChecked: (checked: boolean) => {
          if (checked) {
            selectedRows.value.push(row.id);
          } else {
            selectedRows.value = selectedRows.value.filter(id => id!== row.id);
          }
        }
      })
  },
  { title: '序号', key: 'id', align: 'center' as 'center' },
  { title: '名称', key: 'name', align: 'center' as 'center' },
  { title: '发件人', key: 'sender', align: 'center' as 'center' },
  { title: '发送时间', key: 'sendTime', align: 'center' as 'center' },
  { title: '反馈内容', key: 'content', align: 'center' as 'center' }, // 新增列
  {
    title: '操作',
    key: 'actions',
    align: 'center' as 'center',
    render: (row: Feedback) =>
      h(
        NSpace,
        { justify: "center" },
        [
          h(NButton, {
            type: 'info',
            size: 'small',
            onClick: () => handleViewFeedback(row)
          }, '查看'),
          h(NButton, {
            type: 'error',
            size: 'small',
            onClick: () => {
              isDeletingResource.value = false;
              handleDeleteFeedbackRow(row);
            }
          }, '删除'),
        ]
      )
  }
];

const resourceData = ref<Resource[]>([
  { id: 1, name: '编辑操作文档.docx', type: '文档', uploadTime: '2025/1/8 08:00' },
  { id: 2, name: '22级职工讲学生名单.xlsx', type: '表格', uploadTime: '2025/1/8 08:00' },
  { id: 3, name: '计算机网络课件.pptx', type: '演示文稿', uploadTime: '2025/1/8 08:00' }
]);

const feedbackData = ref<Feedback[]>([
  { id: 1, name: '反馈信', sender: 'John', sendTime: '2025/1/8 08:00', content: '这是一条反馈内容' },
  { id: 2, name: '建议意见', sender: 'admin', sendTime: '2025/1/8 08:00', content: '这是一条建议内容' }
]);

const currentResourcePage = ref(1);
const resourcePageSize = ref(10);
const currentFeedbackPage = ref(1);
const feedbackPageSize = ref(10);

const totalResourceCount = computed(() => resourceData.value.length);
const totalFeedbackCount = computed(() => feedbackData.value.length);

const paginatedResourceData = computed(() => {
  const start = (currentResourcePage.value - 1) * resourcePageSize.value;
  const end = start + resourcePageSize.value;
  return resourceData.value.slice(start, end);
});

const paginatedFeedbackData = computed(() => {
  const start = (currentFeedbackPage.value - 1) * feedbackPageSize.value;
  const end = start + feedbackPageSize.value;
  return feedbackData.value.slice(start, end);
});

const reassignResourceIds = () => {
  resourceData.value.forEach((item, index) => {
    item.id = index + 1;
  });
};

const reassignFeedbackIds = () => {
  feedbackData.value.forEach((item, index) => {
    item.id = index + 1;
  });
};

const handleUpload = () => {
  if (fileInput.value) {
    fileInput.value.click();
  }
};

const handleFileUpload = (event: Event) => {
  const input = event.target as HTMLInputElement;
  if (input.files && input.files[0]) {
    const file = input.files[0];
    const newResource = {
      id: resourceData.value.length + 1,
      name: file.name,
      type: file.name.split('.').pop() || '未知',
      uploadTime: new Date().toLocaleString(),
      file: file // 存储文件对象
    };
    resourceData.value.push(newResource);
    message.success('上传成功');
    input.value = '';
  }
};

const handleDeleteResource = () => {
  isDeletingResource.value = true;
  isBatchDelete.value = true;
  showModal.value = true;
};

const handleAddFeedback = () => {
  currentEditData.value = null; // 清空编辑数据
  addModalVisible.value = true;
};

const handleDeleteFeedback = () => {
  isDeletingResource.value = false;
  isBatchDelete.value = true;
  showModal.value = true;
};

const handleViewFeedback = (row: Feedback) => {
  currentEditData.value = row; // 设置当前编辑数据
  editModalVisible.value = true;
};

const handleDeleteResourceRow = (row: Resource) => {
  deleteRowId.value = row.id;
  isBatchDelete.value = false;
  showModal.value = true;
};

const handleDeleteFeedbackRow = (row: Feedback) => {
  deleteRowId.value = row.id;
  isBatchDelete.value = false;
  showModal.value = true;
};

const submitCallback = () => {
  if (isBatchDelete.value) {
    if (isDeletingResource.value) {
      selectedResourceRows.value.forEach(id => {
        const index = resourceData.value.findIndex(item => item.id === id);
        if (index!== -1) {
          resourceData.value.splice(index, 1);
        }
      });
      selectedResourceRows.value = [];
      reassignResourceIds();
    } else {
      selectedRows.value.forEach(id => {
        const index = feedbackData.value.findIndex(item => item.id === id);
        if (index!== -1) {
          feedbackData.value.splice(index, 1);
        }
      });
      selectedRows.value = [];
      reassignFeedbackIds();
    }
  } else {
    if (isDeletingResource.value) {
      const resourceIndex = resourceData.value.findIndex((item) => item.id === deleteRowId.value);
      if (resourceIndex!== -1) {
        resourceData.value.splice(resourceIndex, 1);
        reassignResourceIds();
      }
    } else {
      const feedbackIndex = feedbackData.value.findIndex((item) => item.id === deleteRowId.value);
      if (feedbackIndex!== -1) {
        feedbackData.value.splice(feedbackIndex, 1);
        reassignFeedbackIds();
      }
    }
  }
  message.success('删除成功');
  showModal.value = false;
};

const cancelCallback = () => {
  message.info('取消删除');
  showModal.value = false;
};

const handleAllResourceCheckedChange = (checked: boolean) => {
  if (checked) {
    selectedResourceRows.value = resourceData.value.map(item => item.id);
  } else {
    selectedResourceRows.value = [];
  }
  allResourceChecked.value = checked;
};

const handleAllCheckedChange = (checked: boolean) => {
  if (checked) {
    selectedRows.value = feedbackData.value.map(item => item.id);
  } else {
    selectedRows.value = [];
  }
  allChecked.value = checked;
};

const handleUserSubmit = (newFeedback: any) => {
  const username = sessionStorage.getItem('username');
  const sender = username || '未知用户'; // 如果没有获取到用户名，使用 '未知用户'
  const newId = feedbackData.value.length + 1;
  feedbackData.value.push({
    id: newId,
    name: newFeedback.name,
    sender: sender,
    sendTime: new Date().toLocaleString(),
    content: newFeedback.content
  });
  message.success('反馈添加成功');
  addModalVisible.value = false;
};

const handleEditSubmit = (updatedFeedback: any) => {
  const index = feedbackData.value.findIndex((item) => item.id === updatedFeedback.id);
  if (index!== -1) {
    feedbackData.value[index] = { ...updatedFeedback };
  }
  message.success('反馈更新成功');
  editModalVisible.value = false;
};

const handleResourcePageChange = (page: number) => {
  currentResourcePage.value = page;
};

const handleResourcePageSizeChange = (newPageSize: number) => {
  resourcePageSize.value = newPageSize;
};

const handleFeedbackPageChange = (page: number) => {
  currentFeedbackPage.value = page;
};

const handleFeedbackPageSizeChange = (newPageSize: number) => {
  feedbackPageSize.value = newPageSize;
};
</script>

<style lang="less" scoped>
.n-layout-content.content {
  padding: 16px;
  margin-top: 16px;
}

.section {
  margin-bottom: 32px;
}

.section-title {
  font-size: 18px;
  font-weight: bold;
  margin-bottom: 16px;
  color: #333;
}

.n-button {
  border-radius: 4px;
}

.nav-button:hover {
  background-color: #f5f5f5;
}

.nav-button.active {
  background-color: #f5f5f5;
}

.separator {
  border-top: 1px solid #ccc; /* 灰色分隔线 */
  margin: 32px 0; /* 上下间距 */
}
</style>