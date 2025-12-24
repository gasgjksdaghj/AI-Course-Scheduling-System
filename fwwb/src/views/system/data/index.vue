<template>
  <n-layout>
    <n-layout-header class="header">
      <!-- Header content -->
    </n-layout-header>
    <n-layout-content class="content">
      <form class="search-form">
        <div class="search-title">查询表格</div>
        <div class="form-row">
          <div class="input-wrapper"><label for="backupCode">备份编码</label><n-input id="backupCode" v-model:value="searchQuery.backupCode" placeholder="请输入" /></div>
          <div class="input-wrapper"><label for="backupTime">备份时间</label><n-date-picker id="backupTime" v-model:value="searchQuery.backupTime" type="daterange" placeholder="2023/6/1 - 2024/6/1" /></div>
          <div class="button-wrapper flex-third">
            <n-space>
              <n-button type="primary" @click="handleSearch">查询</n-button>
              <n-button @click="handleReset">重置</n-button>
            </n-space>
          </div>
        </div>
      </form>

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
  <n-modal v-model:show="showModal" preset="dialog" :title="modalTitle" :content="modalContent" positive-text="确认" negative-text="取消" @positive-click="submitCallback" @negative-click="cancelCallback" />
</template>

<script lang="ts" setup>
import { ref, computed, h } from 'vue';
import { NLayout, NLayoutHeader, NLayoutContent, NSpace, NButton, NDataTable, NInput, NPagination, NModal, NDatePicker } from 'naive-ui';
import { useMessage } from 'naive-ui';

const message = useMessage();
const showModal = ref(false);
const isRestore = ref(false); // 新增标识，判断是备份还是还原操作
const searchQuery = ref({
  backupCode: '',
  backupTime: null // 初始值设为 null，因为日期选择器返回的可能是 null
});
const isSearchClicked = ref(false);
const currentPage = ref(1);
const pageSize = ref(10);
const handlePageSizeChange = (newPageSize: number) => {
  pageSize.value = newPageSize;
  currentPage.value = 1; // 切换页面大小后重置到第一页
};
type Backup = {
  id: number;
  backupCode: string;
  backupTime: string;
  size: string;
};

const backupColumns = [
  {
    title: '序号',
    key: 'id',
    align: 'center',
    render: (_row: Backup, index: number) => index + 1 + (currentPage.value - 1) * pageSize.value
  },
  {
    title: '备份编码',
    key: 'backupCode',
    align: 'center'
  },
  {
    title: '备份时间',
    key: 'backupTime',
    align: 'center'
  },
  {
    title: '大小',
    key: 'size',
    align: 'center'
  },
  {
    title: '操作',
    key: 'actions',
    align: 'center',
    render: (row: Backup) =>
      h(
        NSpace,
        { justify: "center" },
        [
          h('span', {
            style: { cursor: 'pointer', color: '#409EFF' },
            onClick: () => handleBackup(row)
          }, '备份'),
          h('span', {
            style: { cursor: 'pointer', color: '#409EFF' },
            onClick: () => handleRestore(row)
          }, '还原')
        ]
      )
  }
] as any;

const backupData = ref<Backup[]>([
  {
    id: 1,
    backupCode: 'hkjhkjcuikh',
    backupTime: '2024/12/1 8:00:00',
    size: '17.6MB'
  },
  {
    id: 2,
    backupCode: 'ghjgasydulkua',
    backupTime: '2024/12/2 9:00:00',
    size: '2GB'
  },
  {
    id: 3,
    backupCode: 'wqerfghjkl',
    backupTime: '2024/12/3 10:00:00',
    size: '500MB'
  },
  {
    id: 4,
    backupCode: 'asdfghjklzxc',
    backupTime: '2024/12/4 11:00:00',
    size: '1.2GB'
  },
  {
    id: 5,
    backupCode: 'qazwsxedcrfv',
    backupTime: '2024/12/5 12:00:00',
    size: '300MB'
  },
  {
    id: 6,
    backupCode: 'mnbvcxzlkjhgf',
    backupTime: '2024/12/6 13:00:00',
    size: '4GB'
  },
  {
    id: 7,
    backupCode: 'poiuytrewqlk',
    backupTime: '2024/12/7 14:00:00',
    size: '250MB'
  },
  {
    id: 8,
    backupCode: 'zxcvbnmlkjhgf',
    backupTime: '2024/12/8 15:00:00',
    size: '1.5GB'
  },
  {
    id: 9,
    backupCode: 'qwertyuioplk',
    backupTime: '2024/12/9 16:00:00',
    size: '600MB'
  },
  {
    id: 10,
    backupCode: 'asdfghjklzxcv',
    backupTime: '2024/12/10 17:00:00',
    size: '3GB'
  },
  {
    id: 11,
    backupCode: 'qazwsxedcrfvb',
    backupTime: '2024/12/11 18:00:00',
    size: '400MB'
  }
]);

const currentColumns = ref(backupColumns);
const currentData = ref<Backup[]>(backupData.value);

const displayData = computed(() => {
  if (!isSearchClicked.value) {
    return currentData.value;
  }
  return currentData.value.filter(item =>
    (searchQuery.value.backupCode === '' || item.backupCode.toLowerCase().includes(searchQuery.value.backupCode.toLowerCase())) &&
    (!searchQuery.value.backupTime || (
      // 假设 item.backupTime 是日期字符串，这里简单比较是否在选择的日期范围内
      new Date(item.backupTime) >= new Date(searchQuery.value.backupTime[0]) &&
      new Date(item.backupTime) <= new Date(searchQuery.value.backupTime[1])
    ))
  );
});

const totalCount = computed(() => displayData.value.length);

const paginatedData = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value;
  const end = start + pageSize.value;
  return displayData.value.slice(start, end);
});

const handleBackup = (row: Backup) => {
  // 处理备份操作逻辑
  console.log('备份第', row.id, '行');
  isRestore.value = false;
  showModal.value = true;
};

const handleRestore = (row: Backup) => {
  // 处理还原操作逻辑
  console.log('还原第', row.id, '行');
  isRestore.value = true;
  showModal.value = true;
};

const handleSearch = () => {
  isSearchClicked.value = true;
};

const handleReset = () => {
  searchQuery.value = {
    backupCode: '',
    backupTime: null,
  };
  isSearchClicked.value = false;
};

const submitCallback = () => {
  if (isRestore.value) {
    // 还原操作的具体逻辑
    message.success('还原成功');
  } else {
    // 备份操作的具体逻辑
    message.success('备份成功');
  }
  showModal.value = false;
};

const cancelCallback = () => {
  message.info('操作取消');
  showModal.value = false;
};

const handlePageChange = (page: number) => {
  currentPage.value = page;
};

const modalTitle = computed(() => isRestore.value ? '还原确认' : '备份确认');
const modalContent = computed(() => isRestore.value ? '你确认要还原该备份数据吗？' : '你确认要备份数据吗？');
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