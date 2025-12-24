<template>
  <n-modal v-model:show="internalShow" preset="dialog" title="分配/调整教室" style="width: 500px;" @update:show="handleModalClose">
    <n-form :model="formData" ref="formRef">
      <!-- 当前班级 -->
      <n-form-item label="当前班级">
        <!-- 使用 v-bind 绑定 value 属性 -->
        <n-input :value="currentClass" disabled />
      </n-form-item>

      <!-- 当前教师 -->
      <n-form-item label="当前教师">
        <!-- 使用 v-bind 绑定 value 属性 -->
        <n-input :value="currentTeacher" disabled />
      </n-form-item>

      <!-- 教室选择 -->
      <n-form-item label="教室">
        <n-select v-model:value="formData.classroom" :options="classroomOptions" placeholder="点击教室" />
      </n-form-item>

      <!-- 分配模式 -->
      <n-form-item label="分配模式">
        <n-radio-group v-model:value="formData.allocateMode">
          <n-radio value="single">单个分配</n-radio>
          <n-radio value="batch">跟随分配</n-radio>
        </n-radio-group>
      </n-form-item>

      <!-- 分配范围 -->
      <n-form-item label="分配范围">
        <n-select v-model:value="formData.allocateScope" :options="allocateScopeOptions" />
      </n-form-item>
    </n-form>

    <!-- 操作按钮 -->
    <template #action>
      <n-space justify="end">
        <n-button @click="handleCancel">取消</n-button>
        <n-button type="primary" @click="handleConfirm">确认</n-button>
      </n-space>
    </template>
  </n-modal>
</template>

<script lang="ts" setup>
import { ref, watch } from 'vue';
import { NModal, NForm, NFormItem, NInput, NSelect, NRadioGroup, NRadio, NButton, NSpace } from 'naive-ui';

const props = defineProps<{
  show: boolean;
  currentClass: string;
  currentTeacher: string | undefined;
  currentClassroom: string | undefined;
}>();

const emit = defineEmits(['update:show', 'confirm']);

// 使用内部响应式变量来管理模态框的显示状态
const internalShow = ref(props.show);

// 监听父组件传递的 show 值的变化，更新内部变量
watch(() => props.show, (newValue) => {
  internalShow.value = newValue;
});

// 表单数据
const formData = ref({
  classroom: '', // 选择的教室
  allocateMode: 'single', // 分配模式：single（单个分配）或 batch（批量分配）
  allocateScope: 'currentClass' // 分配范围：currentClass（仅当前教学班级）
});

// 教室选项
const classroomOptions = ref([
  { label: '西楼101', value: '西楼101' },
  { label: '西楼102', value: '西楼102' },
  { label: '西楼103', value: '西楼103' },
  { label: '东楼101', value: '东楼101' },
  { label: '东楼102', value: '东楼102' },
  { label: '东楼103', value: '东楼103' },
  { label: '南楼101', value: '南楼101' },
  { label: '南楼102', value: '南楼102' },
  { label: '南楼103', value: '南楼103' },
  { label: '北楼101', value: '北楼101' },
  { label: '北楼102', value: '北楼102' },
  { label: '北楼103', value: '北楼103' },
]);

// 分配范围选项
const allocateScopeOptions = ref([
  { label: '仅当前教学班级', value: 'currentClass' }
]);

// 处理确认
const handleConfirm = () => {
  emit('confirm', formData.value.classroom); // 触发确认事件，传递选择的教室
  internalShow.value = false; // 关闭模态框
  emit('update:show', false); // 通知父组件更新状态
};

// 处理取消
const handleCancel = () => {
  internalShow.value = false; // 关闭模态框
  emit('update:show', false); // 通知父组件更新状态
};

// 处理模态框关闭
const handleModalClose = (value: boolean) => {
  internalShow.value = value;
  emit('update:show', value);
};
</script>

<style scoped>
/* 可以根据需要添加样式 */
</style>