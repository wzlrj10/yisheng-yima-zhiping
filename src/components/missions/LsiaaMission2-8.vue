<script setup>
  import { missionData, groupBonusData } from '@/storages/LsiaaViewData'
  import { computed, ref, watch } from 'vue'

  const activeFlowIndex = ref(0)
  const detail = computed(() => missionData.value.mission2To8)
  const activeFlow = computed(() => detail.value.flows?.[activeFlowIndex.value] || null)
  const shouldLiftPracticeResult = computed(() => {
    return detail.value.subjectType === 'group' && detail.value.subjectId === '1' && detail.value.practiceTitle === '自练结果'
  })
  const detailKpis = computed(() => {
    const ability = detail.value.ability || []
    const flows = detail.value.flows || []
    const flowAverage = flows.length ? Math.round(flows.reduce((sum, item) => sum + item.score, 0) / flows.length) : 0
    const strong = ability.reduce((target, item) => (!target || item.score > target.score ? item : target), null)
    const weak = ability.reduce((target, item) => (!target || item.score < target.score ? item : target), null)

    return [
      { label: '综合评分', value: detail.value.score || 0, suffix: '分', tone: getDetailType(), meta: detail.value.tone === 'warning' ? '异常数据预警' : detail.value.score >= 90 ? '达到优秀区间' : '建议进入专项辅导' },
      { label: '流程均值', value: flowAverage, suffix: '分', tone: getType(flowAverage), meta: '6 个流程综合表现' },
      { label: '优势能力', value: strong?.score || 0, suffix: '分', tone: 'success', meta: strong?.name || '暂无数据' },
      { label: '薄弱能力', value: weak?.score || 0, suffix: '分', tone: getType(weak?.score || 0), meta: weak?.name || '暂无数据' }
    ]
  })

  const getType = (score) => {
    if (score >= 70) return 'success'
    if (score >= 60) return 'warning'
    return 'error'
  }

  const getDetailType = () => detail.value.tone || getType(detail.value.score || 0)

  const getBarClass = (score) => {
    if (score >= 70) return 'bar-fill--success'
    if (score >= 60) return 'bar-fill--warning'
    return 'bar-fill--concern'
  }

  const applyGroupBonus = () => {
    if (detail.value.subjectType !== 'group') return

    const previousScore = detail.value.score || 0
    const nextScore = Math.min(100, previousScore + 10)
    const scoreDelta = nextScore - previousScore
    if (!scoreDelta) return

    detail.value.score = nextScore
    if (detail.value.bonusKey) {
      const storedBonus = Number(groupBonusData.value[detail.value.bonusKey] || 0)
      groupBonusData.value[detail.value.bonusKey] = Math.max(0, storedBonus + scoreDelta)
    }

    const currentHistory = detail.value.historyScores?.find((item) => item.current)
    if (currentHistory) {
      currentHistory.score = Math.min(100, currentHistory.score + scoreDelta)
    }
  }

  const getAngle = (index, total) => (Math.PI * 2 * index) / total - Math.PI / 2

  const getRadarPoint = (score, index, radius = 74) => {
    const angle = getAngle(index, detail.value.ability.length || 6)
    const percent = score / 100
    return `${95 + Math.cos(angle) * radius * percent},${95 + Math.sin(angle) * radius * percent}`
  }

  const getRadarGrid = (level) => {
    const count = detail.value.ability.length || 6
    return Array.from({ length: count }, (_, index) => getRadarPoint(level * 20, index)).join(' ')
  }

  const radarShape = computed(() => (detail.value.ability || []).map((item, index) => getRadarPoint(item.score, index)).join(' '))

  const radarLabels = computed(() => {
    const ability = detail.value.ability || []
    return ability.map((item, index) => {
      const angle = getAngle(index, ability.length || 6)
      return {
        ...item,
        x: 95 + Math.cos(angle) * 91,
        y: 95 + Math.sin(angle) * 91
      }
    })
  })

  watch(
    () => detail.value.subjectName,
    () => {
      activeFlowIndex.value = 0
    }
  )
</script>
<template>
  <div class="flex flex-col gap-3">
    <section class="detail-hero">
      <div class="detail-title">
        <div>
          <span>{{ detail.subjectType === 'student' ? 'STUDENT DIAGNOSIS' : 'GROUP DIAGNOSIS' }}</span>
          <p class="text-2xl font-bold">{{ detail.subjectName || detail.groupName }}</p>
          <em>{{ detail.missionName }} · {{ detail.subjectType === 'student' ? `${detail.className ?? 'null'} · 学生评定` : '小组评定' }}</em>
        </div>
        <div class="flex flex-wrap items-center justify-start gap-2">
          <n-tag size="large" round :bordered="false" :type="getDetailType()">综合 {{ detail.score }} 分</n-tag>
          <n-tag v-if="detail.subjectType === 'student'" size="large" round :bordered="false" type="info">{{ detail.groupName }}</n-tag>
          <n-tag v-else size="large" v-for="member in detail.groupMembers" :key="member.id" round :bordered="false" :type="getDetailType()">
            {{ member.name ?? 'null' }}
            <template #avatar>
              <n-avatar :src="member.avatar" />
            </template>
          </n-tag>
        </div>
      </div>

      <a v-if="detail.subjectType === 'student'" class="student-qr-card" :href="detail.reportUrl" target="_blank" rel="noreferrer">
        <img :src="detail.qrSrc" :alt="`${detail.subjectName}学生码`" />
        <strong>学生码</strong>
        <span>扫码查看成绩画像</span>
      </a>

      <button
        v-else
        type="button"
        class="group-bonus-button"
        :class="{ disabled: detail.score >= 100 }"
        :disabled="detail.score >= 100"
        title="点击后该小组评分 +10，最高 100 分"
        aria-label="点击后该小组评分加 10 分"
        @click="applyGroupBonus">
        <img src="/naichaicon.png" alt="" />
        <span>+10</span>
      </button>

      <div class="detail-kpis">
        <article v-for="item in detailKpis" :key="item.label" class="detail-kpi" :class="`detail-kpi--${item.tone}`">
          <span>{{ item.label }}</span>
          <strong>{{ item.value }}<small>{{ item.suffix }}</small></strong>
          <em>{{ item.meta }}</em>
        </article>
      </div>
    </section>

    <section class="history-panel">
      <div class="history-heading">
        <div>
          <p>{{ detail.subjectType === 'student' ? '往次任务成绩柱状图' : '任务成绩柱状图' }}</p>
          <span>{{ detail.subjectType === 'student' ? '展示该学生在项目 4 八个任务中的成绩变化' : '展示该小组在项目 4 八个任务中的成绩变化' }}</span>
        </div>
        <n-tag :bordered="false" type="info">当前任务已标记</n-tag>
      </div>

      <div class="history-chart" role="img" aria-label="往次任务成绩柱状图">
        <div v-for="item in detail.historyScores" :key="item.missionId" class="history-column" :class="{ current: item.current }">
          <strong>{{ item.score }}</strong>
          <div class="history-track">
            <div class="history-fill" :class="`history-fill--${getType(item.score)}`" :style="{ height: `${item.score}%` }"></div>
          </div>
          <span>{{ item.label }}</span>
        </div>
      </div>
    </section>

    <div class="grid grid-cols-[minmax(0,1.25fr)_minmax(320px,0.75fr)] gap-3 max-xl:grid-cols-1">
      <div class="flex flex-col gap-3">
        <n-card title="能力柱状诊断" class="dashboard-card">
          <div class="flex flex-col gap-3">
            <div v-for="item in detail.rubric" :key="item.name" class="grid grid-cols-[92px_minmax(0,1fr)_48px] items-center gap-3">
              <span class="text-sm opacity-80">{{ item.name }}</span>
              <div class="h-4 rounded bg-white/10 overflow-hidden">
                <div class="h-full rounded bar-fill" :class="getBarClass(item.score)" :style="{ width: `${item.score}%` }"></div>
              </div>
              <strong>{{ item.score }}</strong>
              <span class="col-start-2 col-span-2 text-xs opacity-60">{{ item.text }}</span>
            </div>
          </div>
        </n-card>

        <n-card title="问题树状图" class="dashboard-card">
          <div class="tree">
            <div class="tree-root">{{ detail.issueTree.root }}</div>
            <div class="tree-branches">
              <div v-for="branch in detail.issueTree.branches" :key="branch.name" class="tree-branch">
                <div class="tree-node">
                  <strong>{{ branch.name }}</strong>
                  <n-tag size="small" :type="getType(branch.score)" :bordered="false">{{ branch.score }} 分</n-tag>
                </div>
                <div class="tree-leaves">
                  <span v-for="leaf in branch.children" :key="leaf">{{ leaf }}</span>
                </div>
              </div>
            </div>
          </div>
        </n-card>

        <n-card title="六个流程评定" :class="['dashboard-card', { 'flow-assessment-card--lowered': shouldLiftPracticeResult }]">
          <div class="grid grid-cols-[repeat(auto-fit,minmax(128px,1fr))] gap-2">
            <button
              v-for="(flow, index) in detail.flows"
              :key="flow.name"
              type="button"
              class="flow-tab"
              :class="{ active: activeFlowIndex === index }"
              @click="activeFlowIndex = index">
              <span>{{ flow.name }}</span>
              <strong>{{ flow.score }}</strong>
            </button>
          </div>

          <div v-if="activeFlow" class="mt-4 grid grid-cols-[140px_minmax(0,1fr)] gap-4 max-sm:grid-cols-1">
            <div class="score-ring" :style="{ '--score': activeFlow.score }">
              <span>{{ activeFlow.score }}</span>
              <small>流程得分</small>
            </div>
            <div class="flex flex-col gap-2">
              <n-tag size="large" :class="{ 'attention-tag': getType(activeFlow.score) !== 'error' }" :type="getType(activeFlow.score) === 'error' ? 'error' : 'default'" :bordered="false">智评：{{ activeFlow.AI }}</n-tag>
              <n-tag size="large" type="info" :bordered="false">学生互评：{{ activeFlow.student }}</n-tag>
              <n-tag size="large" :type="getType(activeFlow.score)" :bordered="false">教师评定：{{ activeFlow.teacher }}</n-tag>
              <n-tag v-if="detail.expertComment" size="large" class="expert-tag" :bordered="false">专家点评：{{ detail.expertComment }}</n-tag>
            </div>
          </div>
        </n-card>

        <n-card :title="detail.practiceTitle || '精炼结果'" :class="['dashboard-card', 'practice-result-card', { 'practice-result-card--lifted': shouldLiftPracticeResult }]">
          <div class="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-2">
            <n-image-group>
              <n-image v-for="image in detail.studentFiles" :key="image" class="rounded-lg aspect-video" object-fit="cover" :src="image" />
            </n-image-group>
          </div>
        </n-card>
      </div>

      <div class="flex flex-col gap-3">
        <n-card title="六边形能力值" class="dashboard-card" content-class="flex justify-center">
          <svg class="radar" viewBox="0 0 190 190" role="img">
            <polygon v-for="level in 5" :key="level" :points="getRadarGrid(level)" fill="none" stroke="rgba(255,255,255,.16)" />
            <line v-for="(_, index) in detail.ability" :key="index" x1="95" y1="95" :x2="getRadarPoint(100, index).split(',')[0]" :y2="getRadarPoint(100, index).split(',')[1]" stroke="rgba(255,255,255,.13)" />
            <polygon :points="radarShape" fill="rgba(47, 154, 160, .24)" stroke="#8dd0cf" stroke-width="2" />
            <circle v-for="(item, index) in detail.ability" :key="item.name" :cx="getRadarPoint(item.score, index).split(',')[0]" :cy="getRadarPoint(item.score, index).split(',')[1]" r="3" fill="#9bdc8e" />
            <text v-for="item in radarLabels" :key="item.name" :x="item.x" :y="item.y" text-anchor="middle" dominant-baseline="middle">{{ item.name }}</text>
          </svg>
        </n-card>

        <n-card title="综合评分" class="dashboard-card" content-class="flex flex-col gap-3 text-center" header-class="!text-2xl">
          <n-number-animation class="detail-score-number" :class="`detail-score-number--${getDetailType()}`" :from="0" :to="detail.score" />
          <n-progress type="line" :percentage="detail.score" :status="getDetailType()" />
          <div class="grid grid-cols-2 gap-2 text-left">
            <n-tag v-for="item in detail.advantages" :key="item" :bordered="false" type="success">{{ item }}</n-tag>
            <n-tag v-for="item in detail.problems" :key="item" :bordered="false" type="warning">{{ item }}</n-tag>
          </div>
        </n-card>

        <n-card title="智评结果" class="dashboard-card" :class="`ai-result--${getDetailType()}`" content-class="flex flex-col gap-2">
          <n-tag size="large" :class="{ 'attention-tag': getDetailType() !== 'error' }" :type="getDetailType() === 'error' ? 'error' : 'default'" :bordered="false" v-for="item in detail.AI" :key="item">{{ item }}</n-tag>
        </n-card>

        <n-card title="学生互评" class="dashboard-card" content-class="flex flex-col gap-2">
          <n-tag size="large" type="info" :bordered="false" v-for="item in detail.student" :key="item">{{ item }}</n-tag>
        </n-card>

        <n-card title="教师评价" class="dashboard-card" content-class="w-full flex flex-col gap-2">
          <n-input-number size="large" v-model:value="detail.teacher.score" :max="100" :min="0" clearable placeholder="请输入分数">
            <template #suffix>分</template>
          </n-input-number>
          <n-progress
            v-if="detail.teacher.score || detail.teacher.score > 0"
            type="line"
            :show-indicator="false"
            :percentage="detail.teacher.score"
            :status="getType(detail.teacher.score)" />
          <n-input size="large" v-model:value="detail.teacher.text" type="text" placeholder="请输入评语" />
        </n-card>
      </div>
    </div>
  </div>
</template>
<style scoped>
  .detail-hero {
    position: relative;
    display: grid;
    grid-template-columns: minmax(0, 1fr) 210px;
    gap: 16px;
    border: 1px solid rgba(119, 158, 148, 0.22);
    border-radius: 8px;
    padding: 16px;
    background:
      linear-gradient(180deg, rgba(21, 27, 28, 0.96), rgba(14, 18, 19, 0.96)),
      rgba(17, 21, 23, 0.94);
  }

  .student-qr-card {
    display: grid;
    align-self: start;
    justify-items: center;
    gap: 6px;
    border: 1px solid rgba(141, 208, 207, 0.36);
    border-radius: 8px;
    padding: 12px;
    background: rgba(8, 16, 18, 0.72);
    color: rgba(242, 243, 237, 0.84);
    text-decoration: none;
  }

  .student-qr-card img {
    width: 136px;
    height: 136px;
    border-radius: 6px;
    padding: 7px;
    background: #fff;
    object-fit: contain;
  }

  .student-qr-card strong {
    color: #d7f7ef;
    font-size: 16px;
  }

  .student-qr-card span {
    color: rgba(242, 243, 237, 0.6);
    font-size: 12px;
  }

  .group-bonus-button {
    justify-self: end;
    align-self: start;
    display: inline-grid;
    place-items: center;
    gap: 3px;
    width: 74px;
    min-height: 74px;
    border: 1px solid rgba(95, 211, 196, 0.42);
    border-radius: 16px;
    background: rgba(14, 31, 31, 0.78);
    color: #9cefe4;
    cursor: pointer;
    box-shadow: 0 14px 34px rgba(47, 154, 160, 0.16), inset 0 0 0 1px rgba(255, 255, 255, 0.05);
    transition: transform 0.18s ease, border-color 0.18s ease, background 0.18s ease;
  }

  .group-bonus-button:hover:not(:disabled) {
    transform: translateY(-2px);
    border-color: rgba(117, 219, 169, 0.72);
    background: rgba(19, 48, 43, 0.9);
  }

  .group-bonus-button:focus-visible {
    outline: 3px solid rgba(95, 211, 196, 0.28);
    outline-offset: 3px;
  }

  .group-bonus-button img {
    width: 42px;
    height: 42px;
    object-fit: contain;
  }

  .group-bonus-button span {
    font-size: 12px;
    font-weight: 800;
    line-height: 1;
  }

  .group-bonus-button.disabled {
    cursor: not-allowed;
    opacity: 0.52;
  }

  .detail-title {
    display: flex;
    flex-direction: column;
    align-items: stretch;
    gap: 14px;
  }

  .detail-title span,
  .detail-title em {
    color: rgba(242, 243, 237, 0.58);
    font-style: normal;
  }

  .detail-title span {
    display: block;
    margin-bottom: 4px;
    color: rgba(141, 208, 207, 0.9);
    font-size: 12px;
    letter-spacing: 0.08em;
  }

  .detail-title p {
    margin: 0 0 4px;
    word-break: keep-all;
  }

  .detail-kpis {
    grid-column: 1 / -1;
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 10px;
    margin-top: 16px;
  }

  .detail-kpi {
    border: 1px solid rgba(119, 158, 148, 0.18);
    border-radius: 8px;
    padding: 12px;
    background: rgba(15, 19, 20, 0.88);
  }

  .detail-kpi span,
  .detail-kpi em {
    display: block;
    color: rgba(242, 243, 237, 0.58);
    font-style: normal;
  }

  .detail-kpi strong {
    display: block;
    margin: 8px 0 5px;
    color: #f2f3ed;
    font-size: 30px;
    line-height: 1;
  }

  .detail-kpi small {
    margin-left: 4px;
    color: rgba(242, 243, 237, 0.55);
    font-size: 13px;
  }

  .detail-kpi--success {
    border-color: rgba(117, 182, 106, 0.4);
  }

  .detail-kpi--warning {
    border-color: rgba(197, 144, 56, 0.4);
  }

  .detail-kpi--error {
    border-color: rgba(212, 93, 82, 0.46);
    background: rgba(58, 29, 29, 0.9);
  }

  .dashboard-card {
    overflow: hidden;
  }

  .practice-result-card {
    margin-top: -8px;
  }

  .practice-result-card--lifted {
    order: 3;
    margin-top: 0;
  }

  .flow-assessment-card--lowered {
    order: 4;
  }

  .history-panel {
    border: 1px solid rgba(119, 158, 148, 0.2);
    border-radius: 8px;
    padding: 14px 16px 16px;
    background: rgba(17, 21, 23, 0.92);
  }

  .history-heading {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 16px;
    margin-bottom: 10px;
  }

  .history-heading p {
    margin: 0;
    font-size: 18px;
    font-weight: 800;
  }

  .history-heading span {
    color: rgba(242, 243, 237, 0.58);
  }

  .history-chart {
    display: grid;
    grid-template-columns: repeat(8, minmax(58px, 1fr));
    align-items: end;
    gap: 14px;
    min-height: 250px;
    padding: 14px 4px 2px;
    background:
      linear-gradient(rgba(119, 158, 148, 0.12) 1px, transparent 1px) 0 37px / 100% 40px;
  }

  .history-column {
    display: grid;
    grid-template-rows: 26px 166px 28px;
    align-items: end;
    justify-items: center;
    gap: 8px;
    min-width: 0;
  }

  .history-column strong {
    color: rgba(242, 243, 237, 0.86);
    font-size: 14px;
  }

  .history-column span {
    border-radius: 999px;
    padding: 3px 8px;
    color: rgba(242, 243, 237, 0.58);
    font-size: 12px;
    white-space: nowrap;
  }

  .history-column.current span {
    color: #8dd0cf;
    background: rgba(47, 154, 160, 0.14);
  }

  .history-track {
    position: relative;
    width: min(46px, 100%);
    height: 166px;
    border: 1px solid rgba(119, 158, 148, 0.16);
    border-radius: 8px;
    background: rgba(242, 243, 237, 0.08);
    overflow: hidden;
  }

  .history-column.current .history-track {
    border-color: rgba(141, 208, 207, 0.5);
  }

  .history-fill {
    position: absolute;
    right: 0;
    bottom: 0;
    left: 0;
    border-radius: 8px 8px 3px 3px;
  }

  .history-fill--success {
    background: linear-gradient(180deg, #9bdc8e, #5d9f56);
  }

  .history-fill--warning {
    background: linear-gradient(180deg, #e6c77a, #c59038);
  }

  .history-fill--error {
    background: linear-gradient(180deg, #e48f86, #d45d52);
  }

  .ai-result--success {
    background: rgba(117, 182, 106, 0.1) !important;
  }

  .ai-result--warning {
    background: rgba(197, 144, 56, 0.1) !important;
  }

  .ai-result--error {
    background: rgba(212, 93, 82, 0.1) !important;
  }

  .bar-fill {
    transition: width 0.2s ease;
  }

  .bar-fill--success {
    background: linear-gradient(90deg, #9bdc8e, #5d9f56);
  }

  .bar-fill--warning {
    background: linear-gradient(90deg, #e6c77a, #c59038);
  }

  .bar-fill--concern {
    background: linear-gradient(90deg, #e48f86, #d45d52);
  }

  .attention-tag {
    --n-color: rgba(88, 74, 45, 0.44) !important;
    --n-text-color: #e7dcc0 !important;
    --n-border-color: rgba(197, 144, 56, 0.26) !important;
    --n-border: 1px solid rgba(197, 144, 56, 0.26) !important;
  }

  .expert-tag {
    --n-color: rgba(42, 51, 75, 0.58) !important;
    --n-text-color: #d9e7ff !important;
    --n-border-color: rgba(125, 161, 220, 0.28) !important;
    --n-border: 1px solid rgba(125, 161, 220, 0.28) !important;
    white-space: normal;
  }


  .radar {
    width: min(100%, 360px);
    aspect-ratio: 1;
  }

  .radar text {
    fill: rgba(242, 243, 237, 0.78);
    font-size: 7px;
  }

  .tree {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .tree-root {
    align-self: center;
    border: 1px solid rgba(47, 154, 160, 0.45);
    border-radius: 8px;
    padding: 10px 18px;
    color: #8dd0cf;
    background: rgba(47, 154, 160, 0.12);
    font-weight: 700;
  }

  .tree-branches {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
    gap: 14px;
    position: relative;
  }

  .tree-branch {
    border-top: 1px solid rgba(119, 158, 148, 0.18);
    padding-top: 14px;
  }

  .tree-node {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    border-radius: 8px;
    padding: 10px;
    background: rgba(242, 243, 237, 0.06);
  }

  .tree-leaves {
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin: 10px 0 0 16px;
    padding-left: 12px;
    border-left: 1px solid rgba(119, 158, 148, 0.18);
  }

  .tree-leaves span {
    border-radius: 6px;
    padding: 8px 10px;
    background: rgba(242, 243, 237, 0.05);
    color: rgba(242, 243, 237, 0.74);
  }

  .flow-tab {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    min-height: 48px;
    border: 1px solid rgba(119, 158, 148, 0.18);
    border-radius: 8px;
    padding: 10px 12px;
    background: rgba(242, 243, 237, 0.06);
    color: rgba(242, 243, 237, 0.78);
    cursor: pointer;
  }

  .flow-tab.active {
    border-color: rgba(141, 208, 207, 0.56);
    color: #d6f4ee;
    background: rgba(47, 154, 160, 0.16);
  }

  .score-ring {
    --score: 0;
    width: 132px;
    aspect-ratio: 1;
    border-radius: 50%;
    display: grid;
    place-content: center;
    justify-self: center;
    background: conic-gradient(#2f9aa0 calc(var(--score) * 1%), rgba(242, 243, 237, 0.12) 0);
    position: relative;
    overflow: hidden;
  }

  .score-ring::before {
    content: '';
    position: absolute;
    inset: 10px;
    border-radius: 50%;
    background: #111517;
  }

  .score-ring span,
  .score-ring small {
    position: relative;
    text-align: center;
  }

  .score-ring span {
    font-size: 32px;
    font-weight: 800;
    color: #8dd0cf;
  }

  .score-ring small {
    color: rgba(242, 243, 237, 0.62);
  }

  .detail-score-number {
    font-size: 46px;
    font-weight: 800;
    line-height: 1;
  }

  .detail-score-number--success {
    color: #8bd07d;
  }

  .detail-score-number--warning {
    color: #e0b764;
  }

  .detail-score-number--error {
    color: #e48f86;
  }

  @media (max-width: 1024px) {
    .detail-kpis {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }

  @media (max-width: 640px) {
    .detail-hero {
      grid-template-columns: 1fr;
    }

    .detail-title {
      max-width: none;
    }

    .student-qr-card {
      width: 100%;
      margin: 12px 0 0;
    }

    .group-bonus-button {
      justify-self: start;
      margin-top: 12px;
    }

    .student-qr-card img {
      width: 168px;
      height: 168px;
    }

    .detail-kpis {
      grid-template-columns: 1fr;
    }

    .history-heading {
      flex-direction: column;
    }

    .history-chart {
      grid-template-columns: repeat(8, 56px);
      overflow-x: auto;
    }
  }
</style>
