export default [
  {
    fullName: '项目一：石斛组培单向数据采集系统集成与应用',
    path: '/project-1',
    component: () => import('@/components/LsiaaGroup.vue'),
    label: '项目一：石斛组培',
    children: []
  },
  {
    fullName: '项目二：葡萄育苗双向通信控制系统集成与应用',
    path: '/project-2',
    component: () => import('@/components/LsiaaGroup.vue'),
    label: '项目二：葡萄育苗',
    children: []
  },
  {
    fullName: '项目三：蜜橘保果多端协同系统构建与应用',
    path: '/project-3',
    component: () => import('@/components/LsiaaGroup.vue'),
    label: '项目三：蜜橘保果',
    children: []
  },
  {
    fullName: '项目四：茶树物联网养护系统构建与应用',
    path: '/project-4/',
    component: () => import('@/components/LsiaaGroup.vue'),
    label: '项目四：茶树养护',
    children: [
      { path: 'mission-1', component: () => import('@/components/LsiaaGroup.vue'), label: '任务1：方案设计' },
      { path: 'mission-2', component: () => import('@/components/LsiaaGroup.vue'), label: '任务2：选型安装' },
      { path: 'mission-3', component: () => import('@/components/LsiaaGroup.vue'), label: '任务3：设备调试' },
      { path: 'mission-4', component: () => import('@/components/LsiaaGroup.vue'), label: '任务4：配置上云' },
      { path: 'mission-5', component: () => import('@/components/LsiaaGroup.vue'), label: '任务5：边缘计算' },
      { path: 'mission-6', component: () => import('@/components/LsiaaGroup.vue'), label: '任务6：平台搭建' },
      { path: 'mission-7', component: () => import('@/components/LsiaaGroup.vue'), label: '任务7：链通农码' },
      { path: 'mission-8', component: () => import('@/components/LsiaaGroup.vue'), label: '任务8：验收应用' }
    ]
  },
  {
    path: '/mission-1-info',
    component: () => import('@/components/missions/LsiaaMission1.vue')
  },
  {
    path: '/mission-other-info',
    component: () => import('@/components/missions/LsiaaMission2-8.vue')
  },
  {
    path: '/student-report/:id',
    component: () => import('@/components/StudentReport.vue'),
    meta: {
      standalone: true
    }
  },
  {
    path: '/crop-code/:id',
    component: () => import('@/components/CropCodeReport.vue'),
    meta: {
      standalone: true
    }
  }
]
