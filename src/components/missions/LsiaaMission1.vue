<script setup>
  import { assetPath } from '@/utils/assetPath'
</script>

<template>
  <n-image class="rounded-lg" width="100%" :src="assetPath('/missions/mission1/image1.png')" />
</template>
