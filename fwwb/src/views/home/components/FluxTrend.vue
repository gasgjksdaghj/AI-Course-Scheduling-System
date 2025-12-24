<template>
  <div ref="chartRef" :style="{ height, width }"></div>
</template>

<script lang="ts" setup>
import { onMounted, ref, Ref } from 'vue';

import { useECharts } from '@/hooks/web/useECharts';

import { basicProps } from './props';

defineProps({
 ...basicProps,
});
const chartRef = ref<HTMLDivElement | null>(null);
const { setOptions } = useECharts(chartRef as Ref<HTMLDivElement>);

onMounted(() => {
  setOptions({
    legend: {
      data: ['待排课数', '教师排课量', '教室利用率'], // 图例的名称，与 series 中的 name 对应
      orient: 'horizontal', // 图例的排列方向，可选 'horizontal' 或 'vertical'
      left: 'center', // 图例的水平位置
      top: 'bottom', // 将图例放到图表底部
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        lineStyle: {
          width: 1,
          color: '#019680',
        },
      },
      // 格式化提示框内容
      formatter: function (params) {
        let result = params[0].axisValueLabel + '<br/>';
        params.forEach((param) => {
          // 使用 param.marker 显示颜色的点
          result += `${param.marker} ${param.seriesName}: ${param.value}%<br/>`;
        });
        return result;
      },
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: [
        '周一',
        '周二',
        '周三',
        '周四',
        '周五',
        '周六',
        '周日',
      ],
      splitLine: {
        show: true,
        lineStyle: {
          width: 1,
          type: 'solid',
          color: 'rgba(226,226,226,0.5)',
        },
      },
      axisTick: {
        show: false,
      },
    },
    yAxis: [
      {
        type: 'value',
        // 设置 Y 轴标签为百分比形式
        axisLabel: {
          formatter: '{value}%',
        },
        max: 100, // 百分比最大值为 100
        splitNumber: 5,
        axisTick: {
          show: false,
        },
        splitArea: {
          show: true,
          areaStyle: {
            color: ['rgba(255,255,255,0.2)', 'rgba(226,226,226,0.2)'],
          },
        },
      },
    ],
    grid: { left: '1%', right: '1%', top: '2%', bottom: 30, containLabel: true }, // 适当调整 bottom 值，为图例留出空间
    series: [
      {
        smooth: true,
        // 将数据转换为百分比形式（假设原数据是比例，需要乘以 100）
        data: [
          12.11, 12.22, 40, 18.0, 33.333, 55.555, 66.66,
        ], // 这里简单做了一个转换示例，你可以根据实际情况调整
        type: 'line',
        areaStyle: { opacity: 0 },
        itemStyle: {
          color: '#5ab1ef',
        },
        name: '待排课数', // 为系列添加名称，用于提示框显示
      },
      {
        smooth: true,
        data: [
          10.33, 20.66, 30.88, 33.33, 23.33, 50, 18.0, 
        ], // 这里简单做了一个转换示例，你可以根据实际情况调整
        type: 'line',
        areaStyle: { opacity: 0 },
        itemStyle: {
          color: '#019680',
        },
        name: '教师排课量', // 为系列添加名称，用于提示框显示
      },
      {
        smooth: true,
        data: [
          20.33, 50.66, 30.88, 93.33, 3.33, 0, 80, 
        ], // 这里简单做了一个转换示例，你可以根据实际情况调整
        type: 'line',
        areaStyle: { opacity: 0 },
        itemStyle: {
          color: '#7c9a0e',
        },
        name: '教室利用率', // 为系列添加名称，用于提示框显示
      },
    ],
  });
});
</script>

<style scoped>
.echarts-legend {
  margin-bottom: 20px; /* 调整这个值可以控制图例向下移动的距离 */
}
</style>