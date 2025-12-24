<template>
  <n-layout-header class="header">
    <n-tabs type="segment" animated>
    <n-tab-pane name="schedule" tab="班级作息">
      <Schedule />
    </n-tab-pane>
    <n-tab-pane name="rule" tab="规则设置">
      <Rule />
    </n-tab-pane>
  </n-tabs>
  </n-layout-header>
  
</template>

<script setup lang="ts">
import {  NTabs, NTabPane } from 'naive-ui';
import Schedule from './scheduling/Schedule.vue';
import Rule from './scheduling/Rule.vue';
</script>

<style scoped lang="less">
.n-layout-header.header {
  padding: 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid #dcdfe6; /* 底部边框 */
}

</style>