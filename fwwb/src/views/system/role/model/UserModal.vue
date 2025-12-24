<template>
  <n-modal
    v-model:show="props.show"
    preset="dialog"
    :title="props.mode === 'edit' ? '编辑用户' : '新建用户'"
    @update:show="handleModalClose"
  >
    <n-form :model="formData" ref="formRef">
      <n-form-item label="用户名" path="username">
        <n-input v-model:value="formData.username" />
      </n-form-item>
      <n-form-item label="姓名" path="name">
        <n-input v-model:value="formData.name" />
      </n-form-item>
      <n-form-item label="手机号" path="phone">
        <n-input v-model:value="formData.phone" />
      </n-form-item>
      <n-form-item label="角色" path="role">
        <n-input v-model:value="formData.role" />
      </n-form-item>
      <n-form-item label="描述" path="describe">
        <n-input v-model:value="formData.describe" type="textarea" />
      </n-form-item>
      <n-form-item label="状态" path="state">
        <n-select v-model:value="formData.state" :options="stateOptions" />
      </n-form-item>
    </n-form>
    <template #action>
      <n-button @click="handleSubmit">提交</n-button>
      <n-button @click="handleCancel">取消</n-button>
    </template>
  </n-modal>
</template>

<script lang="ts" setup>
import { ref, watch } from 'vue';
import { NModal, NForm, NFormItem, NInput, NButton, NSelect } from 'naive-ui';

const props = defineProps<{
  show: boolean;
  mode: 'create' | 'edit'; // 新增 mode 属性
  initialData?: any; // 新增 initialData 属性
}>();

const emits = defineEmits(['update:show', 'submit']);

const initialFormData = {
  username: '',
  name: '',
  phone: '',
  role: '',
  describe: '',
  state: '启用'
};

const formData = ref({ ...initialFormData });

// 监听 initialData 的变化，填充表单数据
watch(
  () => props.initialData,
  (newData) => {
    if (newData) {
      formData.value = { ...newData };
    } else {
      formData.value = { ...initialFormData };
    }
  },
  { immediate: true }
);

const stateOptions = [
  { label: '启用', value: '启用' },
  { label: '禁用', value: '禁用' }
];

const handleSubmit = () => {
  emits('submit', formData.value);
  formData.value = { ...initialFormData };
  emits('update:show', false);
};

const handleCancel = () => {
  formData.value = { ...initialFormData };
  emits('update:show', false);
};

const handleModalClose = (value: boolean) => {
  emits('update:show', value);
};
</script>