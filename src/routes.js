import { createWebHashHistory, createRouter } from 'vue-router'
import routes from '@/storages/LsiaaRoutes'

// 创建路由
const router = createRouter({
  history: createWebHashHistory(),
  routes: routes
})

export default router
