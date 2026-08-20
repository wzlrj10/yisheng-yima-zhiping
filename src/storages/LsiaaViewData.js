import { ref } from 'vue'

export const mainData = ref({
  projectInfo: {
    fullName: '',
    path: '',
    label: '',
    children: []
  }
})

export const groupPerformanceData = ref([])

export const groupBonusData = ref({})

export const missionData = ref({
  mission1: {},
  mission2To8: {
    subjectName: '',
    subjectType: 'group',
    missionName: '',
    groupName: '',
    groupId: '',
    score: 0,
    groupMembers: [],
    studentFiles: [],
    AI: [],
    student: [],
    rubric: [],
    ability: [],
    issueTree: {
      root: '',
      branches: []
    },
    flows: [],
    advantages: [],
    problems: [],
    teacher: {
      score: 0,
      text: ''
    }
  }
})

export const accountData = ref({
  username: 'sualan',
  nickName: '教师',
  avatar: '/avatars/avatar31.jpg'
})

export const progressData = ref({
  current: 0,
  currentStatus: null,
  currentMode: 'group',
  currentTaskPath: '',
  keepStageOnNextRefresh: false
})
