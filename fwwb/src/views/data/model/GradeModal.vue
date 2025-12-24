<template>
    <n-modal
        v-model:show="props.show"
        preset="dialog"
        :title="props.mode === 'edit' ? '编辑年级' : '新建年级'"
        @update:show="handleModalClose"
    >
        <n-form :model="formData" ref="formRef">
            <n-form-item label="所属院系" path="belongTo">
                <n-input v-model:value="formData.belongTo" />
            </n-form-item>
            <n-form-item label="年级名" path="gradeName">
                <n-input v-model:value="formData.gradeName" />
            </n-form-item>
            <n-form-item label="级别" path="level">
                <n-input v-model:value="formData.level" />
            </n-form-item>
            <n-form-item label="开始年份" path="startYear">
                <n-input v-model:value="formData.startYear" />
            </n-form-item>
            <n-form-item label="结束年份" path="endYear">
                <n-input v-model:value="formData.endYear" />
            </n-form-item>
            <n-form-item label="学制" path="subject">
                <n-input v-model:value="formData.subject" />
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

// 定义 props，增加 mode 和 initialData 属性
const props = defineProps<{
    show: boolean;
    mode: 'create' | 'edit';
    initialData?: any;
}>();

// 定义 emits
const emits = defineEmits<{
    (e: 'update:show', value: boolean): void;
    (e:'submit', value: any): void;
}>();

// 定义初始表单数据
const initialFormData = {
    belongTo: '',
    gradeName: '',
    level: '',
    startYear: '',
    endYear: '',
    subject: ''
};

// 使用初始数据初始化表单数据
const formData = ref({ ...initialFormData });

// 监听 initialData 的变化，当有新数据时更新表单数据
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

// 处理提交事件
const handleSubmit = () => {
    emits('submit', formData.value);
    console.log('提交的年级数据:', formData.value);
    // 清空表单数据
    formData.value = { ...initialFormData };
    // 通知父组件关闭模态框
    emits('update:show', false);
};

// 处理取消事件
const handleCancel = () => {
    // 清空表单数据
    formData.value = { ...initialFormData };
    // 通知父组件关闭模态框
    emits('update:show', false);
};

// 处理模态框关闭事件
const handleModalClose = (value: boolean) => {
    emits('update:show', value);
};
</script>