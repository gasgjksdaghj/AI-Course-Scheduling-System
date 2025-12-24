<template>
  <div class="console">
    <!-- 数据卡片 -->
    <n-grid cols="1 s:2 m:3 l:4 xl:4 2xl:4" responsive="screen" :x-gap="12" :y-gap="8">
      <n-grid-item>
        <NCard
          title="待排课数"
          :segmented="{ content: true, footer: true }"
          size="small"
          :bordered="false"
        >
          <template #header-extra>
            <n-tag type="success">门</n-tag>
          </template>
          <div class="flex justify-between px-1 py-1">
            <n-skeleton v-if="loading" :width="100" size="medium" />
            <CountTo v-else :startVal="1" :endVal="visits.dayVisits" class="text-3xl" />
          </div>
          
        </NCard>
      </n-grid-item>
      <n-grid-item>
        <NCard
          title="教师排课量"
          :segmented="{ content: true, footer: true }"
          size="small"
          :bordered="false"
        >
          <template #header-extra>
            <n-tag type="info">门</n-tag>
          </template>
          <div class="flex justify-between px-1 py-1">
            <n-skeleton v-if="loading" :width="100" size="medium" />
            <CountTo v-else :startVal="1" :endVal="saleroom.weekSaleroom" class="text-3xl" />
          </div>
          
          
        </NCard>
      </n-grid-item>
      <n-grid-item>
        <NCard
          title="教室利用率"
          :segmented="{ content: true, footer: true }"
          size="small"
          :bordered="false"
        >
          <template #header-extra>
            <n-tag type="warning">%</n-tag>
          </template>
          <div class="flex justify-between px-1 py-1">
            <n-skeleton v-if="loading" :width="100" size="medium" />
            <CountTo v-else :startVal="1" :endVal="orderLarge.weekLarge" class="text-3xl" />
          </div>
 
        </NCard>
      </n-grid-item>
    </n-grid>

    <!-- 排课进度 -->
    <div class="course-progress">
      <div class="progress-header">
        <div class="progress-title">排课进度</div>
        <div class="progress-buttons">
          <n-button type="primary" @click="continueScheduling">继续排课</n-button>
          <n-button type="default" @click="resetScheduling">重新排课</n-button>
        </div>
      </div>
      <n-progress
        type="line"
        :percentage="courseProgress"
        :indicator-placement="'inside'"
        processing
      />
      <div class="progress-text">已完成：{{ completedCourses }} / {{ totalCourses }} 门课程</div>
    </div>


    <!-- VisiTab 组件 -->
    <VisiTab />
  </div>
</template>

<script lang="ts" setup>
import { ref, onMounted } from 'vue';
import { getConsoleInfo } from '@/api/dashboard/console';
import VisiTab from './components/VisiTab.vue';
import { CountTo } from '@/components/CountTo/index';


interface InVisits {
  dayVisits: number;
  rise: number;
  decline: number;
  amount: number;
}

interface InSaleroom {
  weekSaleroom: number;
  amount: number;
  degree: number;
}

interface InOrderLarge {
  weekLarge: number;
  rise: number;
  decline: number;
  amount: number;
}

interface InVolume {
  weekLarge: number;
  rise: number;
  decline: number;
  amount: number;
}

const loading = ref(true);
const visits = ref({} as InVisits);
const saleroom = ref({} as InSaleroom);
const orderLarge = ref({} as InOrderLarge);
const volume = ref({} as InVolume);
const courseProgress = ref(70); // 示例进度条百分比数据
const completedCourses = ref(150); // 已完成课程数
const totalCourses = ref(200); // 总课程数
const continueScheduling = () => {
  // 这里可以编写继续排课的逻辑，比如调用后端接口
  console.log('执行继续排课操作');
};

const resetScheduling = () => {
  // 这里可以编写重新排课的逻辑，比如重置相关数据
  console.log('执行重新排课操作');
};
onMounted(async () => {
  const data = await getConsoleInfo();
  visits.value = data.visits;
  saleroom.value = data.saleroom;
  orderLarge.value = data.orderLarge;
  volume.value = data.volume;
  courseProgress.value = 50; // 假设这是从 API 获取的进度条数据
  completedCourses.value = 100; // 已完成课程数
  totalCourses.value = 200; // 总课程数
  loading.value = false;
});
</script>

<style lang="less" scoped>
.course-progress {
  margin: 20px 0;
  padding: 10px;

  border: 1px solid #e4e7ed;
  border-radius: 4px;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.04);
}

.progress-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.progress-title {
  font-size: 16px;
  font-weight: bold;
}

.progress-buttons {
  display: flex;
  gap: 8px;
}

.progress-text {
  font-size: 14px;
  color: #666;
}
</style>