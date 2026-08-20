<script setup>
  import { computed } from 'vue'
  import { useRoute } from 'vue-router'
  import LsiaaStudent from '@/storages/LsiaaStudent.json'
  import LsiaaGroup from '@/storages/LsiaaGroup.json'
  import { assetPath } from '@/utils/assetPath'

  const route = useRoute()
  const clamp = (value, min = 0, max = 100) => Math.max(min, Math.min(max, Math.round(value)))
  const student = computed(() => LsiaaStudent.find((item) => item.id === String(route.params.id)) || LsiaaStudent[0])
  const groupName = computed(() => LsiaaGroup.find((item) => item.id === student.value.groupId)?.name || `第${student.value.groupId}组`)

  const getStudentScore = (missionIndex) => {
    const baseScores = [88, 86, 85, 89, 84, 91, 88, 89, 87, 86, 95, 93, 92, 91, 90, 97, 96, 94, 95, 93, 84, 82, 81, 85, 83, 70, 68, 66, 64, 62]
    const studentIndex = Number(student.value.id) - 1
    const missionVariation = ((studentIndex + missionIndex) % 3) - 1
    return clamp(baseScores[studentIndex] + missionVariation, 52, 98)
  }

  const missionNames = ['方案设计', '选型安装', '设备调试', '配置上云', '边缘计算', '平台搭建', '链通农码', '验收应用']
  const abilityNames = ['需求理解', '设备认知', '安装规范', '联调排错', '数据上云', '成果表达']

  const missionScores = computed(() =>
    missionNames.map((name, index) => ({
      name,
      score: getStudentScore(index + 1)
    }))
  )

  const averageScore = computed(() => clamp(missionScores.value.reduce((sum, item) => sum + item.score, 0) / missionScores.value.length))
  const practiceScores = computed(() =>
    ['传感器接线', '数据采集', '平台联调', '应用展示'].map((name, index) => ({
      name,
      score: clamp(averageScore.value - ((Number(student.value.id) + index * 5) % 10) + 3, averageScore.value < 70 ? 58 : 72, 100)
    }))
  )
  const practiceAverage = computed(() => clamp(practiceScores.value.reduce((sum, item) => sum + item.score, 0) / practiceScores.value.length))
  const farmingHours = computed(() => Number((18 + Number(student.value.id) * 0.7 + averageScore.value / 18).toFixed(1)))
  const currentTask = computed(() => missionScores.value[0])
  const ability = computed(() =>
    abilityNames.map((name, index) => ({
      name,
      score: clamp(averageScore.value - ((Number(student.value.id) * 2 + index * 5) % 14) + 4, averageScore.value < 70 ? 55 : 68, 100)
    }))
  )
  const levelText = computed(() => {
    if (averageScore.value >= 90) return '学习画像优秀，能稳定支撑项目展示'
    if (averageScore.value >= 75) return '任务完成较好，建议补强过程证据'
    if (averageScore.value >= 60) return '存在警示环节，需要专项复盘'
    return '建议进入重点辅导后重新提交材料'
  })
</script>

<template>
  <main class="student-report">
    <section class="report-hero">
      <div>
        <span>一生一码学生成绩画像</span>
        <h1>{{ student.name }}</h1>
        <p>{{ student.className }} · {{ groupName }}</p>
      </div>
      <img :src="assetPath(student.avatar)" :alt="`${student.name}学生码`" />
    </section>

    <section class="report-kpis">
      <article>
        <span>综合成绩</span>
        <strong>{{ averageScore }}</strong>
        <em>百分制</em>
      </article>
      <article>
        <span>当前任务</span>
        <strong>{{ currentTask.score }}</strong>
        <em>{{ currentTask.name }}</em>
      </article>
      <article>
        <span>实操均分</span>
        <strong>{{ practiceAverage }}</strong>
        <em>设备与平台</em>
      </article>
      <article>
        <span>助农时长</span>
        <strong>{{ farmingHours }}</strong>
        <em>小时</em>
      </article>
    </section>

    <section class="report-card">
      <div class="section-title">
        <h2>项目考核分数记录</h2>
        <span>项目四八项任务</span>
      </div>
      <div class="score-list">
        <div v-for="item in missionScores" :key="item.name" class="score-row">
          <span>{{ item.name }}</span>
          <div><i :style="{ width: `${item.score}%` }"></i></div>
          <strong>{{ item.score }}</strong>
        </div>
      </div>
    </section>

    <section class="report-card">
      <div class="section-title">
        <h2>实操分数记录</h2>
        <span>茶树物联网养护流程</span>
      </div>
      <div class="practice-grid">
        <article v-for="item in practiceScores" :key="item.name">
          <strong>{{ item.score }}</strong>
          <span>{{ item.name }}</span>
        </article>
      </div>
    </section>

    <section class="report-card">
      <div class="section-title">
        <h2>当前任务诊断</h2>
        <span>{{ currentTask.name }}</span>
      </div>
      <p class="diagnosis-copy">{{ levelText }}</p>
      <div class="ability-list">
        <div v-for="item in ability" :key="item.name">
          <span>{{ item.name }}</span>
          <strong>{{ item.score }}</strong>
        </div>
      </div>
    </section>

    <section class="report-card muted">
      <h2>教师建议</h2>
      <p>建议继续保留关键截图、设备参数、平台联调记录与结果验证材料，形成完整的学习过程证据链。</p>
    </section>
  </main>
</template>

<style scoped>
  .student-report {
    min-height: 100vh;
    padding: 18px;
    background:
      radial-gradient(ellipse at 20% 0%, rgba(47, 154, 160, 0.18), transparent 38%),
      linear-gradient(180deg, #071014, #0a0c0d);
    color: #f2f3ed;
    font-family: Lato, system-ui, -apple-system, BlinkMacSystemFont, "Microsoft YaHei", sans-serif;
  }

  .report-hero,
  .report-card,
  .report-kpis article {
    border: 1px solid rgba(119, 158, 148, 0.22);
    border-radius: 14px;
    background: rgba(17, 21, 23, 0.92);
  }

  .report-hero {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 18px;
    padding: 20px;
  }

  .report-hero span,
  .section-title span,
  .report-kpis span,
  .report-kpis em {
    color: rgba(242, 243, 237, 0.58);
    font-style: normal;
  }

  .report-hero h1 {
    margin: 8px 0 4px;
    font-size: clamp(30px, 8vw, 46px);
    line-height: 1;
  }

  .report-hero p {
    margin: 0;
    color: rgba(242, 243, 237, 0.72);
  }

  .report-hero img {
    width: 108px;
    height: 108px;
    border-radius: 12px;
    padding: 8px;
    background: #fff;
    object-fit: contain;
  }

  .report-kpis {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
    margin: 12px 0;
  }

  .report-kpis article,
  .report-card {
    padding: 14px;
  }

  .report-kpis strong {
    display: block;
    margin: 6px 0 2px;
    color: #8bd07d;
    font-size: 30px;
    line-height: 1;
  }

  .report-card {
    margin-top: 12px;
  }

  .section-title {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 12px;
  }

  h2 {
    margin: 0;
    font-size: 18px;
  }

  .score-list {
    display: grid;
    gap: 10px;
  }

  .score-row {
    display: grid;
    grid-template-columns: 72px minmax(0, 1fr) 36px;
    align-items: center;
    gap: 10px;
    color: rgba(242, 243, 237, 0.78);
  }

  .score-row div {
    height: 9px;
    border-radius: 999px;
    background: rgba(242, 243, 237, 0.1);
    overflow: hidden;
  }

  .score-row i {
    display: block;
    height: 100%;
    border-radius: inherit;
    background: linear-gradient(90deg, #5d9f56, #9bdc8e);
  }

  .practice-grid,
  .ability-list {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
  }

  .practice-grid article,
  .ability-list div {
    border-radius: 10px;
    padding: 12px;
    background: rgba(242, 243, 237, 0.06);
  }

  .practice-grid strong,
  .ability-list strong {
    display: block;
    color: #8dd0cf;
    font-size: 24px;
  }

  .practice-grid span,
  .ability-list span,
  .diagnosis-copy,
  .muted p {
    color: rgba(242, 243, 237, 0.68);
  }

  .ability-list div {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .diagnosis-copy {
    margin: 0 0 12px;
    line-height: 1.7;
  }

  .muted p {
    margin: 10px 0 0;
    line-height: 1.7;
  }

  @media (min-width: 760px) {
    .student-report {
      max-width: 820px;
      margin: 0 auto;
      padding: 24px;
    }

    .report-kpis {
      grid-template-columns: repeat(4, minmax(0, 1fr));
    }
  }

  @media (max-width: 420px) {
    .student-report {
      padding: 12px;
    }

    .report-hero {
      align-items: flex-start;
      flex-direction: column;
    }

    .report-hero img {
      width: 132px;
      height: 132px;
    }
  }
</style>
