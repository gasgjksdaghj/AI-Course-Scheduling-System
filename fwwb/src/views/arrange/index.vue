<template>
  <n-layout>
    <n-layout-header class="header">
      <!-- Header content -->
    </n-layout-header>
    <n-layout-content class="content">
      <n-space justify="start" align="center" style="margin-bottom: 16px;">
        <n-button type="primary" @click="handleAdd">新建</n-button>
        <n-button type="error" @click="handleBatchDelete">批量删除</n-button>
      </n-space>
      <n-data-table :columns="currentColumns" :data="paginatedData" :row-key="(row) => row.id" />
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
  <n-modal v-model:show="showModal" preset="dialog" title="确认" :content="isBatchDelete? '你确认要批量删除这些数据吗？' : '你确认要删除这条数据吗？'" positive-text="确认" negative-text="取消" @positive-click="submitCallback" @negative-click="cancelCallback" />
  <UserModal
    v-model:show="addModalVisible"
    @submit="handleUserSubmit"
  />
</template>

<script lang="ts" setup>
import { ref, computed, h } from 'vue';
import { NLayout, NLayoutHeader, NLayoutContent, NSpace, NButton, NDataTable, NCheckbox, NPagination } from 'naive-ui';
import { useMessage } from 'naive-ui';
import UserModal from './model/UserModal.vue';
import { useRouter } from 'vue-router'; // 引入 useRouter

const message = useMessage();
const router = useRouter(); // 获取 router 实例

const showModal = ref(false);
const addModalVisible = ref(false);
const deleteRowId = ref<number | null>(null);
const isBatchDelete = ref(false);
const searchQuery = ref({
  username: '',
  name: '',
  phone: '',
  role: '',
  state: ''
});
const isSearchClicked = ref(false);
const selectedRows = ref<number[]>([]);
const allChecked = ref(false);
const currentPage = ref(1);
const pageSize = ref(10); // 使用 ref 创建响应式变量

type user = {
  id: number;
  name: string;
  semester: string;
  createTime: string;
  creator: string;
  state: string;
};

const userColumns = [
  {
    title: () => h(NCheckbox, {
      checked: allChecked.value,
      onUpdateChecked: handleAllCheckedChange
    }),
    key: 'selected',
    align: 'center',
    type: 'check',
    render: (row: user) =>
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
  { title: '序号', key: 'id', align: 'center' },
  { title: '任务名称', key: 'name', align: 'center' },
  { title: '学期', key:'semester', align: 'center' },
  { title: '状态', key:'state', align: 'center' },
  { title: '创建人', key: 'creator', align: 'center' },
  { title: '创建时间', key: 'createTime', align: 'center' },
  {
    title: '操作',
    key: 'actions',
    align: 'center',
    render: (row: user) =>
      h(
        NSpace,
        { justify: "center" },
        [
          h('span', {
            style: { color: '#3875ef', cursor: 'pointer' },
            onClick: () => handleActionClick('开始排课', row)
          }, '开始排课'),
          h('span', {
            style: { color: '#3875ef', cursor: 'pointer' },
            onClick: () => handleActionClick('排课工具箱', row)
          }, '排课工具箱'),
          h('span', {
            style: { color: 'red', cursor: 'pointer' },
            onClick: () => handleActionClick('删除', row)
          }, '删除'),
        ]
      )
  }
] as any;

const departmentData = ref<user[]>([
  {
    id: 1,
    name: '信息学院排课',
    semester: '2025 - 2026学年第1学期',
    state: '启用',
    creator: 'admin',
    createTime: '2025-01-01 20:00:00'
  },
  {
    id: 2,
    name: '2022级排课',
    semester: '2025 - 2026学年第1学期',
    state: '启用',
    creator: 'admin',
    createTime: '2025-01-01 20:00:00'
  }
]);

const currentColumns = ref(userColumns);
const currentData = ref<user[]>(departmentData.value);

const displayData = computed(() => {
  if (!isSearchClicked.value) {
    return currentData.value;
  }
  return currentData.value.filter(item =>
    (searchQuery.value.name === '' || item.name.toLowerCase().includes(searchQuery.value.name.toLowerCase())) &&
    (searchQuery.value.state === '' || item.state.toLowerCase().includes(searchQuery.value.state.toLowerCase()))
  );
});

const totalCount = computed(() => displayData.value.length);

const paginatedData = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value;
  const end = start + pageSize.value;
  return displayData.value.slice(start, end);
});

const reassignIds = () => {
  currentData.value.forEach((item, index) => {
    item.id = index + 1;
  });
};

const handleAdd = () => {
  addModalVisible.value = true;
};

const handleBatchDelete = () => {
  isBatchDelete.value = true;
  showModal.value = true;
};

const submitCallback = () => {
  if (isBatchDelete.value) {
    selectedRows.value.forEach(id => {
      const index = currentData.value.findIndex(item => item.id === id);
      if (index!== -1) {
        currentData.value.splice(index, 1);
      }
    });
    selectedRows.value = [];
  } else {
    const index = currentData.value.findIndex((item) => item.id === deleteRowId.value);
    if (index!== -1) {
      currentData.value.splice(index, 1);
    }
  }
  reassignIds();
  message.success('删除成功');
  showModal.value = false;
};

const cancelCallback = () => {
  message.info('取消删除');
  showModal.value = false;
};

const handleDelete = (row: user | any) => {
  deleteRowId.value = row.id;
  isBatchDelete.value = false;
  showModal.value = true;
};

const handlecreate = (row: user | any) => {
  router.push({
    path: '/arrange/start_arrange', // 确保路径正确
    query: { step: 1 } // 假设“排课工具箱”是第6步
  });
  console.log("点击开始排课", row);
};

const handleToolbox = (row: user | any) => {
  // 跳转到 /arrange 路由，并设置当前步骤为“排课工具箱”对应的步骤编号
  console.log("排课工具箱", row);
  router.push({
    path: '/arrange/start_arrange', // 确保路径正确
    query: { step: 6 } // 假设“排课工具箱”是第6步
  });
};

const handleActionClick = (action: string, row: user | any) => {
  switch (action) {
    case '删除':
      handleDelete(row);
      break;
    case '开始排课':
      handlecreate(row);
      break;
    case '排课工具箱':
      handleToolbox(row);
      break;
    default:
      break;
  }
};

const handleAllCheckedChange = (checked: boolean) => {
  if (checked) {
    selectedRows.value = displayData.value.map(item => item.id);
  } else {
    selectedRows.value = [];
  }
  allChecked.value = checked;
};

const handleUserSubmit = (newUser: user) => {
  const newId = currentData.value.length + 1;
  currentData.value.push({
    id: newId,
    name: newUser.name,
    semester: newUser.semester,
    state: newUser.state,
    creator: newUser.creator,
    createTime: newUser.createTime
  });
  message.success('用户添加成功');
  addModalVisible.value = false;
};

const handlePageChange = (page: number) => {
  currentPage.value = page;
};

const handlePageSizeChange = (newPageSize: number) => {
  pageSize.value = newPageSize; // 更新 pageSize 的值
};
</script>

<style lang="less" scoped>
.n-layout-content.content {
  padding: 16px;
  margin-top: 16px;
}

.search-form {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-bottom: 20px;
}

.form-row {
  display: flex;
  width: 100%;
  gap: 10px;
  align-items: center;
}

.input-wrapper {
  display: flex;
  flex-direction: column;
  flex: 1;
}

.flex-third {
  flex: 1;
}

.button-wrapper {
  display: flex;
  justify-content: center;
  align-items: center;
}

.input-wrapper label {
  margin-bottom: 5px;
}

.n-button.primary {
  background-color: #3875ef;
  color: white;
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

.button-wrapper {
  display: flex;
  justify-content: center;
  align-items: center;
  transform: translateY(15px);
}

.search-title {
  font-size: 18px;
  font-weight: bold;
  margin-bottom: 10px;
  color: #333;
}
</style>