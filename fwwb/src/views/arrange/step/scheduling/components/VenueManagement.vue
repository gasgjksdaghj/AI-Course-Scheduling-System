<template>
  <div>
    <!-- 搜索区域 -->
    <div class="search-container">
      <div class="search-box">
        <select v-model="selectedGrade" class="custom-select" style="width: 150px;">
          <option value="">选择年级</option>
          <option v-for="grade in grades" :key="grade" :value="grade">{{ grade }}</option>
        </select>
      </div>
      <div class="search-box">
        <select v-model="selectedSubject" class="custom-select" style="width: 150px;">
          <option value="">选择科目</option>
          <option v-for="subject in subjects" :key="subject" :value="subject">{{ subject }}</option>
        </select>
      </div>
      <div class="search-box">
        <input type="text" v-model="searchTeacher" placeholder="搜索教师" class="custom-input" style="width: 150px;">
      </div>
      <div class="search-box">
        <input type="text" v-model="searchAdminClass" placeholder="搜索行政班" class="custom-input" style="width: 150px;">
      </div>
      <div class="search-box">
        <input type="text" v-model="searchTeachingClass" placeholder="搜索教学班" class="custom-input" style="width: 150px;">
      </div>
      <div class="search-box">
        <input type="number" v-model="searchHours" placeholder="搜索课时" class="custom-input" min="1" style="width: 200px;">
      </div>
      <div class="search-box" style="flex-grow: 1; display: flex; justify-content: space-between;">
        <button @click="resetSearch" class="reset-button">重置</button>
        <button @click="fetchData" class="search-button">搜索</button>
      </div>
    </div>

    <!-- 数据展示区域 -->
    <div class="data-container">
      <table>
        <thead>
          <tr>
            <th>年级</th>
            <th>科目</th>
            <th>教师</th>
            <th>行政班</th>
            <th>教学班</th>
            <th>课时</th>
            <th>课别</th>
            <th>上课时间</th>
            <th>使用教室</th>
            <th>教室使用次数</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="classInfo in classData" :key="classInfo.id">
            <td>{{ classInfo.grade }}</td>
            <td>{{ classInfo.subject }}</td>
            <td>{{ classInfo.teacher }}</td>
            <td>{{ classInfo.adminClass }}</td>
            <td>{{ classInfo.teachingClass }}</td>
            <td>{{ classInfo.hours }}</td>
            <td>{{ classInfo.classType }}</td>
            <td>{{ classInfo.time }}</td>
            <td>
              <select v-model="classInfo.room" class="custom-select">
                <option value="">选择教室</option>
                <option v-for="room in rooms" :key="room" :value="room">{{ room }}</option>
              </select>
            </td>
            <td><input type="number" v-model="classInfo.roomUsage" class="custom-input" min="1"></td>
          </tr>
        </tbody>
      </table>
      <div class="button-container">
        <button @click="resetUsage" class="reset-button">重置使用教室</button>
        <button @click="saveData" class="save-button" style="float: right;">保存</button>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      grades: ['高2021级'],
      subjects: ['人工智能导论', '数据结构', '计算机网络', '软件工程', '机器学习基础', '数据库原理'],
      searchTeacher: '',
      searchAdminClass: '',
      searchTeachingClass: '',
      searchHours: '',
      selectedGrade: '',
      selectedSubject: '',
      rooms: ['A楼 503', 'B楼 101', 'C楼 202'],
      classData: [],
    };
  },
  methods: {
    fetchData() {
      const allData = [
        { id: 1, grade: '高2021级', subject: '人工智能导论', teacher: '王晓峰', adminClass: '高2021级01班', teachingClass: '人工智能导论+高2021级01班', hours: 2, classType: '理论课', time: '周一早1-3节', room: '', roomUsage: 1 },
        { id: 2, grade: '高2021级', subject: '数据结构', teacher: '李梦琪', adminClass: '高2021级02班', teachingClass: '数据结构+高2021级02班', hours: 2, classType: '实践课', time: '周二早1-3节', room: '', roomUsage: 1 },
        { id: 3, grade: '高2021级', subject: '计算机网络', teacher: '张云飞', adminClass: '高2021级03班', teachingClass: '计算机网络+高2021级03班', hours: 2, classType: '理论课', time: '周三早1-3节', room: '', roomUsage: 1 },
        { id: 4, grade: '高2021级', subject: '软件工程', teacher: '陈思远', adminClass: '高2021级04班', teachingClass: '软件工程+高2021级04班', hours: 2, classType: '实践课', time: '周四早1-3节', room: '', roomUsage: 1 },
        { id: 5, grade: '高2021级', subject: '机器学习基础', teacher: '刘雨欣', adminClass: '高2021级05班', teachingClass: '机器学习基础+高2021级05班', hours: 2, classType: '理论课', time: '周五早1-3节', room: '', roomUsage: 1 },
        { id: 6, grade: '高2021级', subject: '数据库原理', teacher: '赵明华', adminClass: '高2021级06班', teachingClass: '数据库原理+高2021级06班', hours: 2, classType: '实践课', time: '周一下1-3节', room: '', roomUsage: 1 }
      ];
      this.classData = allData.filter(item => {
        const gradeMatch = this.selectedGrade === '' || item.grade === this.selectedGrade;
        const subjectMatch = this.selectedSubject === '' || item.subject === this.selectedSubject;
        const teacherMatch = this.searchTeacher === '' || item.teacher.includes(this.searchTeacher);
        const adminClassMatch = this.searchAdminClass === '' || item.adminClass.includes(this.searchAdminClass);
        const teachingClassMatch = this.searchTeachingClass === '' || item.teachingClass.includes(this.searchTeachingClass);
        const hoursMatch = this.searchHours === '' || item.hours === parseInt(this.searchHours);
        return gradeMatch && subjectMatch && teacherMatch && adminClassMatch && teachingClassMatch && hoursMatch;
      });
    },
    resetSearch() {
      this.searchTeacher = '';
      this.searchAdminClass = '';
      this.searchTeachingClass = '';
      this.searchHours = '';
      this.selectedGrade = '';
      this.selectedSubject = '';
      this.fetchData();
    },
    resetUsage() {
      this.classData.forEach(item => {
        item.room = '';
        item.roomUsage = 1;
      });
    },
    saveData() {
      console.log('保存数据:', this.classData);
    }
  },
  mounted() {
    this.fetchData();
  }
};
</script>

<style scoped>
.search-container {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 20px;
  border: 1px solid #ddd;
  padding: 10px;
  border-radius: 5px;
}

.search-box {
  display: flex;
  align-items: center;
  gap: 5px;
}

.custom-select, .custom-input {
  padding: 8px;
  font-size: 16px;
  border: 1px solid #ccc;
  border-radius: 4px;
}

.search-button, .reset-button, .save-button {
  padding: 8px 16px;
  margin-left: 10px;
  font-size: 16px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.search-button {
  background-color: #007bff;
  color: white;
}

.reset-button {
  background-color: #ff5722;
  color: white;
}

.save-button {
  background-color: #4caf50;
  color: white;
}

.data-container {
  border: 1px solid #ddd;
  padding: 10px;
  border-radius: 5px;
}

.button-container {
  margin-top: 10px;
  display: flex;
  justify-content: space-between;
}

table {
  width: 100%;
  border-collapse: collapse;
}

th, td {
  border: 1px solid #ddd;
  padding: 12px;
  text-align: center;
  font-size: 16px;
}

th {
  background-color: #f2f2f2;
}
</style>