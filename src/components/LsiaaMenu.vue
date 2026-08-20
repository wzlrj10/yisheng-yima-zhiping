<script setup>
  import LsiaaRoutes from '@/storages/LsiaaRoutes'
  import LsiaaBeian from '@/components/LsiaaBeian.vue'

  import { computed, h } from 'vue'
  import { RouterLink, useRoute } from 'vue-router'
  import { assetPath } from '@/utils/assetPath'

  const appVersion = __APP_VERSION__
  const route = useRoute()
  const normalizePath = (path) => `/${path.split('/').filter(Boolean).join('/')}`

  const menuOptions = computed(() =>
    LsiaaRoutes.filter((route) => route.path.includes('project'))
    .map((route) => {
      const projectPath = normalizePath(route.path)
      return {
        label: () => h(RouterLink, { to: route.path }, { default: () => route.label }),
        key: projectPath,
        children:
          route.children?.map((child) => {
            const childPath = `${projectPath}/${child.path}`
            return {
              label: () => h(RouterLink, { to: childPath }, { default: () => child.label }),
              key: childPath
            }
          }) || null
      }
    })
  )

  const activeMenuKey = computed(() => {
    const path = normalizePath(route.path)
    return path.startsWith('/project-4/mission-') ? path : path
  })
</script>
<template>
  <div class="sidebar-menu-shell">
    <div>
      <div class="course-brand p-2.5">
        <img class="rounded-lg" :src="assetPath('/course.jpg')" alt="课程图片" />
        <p class="text-xl font-bold">物联网系统集成与应用</p>
        <span>AI 课程智评驾驶舱</span>
      </div>
      <n-menu accordion :options="menuOptions" :value="activeMenuKey" :default-expanded-keys="['/project-4']" />
    </div>
    <div class="sidebar-meta">
      <div class="sidebar-meta-line">
        <lsiaa-beian />
      </div>
      <span>系统版本：{{ appVersion }}</span>
    </div>
  </div>
</template>
