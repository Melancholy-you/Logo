<script setup>
import { ref, computed } from 'vue'
import * as htmlToImage from 'html-to-image'

const text = ref('在这里输入你的文本…')
const fontSize = ref(24)
const color = ref('#1d7738')
const align = ref('center')
const lineHeight = ref(1.5)
const direction = ref('horizontal') // horizontal | vertical
const bgType = ref('solid') // solid | gradient | image
const bgColor = ref('#ffffff')
const outW = ref(800)
const outH = ref(600)

const bgImageData = ref('') // 本地上传图片的 dataURL

const previewRef = ref(null)

const writingMode = computed(() =>
  direction.value === 'vertical' ? 'vertical-rl' : 'horizontal-tb'
)
const textOrientation = computed(() =>
  direction.value === 'vertical' ? 'upright' : 'mixed'
)

const bgStyle = computed(() => {
  if (bgType.value === 'solid') return bgColor.value
  if (bgType.value === 'gradient') return 'linear-gradient(135deg,#f0f4ff,#ffe6f2)'
  if (bgImageData.value) return `url('${bgImageData.value}') center/cover no-repeat`
  return '#ffffff'
})

const styleObj = computed(() => ({
  background: bgStyle.value,
  color: color.value,
  fontSize: `${fontSize.value}px`,
  fontFamily: 'var(--app-font)',
  textAlign: align.value,
  lineHeight: lineHeight.value,
  width: `${outW.value}px`,
  height: `${outH.value}px`,
  boxSizing: 'border-box',
  whiteSpace: 'pre-wrap',
  overflowWrap: 'break-word',
  overflow: 'auto',
  position: 'relative',
  writingMode: writingMode.value,
  textOrientation: textOrientation.value,
}))

async function downloadPNG() {
  const node = previewRef.value
  if (!node) return
  // 等待字体加载
  if (document.fonts && document.fonts.ready) {
    try { await document.fonts.ready } catch {}
  }
  const dataUrl = await htmlToImage.toPng(node, {
    pixelRatio: 2,
    style: { fontFamily: 'var(--app-font)' },
  })
  const a = document.createElement('a')
  a.href = dataUrl
  a.download = 'slogan.png'
  a.click()
}

function resetAll() {
  text.value = '在这里输入你的文本…'
  fontSize.value = 24
  color.value = '#1d7738'
  align.value = 'center'
  lineHeight.value = 1.5
  direction.value = 'horizontal'
  bgType.value = 'solid'
  bgColor.value = '#ffffff'
  outW.value = 800
  outH.value = 600
  bgImageData.value = ''
}

function onPickBg(e) {
  const file = e.target.files?.[0]
  if (!file) return
  const reader = new FileReader()
  reader.onload = () => {
    bgImageData.value = String(reader.result || '')
  }
  reader.readAsDataURL(file)
}
</script>

<template>
  <div class="container mx-auto p-4 flex flex-col lg:flex-row gap-4 max-w-screen-2xl">
    <!-- 左侧控制面板 -->
    <div class="w-full lg:w-1/3 space-y-4">
      <div class="bg-white shadow-lg rounded-lg overflow-hidden">
        <div class="p-6 space-y-6">
          <h2 class="text-2xl font-bold text-gray-800 mb-4">文本排版工具</h2>

          <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700">字体大小</label>
              <input v-model.number="fontSize" type="number" min="12" max="200"
                     class="w-full h-10 px-3 py-2 border rounded-md" />
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700">文本颜色</label>
              <input v-model="color" type="color" class="w-full h-10 px-1 py-1 border rounded-md" />
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700">字体</label>
              <select class="w-full h-10 px-3 py-2 border rounded-md">
                <option>汇文明朝体</option>
              </select>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700">对齐方式</label>
              <select v-model="align" class="w-full h-10 px-3 py-2 border rounded-md">
                <option value="left">左对齐</option>
                <option value="center">居中</option>
                <option value="right">右对齐</option>
                <option value="justify">两端对齐</option>
              </select>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700">行间距</label>
              <input v-model.number="lineHeight" type="number" min="1" max="3" step="0.1"
                     class="w-full h-10 px-3 py-2 border rounded-md" />
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700">文字方向</label>
              <select v-model="direction" class="w-full h-10 px-3 py-2 border rounded-md">
                <option value="horizontal">横向</option>
                <option value="vertical">纵向</option>
              </select>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700">背景类型</label>
              <select v-model="bgType" class="w-full h-10 px-3 py-2 border rounded-md">
                <option value="solid">纯色</option>
                <option value="gradient">渐变色</option>
                <option value="image">图片</option>
              </select>
            </div>

            <div v-if="bgType==='solid'">
              <label class="block text-sm font-medium text-gray-700">背景颜色</label>
              <input v-model="bgColor" type="color" class="w-full h-10 px-1 py-1 border rounded-md" />
            </div>

            <div v-if="bgType==='image'">
              <label class="block text-sm font-medium text-gray-700">上传背景图</label>
              <input type="file" accept="image/*" @change="onPickBg" class="w-full" />
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700">输出宽度 (px)</label>
              <input v-model.number="outW" type="number" min="100"
                     class="w-full h-10 px-3 py-2 border rounded-md" />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700">输出高度 (px)</label>
              <input v-model.number="outH" type="number" min="100"
                     class="w-full h-10 px-3 py-2 border rounded-md" />
            </div>
          </div>

          <div class="flex flex-wrap gap-4">
            <button @click="downloadPNG"
              class="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">下载图片</button>
            <button @click="resetAll"
              class="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700">重置设置</button>
          </div>

          <textarea v-model="text" rows="5"
            class="w-full p-4 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            style="resize: vertical; min-height: 100px;"></textarea>
        </div>
      </div>
    </div>

    <!-- 右侧预览 -->
    <div class="w-full lg:w-2/3">
      <div class="sticky top-4">
        <div class="bg-white shadow-lg rounded-lg overflow-hidden">
          <div class="p-6">
            <h3 class="text-xl font-bold text-gray-800 mb-4">预览</h3>
            <div class="relative">
              <div ref="previewRef" class="border rounded-lg p-4" :style="styleObj">
                <span>{{ text }}</span>
              </div>
              <div class="absolute bottom-0 right-0 p-1 bg-gray-200 text-xs">
                {{ outW }} x {{ outH }}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* 可放一些小的微调样式 */
</style>
