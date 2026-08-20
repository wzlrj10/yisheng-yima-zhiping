<script setup>
  import { progressData } from '@/storages/LsiaaViewData'
  import { useRoute, useRouter } from 'vue-router'

  const route = useRoute()
  const router = useRouter()

  const stages = [
    { title: '萌芽预练', value: 1 },
    { title: '新梢引练', value: 2 },
    { title: '生长教练', value: 3 },
    { title: '成熟自练', value: 4 },
    { title: '采摘精练', value: 5 },
    { title: '蓄势拓练', value: 6 }
  ]

  const handleClickStage = (stage) => {
    progressData.value.current = stage.value
    progressData.value.currentStatus = stage.title

    if (!route.path.startsWith('/project-') && progressData.value.currentTaskPath) {
      progressData.value.keepStageOnNextRefresh = true
      router.push(progressData.value.currentTaskPath)
    }
  }
</script>
<template>
  <n-steps class="tech-progress" :current="progressData.current">
    <n-step v-for="stage in stages" :key="stage.value">
      <template #title>
        <button type="button" class="stage-link" @click.stop="handleClickStage(stage)">
          {{ stage.title }}
        </button>
      </template>
    </n-step>
  </n-steps>
</template>
