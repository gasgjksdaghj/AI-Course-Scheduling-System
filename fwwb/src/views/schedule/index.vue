<template>
  <n-layout-header class="header">
    <n-tabs type="segment" animated>
    <n-tab-pane name="overview" tab="课表总览">
      <Overview />
    </n-tab-pane>
    <n-tab-pane name="total" tab="总课表">
      <TotalSchedule />
    </n-tab-pane>
    <n-tab-pane name="subject" tab="学科课表">
      <SubjectSchedule />
    </n-tab-pane>
    <n-tab-pane name="grade" tab="年级课表">
      <GradeSchedule />
    </n-tab-pane>
    <n-tab-pane name="classroom" tab="教室课表">
      <ClassroomSchedule />
    </n-tab-pane>
    <n-tab-pane name="teacher" tab="教师课表">
      <TeacherSchedule />
    </n-tab-pane>
  </n-tabs>
  </n-layout-header>
  
</template>

<script setup lang="ts">
import {  NTabs, NTabPane } from 'naive-ui';
import Overview from './components/Overview.vue';
import TotalSchedule from './components/TotalSchedule.vue';
import SubjectSchedule from './components/SubjectSchedule.vue';
import GradeSchedule from './components/GradeSchedule.vue';
import ClassroomSchedule from './components/ClassroomSchedule.vue';
import TeacherSchedule from './components/TeacherSchedule.vue';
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