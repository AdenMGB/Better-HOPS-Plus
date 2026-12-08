import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { MotionPlugin } from '@vueuse/motion'
import App from './App.vue'
import '@bh/web/assets/main.css'

const apiBase = import.meta.env.VITE_API_BASE || 'https://bh.adenmgb.com'

const app = createApp(App)
app.use(createPinia())
app.use(MotionPlugin)
app.provide('apiBase', apiBase)
app.mount('#app')