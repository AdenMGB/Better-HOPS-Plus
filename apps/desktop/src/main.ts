import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'

const apiBase = import.meta.env.VITE_API_BASE || 'https://bh.adenmgb.com'

const app = createApp(App)
app.use(createPinia())
app.provide('apiBase', apiBase)
app.mount('#app')