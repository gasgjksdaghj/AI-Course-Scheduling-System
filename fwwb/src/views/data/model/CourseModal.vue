<template>
  <n-modal
      v-model:show="props.show"
      preset="dialog"
      :title="props.mode === 'edit' ? '编辑课程' : '新建课程'"
      @update:show="handleModalClose"
  >
      <n-form :model="formData" ref="formRef">
          <n-form-item label="课程编码" path="courseCode">
              <n-input v-model:value="formData.courseCode" />
          </n-form-item>
          <n-form-item label="课程名称" path="courseName">
              <n-input v-model:value="formData.courseName" />
          </n-form-item>
          <n-form-item label="课程类别" path="courseType">
              <n-input v-model:value="formData.courseType" />
          </n-form-item>
          <n-form-item label="课程简介" path="courseDescription">
              <n-input v-model:value="formData.courseDescription" />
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

const props = defineProps<{
  show: boolean;
  mode: 'create' | 'edit';
  initialData?: any;
}>();

const emits = defineEmits<{
  (e: 'update:show', value: boolean): void;
  (e:'submit', value: any): void;
}>();

const initialFormData = {
  courseCode: '',
  courseName: '',
  courseType: '',
  courseDescription: '',
};

const formData = ref({ ...initialFormData });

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