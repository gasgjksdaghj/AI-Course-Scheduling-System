<template>
  <n-modal
    v-model:show="props.show"
    preset="dialog"
    :title="props.mode === 'edit' ? '查看/编辑反馈' : '新建反馈'"
    @update:show="handleModalClose"
  >
    <n-form :model="formData" ref="formRef">
      <n-form-item label="名称" path="name">
        <n-input v-model:value="formData.name" />
      </n-form-item>
      <n-form-item label="反馈内容" path="content">
        <n-input v-model:value="formData.content" type="textarea" />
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
import { NModal, NForm, NFormItem, NInput, NButton, useMessage } from 'naive-ui';

const props = defineProps<{
  show: boolean;
  mode: 'create' | 'edit'; // 新增 mode 属性
  initialData?: any; // 新增 initialData 属性
}>();

const emits = defineEmits(['update:show', 'submit']);

const message = useMessage();

const initialFormData = {
  name: '',
  content: ''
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

const handleSubmit = () => {
  const { name, content } = formData.value;
  if (!name || !content) {
    message.warning('名称和反馈内容都不能为空，请填写完整。');
    return;
  }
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