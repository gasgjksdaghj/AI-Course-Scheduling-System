<template>
    <n-layout>
      <n-layout-header class="header">
        <!-- Header content -->
      </n-layout-header>
      <n-layout-content class="content">
        <form class="search-form">
          <div class="search-title">查询表格</div>
          <div class="form-row">
            <div class="input-wrapper"><label for="operationContent">操作内容</label><n-input id="operationContent" v-model:value="searchQuery.operationContent" placeholder="请输入" /></div>
            <div class="input-wrapper"><label for="operator">操作用户</label><n-input id="operator" v-model:value="searchQuery.operator" placeholder="请输入" /></div>
            <div class="input-wrapper"><label for="operationType">操作类型</label><n-select id="operationType" v-model:value="searchQuery.operationType" :options="operationTypeOptions" placeholder="请选择"></n-select></div>
          </div>
          <div class="form-row">
            <div class="input-wrapper"><label for="operationTime">操作时间</label><n-date-picker id="operationTime" v-model:value="searchQuery.operationTime" type="daterange" placeholder="2023/6/1 - 2024/6/1" /></div>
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
  </template>

  <script lang="ts" setup>
  import { ref, computed } from 'vue';
  import { NLayout, NLayoutHeader, NLayoutContent, NSpace, NButton, NDataTable, NInput, NPagination, NDatePicker, NSelect } from 'naive-ui';
  import type { TableColumn } from 'naive-ui/es/data-table/src/interface';

  const searchQuery = ref({
    operationContent: '',
    operator: '',
    operationType: '',
    operationTime: null
  });
  const isSearchClicked = ref(false);
  const currentPage = ref(1);
  const pageSize = ref(10);
  type OperationLog = {
    id: number;
    content: string;
    time: string;
    user: string;
    type: string;
    ip: string;
  };
  const operationLogColumns: TableColumn<OperationLog>[] = [
    {
      title: '序号',
      key: 'id',
      align: 'center',
      render: (_row: OperationLog, index: number) => index + 1 + (currentPage.value - 1) * pageSize.value
    },
    {
      title: '操作内容',
      key: 'content',
      align: 'center'
    },
    {
      title: '操作时间',
      key: 'time',
      align: 'center'
    },
    {
      title: '操作用户',
      key: 'user',
      align: 'center'
    },
    {
      title: '操作类型',
      key: 'type',
      align: 'center'
    },
    {
      title: '操作IP',
      key: 'ip',
      align: 'center'
    }
  ];

  const currentColumns = ref(operationLogColumns);
  const currentData = ref<OperationLog[]>([
  {
    id: 1,
    content: '添加排课要求',
    time: '2024/12/1 8:00:00',
    user: 'john',
    type: '新增',
    ip: '19.23.00.1'
  },
  {
    id: 2,
    content: '删除排课任务',
    time: '2024/12/2 9:00:00',
    user: 'admin',
    type: '删除',
    ip: '27.00.01.11'
  },
  {
    id: 3,
    content: '修改系统数据',
    time: '2024/12/3 10:00:00',
    user: 'alice',
    type: '修改',
    ip: '18.24.00.2'
  }
]);
  const operationTypeOptions = ref([
    {
      label: '新增',
      value: '新增'
    },
    {
      label: '删除',
      value: '删除'
    },
    {
      label: '修改',
      value: '修改'
    }
  ]);

  const displayData = computed(() => {
    if (!isSearchClicked.value) {
      return currentData.value;
    }
    return currentData.value.filter(item =>
      (searchQuery.value.operationContent === '' || item.content.toLowerCase().includes(searchQuery.value.operationContent.toLowerCase())) &&
      (searchQuery.value.operator === '' || item.user.toLowerCase().includes(searchQuery.value.operator.toLowerCase())) &&
      (searchQuery.value.operationType === '' || item.type === searchQuery.value.operationType) &&
      (!searchQuery.value.operationTime || (
        new Date(item.time) >= new Date(searchQuery.value.operationTime[0]) &&
        new Date(item.time) <= new Date(searchQuery.value.operationTime[1])
      ))
    );
  });

  const totalCount = computed(() => displayData.value.length);
  const handlePageSizeChange = (newPageSize: number) => {
    pageSize.value = newPageSize;
    currentPage.value = 1; // 切换页面大小后重置到第一页
  };
// paginatedData 计算属性修改后
const paginatedData = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value;
  const end = start + pageSize.value;
  return displayData.value.slice(start, end);
});

  const handleSearch = () => {
    isSearchClicked.value = true;
  };

  const handleReset = () => {
    searchQuery.value = {
      operationContent: '',
      operator: '',
      operationType: '',
      operationTime: null
    };
    isSearchClicked.value = false;
  };

  const handlePageChange = (page: number) => {
    currentPage.value = page;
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