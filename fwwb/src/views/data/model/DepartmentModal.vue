<template>
  <n-modal
      v-model:show="props.show"
      preset="dialog"
      :title="props.mode === 'edit' ? '编辑院系' : '新建院系'"
      @update:show="handleModalClose"
  >
      <n-form :model="formData" ref="formRef">
          <n-form-item label="院系编码" path="contactCode">
              <n-input v-model:value="formData.contactCode" />
          </n-form-item>
          <n-form-item label="院系名称" path="contactName">
              <n-input v-model:value="formData.contactName" />
          </n-form-item>
          <n-form-item label="院系类别" path="contactType">
              <n-input v-model:value="formData.contactType" />
          </n-form-item>
          <n-form-item label="管理员" path="admin">
              <n-input v-model:value="formData.admin" />
          </n-form-item>
          <n-form-item label="联系方式" path="contactInfo">
              <n-input v-model:value="formData.contactInfo" />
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
import { NModal, NForm, NFormItem, NInput, NButton } from 'naive-ui';

// 修改 props 定义，添加 mode 和 initialData
const props = defineProps<{
  show: boolean;
  mode: 'create' | 'edit'; // 新增 mode 属性，用于区分新建和编辑模式
  initialData?: any; // 新增 initialData 属性，用于接收编辑时的初始数据
}>();

const emits = defineEmits<{
  (e: 'update:show', value: boolean): void;
  (e:'submit', value: any): void;
}>();

const initialFormData = {
  contactCode: '',
  contactName: '',
  contactType: '',
  admin: '',
  contactInfo: '',
};

const formData = ref({ ...initialFormData });

// 使用 watch 监听 initialData 的变化，当有初始数据时，将其赋值给 formData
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