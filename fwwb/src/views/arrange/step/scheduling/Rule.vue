<template>
    <div class="rule-management-container">
      <!-- 规则列表 -->
      <div class="rule-list-column">
        <div class="rule-list-header">
          <span>规则列表</span>
          <button class="config-button" @click="openConfigModal">配置</button>
        </div>
        <!-- 修改判断逻辑，根据 ruleList 是否为空来显示提示 -->
        <div class="rule-list-box" v-if="!ruleList.length">
          <div class="empty-tip">请选择一个规则</div>
        </div>
        <ul class="rule-list-box" v-else>
          <li v-for="(rule) in ruleList" :key="rule.name"
              @click="rule.enabled ? selectRule(rule.name) : null"
              :class="{ 'selected-rule': selectedRule === rule.name, 'disabled-rule': !rule.enabled }">
            <n-switch v-model:value="rule.enabled" />
            {{ rule.name }}
          </li>
        </ul>
      </div>
  
      <!-- 右侧组件区域 -->
      <div class="right-component-area">
        <div v-if="!ruleList.length" class="empty-tip">请选择一个规则</div>
        <div v-else-if="!selectedRule" class="empty-tip">请选择一个规则</div>
        <component :is="currentComponent" v-else></component>
      </div>
  
      <!-- 配置模态框 -->
      <n-modal v-model:show="isConfigModalOpen">
        <n-card style="width: 600px" title="更多规则" :bordered="false" size="huge" role="dialog" aria-modal="true">
          <div class="modal-content">
            <div class="rule-list-header">
              <span>快捷栏规则</span>
            </div>
            <div class="rule-list-box">
              <Draggable
                  v-model="quickRules"
                  group="rules"
                  :itemKey="rule => rule.name"
                  class="draggable-ul"
                  animation="300"
                  @end="onDragEnd"
              >
                <template #item="{ element }">
                  <div class="draggable-li">
                    <n-switch v-model:value="element.enabled" />
                    {{ element.name }}
                  </div>
                </template>
              </Draggable>
            </div>
  
            <div class="rule-list-header">
              <span>其他规则</span>
            </div>
            <div class="rule-list-box">
              <Draggable
                  v-model="otherRules"
                  group="rules"
                  :itemKey="rule => rule.name"
                  class="draggable-ul"
                  animation="300"
                  @end="onDragEnd"
              >
                <template #item="{ element }">
                  <div class="draggable-li">
                    <n-switch v-model:value="element.enabled" />
                    {{ element.name }}
                  </div>
                </template>
              </Draggable>
            </div>
  
            <button class="config-button" @click="saveRules">保存</button>
          </div>
        </n-card>
      </n-modal>
    </div>
  </template>
  
  <script setup lang="ts">
  import { ref, nextTick, defineAsyncComponent } from 'vue';
  import { NModal, NCard, NSwitch } from 'naive-ui';
  import Draggable from 'vuedraggable';
  
  // 模拟规则列表
  const ruleList = ref<any[]>([]);
  
  // 当前选中的规则
  const selectedRule = ref<string | null>(null);
  
  // 根据选中规则显示的组件
  const currentComponent = ref<any>(null);
  
  // 配置模态框是否打开
  const isConfigModalOpen = ref(false);
  
  // 快捷栏规则
  const quickRules = ref<any[]>([]);
  
  // 其他规则
  const otherRules = ref<any[]>([
    { name: '教师不排课时间', enabled: false },
    { name: '教学不排课时间', enabled: false },
    { name: '使用场地管理', enabled: false },
    { name: '学科互斥设置', enabled: false },
    { name: '预排课设置', enabled: false },
  ]);
  
  // 打开模态框时，初始化快捷栏规则
  const openConfigModal = () => {
    isConfigModalOpen.value = true;
    // 如果 ruleList 有值，初始化 quickRules
    if (ruleList.value.length > 0) {
      quickRules.value = ruleList.value.map(rule => ({ name: rule.name, enabled: rule.enabled }));
    } else {
      quickRules.value = [];
    }
  };
  
  // 拖动结束时的处理
  const onDragEnd = (event: any) => {
    const item = event.item;
    const fromList = event.from;
    const toList = event.to;
    if (fromList === toList) {
      // 如果在同一列表中拖动，无需处理
      return;
    }
    // 如果从快捷栏拖到其他规则
    if (fromList === quickRules.value && toList === otherRules.value) {
      const ruleName = item.dataset.name;
      quickRules.value = quickRules.value.filter(rule => rule.name !== ruleName);
      ruleList.value = ruleList.value.filter(rule => rule.name !== ruleName);
    }
    // 如果从其他规则拖到快捷栏
    if (fromList === otherRules.value && toList === quickRules.value) {
      const ruleName = item.dataset.name;
      const rule = otherRules.value.find(rule => rule.name === ruleName);
      if (rule && rule.enabled) { // 只有当规则启用时，才允许拖动
        quickRules.value.push(rule);
        otherRules.value = otherRules.value.filter(rule => rule.name !== ruleName);
      }
    }
    // 强制更新 DOM
    nextTick(() => {
      // 这里可以添加需要在 DOM 更新后执行的代码
    });
  };
  
  // 保存规则
  const saveRules = () => {
    // 只保存快捷栏规则，无论开关是否打开
    ruleList.value = quickRules.value.map(rule => ({ name: rule.name, enabled: rule.enabled }));
    console.log('保存规则：', ruleList.value);
    isConfigModalOpen.value = false;
  };
  
  // 选择规则时更新选中状态
  const selectRule = (rule: string) => {
    selectedRule.value = rule; // 更新选中状态
    // 这里可以根据不同的规则值引入不同的组件，目前简单示例
    switch (rule) {
      case '教师不排课时间':
        currentComponent.value = defineAsyncComponent(() => import('./components/TeacherNoClassTime.vue'));
        break;
      case '教学不排课时间':
        currentComponent.value = defineAsyncComponent(() => import('./components/TeachingNoClassTime.vue'));
        break;
      case '使用场地管理':
        currentComponent.value = defineAsyncComponent(() => import('./components/VenueManagement.vue'));
        break;
      case '学科互斥设置':
        currentComponent.value = defineAsyncComponent(() => import('./components/SubjectExclusion.vue'));
        break;
      case '预排课设置':
        currentComponent.value = defineAsyncComponent(() => import('./components/PreScheduling.vue'));
        break;
      default:
        currentComponent.value = null;
    }
  };
  </script>
  
  <style scoped lang="less">
  .rule-management-container {
    display: flex;
    min-height: 400px;
    gap: 10px;
  }
  
  .rule-list-column {
    width: 20%;
    border: 1px solid #e4e7ed;
    border-radius: 4px;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.04);
    padding: 10px;
    min-height: 400px;
  }
  
  .rule-list-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 10px;
  }
  
  .config-button {
    border: none;
    background-color: transparent;
    cursor: pointer;
    color: #007bff;
  }
  
  .rule-list-box {
    padding: 10px;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: flex-start;
  }
  
  .rule-list-box > div.empty-tip {
    border: none;
    text-align: center;
    color: #999;
  }
  
  .rule-list-box li {
    width: 100%;
    padding: 20px 10px; /* 增加规则的高度 */
    border-bottom: 1px solid #e4e7ed; /* 规则之间添加边框 */
    cursor: pointer;
    box-sizing: border-box;
  }
  
  .rule-list-box li:last-child {
    border-bottom: none; /* 最后一个规则去掉下边框 */
  }
  
  .selected-rule {
    background-color: #7fa5f6; /* 加深背景色 */
    color: #fff; /* 设置文本颜色为白色 */
  }
  
  .disabled-rule {
    opacity: 0.5; /* 降低透明度 */
    cursor: not-allowed; /* 更改鼠标样式为禁用状态 */
  }
  
  .right-component-area {
    width: 80%;
    border: 1px solid #e4e7ed;
    border-radius: 4px;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.04);
    padding: 10px;
    display: flex;
    justify-content: center;
    align-items: center;
    min-height: 400px;
  }
  
  .right-component-area > div.empty-tip {
    display: flex;
    justify-content: center;
    align-items: center;
  }
  
  .empty-tip {
    text-align: center;
    color: #999;
  }
  
  .modal-content {
    padding: 20px;
  }
  
  .draggable-ul {
    width: 100%;
    overflow: hidden;
    margin-top: -16px;
  }
  
  .draggable-li {
    width: 100%;
    padding: 16px 10px;
    border-bottom: 1px solid #efeff5;
    cursor: move;
  }
  </style>