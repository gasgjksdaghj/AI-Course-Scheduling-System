<template>
  <n-modal
    v-model:show="props.show"
    preset="dialog"
    title="排课任务"
    @update:show="handleModalClose"
  >
    <n-form :model="formData" ref="formRef">
      <n-form-item label="任务名称" path="taskName">
        <n-input v-model:value="formData.taskName" />
      </n-form-item>
      <n-form-item label="学期" path="semester">
        <n-input v-model:value="formData.semester" />
      </n-form-item>
      <n-form-item label="状态" path="status">
        <n-select v-model:value="formData.status" :options="statusOptions" />
      </n-form-item>
      <!-- 移除创建时间的输入框 -->
    </n-form>
    <template #action>
      <n-button @click="handleSubmit">提交</n-button>
      <n-button @click="handleCancel">取消</n-button>
    </template>
  </n-modal>
</template>

<script lang="ts" setup>
import { ref } from 'vue';
import { NModal, NForm, NFormItem, NInput, NButton, NSelect } from 'naive-ui';

const props = defineProps<{
  show: boolean;
}>();

const emits = defineEmits(['update:show','submit']);

const initialFormData = {
  taskName: '',
  semester: '',
  status: '启用',
  creator: sessionStorage.getItem('username') || '',
  createTime: ''
};

const formData = ref({...initialFormData });

const statusOptions = [
  { label: '启用', value: '启用' },
  { label: '禁用', value: '禁用' }
];

const handleSubmit = () => {
  // 获取当前时间
  const currentDate = new Date();
  const year = currentDate.getFullYear();
  const month = String(currentDate.getMonth() + 1).padStart(2, '0');
  const day = String(currentDate.getDate()).padStart(2, '0');
  const hours = String(currentDate.getHours()).padStart(2, '0');
  const minutes = String(currentDate.getMinutes()).padStart(2, '0');
  const seconds = String(currentDate.getSeconds()).padStart(2, '0');

  const createTime = `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;

  // 将创建时间赋值给 formData
  formData.value.createTime = createTime;

  // 构建要传递的数据对象，确保属性名称与父组件中定义的 user 类型一致
  const newUser: {
    id: number;
    name: string;
    semester: string;
    createTime: string;
    creator: string;
    state: string;
  } = {
    id: 0, // 父组件会重新分配 id
    name: formData.value.taskName,
    semester: formData.value.semester,
    createTime: formData.value.createTime,
    creator: formData.value.creator,
    state: formData.value.status
  };

  emits('submit', newUser);
  formData.value = {...initialFormData };
  emits('update:show', false);
};

const handleCancel = () => {
  formData.value = {...initialFormData };
  emits('update:show', false);
};

const handleModalClose = (value: boolean) => {
  emits('update:show', value);
};
</script>