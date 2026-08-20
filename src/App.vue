<script setup>
  import { computed, ref } from 'vue'
  import { useRoute } from 'vue-router'
  import { darkTheme, zhCN, dateZhCN, NSpin, NDialogProvider, NConfigProvider, NGlobalStyle, NNotificationProvider, useOsTheme } from 'naive-ui'
  import LsiaaMain from '@/views/LsiaaMain.vue'
  import LsiaaHome from '@/views/LsiaaHome.vue'
  import { assetPath } from '@/utils/assetPath'

  import { loading } from '@/main'
  const route = useRoute()
  const isStandalone = computed(() => route.meta?.standalone)
  const loginForm = ref({
    username: '',
    password: ''
  })
  const loginFailed = ref(false)
  const isAuthenticated = ref(sessionStorage.getItem('lsiaa:auth') === '1')

  const handleLogin = () => {
    if (loginForm.value.username === 'admin' && loginForm.value.password === 'zjjd123456') {
      sessionStorage.setItem('lsiaa:auth', '1')
      isAuthenticated.value = true
      loginFailed.value = false
      return
    }

    loginFailed.value = true
    loginForm.value.password = ''
    window.setTimeout(() => {
      loginFailed.value = false
    }, 320)
  }

  const overTheme = {
    common: {
      borderRadius: '0.5rem',
      bodyColor: '#0a0c0d',
      cardColor: '#111517',
      modalColor: '#111517',
      popoverColor: '#111517',
      tableColor: '#111517',
      primaryColor: '#2f9aa0',
      primaryColorHover: '#43adb2',
      primaryColorPressed: '#257b81',
      primaryColorSuppl: '#2f9aa0',
      infoColor: '#5f9ea0',
      successColor: '#75b66a',
      warningColor: '#c59038',
      errorColor: '#d45d52',
      borderColor: 'rgba(119, 158, 148, 0.24)',
      textColorBase: '#f2f3ed',
      textColor1: '#f2f3ed',
      textColor2: 'rgba(242, 243, 237, 0.78)',
      textColor3: 'rgba(242, 243, 237, 0.58)'
    },
    Tag: {
      fontSizeLarge: '16px',
      heightLarge: '40px',
      borderRadius: '0.5rem'
    }
  }
</script>
<template>
  <n-config-provider :date-locale="dateZhCN" :locale="zhCN" :theme="darkTheme" :theme-overrides="overTheme">
    <n-global-style />
    <n-notification-provider>
      <n-spin class="!absolute top-0 right-0 bottom-0 left-0" :show="loading.status" :size="200" :rotate="false">
        <n-dialog-provider>
          <router-view v-if="isStandalone" />
          <main v-else-if="!isAuthenticated" class="login-page">
            <form class="login-panel" :class="{ 'login-panel--failed': loginFailed }" @submit.prevent="handleLogin">
              <div class="login-brand">
                <img :src="assetPath('/app-logo.png')" alt="一生一码智评系统 logo" />
                <div>
                  <span>一生一码智评系统</span>
                  <strong>IoT Course Intelligence</strong>
                </div>
              </div>
              <label>
                <span>用户名</span>
                <input v-model.trim="loginForm.username" name="username" autocomplete="username" />
              </label>
              <label>
                <span>密码</span>
                <input v-model="loginForm.password" name="password" type="password" autocomplete="current-password" />
              </label>
              <button type="submit">登录</button>
            </form>
          </main>
          <template v-else>
            <lsiaa-home />
            <lsiaa-main />
          </template>
        </n-dialog-provider>
      </n-spin>
    </n-notification-provider>
  </n-config-provider>
</template>
