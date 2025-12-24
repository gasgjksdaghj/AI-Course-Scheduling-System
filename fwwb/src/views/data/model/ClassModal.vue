<template>
  <n-modal
    v-model:show="props.show"
    preset="dialog"
    :title="props.mode === 'edit' ? '编辑班级' : '新建班级'"
    @update:show="handleModalClose"
  >
    <n-form :model="formData" ref="formRef">
      <n-form-item label="所属院系" path="belongTo">
        <n-input v-model:value="formData.belongTo" />
      </n-form-item>
      <n-form-item label="班级名称" path="className">
        <n-input v-model:value="formData.className" />
      </n-form-item>
      <n-form-item label="所属年级" path="grade">
        <n-input v-model:value="formData.grade" />
      </n-form-item>
      <n-form-item label="所属专业" path="major">
        <n-input v-model:value="formData.major" />
      </n-form-item>
      <n-form-item label="班级人数" path="number">
        <n-input v-model:value="formData.number" />
      </n-form-item>
      <n-form-item label="班主任" path="headTeacher">
        <n-input v-model:value="formData.headTeacher" />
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
  belongTo: '',
  className: '',
  grade: '',
  major: '',
  number: '',
  headTeacher: ''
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