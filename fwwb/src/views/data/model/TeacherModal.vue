<template>
    <n-modal
        v-model:show="props.show"
        preset="dialog"
        :title="props.mode === 'edit' ? '编辑教师' : '新建教师'"
        @update:show="handleModalClose"
    >
        <n-form :model="formData" ref="formRef">
            <n-form-item label="教工号" path="teacherId">
                <n-input v-model:value="formData.teacherId" />
            </n-form-item>
            <n-form-item label="教师姓名" path="teacherName">
                <n-input v-model:value="formData.teacherName" />
            </n-form-item>
            <n-form-item label="性别" path="gender">
                <n-input v-model:value="formData.gender" />
            </n-form-item>
            <n-form-item label="联系方式" path="contactInfo">
                <n-input v-model:value="formData.contactInfo" />
            </n-form-item>
            <n-form-item label="教学类别" path="teachingType">
                <n-input v-model:value="formData.teachingType" />
            </n-form-item>
            <n-form-item label="是否在职" path="isActive">
                <n-input v-model:value="formData.isActive" />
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

// 定义接收的 props，增加 mode 和 initialData 属性
const props = defineProps<{
    show: boolean;
    mode: 'create' | 'edit';
    initialData?: any;
}>();

// 定义可触发的事件
const emits = defineEmits<{
    (e: 'update:show', value: boolean): void;
    (e:'submit', value: any): void;
}>();

// 初始化表单数据
const initialFormData = {
    teacherId: '',
    teacherName: '',
    gender: '',
    contactInfo: '',
    teachingType: '',
    isActive: ''
};
const formData = ref({ ...initialFormData });

// 监听 initialData 的变化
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

// 处理提交操作
const handleSubmit = () => {
    console.log('提交的教师数据:', formData.value);
    // 清空表单数据
    emits('submit', formData.value);
    formData.value = { ...initialFormData };
    emits('update:show', false);
};

// 处理取消操作
const handleCancel = () => {
    // 清空表单数据
    formData.value = { ...initialFormData };
    emits('update:show', false);
};

// 处理模态框关闭事件
const handleModalClose = (value: boolean) => {
    emits('update:show', value);
};
</script>