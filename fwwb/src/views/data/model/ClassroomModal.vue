<template>
    <n-modal
        v-model:show="props.show"
        preset="dialog"
        :title="props.mode === 'edit' ? '编辑教室' : '新建教室'"
        @update:show="handleModalClose"
    >
        <n-form :model="formData" ref="formRef">
            <n-form-item label="所属院系" path="belongTo">
                <n-input v-model:value="formData.belongTo" />
            </n-form-item>
            <n-form-item label="教学楼" path="building">
                <n-input v-model:value="formData.building" />
            </n-form-item>
            <n-form-item label="教室楼层" path="step">
                <n-input v-model:value="formData.step" />
            </n-form-item>
            <n-form-item label="教室门牌号" path="roomNumber">
                <n-input v-model:value="formData.roomNumber" />
            </n-form-item>
            <n-form-item label="容纳人数" path="capacity">
                <n-input v-model:value="formData.capacity" />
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
    building: '',
    step: '',
    roomNumber: '',
    capacity: ''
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