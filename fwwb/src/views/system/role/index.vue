<template>
  <n-layout>
    <n-layout-header class="header">
      <!-- Header content -->
    </n-layout-header>
    <n-layout-content class="content">
      <form class="search-form">
        <div class="search-title">查询表格</div>
        <div class="form-row">
          <div class="input-wrapper"><label for="username">用户名</label><n-input id="username" v-model:value="searchQuery.username" placeholder="用户名" /></div>
          <div class="input-wrapper"><label for="name">姓名</label><n-input id="name" v-model:value="searchQuery.name" placeholder="姓名" /></div>
          <div class="input-wrapper"><label for="phone">手机号</label><n-input id="phone" v-model:value="searchQuery.phone" placeholder="手机号" /></div>
        </div>
        <div class="form-row">
          <div class="input-wrapper flex-third"><label for="role">角色</label><n-input id="role" v-model:value="searchQuery.role" placeholder="角色" /></div>
          <div class="input-wrapper flex-third"><label for="state">状态</label><n-input id="state" v-model:value="searchQuery.state" placeholder="状态" /></div>
          <div class="button-wrapper flex-third">
            <n-space>
              <n-button type="primary" @click="handleSearch">查询</n-button>
              <n-button @click="handleReset">重置</n-button>
            </n-space>
          </div>
        </div>
      </form>
      <n-space justify="start" align="center" style="margin-bottom: 16px;">
        <n-button type="primary" @click="handleAdd">新建</n-button>
        <n-button @click="handleBatchImport">批量导入</n-button>
        <n-button type="error" @click="handleBatchDelete">批量删除</n-button>
        <input type="file" ref="fileInput" style="display: none;" @change="handleFileUpload" accept=".xlsx, .xls" />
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
import { NLayout, NLayoutHeader, NLayoutContent, NSpace, NButton, NDataTable, NInput, NCheckbox, NPagination } from 'naive-ui';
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
const fileInput = ref<HTMLInputElement | null>(null);

type user = {
  id: number;
  username: string;
  name: string;
  phone: string;
  role: string;
  describe: string;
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
            selectedRows.value = selectedRows.value.filter(id => id !== row.id);
          }
        }
      })
  },
  { title: '序号', key: 'id', align: 'center' },
  { title: '用户名', key: 'username', align: 'center' },
  { title: '姓名', key: 'name', align: 'center' },
  { title: '手机号', key: 'phone', align: 'center' },
  { title: '角色', key: 'role', align: 'center' },
  { title: '描述', key: 'describe', align: 'center' },
  { title: '状态', key: 'state', align: 'center' },
  {
    title: '操作',
    key: 'actions',
    align: 'center',
    render: (row: user) =>
      h(
        NSpace,
        { justify: "center" },
        [
          h(NButton, {
            type: 'warning',
            size: 'small',
            onClick: () => handleActionClick('编辑权限', row)
          }, '编辑权限'),
          h(NButton, {
            type: 'info',
            size: 'small',
            onClick: () => handleActionClick('删除', row)
          }, '删除'),
        ]
      )
  }
] as any;

const departmentData = ref<user[]>([
  {
    id: 1,
    username: 'admin',
    name: '管理员',
    phone: '13800138000',
    role: '管理员',
    describe: '我们亲爱的管理员大人',
    state: '启用'
  },
  {
    id: 2,
    username: 'user',
    name: '雷军',
    phone: '13900139000',
    role: '用户',
    describe: '一位尊敬的用户',
    state: '禁用'
  }
]);

const currentColumns = ref(userColumns);
const currentData = ref<user[]>(departmentData.value);

const displayData = computed(() => {
  if (!isSearchClicked.value) {
    return currentData.value;
  }
  return currentData.value.filter(item =>
    (searchQuery.value.username === '' || item.username.toLowerCase().includes(searchQuery.value.username.toLowerCase())) &&
    (searchQuery.value.name === '' || item.name.toLowerCase().includes(searchQuery.value.name.toLowerCase())) &&
    (searchQuery.value.phone === '' || item.phone.toLowerCase().includes(searchQuery.value.phone.toLowerCase())) &&
    (searchQuery.value.role === '' || item.role.toLowerCase().includes(searchQuery.value.role.toLowerCase())) &&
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

const handleBatchImport = () => {
  if (fileInput.value) {
    fileInput.value.click();
  }
};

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

      const newUsers = json.map((item, index) => ({
        id: currentData.value.length + index + 1,
        username: item['用户名'],
        name: item['姓名'],
        phone: item['手机号'],
        role: item['角色'],
        describe: item['描述'],
        state: item['状态']
      }));

      currentData.value.push(...newUsers);
      message.success('批量导入成功');
    };
    reader.readAsBinaryString(file);

    // 清空文件输入的值
    input.value = '';
  }
};

const handleBatchDelete = () => {
  isBatchDelete.value = true;
  showModal.value = true;
};

const submitCallback = () => {
  if (isBatchDelete.value) {
    selectedRows.value.forEach(id => {
      const index = currentData.value.findIndex(item => item.id === id);
      if (index !== -1) {
        currentData.value.splice(index, 1);
      }
    });
    selectedRows.value = [];
  } else {
    const index = currentData.value.findIndex((item) => item.id === deleteRowId.value);
    if (index !== -1) {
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

const handleSearch = () => {
  isSearchClicked.value = true;
};

const handleReset = () => {
  searchQuery.value = {
    username: '',
    name: '',
    phone: '',
    role: '',
    state: ''
  };
  isSearchClicked.value = false;
};

const handleEdit = (row: user) => {
  currentEditData.value = { ...row };
  editModalVisible.value = true;
};

const handleEditSubmit = (updatedUser: user) => {
  const index = currentData.value.findIndex((item) => item.id === updatedUser.id);
  if (index !== -1) {
    currentData.value[index] = { ...updatedUser };
  }
  message.success('用户信息更新成功');
  editModalVisible.value = false;
};

const handleDelete = (row: user | any) => {
  deleteRowId.value = row.id;
  isBatchDelete.value = false;
  showModal.value = true;
};

const handleActionClick = (action: string, row: user | any) => {
  switch (action) {
    case '删除':
      handleDelete(row);
      break;
    case '编辑权限':
      handleEdit(row);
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
    username: newUser.username,
    name: newUser.name,
    phone: newUser.phone,
    role: newUser.role,
    describe: newUser.describe,
    state: newUser.state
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
  background-color: #409EFF;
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