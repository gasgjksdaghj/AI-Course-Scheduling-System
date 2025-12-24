<template>
  <n-grid cols="2 s:2 m:2 l:3 xl:3 2xl:3" responsive="screen">
    <n-grid-item>
      <n-form :label-width="80" :model="formValue" :rules="rules" ref="formRef">
        <n-form-item label="旧密码" path="oldPassword">
          <n-input
            v-model:value="formValue.oldPassword"
            type="password"
            placeholder="请输入旧密码"
            show-password-on="click"
          />
        </n-form-item>

        <n-form-item label="新密码" path="newPassword">
          <n-input
            v-model:value="formValue.newPassword"
            type="password"
            placeholder="请输入新密码"
            show-password-on="click"
          />
        </n-form-item>

        <n-form-item label="确认新密码" path="confirmPassword">
          <n-input
            v-model:value="formValue.confirmPassword"
            type="password"
            placeholder="请再次输入新密码"
            show-password-on="click"
          />
        </n-form-item>

        <div>
          <n-space>
            <n-button type="primary" @click="formSubmit">更新密码</n-button>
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
    oldPassword: {
      required: true,
      message: '请输入旧密码',
      trigger: 'blur',
    },
    newPassword: {
      required: true,
      message: '请密码长度至少为6位',
      trigger: 'blur',
      validator: (_rule, value) => {
        if (value.length < 6) {
          return new Error('密码长度至少为6位');
        }
        return true;
      },
    },
    confirmPassword: {
      required: true,
      message: '两次输入的密码不一致',
      trigger: 'blur',
      validator: (_rule, value) => {
        if (value !== formValue.newPassword) {
          return new Error('两次输入的密码不一致');
        }
        return true;
      },
    },
  };

  const formRef: any = ref(null);
  const message = useMessage();

  const formValue = reactive({
    oldPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  function formSubmit() {
    formRef.value.validate((errors) => {
      if (!errors) {
        message.success('密码更新成功');
        // 这里可以添加实际的密码更新逻辑
      } else {
        message.error('密码更新失败');
      }
    });
  }
</script>