<template>
  <div class="progress-container">
    <span class="progress-title">排课进展</span>
    <n-steps v-model:current="current" class="custom-steps">
      <n-step
        title="课程管理"
        description="在此步骤中，你可以添加、编辑和删除课程信息。"
        @click="handleStepClick(1)"
      />
      <n-step
        title="教学计划"
        description="制定每门课程的教学计划，包括教学目标、教学内容和教学进度。"
        @click="handleStepClick(2)"
      />
      <n-step
        title="教学设置"
        description="设置教学相关的参数，如教学方法、考核方式等。"
        @click="handleStepClick(3)"
      />
      <n-step
        title="教师安排"
        description="为每门课程分配合适的教师，并查看教师的教学安排。"
        @click="handleStepClick(4)"
      />
      <n-step
        title="排课条件设置"
        description="设置排课的约束条件，如教室使用规则、教师授课时间限制等。"
        @click="handleStepClick(5)"
      />
      <n-step
        title="排课工具箱"
        description="使用各种工具和算法进行排课，并查看排课结果。"
        @click="handleStepClick(6)"
      />
    </n-steps>
    <!-- 根据当前步骤显示对应的组件 -->
  </div>
  <div class="component-container" style="display: flex; position: relative; top: 7px;">
    <component :is="currentComponent"></component>
  </div>
</template>

<script lang="ts">
import { defineComponent, ref, computed } from 'vue';
import { useRouter, useRoute } from 'vue-router';

// 模拟引入各个步骤对应的组件
import CourseManagement from './step/CourseManagement.vue';
import TeachingPlan from './step/TeachingPlan.vue';
import TeachingSettings from './step/TeachingSettings.vue';
import TeacherArrangement from './step/TeacherArrangement.vue';
import SchedulingCondition from './step/SchedulingCondition.vue';
import SchedulingToolbox from './step/SchedulingToolbox.vue';

export default defineComponent({
  components: {
    CourseManagement,
    TeachingPlan,
    TeachingSettings,
    TeacherArrangement,
    SchedulingCondition,
    SchedulingToolbox
  },
  setup() {
    const currentRef = ref<number | undefined>(1); // 当前步骤
    const router = useRouter();
    const route = useRoute();

    // 根据当前步骤计算要显示的组件
    const currentComponent = computed(() => {
      switch (currentRef.value) {
        case 1:
          return CourseManagement;
        case 2:
          return TeachingPlan;
        case 3:
          return TeachingSettings;
        case 4:
          return TeacherArrangement;
        case 5:
          return SchedulingCondition;
        case 6:
          return SchedulingToolbox;
        default:
          return null;
      }
    });

    // 处理步骤点击事件
    const handleStepClick = (step: number) => {
      currentRef.value = step; // 更新当前步骤的值
      router.push({
        path: '/arrange/start_arrange',
        query: { step: step }
      });
    };

    // 监听路由变化，更新当前步骤
    const updateCurrentStep = () => {
      const step = Number(route.query.step);
      if (!isNaN(step) && step >= 1 && step <= 6) {
        currentRef.value = step;
      }
    };

    updateCurrentStep(); // 初始化时更新步骤

    return {
      current: currentRef,
      currentComponent,
      handleStepClick
    };
  }
});
</script>

<style scoped>
.progress-container {
  border: 1px solid #ccc;
  padding: 20px;
  position: relative;
  border-radius: 8px; /* 添加圆角 */
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1); /* 添加阴影 */
}

.progress-title {
  position: absolute;
  top: 10px;
  left: 10px;
  font-size: 16px; /* 设置字体大小 */
  font-weight: bold; /* 设置字体加粗 */
  color: #333; /* 设置字体颜色 */
  padding: 2px 5px; /* 添加内边距 */
  border-radius: 4px; /* 添加圆角 */
}

.custom-steps {
  margin-top: 30px; /* 添加顶部间距 */
  margin-bottom: 1px; /* 为步骤框下方添加间距 */
}

.component-container {
  border: 1px solid #ccc; /* 添加边框 */
  border-radius: 8px; /* 添加圆角 */
  padding: 20px; /* 添加内边距 */
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1); /* 添加阴影 */
}
</style>