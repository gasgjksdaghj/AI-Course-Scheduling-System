<template>
    <n-modal
        v-model:show="props.show"
        preset="dialog"
        :title="props.mode === 'edit' ? '编辑专业' : '新建专业'"
        @update:show="handleModalClose"
    >
        <n-form :model="formData" ref="formRef">
            <n-form-item label="所属院系" path="belongTo">
                <n-input v-model:value="formData.belongTo" />
            </n-form-item>
            <n-form-item label="专业编码" path="majorCode">
                <n-input v-model:value="formData.majorCode" />
            </n-form-item>
            <n-form-item label="专业名称" path="majorName">
                <n-input v-model:value="formData.majorName" />
            </n-form-item>
            <n-form-item label="专业类别" path="majorType">
                <n-input v-model:value="formData.majorType" />
            </n-form-item>
            <n-form-item label="专业描述" path="majorDescription">
                <n-input v-model:value="formData.majorDescription" />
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

// 修改 props 定义，添加 mode 和 initialData 属性
const props = defineProps<{
    show: boolean;
    mode: 'create' | 'edit'; // 用于区分新建和编辑模式
    initialData?: any; // 用于传递编辑时的初始数据
}>();

const emits = defineEmits<{
    (e: 'update:show', value: boolean): void;
    (e:'submit', value: any): void;
}>();

// 定义初始表单数据
const initialFormData = {
    belongTo: '',
    majorCode: '',
    majorName: '',
    majorType: '',
    majorDescription: ''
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

const handleSubmit = () => {
    emits('submit', formData.value);
    console.log('提交数据:', formData.value);
    // 清空表单数据
    formData.value = { ...initialFormData };
    emits('update:show', false);
};

const handleCancel = () => {
    // 清空表单数据
    formData.value = { ...initialFormData };
    emits('update:show', false);
};

const handleModalClose = (value: boolean) => {
    emits('update:show', value);
};
</script>