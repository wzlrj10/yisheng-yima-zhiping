<script setup>
  import LsiaaRoutes from '@/storages/LsiaaRoutes'
  import LsiaaGroup from '@/storages/LsiaaGroup.json'
  import LsiaaStudent from '@/storages/LsiaaStudent.json'
  import LsiaaGroupPerformance from '@/storages/LsiaaGroupPerformance.json'

  import { groupPerformanceData, mainData, progressData, missionData, groupBonusData } from '@/storages/LsiaaViewData'
  import { computed, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import { loading } from '@/main'
  import { assetPath } from '@/utils/assetPath'

  const route = useRoute()
  const router = useRouter()

  const missionMeta = {
    'mission-1': { name: '任务1：方案设计', mode: 'student', progress: 1 },
    'mission-2': { name: '任务2：选型安装', mode: 'group', progress: 2 },
    'mission-3': { name: '任务3：设备调试', mode: 'student', progress: 3 },
    'mission-4': { name: '任务4：配置上云', mode: 'group', progress: 4 },
    'mission-5': { name: '任务5：边缘计算', mode: 'student', progress: 4 },
    'mission-6': { name: '任务6：平台搭建', mode: 'group', progress: 5 },
    'mission-7': { name: '任务7：链通农码', mode: 'group', progress: 5 },
    'mission-8': { name: '任务8：验收应用', mode: 'student', progress: 6 }
  }

  const dimensions = ['需求理解', '设备认知', '安装规范', '联调排错', '数据上云', '成果表达']
  const flowNames = ['方案解读', '设备准备', '安装布线', '数据采集', '平台联调', '应用展示']
  const images = ['/missions/mission2/1.jpg', '/missions/mission2/2.jpg', '/missions/mission2/3.jpg', '/missions/mission2/4.jpg', '/missions/mission2/5.jpg']
  const missionOnePracticeFiles = {
    1: ['/missions/初心为农组方案.jpg'],
    2: ['/missions/细心助农组方案final.jpg'],
    3: ['/missions/精心强农组方案.jpg'],
    4: ['/missions/匠心慧农组方案final.jpg'],
    5: ['/missions/一芯为农组方案new.jpg'],
    6: ['/missions/集成创新组方案.jpg', '/missions/集成创新组.jpg']
  }

  const getType = (score) => {
    if (score >= 70) return 'success'
    if (score >= 60) return 'warning'
    return 'error'
  }

  const getScoreTier = (score) => {
    if (score >= 90) return 'excellent'
    if (score >= 70) return 'qualified'
    if (score >= 60) return 'warning'
    return 'concern'
  }

  const evaluationProfiles = {
    excellent: {
      ai: ['{weak}证据完整度较好，能体现关键判断依据', '设备参数与茶树养护场景匹配较清晰', '建议继续完善数据闭环截图，作为优秀样例沉淀'],
      student: ['展示节奏清楚，同伴能快速理解方案价值', '过程分工明确，成果可信度较高'],
      teacher: '学生完成度高，能够主动解释数据来源与关键参数选择。'
    },
    qualified: {
      ai: ['{weak}基本达成任务要求，局部证据还可补充', '选型安装和操作过程较完整，说明深度有提升空间', '建议补强异常数据处理和平台联调记录'],
      student: ['展示材料较清楚，主要流程能够复现', '建议把关键截图和参数说明整理得更连续'],
      teacher: '学生能完成核心任务，建议进一步细化过程证据和结论依据。'
    },
    warning: {
      ai: ['{weak}存在警示项，需要补齐关键过程证据', '方案说明与茶园应用场景的对应关系还不够稳定', '建议优先复盘设备配置、数据采集和结果验证环节'],
      student: ['同伴认为流程能看懂，但关键步骤解释偏少', '建议增加分工记录和异常处理说明'],
      teacher: '学生已具备基本操作基础，但需要针对薄弱环节进行一次专项修正。'
    },
    concern: {
      ai: ['{weak}支撑证据不足，需重新梳理任务完成链路', '设备认知和数据闭环仍有明显断点', '建议先完成关键截图、参数依据和验收说明的补交'],
      student: ['同伴反馈任务过程不够连贯，需要重新说明核心步骤', '建议先把个人承担内容和问题处理过程补充完整'],
      teacher: '学生当前任务达成度偏低，建议进入重点辅导后再提交一次修订材料。'
    }
  }

  const clamp = (value, min = 0, max = 100) => Math.max(min, Math.min(max, Math.round(value)))

  const getMission = (missionPath) => missionMeta[missionPath] || { name: '项目综合评定', mode: 'group', progress: 0 }

  const getSubjectName = (subject) => subject?.name ?? 'null'

  const getStudentReportUrl = (studentId) => `#/student-report/${studentId}`

  const getStudentQrSrc = (studentId) => assetPath(`/qrcodes/student-${studentId}.png`)

  const getProjectPerformance = (projectPath, missionPath) => {
    return LsiaaGroupPerformance.find((project) => project.projectId === projectPath)?.missions.find((mission) => mission.missionId === missionPath)
  }

  const getGroupMembers = (groupId) => LsiaaStudent
    .filter((student) => student.groupId === groupId)
    .map((student) => ({ ...student, avatar: assetPath(student.avatar) }))

  const getFlowValue = () => progressData.value.current || 1

  const flowModeMatrix = {
    'mission-1': ['group', 'group', 'student', 'group', 'group', 'student'],
    'mission-2': ['group', 'group', 'group', 'student', 'group', 'group'],
    'mission-3': ['group', 'student', 'group', 'group', 'group', 'student'],
    'mission-4': ['group', 'group', 'student', 'group', 'student', 'group'],
    'mission-5': ['group', 'group', 'student', 'group', 'group', 'group'],
    'mission-6': ['group', 'student', 'group', 'group', 'group', 'group'],
    'mission-7': ['group', 'group', 'group', 'group', 'group', 'student'],
    'mission-8': ['group', 'group', 'group', 'group', 'student', 'group']
  }

  const getFlowMode = (missionPath, flowValue = getFlowValue()) => {
    const missionModes = flowModeMatrix[missionPath] || flowModeMatrix['mission-1']
    return missionModes[flowValue - 1] || 'group'
  }

  const isCurrentMissionFlow = (missionPath, flowValue) => {
    const currentTask = progressData.value.currentTaskPath || route.path
    return getFlowValue() === flowValue && currentTask.includes(`/${missionPath}`)
  }

  const missionThreePickScores = {
    1: 95,
    2: 87,
    3: 90,
    4: 98,
    5: 96,
    6: 90
  }

  const matureScores = {
    'mission-1': { 1: 74, 2: 93, 3: 95, 4: 97, 5: 88, 6: 86 },
    'mission-2': { 1: 78, 2: 91, 3: 94, 4: 95, 5: 84, 6: 83 },
    'mission-3': { 1: 76, 2: 92, 3: 96, 4: 96, 5: 86, 6: 85 },
    'mission-4': { 1: 72, 2: 90, 3: 93, 4: 94, 5: 85, 6: 84 },
    'mission-5': { 1: 75, 2: 89, 3: 92, 4: 95, 5: 83, 6: 82 },
    'mission-6': { 1: 71, 2: 91, 3: 94, 4: 96, 5: 87, 6: 85 },
    'mission-7': { 1: 73, 2: 88, 3: 93, 4: 94, 5: 86, 6: 84 },
    'mission-8': { 1: 70, 2: 90, 3: 95, 4: 97, 5: 84, 6: 83 }
  }

  const getGroupTone = (group, missionPath) => {
    if (isCurrentMissionFlow(missionPath, 4) && group.id === '1') return 'warning'
    return ''
  }

  const getDisplayType = (item) => item.tone || getType(item.score)

  const getGroupBonusKey = (missionPath, groupId) => `${missionPath || 'project'}:${groupId}`

  const getStoredGroupBonus = (missionPath, groupId) => {
    return clamp(Number(groupBonusData.value[getGroupBonusKey(missionPath, groupId)] || 0), 0, 100)
  }

  const isPraisedGroup = (missionPath, groupId) => {
    return missionPath === 'mission-1' && getStoredGroupBonus(missionPath, groupId) > 0
  }

  const getStudentScore = (student, missionPath) => {
    const missionIndex = Number(missionPath?.replace('mission-', '') || 4)
    const baseScores = [88, 86, 85, 89, 84, 91, 88, 89, 87, 86, 95, 93, 92, 91, 90, 97, 96, 94, 95, 93, 84, 82, 81, 85, 83, 70, 68, 66, 64, 62]
    const studentIndex = Number(student.id) - 1
    const missionVariation = ((studentIndex + missionIndex) % 3) - 1
    return clamp(baseScores[studentIndex] + missionVariation, 52, 98)
  }

  const getGroupScore = (group, missionPath, performance) => {
    const missionIndex = Number(missionPath?.replace('mission-', '') || 4)
    const baseScores = [87, 92, 95, 97, 84, 72]
    const groupIndex = Number(group.id) - 1
    const missionVariation = ((groupIndex + missionIndex) % 3) - 1
    const storedBonus = getStoredGroupBonus(missionPath, group.id)

    if (isCurrentMissionFlow(missionPath, 4)) {
      const missionMature = matureScores[missionPath] || matureScores['mission-3']
      return clamp((missionMature[group.id] || baseScores[groupIndex]) + storedBonus, 0, 100)
    }

    if (isCurrentMissionFlow(missionPath, 5)) {
      return clamp((missionThreePickScores[group.id] || baseScores[groupIndex]) + storedBonus, 0, 100)
    }

    return clamp(baseScores[groupIndex] + missionVariation + storedBonus, 68, 100)
  }

  const isCreativeGroup = (subject, subjectType) => subjectType === 'group' && subject?.id === '2'

  const buildRubric = (score, seed) => {
    const minScore = score < 60 ? 52 : score < 70 ? 60 : 66
    return dimensions.map((name, index) => ({
      name,
      score: clamp(score - ((seed + index * 4) % 12) + (index % 2 === 0 ? 2 : -1), minScore, 100),
      text: index % 2 === 0 ? '表现稳定，能支撑项目目标' : '需要补充证据或规范说明'
    }))
  }

  const buildAbility = (score, seed) => {
    const minScore = score < 60 ? 50 : score < 70 ? 60 : 65
    return dimensions.map((name, index) => ({
      name,
      score: clamp(score - ((seed * 2 + index * 5) % 15) + 3, minScore, 100)
    }))
  }

  const buildIssueTree = (subjectName, score, seed) => {
    const minScore = score < 60 ? 50 : score < 70 ? 58 : 62
    const weak = dimensions
      .map((name, index) => ({ name, score: clamp(score - ((seed + index * 6) % 18), minScore, 100) }))
      .sort((a, b) => a.score - b.score)
      .slice(0, 3)

    return {
      root: `${subjectName} 智评诊断`,
      branches: weak.map((item, index) => ({
        name: item.name,
        score: item.score,
        children: index === 0 ? ['证据链不够完整', '操作步骤可复盘性偏弱'] : index === 1 ? ['参数选择说明不足', '与茶园场景匹配度需补强'] : ['协作记录较少', '成果表达可更清晰']
      }))
    }
  }

  const buildFlows = (score, seed, creativeGroup = false) => {
    return flowNames.map((name, index) => {
      const minScore = score < 60 ? 54 : score < 70 ? 61 : 68
      const flowScore = clamp(score - ((seed + index * 7) % 16) + (index === 5 ? 3 : 0), minScore, 100)
      const profile = evaluationProfiles[getScoreTier(flowScore)]
      const creativeHighlights = [
        {
          AI: '智评：方案解读最具创意，能把茶园场景、设备联动和成果表达连接起来',
          student: '学生互评：创意点清晰，展示方式有辨识度',
          teacher: '教师评定：流程构思新颖，建议继续补强验证数据'
        },
        {
          AI: '智评：设备准备体现创新组合思路，传感、网关与平台选型有探索性',
          student: '学生互评：设备搭配想法新颖，能看出主动尝试',
          teacher: '教师评定：选型思路有亮点，需进一步说明稳定性依据'
        },
        {
          AI: '智评：安装布线能服务创意方案落地，节点布局有一定巧思',
          student: '学生互评：布线呈现较清楚，创新点容易被理解',
          teacher: '教师评定：落地表达较好，建议补充现场验证照片'
        },
        {
          AI: '智评：数据采集环节突出创意验证意识，能围绕方案亮点组织证据',
          student: '学生互评：数据说明有新意，能支撑方案展示',
          teacher: '教师评定：采集逻辑较完整，建议增加异常样本对照'
        },
        {
          AI: '智评：平台联调体现多端协同创意，交互链路较有展示价值',
          student: '学生互评：平台联动设计有吸引力，展示效果较好',
          teacher: '教师评定：协同思路突出，建议细化平台回执记录'
        },
        {
          AI: '智评：应用展示最能体现创新特色，适合作为班级创意样例',
          student: '学生互评：展示表达有记忆点，方案价值容易被看见',
          teacher: '教师评定：展示感染力较强，建议沉淀为完整案例'
        }
      ]
      const creativeCopy = creativeHighlights[index]
      return {
        name,
        score: flowScore,
        AI: creativeGroup ? creativeCopy.AI.replace('智评：', '') : profile.ai[0].replace('{weak}', name),
        student: creativeGroup ? creativeCopy.student.replace('学生互评：', '') : profile.student[0],
        teacher: creativeGroup ? creativeCopy.teacher.replace('教师评定：', '') : profile.teacher
      }
    })
  }

  const buildHistoryScores = (subject, subjectType, currentMissionPath) => {
    return Object.keys(missionMeta).map((missionPath) => {
      const mission = getMission(missionPath)
      const score = subjectType === 'student' ? getStudentScore(subject, missionPath) : getGroupScore(subject, missionPath)

      return {
        missionId: missionPath,
        label: mission.name.replace('任务', 'T').split('：')[0],
        name: mission.name,
        score,
        current: missionPath === currentMissionPath
      }
    })
  }

  const matureAbnormalMissions = ['mission-4', 'mission-5', 'mission-6', 'mission-7', 'mission-8']
  const matureAbnormalImage = '/missions/mission_3_to_8/temperature-abnormal.png'
  const matureAbnormalAI = ['温度数值异常']

  const isMatureAbnormalFlow = (missionPath) => matureAbnormalMissions.includes(missionPath) && isCurrentMissionFlow(missionPath, 4)

  const getPracticeFiles = (subject, subjectType, missionPath, performance) => {
    const resolveFiles = (files) => (files || []).map(assetPath)

    if (missionPath === 'mission-1' && subjectType === 'group') {
      return resolveFiles(missionOnePracticeFiles[subject.id] || performance?.studentFiles || images)
    }

    if (isMatureAbnormalFlow(missionPath)) {
      return resolveFiles([matureAbnormalImage])
    }

    return resolveFiles(performance?.studentFiles || images.slice(0, subjectType === 'student' ? 3 : 5))
  }

  const getAiFeedback = (missionPath, performance, profile, weakName, creativeGroup, creativeAI) => {
    if (creativeGroup) return creativeAI
    if (isMatureAbnormalFlow(missionPath)) return matureAbnormalAI
    return performance?.AI || profile.ai.map((text) => text.replace('{weak}', weakName))
  }

  const getExpertComment = (subject, subjectType) => {
    if (subjectType !== 'group') return ''

    const comments = {
      1: '浙农码接口设计规范，数据上链完整，满足品牌追溯需求。',
      2: '整体方案完整度高，难得的是能够区分用户角色开展应用端功能设计。',
      3: '太阳能供电分散节点创意好，连续无光照需配备用电池方案。',
      4: '技术方案可行性强、灵活性高，适合在特殊环境进行拓展，但整体成本会增高。',
      5: '土壤水分传感器精度达标，但建议增加深度10cm、30cm两层。',
      6: '整体方案设计中，要多站在用户角度设计与呈现方案，以更好的传递技术价值。'
    }

    return comments[subject.id] || ''
  }

  const missionContextProblems = {
    'mission-1': {
      '1': {
        4: [
          '茶树养护场景需求拆解不够细化',
          '传感器布局方案与茶园分区未对应',
          '数据采集指标与茶树生长模型脱节'
        ]
      }
    },
    'mission-2': {
      '1': {
        4: [
          '温湿度传感器选型与茶园微气候不匹配',
          '网关通信协议与茶区部署环境不兼容',
          '供电方案未考虑山区茶园断电风险'
        ]
      }
    },
    'mission-3': {
      '1': {
        4: [
          '茶树养护指标与传感器参数未对齐',
          '温湿度量程与茶园实测存在偏差',
          '节点安装位置与茶树监测分区需复核'
        ]
      }
    },
    'mission-4': {
      '1': {
        4: [
          '上云数据字段与茶树档案模型未对齐',
          '云端预警阈值与茶园实际触发条件偏差',
          '数据上报周期与茶树监测节奏不匹配'
        ]
      }
    },
    'mission-5': {
      '1': {
        4: [
          '边缘规则与茶树养护判断逻辑未同步',
          '本地缓存策略无法支撑茶园断网场景',
          '边缘节点算力与茶区数据处理量不匹配'
        ]
      }
    },
    'mission-6': {
      '1': {
        4: [
          '平台页面与茶园管理角色权限未对应',
          '实时数据看板与茶树监测维度不一致',
          '远程控制接口与茶园设备通信协议不兼容'
        ]
      }
    },
    'mission-7': {
      '1': {
        4: [
          '农码数据项与茶树溯源信息缺失关键字段',
          '码内链接与茶叶品牌展示页面未打通',
          '溯源链路与茶区批次管理流程断链'
        ]
      }
    },
    'mission-8': {
      '1': {
        4: [
          '验收指标与茶树养护目标未对齐',
          '应用端功能与茶农实际操作习惯脱节',
          '系统稳定性与茶季连续监测要求存在差距'
        ]
      }
    }
  }

  const getContextProblems = (missionPath, subjectId, flowValue) => {
    return missionContextProblems[missionPath]?.[subjectId]?.[flowValue] || null
  }

  const buildDetail = ({ subject, subjectType, missionPath, score, performance = null, groupMembers = [], tone = '' }) => {
    const mission = getMission(missionPath)
    const seed = Number(subject.id || subject.groupId || 1) + Number(missionPath?.replace('mission-', '') || 4)
    const rubric = buildRubric(score, seed)
    const profile = evaluationProfiles[getScoreTier(score)]
    const weakName = rubric.at(-1).name
    const creativeGroup = isCreativeGroup(subject, subjectType)
    const creativeAI = ['方案构思最具创意，能把农事场景、设备联动和成果表达连接起来', '原型呈现具有探索性，适合作为班级创新样例展示', '建议继续补充验证数据，让创意方案形成更完整的闭环证据']
    const creativeStudent = ['同伴认为该组想法新颖，展示方式有辨识度', '建议把创意点与实际茶园应用价值对应得更清楚']

    return {
      subjectName: getSubjectName(subject),
      subjectId: subject.id,
      subjectType,
      missionId: missionPath,
      missionName: mission.name,
      groupName: subjectType === 'group' ? subject.name : `第${subject.groupId}组`,
      showStars: subjectType === 'group' && subject.id === '2' && missionPath === 'mission-1',
      expertComment: getExpertComment(subject, subjectType),
      className: subject.className,
      groupId: subject.groupId || subject.id,
      bonusKey: subjectType === 'group' ? getGroupBonusKey(missionPath, subject.id) : '',
      avatar: assetPath(subject.avatar),
      qrSrc: subjectType === 'student' ? getStudentQrSrc(subject.id) : '',
      reportUrl: subjectType === 'student' ? getStudentReportUrl(subject.id) : '',
      groupMembers,
      score,
      tone,
      practiceTitle: isCurrentMissionFlow(missionPath, 4) && subjectType === 'group' && subject.id === '1' ? '自练结果' : '精炼结果',
      studentFiles: getPracticeFiles(subject, subjectType, missionPath, performance),
      AI: getAiFeedback(missionPath, performance, profile, weakName, creativeGroup, creativeAI),
      student: creativeGroup ? creativeStudent : performance?.student || profile.student,
      teacher: performance?.teacher || {
        score: clamp(score + (subjectType === 'student' ? 2 : 0), 0, 100),
        text: subjectType === 'student' ? profile.teacher : '小组协作较完整，建议进一步细化过程证据。'
      },
      rubric,
      ability: buildAbility(score, seed),
      issueTree: buildIssueTree(getSubjectName(subject), score, seed),
      flows: buildFlows(score, seed, creativeGroup),
      historyScores: buildHistoryScores(subject, subjectType, missionPath),
      advantages: [
        ...(creativeGroup ? ['创意设计表现突出'] : []),
        ...rubric
          .filter((item) => item.score >= 88)
          .slice(0, 3)
          .map((item) => `${item.name}表现突出`)
      ].slice(0, 3),
      problems: getContextProblems(missionPath, subject.id || subject.groupId, getFlowValue()) || rubric
        .filter((item) => item.score < 88)
        .slice(0, 3)
        .map((item) => `${item.name}仍有提升空间`)
    }
  }

  const buildGroupRows = (projectPath, missionPath) => {
    const groupPerformance = missionPath ? getProjectPerformance(projectPath, missionPath) : null
    const rows = LsiaaGroup.map((group) => {
      const groupMembers = getGroupMembers(group.id)
      const performance = groupPerformance?.performance.find((item) => item.groupId === group.id) || null
      const score = getGroupScore(group, missionPath, performance)
      const tone = getGroupTone(group, missionPath)

      return {
        name: group.name,
        id: group.id,
        showStars: group.id === '2' && missionPath === 'mission-1',
        subjectType: 'group',
        groupMembers,
        score,
        tone,
        praised: isPraisedGroup(missionPath, group.id),
        performance: buildDetail({ subject: group, subjectType: 'group', missionPath, score, performance, groupMembers, tone })
      }
    })

    return isCurrentMissionFlow(missionPath, 5) ? rows.sort((a, b) => b.score - a.score) : rows
  }

  const buildStudentRows = (missionPath) => {
    return LsiaaStudent.map((student) => {
      const score = getStudentScore(student, missionPath)
      const groupMembers = getGroupMembers(student.groupId)

      return {
        name: getSubjectName(student),
        id: student.id,
        avatar: assetPath(student.avatar),
        className: student.className,
        groupId: student.groupId,
        subjectType: 'student',
        groupMembers,
        score,
        performance: buildDetail({ subject: student, subjectType: 'student', missionPath, score, groupMembers })
      }
    })
  }

  const dashboardSummary = computed(() => {
    const rows = groupPerformanceData.value
    const total = rows.length || 1
    const average = clamp(rows.reduce((sum, item) => sum + (item.score || 0), 0) / total)
    const excellent = rows.filter((item) => item.score >= 90).length
    const defaultAttention = rows.filter((item) => item.score < 85).length
    const currentMissionPath = route.path.split('/').filter(Boolean)[1] || null
    const currentFlowValue = getFlowValue()
    const hasMatureWarning = isCurrentMissionFlow(currentMissionPath, 4)
    const attention = hasMatureWarning ? 1 : defaultAttention
    const lowest = rows.reduce((target, item) => (!target || item.score < target.score ? item : target), null)
    const subjectLabel = rows[0]?.subjectType === 'student' ? '学生' : '小组'

    const matureTrends = {
      'mission-1': '初心为农组方案设计指标异常',
      'mission-2': '初心为农组选型安装数据异常',
      'mission-3': '初心为农组温度数据异常',
      'mission-4': '初心为农组上云配置数据异常',
      'mission-5': '初心为农组边缘计算节点异常',
      'mission-6': '初心为农组平台搭建数据异常',
      'mission-7': '初心为农组农码链通数据异常',
      'mission-8': '初心为农组验收应用数据异常'
    }

    const attentionTrend = hasMatureWarning
      ? (matureTrends[currentMissionPath] || '初心为农组数据异常')
      : attention > 0
        ? '建议进入诊断详情'
        : '暂无明显风险'

    return [
      { label: '平均得分', value: average, suffix: '分', tone: getType(average), trend: average >= 90 ? '整体达成优秀' : '仍需专项辅导' },
      { label: '优秀对象', value: excellent, suffix: `/${rows.length}`, tone: 'success', trend: `${subjectLabel}高分占比 ${Math.round((excellent / total) * 100)}%` },
      { label: '重点关注', value: attention, suffix: `/${rows.length}`, tone: hasMatureWarning || attention > 0 ? 'warning' : 'success', trend: attentionTrend },
      { label: '短板样本', value: lowest?.score || 0, suffix: '分', tone: getType(lowest?.score || 0), trend: lowest ? getSubjectName(lowest) : '暂无数据' }
    ]
  })

  const awardMeta = {
    1: { device: 6, scoring: 17 },
    2: { device: 4, scoring: 12 },
    3: { device: 6, scoring: 14 },
    4: { device: 6, scoring: 20 },
    5: { device: 6, scoring: 18 },
    6: { device: 5, scoring: 13 }
  }

  const showAwardBoard = computed(() => isCurrentMissionFlow('mission-3', 5) && progressData.value.currentMode === 'group')

  const awardRows = computed(() =>
    groupPerformanceData.value.map((item, index) => ({
      ...item,
      rank: index + 1,
      device: awardMeta[item.id]?.device || 0,
      scoring: awardMeta[item.id]?.scoring || 0,
      prize: index < 3
    }))
  )

  const refreshData = (nextPath, options = {}) => {
    const path = nextPath.split('/').filter(Boolean)
    const projectPath = path[0] || null
    const missionPath = path[1] || null
    const mission = getMission(missionPath)

    if (!projectPath) return

    const keepFlow = options.preserveFlow || progressData.value.keepStageOnNextRefresh
    if (!keepFlow) {
      progressData.value.current = 1
      progressData.value.currentStatus = '萌芽预练'
    }

    progressData.value.currentMode = getFlowMode(missionPath, getFlowValue())
    mainData.value.projectInfo = LsiaaRoutes.find((project) => project.path.split('/').filter(Boolean)[0] === projectPath) || null
    groupPerformanceData.value = progressData.value.currentMode === 'student' ? buildStudentRows(missionPath) : buildGroupRows(projectPath, missionPath)
    progressData.value.currentTaskPath = missionPath ? `/${projectPath}/${missionPath}` : `/${projectPath}`
    if (progressData.value.keepStageOnNextRefresh) {
      progressData.value.keepStageOnNextRefresh = false
    }
  }

  const handleClickSubject = (item) => {
    if (item.performance?.score) {
      loading.value.projectCount++
      setTimeout(() => {
        missionData.value.mission2To8 = item.performance
        router.push('/mission-other-info')
        loading.value.projectCount--
      }, loading.value.delay())
    }
  }

  loading.value.projectCount++
  setTimeout(() => {
    refreshData(route.path)
    loading.value.projectCount--
  }, loading.value.delay())

  watch(
    () => route.path,
    (newPath) => {
      loading.value.projectCount++
      setTimeout(() => {
        refreshData(newPath)
        loading.value.projectCount--
      }, loading.value.delay())
    }
  )

  watch(
    () => progressData.value.current,
    () => {
      if (!route.path.startsWith('/project-')) return

      refreshData(route.path, { preserveFlow: true })
    }
  )

  const showTopicBoard = computed(() => {
    const currentMissionPath = (progressData.value.currentTaskPath || route.path).split('/').filter(Boolean)[1]
    return currentMissionPath && currentMissionPath.startsWith('mission-') && Number(currentMissionPath.replace('mission-', '')) <= 7 && getFlowValue() === 1 && progressData.value.currentMode === 'group'
  })

  const topicDataStore = {
    'mission-1': {
      body: '三层架构的每一层在茶树养护场景中具体对应哪些设备？它们如何通过你选择的组网方式连接？',
      replies: [
        {
          id: 1,
          author: '匠心慧农组',
          groupId: 4,
          image: '/missions/mission1/architecture.png',
          body: '按三层架构梳理了茶树养护场景的设备对应关系：\n感知层：（防霜风机、电磁阀等）。\n网络层：我们选择的是 LoRa + 4G 方案，所以网络层设备包括LoRa网关（汇聚各节点数据）和4G DTU/路由器（将网关数据上云）。LoRa负责传感器到网关的局域通信，4G负责网关到云平台的广域通信。\n应用层：云端物联网平台（负责数据存储、可视化展示、历史分析）+ 浙农码接口（对外提供数据查询服务）+ 本地边缘控制器（负责实时控制）。\n连接方式是：传感器节点（RS485接口）→ 采集器/透传模块 → LoRa通信模组 → LoRa网关（集中汇聚）→ 4G网络 → 云平台。数据流向是从感知层向上到应用层，控制指令则反向从边缘控制器直接下发到执行器，不经过云端闭环。\n感知层布设传感器，网络层用LoRa+4G/5G回传，应用层做决策。'
        },
        {
          id: 2,
          author: '初心为农组',
          groupId: 1,
          body: '边缘计算节点属于哪一层？如果边缘计算跑在LoRa网关上，那这个网关既做了网络层的数据转发，又做了应用层的计算决策，三层架构是不是有交叉？我们在画拓扑图时应该把它画在哪一层的区域里？\n执行器是感知层还是应用层？它接收指令并执行动作，不产生数据，严格来说不算"感知"，但传统三层架构里执行器通常归在感知层边缘，这一点怎么处理？\n另外，作物码扫码后展示哪些数据，是直接从物联网平台数据库读取，还是通过什么平台中转？'
        },
        {
          id: 3,
          author: '精心强农组',
          groupId: 3,
          body: '感知层：包括采集类的四种传感器（温湿度、土壤水分、光照、风速）和执行类的设备（灌溉电磁阀、遮阳帘电机、防霜风机）。实际部署中还需要太阳能供电系统来保障野外节点运行。\n网络层：采用 LoRa + 4G 方案。传感器通过RS485接LoRa节点，各节点以星型拓扑汇聚到LoRa网关，网关再通过4G以MQTT协议上云。选择LoRa是因为功耗低、穿透力强，适合茶园；4G负责广域回传。\n应用层：分三块——云平台（存数据、可视化、提供API）、边缘计算（跑在网关上，本地快速决策，如低于5℃两秒内启动风机）、作物码对接（扫码可查看环境曲线和操作记录）。'
        }
      ]
    },
    'mission-2': {
      body: '如果让你亲手安装一个茶园传感器，你会怎么选、怎么装、怎么调？',
      subtag: '选题A：传感器选型 | 选题B：安装与调试',
      replies: [
        {
          id: 1,
          author: '初心为农组',
          groupId: 1,
          subtag: '选题A',
          body: '选乙款。理由如下：\n第一，精度更高。茶树生长环境监测需要精细数据，温度±0.3℃和湿度±3%RH比甲款更可靠，尤其春季倒春寒临界值判断（5℃），±0.5℃的误差可能导致误判——实际4.8℃测成5.3℃，风机不启动，嫩芽就冻了。\n第二，防护等级更好。IP65比IP54防尘防水能力更强，茶园户外要防雨淋、防露水、防灰尘，IP65更稳妥。贵140块，但少坏一次就赚回来了。\n第三，量程更宽。乙款-40~80℃覆盖了浙江茶园的全年极端温度，甲款-20~60℃在夏季高温天可能接近上限，长期在极限值附近工作会影响精度和寿命。\n所以我们的结论是：选乙款，精度、防护、量程都不能妥协。'
        },
        {
          id: 2,
          author: '匠心慧农组',
          groupId: 4,
          subtag: '选题A',
          body: '选甲款。\n性价比和实际需求。茶园监测不需要实验室级别的精度，甲款±0.5℃和±5%RH已经能满足茶树养护需求——倒春寒判断5℃阈值，±0.5℃误差在可接受范围内；光照和土壤水分才是茶树生长的更关键指标，温度湿度只是辅助参考。\nIP54防护等级在常规茶园立杆安装、加装防雨罩的情况下完全够用，不是所有场景都要IP65。省下来的140块钱一个测点，6个测点就省840元，可以多买一个备用传感器。\n所以我们的结论是：根据预算和场景选型，不是参数越高越好，而是"够用就好"。'
        },
        {
          id: 3,
          author: '精心强农组',
          groupId: 3,
          subtag: '选题B',
          body: '我们组讨论的是传感器装在哪。\n温湿度传感器和光照传感器我们建议共点安装，离地1.5米，这个高度是茶树冠层上方，既能代表茶树生长环境，又避免地表反射影响。风速传感器装在茶园上风口位置、离地2.5米，高于茶树冠层，避免茶树对风力的阻挡。\n土壤水分传感器最复杂——茶园是缓坡地形，上坡保水性差、下坡保水性好，所以上坡和下坡都要布点。另外茶树根系深度一般在10~30cm，所以我们建议埋两个深度：10cm和20cm，监测表层和根层两个深度的水分变化。\n总结一句话：位置规划要遵循农艺逻辑，不是随便插一根就行。'
        },
        {
          id: 4,
          author: '细心助农组',
          groupId: 2,
          subtag: '选题B',
          body: '我们组重点关注线缆怎么走、线怎么接。\n传感器和Cat.1节点之间是RS485短距离有线连接，我们建议：线缆穿PVC管埋地敷设，埋深不低于30cm，避免被农事操作（锄草、施肥）挖断。如果地表有硬化或不便开挖的路段，沿立杆或围栏用扎带固定，外加金属软管保护。\n接线方面，RS485标准接法是四根线：红（VCC+）接电源正，黑（GND）接电源负，黄（485-A）接A端，绿（485-B）接B端。记住一个口诀——红正黑负，黄A绿B，极性接反通信废。接完后用万用表测一下供电电压是否正常，再检查A/B线之间的电阻是否在合理范围（约60Ω），确认没有短路或断路再上电。'
        },
        {
          id: 5,
          author: '一码芯农组',
          groupId: 5,
          subtag: '选题B',
          body: '我们组讨论的是网关怎么"认识"传感器。\n线接好了，供电正常了，但网关还不知道这个传感器的存在。需要在网关配置界面做两件事：\n第一，配通信参数——波特率、数据位、停止位、校验位，这四个参数必须和传感器说明书完全一致。我们查了资料，大多数RS485传感器默认是9600、8、1、N（无校验），但有些厂家有自己的默认值，所以安装前第一件事是翻说明书确认参数。\n第二，配Modbus地址——每个传感器都有一个唯一的设备地址（1~247），如果同一条RS485总线上挂了多个传感器，地址不能冲突，否则数据会乱。\n配置完点击"读取"——如果数据能读出来，说明通信通了；如果读不出来，按顺序排查：电源正常吗？接线极性对吗？波特率对吗？地址对吗？按顺序排查，不要乱试。'
        },
        {
          id: 6,
          author: '集成创新组',
          groupId: 6,
          subtag: '选题B',
          body: '我们组讨论的是怎么验证安装的传感器是好的。\n数据读出来了，但不代表是准的。我们想到几种简单的验证方法：\n温湿度验证：用手握住传感器，温度数值应该上升；对着传感器哈一口气，湿度数值应该上升。如果数值纹丝不动，说明传感器坏了或通信链路有问题。\n光照验证：用手遮挡传感器，光照数值应明显下降；用手机闪光灯照射，数值应明显上升。\n土壤水分验证：在传感器旁边浇少量水，水分数值应逐渐上升，几分钟后趋于稳定。\n一致性验证：同一种传感器，同一位置附近装两个，读数应该相近。如果相差很大，至少有一个有问题。\n验证通过后，还要观察一段时间（至少24小时），看数据是否正常波动、有无跳变或断点，确认系统稳定运行后再正式投入使用。'
        }
      ]
    }
  }

  const currentTopicMission = computed(() => {
    const currentMissionPath = (progressData.value.currentTaskPath || route.path).split('/').filter(Boolean)[1]
    if (!currentMissionPath || !currentMissionPath.startsWith('mission-')) return ''
    const num = Number(currentMissionPath.replace('mission-', ''))
    return num === 1 ? 'mission-1' : (num >= 2 && num <= 7 ? 'mission-2' : '')
  })

  const topicData = computed(() => {
    return topicDataStore[currentTopicMission.value] || topicDataStore['mission-1']
  })
</script>
<template>
  <div class="flex flex-col gap-2.5">
    <section class="kpi-strip">
      <article v-for="item in dashboardSummary" :key="item.label" class="kpi-card" :class="`kpi-card--${item.tone}`">
        <template v-if="item.textOnly">
          <span>{{ item.label }}</span>
          <strong class="kpi-card-message">{{ item.trend }}</strong>
        </template>
        <template v-else>
          <span>{{ item.label }}</span>
          <strong>{{ item.value }}<small>{{ item.suffix }}</small></strong>
          <em>{{ item.trend }}</em>
        </template>
      </article>
    </section>

    <section v-if="showAwardBoard" class="award-board">
      <header class="award-head">
        <div class="award-brand">
          <strong>IoT</strong>
          <span>技能大赛得分榜</span>
        </div>
        <div class="award-medals" aria-label="前三名颁奖">
          <span v-for="rank in 3" :key="rank" class="award-medal" :class="`award-medal--${rank}`">{{ rank }}</span>
        </div>
      </header>

      <div class="award-table" role="table" aria-label="技能大赛得分榜">
        <div class="award-row award-row--head" role="row">
          <span>排名</span>
          <span>组名</span>
          <span>设备项</span>
          <span>得分项</span>
          <span>总分</span>
        </div>
        <div v-for="row in awardRows" :key="row.id" class="award-row" :class="{ 'award-row--prize': row.prize }" role="row">
          <strong>{{ row.rank }}</strong>
          <strong>{{ row.name }}</strong>
          <span>{{ row.device }}</span>
          <span>{{ row.scoring }}</span>
          <strong>{{ row.score }}</strong>
        </div>
      </div>
    </section>

    <div v-else class="workbench-title">
      <div>
        <p>流程评定列表</p>
        <span>{{ progressData.currentStatus || '萌芽预练' }} · {{ progressData.currentMode === 'student' ? '学生评定流程' : '小组评定流程' }}</span>
      </div>
      <n-tag :bordered="false" type="info">{{ groupPerformanceData.length }} 个评定对象</n-tag>
    </div>

    <div class="grid grid-cols-[repeat(auto-fill,minmax(300px,1fr))] gap-2.5">
      <n-button
        v-for="item in groupPerformanceData"
        :key="`${item.subjectType}-${item.id}`"
        secondary
        :type="item.score ? getDisplayType(item) : 'default'"
        :class="['subject-card !h-auto !p-0 text-left', { 'subject-card--praised': item.praised }]"
        @click="handleClickSubject(item)">
        <div class="w-full flex flex-col gap-2.5 p-3.5">
          <div class="w-full flex items-center justify-between gap-3">
            <div class="flex items-center gap-3 min-w-0">
              <img v-if="item.subjectType === 'student'" :src="item.avatar" :alt="`${item.name}学生码`" class="student-qr-avatar" />
              <div v-else class="group-avatar">{{ item.id }}</div>
              <div class="min-w-0">
                <p class="subject-name text-lg font-bold truncate">
                  {{ item.name }}
                  <img v-if="item.showStars" src="/chuangyi.png" alt="创意小组" />
                </p>
                <p class="text-sm opacity-70">
                  {{ item.subjectType === 'student' ? `${item.className ?? 'null'} · 第${item.groupId}组` : '小组评定' }}
                </p>
              </div>
            </div>
            <div class="score-block">
              <n-number-animation class="score-number" :class="`score-number--${getDisplayType(item)}`" :from="0" :to="item.score" />
              <span>score</span>
            </div>
          </div>

          <n-progress type="line" :show-indicator="false" :percentage="item.score" :status="getDisplayType(item)" />

          <div v-if="item.subjectType === 'group'" class="flex flex-wrap gap-2">
            <n-tag v-for="member in item.groupMembers" :key="member.id" round :bordered="false" :type="getDisplayType(item)">
              {{ member.name ?? 'null' }}
              <template #avatar>
                <n-avatar :src="member.avatar" />
              </template>
            </n-tag>
          </div>
          <div v-else class="flex flex-wrap gap-2">
            <n-tag round :bordered="false" :type="getType(item.score)">百分制成绩 {{ item.score }} 分</n-tag>
            <n-tag round :bordered="false" type="info">点击查看学生诊断</n-tag>
          </div>
        </div>
      </n-button>
    </div>

    <section v-if="showTopicBoard" class="topic-board">
      <header class="topic-board-head">
        <div>
          <p>课程讨论</p>
          <span>萌芽预练 · 话题回复</span>
        </div>
        <n-tag :bordered="false" type="info">{{ topicData.replies.length }} 条回复</n-tag>
      </header>
      <div class="topic-item">
        <div class="topic-meta">
          <n-avatar round :size="32" :src="assetPath('/avatars/avatar31.jpg')" />
          <div>
            <p class="topic-author">教师</p>
          </div>
        </div>
        <p class="topic-body">{{ topicData.body }}</p>
        <p v-if="topicData.subtag" class="topic-subtag">{{ topicData.subtag }}</p>
      </div>
      <div class="topic-replies">
        <div v-for="reply in topicData.replies" :key="reply.id" class="reply-item">
          <div class="reply-meta">
            <n-avatar round :size="28" class="group-reply-avatar">{{ reply.groupId }}</n-avatar>
            <div>
              <p class="reply-author">{{ reply.author }}<span v-if="reply.subtag" class="reply-subtag">{{ reply.subtag }}</span></p>
            </div>
          </div>
          <div class="reply-body">{{ reply.body }}</div>
          <div v-if="reply.image" class="reply-image">
            <n-image width="100%" :src="reply.image" alt="三层架构示意图" />
          </div>
        </div>
      </div>
    </section>
  </div>
</template>
<style scoped>
  .kpi-strip {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 12px;
  }

  .kpi-card {
    border: 1px solid rgba(119, 158, 148, 0.2);
    border-radius: 8px;
    padding: 12px 15px;
    background: rgba(17, 21, 23, 0.92);
  }

  .kpi-card span,
  .kpi-card em {
    display: block;
    color: rgba(242, 243, 237, 0.62);
    font-style: normal;
  }

  .kpi-card strong {
    display: block;
    margin: 7px 0 5px;
    color: #f2f3ed;
    font-size: 30px;
    line-height: 1;
  }

  .kpi-card-message {
    min-height: 72px;
    display: flex !important;
    align-items: center;
    margin: 0 !important;
    color: #e7dcc0 !important;
    font-size: 19px !important;
    line-height: 1.45 !important;
  }

  .kpi-card small {
    margin-left: 4px;
    color: rgba(242, 243, 237, 0.58);
    font-size: 14px;
  }

  .kpi-card--success {
    border-color: rgba(117, 182, 106, 0.38);
    background: rgba(21, 31, 23, 0.94);
  }

  .kpi-card--warning {
    border-color: rgba(197, 144, 56, 0.44);
    background: rgba(48, 38, 22, 0.94);
  }

  .kpi-card--error {
    border-color: rgba(212, 93, 82, 0.46);
    background: rgba(58, 29, 29, 0.94);
  }

  .workbench-title {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    border: 1px solid rgba(119, 158, 148, 0.18);
    border-radius: 8px;
    padding: 10px 14px;
    background: rgba(17, 21, 23, 0.9);
  }

  .workbench-title p {
    margin: 0;
    font-size: 17px;
    font-weight: 700;
  }

  .workbench-title span {
    color: rgba(242, 243, 237, 0.58);
  }

  .award-board {
    position: relative;
    overflow: hidden;
    border: 1px solid rgba(119, 158, 148, 0.22);
    border-radius: 8px;
    padding: 14px 18px 16px;
    background:
      radial-gradient(circle at 14% 0%, rgba(47, 154, 160, 0.11), transparent 34%),
      linear-gradient(180deg, rgba(17, 21, 23, 0.96), rgba(11, 16, 17, 0.98));
    box-shadow: inset 0 0 0 1px rgba(242, 243, 237, 0.03), 0 18px 40px rgba(0, 0, 0, 0.18);
  }

  .award-board::before {
    content: '';
    position: absolute;
    inset: 0;
    pointer-events: none;
    background:
      linear-gradient(rgba(119, 158, 148, 0.07) 1px, transparent 1px) 0 0 / 100% 42px,
      linear-gradient(90deg, rgba(119, 158, 148, 0.05) 1px, transparent 1px) 0 0 / 88px 100%;
    opacity: 0.42;
  }

  .award-head,
  .award-table {
    position: relative;
  }

  .award-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 18px;
    margin-bottom: 12px;
    padding-bottom: 10px;
    border-bottom: 1px solid rgba(119, 158, 148, 0.2);
  }

  .award-brand {
    display: inline-flex;
    align-items: center;
    gap: 18px;
  }

  .award-brand strong {
    color: #f3a629;
    font-size: 34px;
    line-height: 1;
    letter-spacing: 0.02em;
    text-shadow: 0 2px 0 rgba(0, 0, 0, 0.32);
  }

  .award-brand span {
    color: #f2f3ed;
    font-size: 24px;
    font-weight: 900;
    letter-spacing: 0.02em;
  }

  .award-medals {
    display: flex;
    align-items: flex-start;
    gap: 10px;
    padding-right: 10px;
  }

  .award-medal {
    position: relative;
    display: grid;
    place-items: center;
    width: 34px;
    height: 34px;
    border-radius: 50%;
    color: #fff9d7;
    font-size: 15px;
    font-weight: 900;
    box-shadow: 0 7px 16px rgba(0, 0, 0, 0.28), inset 0 0 0 2px rgba(255, 255, 255, 0.24);
  }

  .award-medal::before,
  .award-medal::after {
    content: '';
    position: absolute;
    top: -15px;
    width: 10px;
    height: 18px;
    background: #e43a31;
    transform: skew(-16deg);
  }

  .award-medal::before {
    left: 5px;
  }

  .award-medal::after {
    right: 5px;
    transform: skew(16deg);
  }

  .award-medal--1 {
    background: linear-gradient(180deg, #ffd94a, #d89a19);
  }

  .award-medal--2 {
    margin-top: 8px;
    background: linear-gradient(180deg, #f0f0f0, #a8b0b6);
  }

  .award-medal--3 {
    margin-top: 8px;
    background: linear-gradient(180deg, #f0a25b, #b46832);
  }

  .award-table {
    display: grid;
    border: 1px solid rgba(119, 158, 148, 0.24);
    border-radius: 7px;
    background: rgba(10, 15, 16, 0.72);
    overflow: hidden;
  }

  .award-row {
    display: grid;
    grid-template-columns: 0.6fr 1.8fr 1fr 1fr 1fr;
    align-items: center;
    min-height: 42px;
    border-bottom: 1px solid rgba(119, 158, 148, 0.16);
    color: rgba(245, 255, 246, 0.94);
    text-align: center;
  }

  .award-row:last-child {
    border-bottom: 0;
  }

  .award-row:nth-child(odd):not(.award-row--head) {
    background: rgba(21, 31, 23, 0.76);
  }

  .award-row:nth-child(even):not(.award-row--head) {
    background: rgba(17, 21, 23, 0.88);
  }

  .award-row--head {
    min-height: 48px;
    background: rgba(22, 34, 32, 0.96);
    color: #f8fff4;
    font-size: 18px;
    font-weight: 900;
  }

  .award-row strong,
  .award-row span {
    min-width: 0;
    padding: 0 10px;
  }

  .award-row strong {
    font-size: 18px;
    font-weight: 900;
  }

  .award-row--prize strong {
    color: #e7c464;
  }

  .award-row strong:nth-child(2) {
    text-align: left;
  }

  .subject-card {
    overflow: hidden;
  }

  .subject-card--praised {
    position: relative;
    border-color: rgba(255, 210, 83, 0.78) !important;
    background:
      radial-gradient(circle at 18% 0%, rgba(255, 239, 151, 0.32), transparent 34%),
      linear-gradient(135deg, rgba(86, 58, 11, 0.96), rgba(177, 126, 31, 0.9) 45%, rgba(74, 48, 10, 0.96)) !important;
    box-shadow:
      0 0 0 1px rgba(255, 226, 118, 0.38),
      0 0 28px rgba(236, 178, 54, 0.34),
      0 14px 34px rgba(0, 0, 0, 0.28) !important;
  }

  .subject-card--praised::before {
    content: '';
    position: absolute;
    inset: 0;
    pointer-events: none;
    background: linear-gradient(120deg, transparent 0%, rgba(255, 249, 198, 0.18) 30%, transparent 56%);
    opacity: 0.9;
  }

  .subject-card--praised .group-avatar {
    border-color: rgba(255, 230, 121, 0.76);
    color: #fff3b0;
    background: rgba(255, 209, 72, 0.18);
    box-shadow: 0 0 18px rgba(255, 207, 74, 0.34);
  }

  .subject-card--praised .subject-name,
  .subject-card--praised .score-number {
    color: #fff1a6 !important;
    text-shadow: 0 0 12px rgba(255, 209, 72, 0.34);
  }

  .subject-name {
    display: inline-flex;
    align-items: center;
    max-width: 100%;
    gap: 7px;
  }

  .subject-name img {
    width: 20px;
    height: 20px;
    flex: 0 0 20px;
    object-fit: contain;
  }

  .group-avatar {
    display: grid;
    place-items: center;
    width: 36px;
    height: 36px;
    border: 1px solid rgba(47, 154, 160, 0.42);
    border-radius: 50%;
    color: #8dd0cf;
    background: rgba(47, 154, 160, 0.14);
    font-weight: 800;
  }

  .student-qr-avatar {
    width: 54px;
    height: 54px;
    flex: 0 0 54px;
    border: 1px solid rgba(141, 208, 207, 0.56);
    border-radius: 8px;
    padding: 4px;
    background: #fff;
    object-fit: contain;
    box-shadow: 0 10px 22px rgba(0, 0, 0, 0.22);
  }

  .score-block {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: 2px;
  }

  .score-block span {
    color: rgba(242, 243, 237, 0.46);
    font-size: 11px;
    text-transform: uppercase;
  }

  .score-number {
    font-size: 30px;
    font-weight: 800;
    line-height: 1;
  }

  .score-number--success {
    color: #8bd07d;
  }

  .score-number--warning {
    color: #e0b764;
  }

  .score-number--error {
    color: #e48f86;
  }

  @media (max-width: 980px) {
    .kpi-strip {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    .award-head {
      align-items: flex-start;
      flex-direction: column;
    }

    .award-row {
      grid-template-columns: 0.55fr 1.6fr 0.9fr 0.9fr 0.9fr;
      min-width: 680px;
    }

    .award-table {
      overflow-x: auto;
    }
  }

  @media (max-width: 560px) {
    .kpi-strip {
      grid-template-columns: 1fr;
    }

    .workbench-title {
      align-items: flex-start;
      flex-direction: column;
    }

  }

  .topic-board {
    border: 1px solid rgba(119, 158, 148, 0.2);
    border-radius: 8px;
    background: rgba(17, 21, 23, 0.92);
    overflow: hidden;
  }

  .topic-board-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    padding: 12px 16px;
    border-bottom: 1px solid rgba(119, 158, 148, 0.18);
  }

  .topic-board-head p {
    margin: 0;
    font-size: 17px;
    font-weight: 700;
  }

  .topic-board-head span {
    color: rgba(242, 243, 237, 0.58);
    font-size: 13px;
  }

  .topic-item {
    padding: 16px;
    border-bottom: 1px solid rgba(119, 158, 148, 0.12);
  }

  .topic-meta {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-bottom: 10px;
  }

  .topic-author {
    margin: 0;
    font-weight: 700;
    font-size: 14px;
    color: #8dd0cf;
  }

  .topic-subtag {
    margin: 8px 0 0;
    font-size: 13px;
    color: rgba(141, 208, 207, 0.7);
  }

  .topic-body {
    margin: 0;
    color: #f2f3ed;
    font-size: 15px;
    line-height: 1.65;
  }

  .reply-image {
    margin-top: 10px;
    border-radius: 6px;
    overflow: hidden;
  }

  .topic-replies {
    display: flex;
    flex-direction: column;
  }

  .reply-item {
    padding: 14px 16px 14px 42px;
    border-bottom: 1px solid rgba(119, 158, 148, 0.08);
  }

  .reply-item:last-child {
    border-bottom: 0;
  }

  .reply-meta {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-bottom: 8px;
  }

  .group-reply-avatar {
    background: rgba(47, 154, 160, 0.65) !important;
    color: #f2f3ed !important;
    font-size: 12px !important;
    font-weight: 600 !important;
  }

  .reply-author {
    margin: 0;
    font-weight: 600;
    font-size: 13px;
    color: #f2f3ed;
  }

  .reply-subtag {
    margin-left: 6px;
    font-weight: 400;
    font-size: 12px;
    color: rgba(141, 208, 207, 0.7);
  }

  .reply-body {
    color: rgba(242, 243, 237, 0.82);
    font-size: 13.5px;
    line-height: 1.7;
    white-space: pre-line;
  }

  .reply-quote {
    margin-top: 8px;
    padding: 8px 12px;
    border-radius: 6px;
    background: rgba(242, 243, 237, 0.04);
    color: rgba(242, 243, 237, 0.5);
    font-size: 12.5px;
    line-height: 1.55;
  }

  .reply-quote-author {
    color: rgba(141, 208, 207, 0.7);
  }
</style>
