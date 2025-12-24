<template>
  <n-modal v-model:show="internalShow" preset="dialog" title="自动排课" style="width: 700px;" @update:show="handleModalClose">
    <!-- 排课模式设置放在顶部 -->
    <n-form :model="arrangeModeSetting" ref="arrangeModeFormRef">
      <n-form-item label="排课模式设置">
        <n-select v-model:value="arrangeModeSetting.arrangeMode" :options="arrangeModeOptions" />
      </n-form-item>
    </n-form>
    <n-layout>
      <n-layout-content class="content">
        <n-space justify="space-between" align="start">
          <!-- 左侧班级选择树 -->
          <div class="tree-container">
            <n-tree
              block-line
              cascade
              checkable
              :selectable="false"
              :data="classTreeData"
              :default-expanded-keys="defaultExpandedKeys"
              :default-checked-keys="defaultCheckedKeys"
              @update:checked-keys="handleClassSelect"
            />
          </div>
          <!-- 右侧排课设置 -->
          <div class="settings-container">
            <n-form :model="selectedClassSettings" ref="formRef" v-if="selectedClassKey">
              <n-form-item label="是否排课">
                <n-switch v-model:value="selectedClassSettings.isArrange" />
              </n-form-item>
              <n-form-item label="排课风格">
                <n-select v-model:value="selectedClassSettings.arrangeStyle" :options="arrangeStyleOptions" />
              </n-form-item>
              <n-form-item label="天内风格">
                <n-select v-model:value="selectedClassSettings.dayStyle" :options="dayStyleOptions" />
              </n-form-item>
              <n-form-item label="优先等级">
                <n-input-number v-model:value="selectedClassSettings.priorityLevel" />
              </n-form-item>
              <n-button @click="saveClassSettings">保存</n-button>
            </n-form>
            <n-alert v-else type="info" title="提示">
              请选择一个班级以设置排课属性。
            </n-alert>
          </div>
        </n-space>
      </n-layout-content>
    </n-layout>

    <template #action>
      <n-button type="primary" @click="handleStartArrange">开始排课</n-button>
      <n-button @click="handleCancel">取消</n-button>
    </template>
  </n-modal>
</template>

<script lang="ts" setup>
import { ref, watch } from 'vue';
import { NModal, NLayout, NLayoutContent, NSpace, NTree, NForm, NFormItem, NSwitch, NSelect, NInputNumber, NButton, NAlert } from 'naive-ui';

const props = defineProps<{
  show: boolean;
}>();

const emit = defineEmits(['update:show','arrange-complete']);

// 使用内部响应式变量来管理模态框的显示状态
const internalShow = ref(props.show);

// 监听父组件传递的 show 值的变化，更新内部变量
watch(() => props.show, (newValue) => {
  internalShow.value = newValue;
});

// 班级树数据，每个班级包含独立的排课设置
const classTreeData = ref([
  {
    label: '2022级',
    key: '2022级',
    children: [
      { 
        label: '计算机221班', 
        key: '计算机221班',
        settings: {
          isArrange: true,
          arrangeStyle: '周内分散',
          dayStyle: '天内分散',
          priorityLevel: 1
        }
      },
      { 
        label: '计算机222班', 
        key: '计算机222班',
        settings: {
          isArrange: true,
          arrangeStyle: '周内分散',
          dayStyle: '天内分散',
          priorityLevel: 1
        }
      },
      { 
        label: '计算机223班', 
        key: '计算机223班',
        settings: {
          isArrange: true,
          arrangeStyle: '周内分散',
          dayStyle: '天内分散',
          priorityLevel: 1
        }
      },
      { 
        label: '计算机224班', 
        key: '计算机224班',
        settings: {
          isArrange: true,
          arrangeStyle: '周内分散',
          dayStyle: '天内分散',
          priorityLevel: 1
        }
      },
      { 
        label: '计算机225班', 
        key: '计算机225班',
        settings: {
          isArrange: true,
          arrangeStyle: '周内分散',
          dayStyle: '天内分散',
          priorityLevel: 1
        }
      },
      { 
        label: '计算机226班', 
        key: '计算机226班',
        settings: {
          isArrange: true,
          arrangeStyle: '周内分散',
          dayStyle: '天内分散',
          priorityLevel: 1
        }
      },
      { 
        label: '计算机227班', 
        key: '计算机227班',
        settings: {
          isArrange: true,
          arrangeStyle: '周内分散',
          dayStyle: '天内分散',
          priorityLevel: 1
        }
      },
      { 
        label: '软工221班', 
        key: '软工221班',
        settings: {
          isArrange: true,
          arrangeStyle: '周内分散',
          dayStyle: '天内分散',
          priorityLevel: 1
        }
      },
      { 
        label: '软工222班', 
        key: '软工222班',
        settings: {
          isArrange: true,
          arrangeStyle: '周内分散',
          dayStyle: '天内分散',
          priorityLevel: 1
        }
      }
    ]
  },
  {
    label: '2023级',
    key: '2023级',
    children: [
      { 
        label: '计算机231班', 
        key: '计算机231班',
        settings: {
          isArrange: true,
          arrangeStyle: '周内分散',
          dayStyle: '天内分散',
          priorityLevel: 1
        }
      },
      { 
        label: '计算机232班', 
        key: '计算机232班',
        settings: {
          isArrange: true,
          arrangeStyle: '周内分散',
          dayStyle: '天内分散',
          priorityLevel: 1
        }
      },
      { 
        label: '计算机233班', 
        key: '计算机233班',
        settings: {
          isArrange: true,
          arrangeStyle: '周内分散',
          dayStyle: '天内分散',
          priorityLevel: 1
        }
      },
      { 
        label: '计算机234班', 
        key: '计算机234班',
        settings: {
          isArrange: true,
          arrangeStyle: '周内分散',
          dayStyle: '天内分散',
          priorityLevel: 1
        }
      },
      { 
        label: '计算机235班', 
        key: '计算机235班',
        settings: {
          isArrange: true,
          arrangeStyle: '周内分散',
          dayStyle: '天内分散',
          priorityLevel: 1
        }
      },
      { 
        label: '计算机236班', 
        key: '计算机236班',
        settings: {
          isArrange: true,
          arrangeStyle: '周内分散',
          dayStyle: '天内分散',
          priorityLevel: 1
        }
      },
      { 
        label: '计算机237班', 
        key: '计算机237班',
        settings: {
          isArrange: true,
          arrangeStyle: '周内分散',
          dayStyle: '天内分散',
          priorityLevel: 1
        }
      },
      { 
        label: '软工231班', 
        key: '软工231班',
        settings: {
          isArrange: true,
          arrangeStyle: '周内分散',
          dayStyle: '天内分散',
          priorityLevel: 1
        }
      },
      { 
        label: '软工232班', 
        key: '软工232班',
        settings: {
          isArrange: true,
          arrangeStyle: '周内分散',
          dayStyle: '天内分散',
          priorityLevel: 1
        }
      }
    ]
  },
  {
    label: '2024级',
    key: '2024级',
    children: [
      { 
        label: '计算机241班', 
        key: '计算机241班',
        settings: {
          isArrange: true,
          arrangeStyle: '周内分散',
          dayStyle: '天内分散',
          priorityLevel: 1
        }
      },
      { 
        label: '计算机242班', 
        key: '计算机242班',
        settings: {
          isArrange: true,
          arrangeStyle: '周内分散',
          dayStyle: '天内分散',
          priorityLevel: 1
        }
      },
      { 
        label: '计算机243班', 
        key: '计算机243班',
        settings: {
          isArrange: true,
          arrangeStyle: '周内分散',
          dayStyle: '天内分散',
          priorityLevel: 1
        }
      },
      { 
        label: '计算机244班', 
        key: '计算机244班',
        settings: {
          isArrange: true,
          arrangeStyle: '周内分散',
          dayStyle: '天内分散',
          priorityLevel: 1
        }
      },
      { 
        label: '计算机245班', 
        key: '计算机245班',
        settings: {
          isArrange: true,
          arrangeStyle: '周内分散',
          dayStyle: '天内分散',
          priorityLevel: 1
        }
      },
      { 
        label: '计算机246班', 
        key: '计算机246班',
        settings: {
          isArrange: true,
          arrangeStyle: '周内分散',
          dayStyle: '天内分散',
          priorityLevel: 1
        }
      },
      { 
        label: '计算机247班', 
        key: '计算机247班',
        settings: {
          isArrange: true,
          arrangeStyle: '周内分散',
          dayStyle: '天内分散',
          priorityLevel: 1
        }
      },
      { 
        label: '软工241班', 
        key: '软工241班',
        settings: {
          isArrange: true,
          arrangeStyle: '周内分散',
          dayStyle: '天内分散',
          priorityLevel: 1
        }
      },
      { 
        label: '软工242班', 
        key: '软工242班',
        settings: {
          isArrange: true,
          arrangeStyle: '周内分散',
          dayStyle: '天内分散',
          priorityLevel: 1
        }
      }
    ]
  },
  {
    label: '2025级',
    key: '2025级',
    children: [
      { 
        label: '计算机251班', 
        key: '计算机251班',
        settings: {
          isArrange: true,
          arrangeStyle: '周内分散',
          dayStyle: '天内分散',
          priorityLevel: 1
        }
      },
      { 
        label: '计算机252班', 
        key: '计算机252班',
        settings: {
          isArrange: true,
          arrangeStyle: '周内分散',
          dayStyle: '天内分散',
          priorityLevel: 1
        }
      },
      { 
        label: '计算机253班', 
        key: '计算机253班',
        settings: {
          isArrange: true,
          arrangeStyle: '周内分散',
          dayStyle: '天内分散',
          priorityLevel: 1
        }
      },
      { 
        label: '计算机254班', 
        key: '计算机254班',
        settings: {
          isArrange: true,
          arrangeStyle: '周内分散',
          dayStyle: '天内分散',
          priorityLevel: 1
        }
      },
      { 
        label: '计算机255班', 
        key: '计算机255班',
        settings: {
          isArrange: true,
          arrangeStyle: '周内分散',
          dayStyle: '天内分散',
          priorityLevel: 1
        }
      },
      { 
        label: '计算机256班', 
        key: '计算机256班',
        settings: {
          isArrange: true,
          arrangeStyle: '周内分散',
          dayStyle: '天内分散',
          priorityLevel: 1
        }
      },
      { 
        label: '计算机257班', 
        key: '计算机257班',
        settings: {
          isArrange: true,
          arrangeStyle: '周内分散',
          dayStyle: '天内分散',
          priorityLevel: 1
        }
      },
      { 
        label: '软工251班', 
        key: '软工251班',
        settings: {
          isArrange: true,
          arrangeStyle: '周内分散',
          dayStyle: '天内分散',
          priorityLevel: 1
        }
      },
      { 
        label: '软工252班', 
        key: '软工252班',
        settings: {
          isArrange: true,
          arrangeStyle: '周内分散',
          dayStyle: '天内分散',
          priorityLevel: 1
        }
      }
    ]
  }
]);

const defaultExpandedKeys = ref(['2022级', '2023级', '2024级', '2025级']);
const defaultCheckedKeys = ref([]);

const selectedClassKey = ref<string | null>(null);

const selectedClassSettings = ref({
  isArrange: true,
  arrangeStyle: '周内分散',
  dayStyle: '天内分散',
  priorityLevel: 1
});

const arrangeModeSetting = ref({
  arrangeMode: '初始排课'
});

const arrangeStyleOptions = [
  { label: '周内分散', value: '周内分散' },
  { label: '周内集中', value: '周内集中' }
];

const dayStyleOptions = [
  { label: '天内分散', value: '天内分散' },
  { label: '天内集中', value: '天内集中' },
  { label: '上下午集中', value: '上下午集中' }
];

const arrangeModeOptions = [
  { label: '初始排课', value: '初始排课' },
  { label: '优化排课', value: '优化排课' },
];

const handleClassSelect = (keys: Array<string | number>) => {
  if (keys.length > 0) {
    const selectedKey = keys[0] as string;
    selectedClassKey.value = selectedKey;

    const selectedNode = findNodeByKey(classTreeData.value, selectedKey);
    if (selectedNode && selectedNode.settings) {
      selectedClassSettings.value = { ...selectedNode.settings };
    }
  } else {
    selectedClassKey.value = null;
  }
};

const findNodeByKey = (nodes: any[], key: string): any => {
  for (const node of nodes) {
    if (node.key === key) return node;
    if (node.children) {
      const found = findNodeByKey(node.children, key);
      if (found) return found;
    }
  }
  return null;
};

const saveClassSettings = () => {
  if (selectedClassKey.value) {
    const selectedNode = findNodeByKey(classTreeData.value, selectedClassKey.value);
    if (selectedNode && selectedNode.settings) {
      selectedNode.settings = { ...selectedClassSettings.value };
    }
  }
};

const handleStartArrange = () => {
  console.log('所有班级的排课设置:', classTreeData.value);
  console.log('排课模式设置:', arrangeModeSetting.value);

  // 模拟一个拟定的课表数据，包含所有班级
  const arrangedSchedule = {
    '计算机221班': {
      '周一-0-0-1': [{ id: 3, name: '人工智能', teacher: '刘小华', classroom: '计算机楼1 - 205', periods: 3, totalPeriods: 3, locked: false}],
      '周一-0-0-2': [{ id: 3, name: '人工智能', teacher: '刘小华', classroom: '计算机楼1 - 205', periods: 3, totalPeriods: 3, locked: false}],
      '周一-0-0-3': [{ id: 3, name: '人工智能', teacher: '刘小华', classroom: '计算机楼1 - 205', periods: 3, totalPeriods: 3, locked: false }],
      '周一-1-0-3': [{ id: 4, name: '网络安全', teacher: '张大力', classroom: '理科楼2 - 101', periods: 1, totalPeriods: 2, locked: true }],
      '周一-1-0-4': [{ id: 4, name: '网络安全', teacher: '张大力', classroom: '理科楼2 - 101', periods: 1, totalPeriods: 2, locked: true }],
      '周二-0-0-1': [{ id: 6, name: '网络工程', teacher: '吴小杰', classroom: '综合楼2 - 203', periods: 0, totalPeriods: 4, locked: false }],
      '周二-0-0-2': [{ id: 6, name: '网络工程', teacher: '吴小杰', classroom: '综合楼2 - 203', periods: 0, totalPeriods: 4, locked: false }],
      '周二-1-0-1': [{ id: 6, name: '网络工程', teacher: '吴小杰', classroom: '综合楼2 - 203', periods: 0, totalPeriods: 4, locked: false }],
      '周二-1-0-2': [{ id: 6, name: '网络工程', teacher: '吴小杰', classroom: '综合楼2 - 203', periods: 0, totalPeriods: 4, locked: false }],
      '周三-0-0-3': [{ id: 2, name: 'Web服务器开发', teacher: '钱小丽', classroom: '综合楼4 - 102', periods: 2, totalPeriods: 4, locked: false }],
      '周三-0-0-4': [{ id: 2, name: 'Web服务器开发', teacher: '钱小丽', classroom: '综合楼4 - 102', periods: 2, totalPeriods: 4, locked: false }],
      '周三-2-0-1': [{ id: 2, name: 'Web服务器开发', teacher: '钱小丽', classroom: '综合楼4 - 102', periods: 2, totalPeriods: 4, locked: false }],
      '周三-2-0-2': [{ id: 2, name: 'Web服务器开发', teacher: '钱小丽', classroom: '综合楼4 - 102', periods: 2, totalPeriods: 4, locked: false }],
      '周四-0-0-1': [{ id: 1, name: '大学英语', teacher: '刘小华', classroom: '综合楼3 - 301', periods: 0, totalPeriods: 3, locked: false }],
      '周四-0-0-2': [{ id: 1, name: '大学英语', teacher: '刘小华', classroom: '综合楼3 - 301', periods: 0, totalPeriods: 3, locked: false }],
      '周四-0-0-3': [{ id: 1, name: '大学英语', teacher: '刘小华', classroom: '综合楼3 - 301', periods: 0, totalPeriods: 3, locked: false }],
      '周五-1-0-2': [{ id: 5, name: '云计算与大数据', teacher: '张大力', classroom: '综合楼1 - 305', periods: 4, totalPeriods: 3, locked: false }],
      '周五-1-0-3': [{ id: 5, name: '云计算与大数据', teacher: '张大力', classroom: '综合楼1 - 305', periods: 4, totalPeriods: 3, locked: false }],
      '周五-1-0-4': [{ id: 5, name: '云计算与大数据', teacher: '张大力', classroom: '综合楼1 - 305', periods: 4, totalPeriods: 3, locked: false }],
      
    
    },
    '计算机222班': {
      '周一-0-0-1': [{ id: 3, name: '人工智能', teacher: '刘小华', classroom: '计算机楼1 - 205', periods: 3, totalPeriods: 3, locked: false}],
      '周一-0-0-2': [{ id: 3, name: '人工智能', teacher: '刘小华', classroom: '计算机楼1 - 205', periods: 3, totalPeriods: 3, locked: false}],
      '周一-0-0-3': [{ id: 3, name: '人工智能', teacher: '刘小华', classroom: '计算机楼1 - 205', periods: 3, totalPeriods: 3, locked: false }],
      '周一-1-0-3': [{ id: 4, name: '网络安全', teacher: '张大力', classroom: '理科楼2 - 101', periods: 1, totalPeriods: 2, locked: true }],
      '周一-1-0-4': [{ id: 4, name: '网络安全', teacher: '张大力', classroom: '理科楼2 - 101', periods: 1, totalPeriods: 2, locked: true }],
      '周二-0-0-1': [{ id: 6, name: '网络工程', teacher: '吴小杰', classroom: '综合楼2 - 203', periods: 0, totalPeriods: 4, locked: false }],
      '周二-0-0-2': [{ id: 6, name: '网络工程', teacher: '吴小杰', classroom: '综合楼2 - 203', periods: 0, totalPeriods: 4, locked: false }],
      '周二-1-0-1': [{ id: 6, name: '网络工程', teacher: '吴小杰', classroom: '综合楼2 - 203', periods: 0, totalPeriods: 4, locked: false }],
      '周二-1-0-2': [{ id: 6, name: '网络工程', teacher: '吴小杰', classroom: '综合楼2 - 203', periods: 0, totalPeriods: 4, locked: false }],
      '周三-0-0-3': [{ id: 2, name: 'Web服务器开发', teacher: '钱小丽', classroom: '综合楼4 - 102', periods: 2, totalPeriods: 4, locked: false }],
      '周三-0-0-4': [{ id: 2, name: 'Web服务器开发', teacher: '钱小丽', classroom: '综合楼4 - 102', periods: 2, totalPeriods: 4, locked: false }],
      '周三-2-0-1': [{ id: 2, name: 'Web服务器开发', teacher: '钱小丽', classroom: '综合楼4 - 102', periods: 2, totalPeriods: 4, locked: false }],
      '周三-2-0-2': [{ id: 2, name: 'Web服务器开发', teacher: '钱小丽', classroom: '综合楼4 - 102', periods: 2, totalPeriods: 4, locked: false }],
      '周四-0-0-1': [{ id: 1, name: '大学英语', teacher: '刘小华', classroom: '综合楼3 - 301', periods: 0, totalPeriods: 3, locked: false }],
      '周四-0-0-2': [{ id: 1, name: '大学英语', teacher: '刘小华', classroom: '综合楼3 - 301', periods: 0, totalPeriods: 3, locked: false }],
      '周四-0-0-3': [{ id: 1, name: '大学英语', teacher: '刘小华', classroom: '综合楼3 - 301', periods: 0, totalPeriods: 3, locked: false }],
      '周五-1-0-2': [{ id: 5, name: '云计算与大数据', teacher: '张大力', classroom: '综合楼1 - 305', periods: 4, totalPeriods: 3, locked: false }],
      '周五-1-0-3': [{ id: 5, name: '云计算与大数据', teacher: '张大力', classroom: '综合楼1 - 305', periods: 4, totalPeriods: 3, locked: false }],
      '周五-1-0-4': [{ id: 5, name: '云计算与大数据', teacher: '张大力', classroom: '综合楼1 - 305', periods: 4, totalPeriods: 3, locked: false }],
      
    },
    '计算机223班': {
      '周一-0-0-1': [{ id: 3, name: '人工智能', teacher: '刘小华', classroom: '计算机楼1 - 205', periods: 3, totalPeriods: 3, locked: false}],
      '周一-0-0-2': [{ id: 3, name: '人工智能', teacher: '刘小华', classroom: '计算机楼1 - 205', periods: 3, totalPeriods: 3, locked: false}],
      '周一-0-0-3': [{ id: 3, name: '人工智能', teacher: '刘小华', classroom: '计算机楼1 - 205', periods: 3, totalPeriods: 3, locked: false }],
      '周一-1-0-3': [{ id: 4, name: '网络安全', teacher: '张大力', classroom: '理科楼2 - 101', periods: 1, totalPeriods: 2, locked: true }],
      '周一-1-0-4': [{ id: 4, name: '网络安全', teacher: '张大力', classroom: '理科楼2 - 101', periods: 1, totalPeriods: 2, locked: true }],
      '周二-0-0-1': [{ id: 6, name: '网络工程', teacher: '吴小杰', classroom: '综合楼2 - 203', periods: 0, totalPeriods: 4, locked: false }],
      '周二-0-0-2': [{ id: 6, name: '网络工程', teacher: '吴小杰', classroom: '综合楼2 - 203', periods: 0, totalPeriods: 4, locked: false }],
      '周二-1-0-1': [{ id: 6, name: '网络工程', teacher: '吴小杰', classroom: '综合楼2 - 203', periods: 0, totalPeriods: 4, locked: false }],
      '周二-1-0-2': [{ id: 6, name: '网络工程', teacher: '吴小杰', classroom: '综合楼2 - 203', periods: 0, totalPeriods: 4, locked: false }],
      '周三-0-0-3': [{ id: 2, name: 'Web服务器开发', teacher: '钱小丽', classroom: '综合楼4 - 102', periods: 2, totalPeriods: 4, locked: false }],
      '周三-0-0-4': [{ id: 2, name: 'Web服务器开发', teacher: '钱小丽', classroom: '综合楼4 - 102', periods: 2, totalPeriods: 4, locked: false }],
      '周三-2-0-1': [{ id: 2, name: 'Web服务器开发', teacher: '钱小丽', classroom: '综合楼4 - 102', periods: 2, totalPeriods: 4, locked: false }],
      '周三-2-0-2': [{ id: 2, name: 'Web服务器开发', teacher: '钱小丽', classroom: '综合楼4 - 102', periods: 2, totalPeriods: 4, locked: false }],
      '周四-0-0-1': [{ id: 1, name: '大学英语', teacher: '刘小华', classroom: '综合楼3 - 301', periods: 0, totalPeriods: 3, locked: false }],
      '周四-0-0-2': [{ id: 1, name: '大学英语', teacher: '刘小华', classroom: '综合楼3 - 301', periods: 0, totalPeriods: 3, locked: false }],
      '周四-0-0-3': [{ id: 1, name: '大学英语', teacher: '刘小华', classroom: '综合楼3 - 301', periods: 0, totalPeriods: 3, locked: false }],
      '周五-1-0-2': [{ id: 5, name: '云计算与大数据', teacher: '张大力', classroom: '综合楼1 - 305', periods: 4, totalPeriods: 3, locked: false }],
      '周五-1-0-3': [{ id: 5, name: '云计算与大数据', teacher: '张大力', classroom: '综合楼1 - 305', periods: 4, totalPeriods: 3, locked: false }],
      '周五-1-0-4': [{ id: 5, name: '云计算与大数据', teacher: '张大力', classroom: '综合楼1 - 305', periods: 4, totalPeriods: 3, locked: false }],
      
    },
    // 其他班级的排课数据...
  };

  emit('arrange-complete', arrangedSchedule);

  internalShow.value = false;
  emit('update:show', false);
};

const handleCancel = () => {
  internalShow.value = false;
  emit('update:show', false);
};

const handleModalClose = (value: boolean) => {
  internalShow.value = value;
  emit('update:show', value);
};
</script>

<style scoped>
.content {
  padding: 16px;
  display: flex;
}

.tree-container {
  width: 300px;
  margin-right: 16px;
}

.settings-container {
  flex: 1;
}
</style>