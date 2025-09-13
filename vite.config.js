import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// 使用相对 base，方便 GitHub Pages 子路径部署
export default defineConfig({
  base: './',
  plugins: [vue()],
})
