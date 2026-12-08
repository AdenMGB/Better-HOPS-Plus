import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { MotionPlugin } from '@vueuse/motion'
import App from './App.vue'
import router from './router'
import { rangerMotionDirectives } from './motionPresets'
import './assets/main.css'

const app = createApp(App)
app.use(createPinia())
app.use(router)
app.use(MotionPlugin, { directives: rangerMotionDirectives })
app.mount('#app')
