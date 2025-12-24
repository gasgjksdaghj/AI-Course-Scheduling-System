<template>
  <div class="subject-mutex-settings">
    <div class="section">
      <h2>学科互斥设置</h2>
      <div class="settings-row">
        <!-- 设置学科部分 -->
        <div class="subject-list">
          <h3>设置学科</h3>
          <n-tree
            block-line
            :data="subjectTreeDataWithDisabledRoot"
            :default-expanded-keys="defaultExpandedSubjectKeys"
            key-field="key"
            label-field="label"
            children-field="children"
            selectable
            :selected-keys="selectedSubjectKeys"
            @update:selected-keys="handleSubjectSelection"
          />
        </div>

        <!-- 设置互斥学科部分 -->
        <div class="mutex-subjects">
          <h3>设置互斥学科</h3>
          <n-tree
            block-line
            cascade
            checkable
            :selectable="false"
            :data="subjectTreeData"
            :default-expanded-keys="defaultExpandedMutexKeys"
            key-field="key"
            label-field="label"
            children-field="children"
            :checked-keys="checkedMutexKeys"
            @update:checked-keys="handleMutexSubjectSelection"
          />
        </div>

        <!-- 互斥设置部分 -->
        <div class="mutex-settings">
          <h3>互斥设置</h3>
          <div>
            <h4>互斥类型</h4>
            <label>
              <input type="radio" value="node" v-model="mutexType" /> 节次互斥
            </label>
            <label>
              <input type="radio" value="daily" v-model="mutexType" /> 天内互斥
            </label>
          </div>
          <div>
            <h4>生效模式</h4>
            <button
              :class="{ 'active': effectScope === '跨院系生效' }"
              @click="setEffectScope('跨院系生效')"
            >
              跨院系生效
            </button>
            <button
              :class="{ 'active': effectScope === '院系生效' }"
              @click="setEffectScope('院系生效')"
            >
              院系生效
            </button>
            <button
              :class="{ 'active': effectScope === '专业生效' }"
              @click="setEffectScope('专业生效')"
            >
              专业生效
            </button>
          </div>
          <button class="add-button" @click="addMutexSubject">添加互斥学科</button>
        </div>
      </div>
    </div>
    <div class="section">
      <h2>已设置互斥关系</h2>
      <table>
        <thead>
          <tr>
            <th>科目</th>
            <th>互斥类型</th>
            <th>互斥学科</th>
            <th>生效模式</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in mutexItems" :key="item.id">
            <td>{{ item.subject }}</td>
            <td>{{ getMutexTypeLabel(item.mutexType) }}</td>
            <td>{{ item.mutexSubject }}</td>
            <td>{{ item.effectMode }}</td>
            <td>
              <button class="delete-button" @click="removeMutexItem(item.id)">
                删除
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref } from 'vue';
import { NTree } from 'naive-ui';

// 模拟树形数据
const subjectTreeData = ref([
  {
    key: 'computerScience',
    label: '计算机科学与技术',
    children: [
      { key: 'dataStructure', label: '数据结构' },
      { key: 'operatingSystem', label: '操作系统' },
      { key: 'computerNetwork', label: '计算机网络' },
      { key: 'databasePrinciple', label: '数据库原理' },
      { key: 'softwareEngineering', label: '软件工程' },
      { key: 'javaProgramming', label: 'Java编程' }
    ]
  },
  {
    key: 'otherMajor',
    label: '其他专业',
    children: [
      { key: 'course1', label: '课程1' },
      { key: 'course2', label: '课程2' }
    ]
  }
]);

// 为“设置学科”部分的根节点设置 disabled: true
const subjectTreeDataWithDisabledRoot = ref([
  {
    key: 'computerScience',
    label: '计算机科学与技术',
    disabled: true, // 禁用根节点
    children: [
      { key: 'dataStructure', label: '数据结构' },
      { key: 'operatingSystem', label: '操作系统' },
      { key: 'computerNetwork', label: '计算机网络' },
      { key: 'databasePrinciple', label: '数据库原理' },
      { key: 'softwareEngineering', label: '软件工程' },
      { key: 'javaProgramming', label: 'Java编程' }
    ]
  },
  {
    key: 'otherMajor',
    label: '其他专业',
    disabled: true, // 禁用根节点
    children: [
      { key: 'course1', label: '课程1' },
      { key: 'course2', label: '课程2' }
    ]
  }
]);

const defaultExpandedSubjectKeys = ref(['computerScience']);
const defaultExpandedMutexKeys = ref(['computerScience']);

const selectedSubjects = ref<string[]>([]);
const mutexSubjects = ref<string[]>([]);
const mutexType = ref<string>('');
const effectScope = ref<string>('');

const mutexItems = ref([
  { id: 1, subject: '计算机科学与技术/数据库原理', mutexType: '天内互斥', mutexSubject: '计算机科学与技术/操作系统实验', effectMode: '专业生效' },
  { id: 2, subject: '计算机科学与技术/Java编程实验', mutexType: '节次互斥', mutexSubject: '计算机科学与技术/网络编程实验', effectMode: '专业生效' },
  { id: 3, subject: '计算机科学与技术/软件工程实践', mutexType: '天内互斥', mutexSubject: '计算机科学与技术/数据结构实验', effectMode: '班级生效' }
]);

const selectedSubjectKeys = ref<string[]>([]);
const checkedMutexKeys = ref<string[]>([]);

// 设置学科选择
const handleSubjectSelection = (keys: string[]) => {
  selectedSubjectKeys.value = keys;
  selectedSubjects.value = keys.map(key => findSubjectByKey(key, subjectTreeData.value));
};

// 设置互斥学科选择
const handleMutexSubjectSelection = (keys: string[]) => {
  checkedMutexKeys.value = keys;
  mutexSubjects.value = keys.map(key => findSubjectByKey(key, subjectTreeData.value));
};

// 根据 key 查找科目名称
const findSubjectByKey = (key: string, treeData: any[]): string => {
  for (const item of treeData) {
    if (item.key === key) {
      return item.label;
    }
    if (item.children) {
      const result = findSubjectByKey(key, item.children);
      if (result) {
        return result;
      }
    }
  }
  return '';
};

// 添加互斥学科
const addMutexSubject = () => {
  if (selectedSubjects.value.length === 0) {
    alert('请选择设置学科');
    return;
  }
  if (mutexSubjects.value.length === 0) {
    alert('请选择设置互斥学科');
    return;
  }
  if (!mutexType.value) {
    alert('请选择互斥类型');
    return;
  }
  if (!effectScope.value) {
    alert('请选择生效模式');
    return;
  }

  const newMutexItem = {
    id: mutexItems.value.length + 1,
    subject: `${findMajorByKey(selectedSubjectKeys.value[0])}/${selectedSubjects.value.join('/')}`,
    mutexType: mutexType.value,
    mutexSubject: mutexSubjects.value.map(subject => `${findMajorByKey(selectedSubjectKeys.value[0])}/${subject}`).join('; '),
    effectMode: effectScope.value
  };
  mutexItems.value.push(newMutexItem);

  // 清空选中状态
  selectedSubjectKeys.value = [];
  checkedMutexKeys.value = [];
  selectedSubjects.value = [];
  mutexSubjects.value = [];
  mutexType.value = '';
  effectScope.value = '';
};

// 根据 key 查找专业名称
const findMajorByKey = (key: string): string => {
  for (const item of subjectTreeData.value) {
    if (item.key === key || item.children.some((child: any) => child.key === key)) {
      return item.label;
    }
  }
  return '';
};

// 删除互斥关系
const removeMutexItem = (id: number) => {
  mutexItems.value = mutexItems.value.filter(item => item.id !== id);
};

// 设置生效模式
const setEffectScope = (scope: string) => {
  effectScope.value = scope;
};

// 获取互斥类型的中文标签
const getMutexTypeLabel = (type: string) => {
  return type === 'node' ? '节次互斥' : '天内互斥';
};
</script>

<style scoped>
.subject-mutex-settings {
  display: flex;
  flex-direction: column;
  gap: 20px;
  width: 100%;
  margin: 0 auto;
}

.section {
  border: 1px solid #e4e7ed;
  padding: 20px;
  border-radius: 4px;
}

.settings-row {
  display: flex;
  gap: 20px;
}

.subject-list,
.mutex-subjects,
.mutex-settings {
  flex: 1;
  border: 1px solid #e4e7ed;
  padding: 10px;
  border-radius: 4px;
}

h2,
h3,
h4 {
  margin-bottom: 10px;
  font-weight: bold;
}

button {
  margin-top: 10px;
  border: none;
  padding: 8px 12px;
  cursor: pointer;
  border-radius: 4px;
  transition: background-color 0.3s;
}

.add-button {
  background-color: #409eff;
  color: white;
  font-size: 16px;
  padding: 12px 20px;
}

.add-button:hover {
  background-color: #66b1ff;
}

.delete-button {
  color: red;
  background: none;
  padding: 0;
}

.delete-button:hover {
  text-decoration: underline;
}

.active {
  background-color: #409eff;
  color: white;
}

table {
  width: 100%;
  border-collapse: collapse;
}

th,
td {
  border: 1px solid #e4e7ed;
  padding: 8px;
  text-align: center;
}
</style>