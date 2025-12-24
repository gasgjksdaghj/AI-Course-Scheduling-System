<template>
  <n-grid cols="2 s:2 m:2 l:3 xl:1 2xl:1" responsive="screen">
    <n-grid-item>
      <n-form :label-width="80" :model="formValue" :rules="rules" ref="formRef">
        <n-form-item label="昵称" path="name">
          <n-input v-model:value="formValue.name" placeholder="请输入昵称" />
        </n-form-item>

        <n-form-item label="邮箱" path="email">
          <n-input placeholder="请输入邮箱" v-model:value="formValue.email" />
        </n-form-item>

        <n-form-item label="联系电话" path="mobile">
          <n-input placeholder="请输入联系电话" v-model:value="formValue.mobile" />
        </n-form-item>

        <n-form-item label="联系地址" path="address">
          <n-input v-model:value="formValue.address" type="textarea" placeholder="请输入联系地址" />
        </n-form-item>

        <!-- 校区、跨校区设置、教学楼选择在同一行 -->
        <n-form-item label="校区" path="campus" class="inline-form-item">
          <n-select
            v-model:value="formValue.campus"
            :options="campusOptions"
            placeholder="请选择校区"
            style="width: 100%"
          />
        </n-form-item>

        <n-form-item label="是否接受跨校区设置" path="crossCampusSettings" class="inline-form-item">
          <n-radio-group v-model:value="formValue.crossCampusSettings" name="crossCampusSettings">
            <n-space>
              <n-radio v-for="option in crossCampusOptions" :key="option.value" :value="option.value">
                {{ option.label }}
              </n-radio>
            </n-space>
          </n-radio-group>
        </n-form-item>

        <n-form-item label="优先选择课程较近的教学楼" path="buildingPreference" class="inline-form-item">
          <n-radio-group v-model:value="formValue.buildingPreference" name="buildingPreference">
            <n-space>
              <n-radio v-for="option in buildingPreferenceOptions" :key="option.value" :value="option.value">
                {{ option.label }}
              </n-radio>
            </n-space>
          </n-radio-group>
        </n-form-item>

        <div>
          <n-space>
            <n-button type="primary" @click="formSubmit">更新基本信息</n-button>
            <n-button @click="resetForm">重置</n-button>
          </n-space>
        </div>
      </n-form>
    </n-grid-item>
  </n-grid>
</template>

<script lang="ts" setup>
import { reactive, ref } from 'vue';
import { useMessage } from 'naive-ui';

const rules = {
  name: {
    required: true,
    message: '请输入昵称',
    trigger: 'blur',
  },
  email: {
    required: true,
    message: '请输入邮箱',
    trigger: 'blur',
  },
  mobile: {
    required: true,
    message: '请输入联系电话',
    trigger: 'input',
  },
  campus: {
    required: true,
    message: '请选择校区',
    trigger: 'change',
  },
};

const formRef: any = ref(null);
const message = useMessage();

const campusOptions = reactive([
  { label: '校区A', value: 'campusA' },
  { label: '校区B', value: 'campusB' },
  { label: '校区C', value: 'campusC' },
]);

const crossCampusOptions = reactive([
  { label: '是', value: 'allow' },
  { label: '否', value: 'deny' },
]);

const buildingPreferenceOptions = reactive([
  { label: '是', value: 'nearest' },
  { label: '否', value: 'any' },
]);

const formValue = reactive({
  name: '',
  mobile: '',
  email: '',
  address: '',
  campus: '', // 校区字段
  crossCampusSettings: 'deny', // 跨校区设置字段，默认不接受
  buildingPreference: 'nearest', // 教学楼偏好字段，默认优先选择课程较近的教学楼
});

function formSubmit() {
  formRef.value.validate((errors) => {
    if (!errors) {
      message.success('验证成功');
    } else {
      message.error('验证失败，请填写完整信息');
    }
  });
}
const initialFormValue = {
  name: '',
  mobile: '',
  email: '',
  address: '',
  campus: '',
  crossCampusSettings: 'deny',
  buildingPreference: 'nearest',
};
function resetForm() {
  // 手动将 formValue 恢复到初始状态
  for (const key in initialFormValue) {
    if (Object.prototype.hasOwnProperty.call(initialFormValue, key)) {
      formValue[key] = initialFormValue[key];
    }
  }
}
</script>

<style lang="less" scoped>
.inline-form-item {
  display: inline-block;
  width: 30%; /* Adjust the width as needed */
  margin-right: 10px; /* Add some space between items */
}
</style>