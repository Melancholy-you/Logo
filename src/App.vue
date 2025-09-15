<script setup>
import { ref, computed } from 'vue'
import * as htmlToImage from 'html-to-image'

const text = ref('在这里输入你的文本…')
const fontSize = ref(35)
const color = ref('#1d7738')
const align = ref('center')
const lineHeight = ref(1.5)
const direction = ref('horizontal') // horizontal | vertical
const bgType = ref('solid') // solid | gradient | image
const bgColor = ref('#ffffff')
const outW = ref(600)
const outH = ref(800)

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
  // 确保字体加载完成，并显式加载目标字体族
  try {
    if (document.fonts?.load) {
      await document.fonts.load('400 16px "HuiWenMincho"')
    }
    if (document.fonts?.ready) {
      await document.fonts.ready
    }
  } catch {}

  // 将字体以 dataURL 形式内联，避免跨源与 Canvas 污染问题
  async function getFontDataUrl() {
    const bases = [
      '',
      (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.BASE_URL) || '',
    ]
    const names = ['HuiWenMincho.ttf', 'Huiwenmincho-improved.ttf']
    const candidates = []
    for (const base of bases) {
      const clean = base?.replace(/\/$/, '') || ''
      for (const n of names) {
        candidates.push(`${clean ? clean + '/' : ''}fonts/${n}`)
        candidates.push(`/fonts/${n}`)
      }
    }

    for (const url of candidates) {
      try {
        const res = await fetch(url, { cache: 'force-cache' })
        if (!res.ok) continue
        const blob = await res.blob()
        const dataUrl = await new Promise((resolve, reject) => {
          const reader = new FileReader()
          reader.onload = () => resolve(reader.result)
          reader.onerror = reject
          reader.readAsDataURL(blob)
        })
        return String(dataUrl)
      } catch {
        /* try next */
      }
    }
    return ''
  }

  const fontDataUrl = await getFontDataUrl()
  const fontEmbedCSS = fontDataUrl
    ? `@font-face{font-family:"HuiWenMincho";src:url("${fontDataUrl}") format("truetype");font-weight:400;font-style:normal;font-display:block;}`
    : undefined

  const dataUrl = await htmlToImage.toPng(node, {
    pixelRatio: 2,
    style: { fontFamily: '"HuiWenMincho", serif' },
    fontEmbedCSS,
    skipFonts: false,
    cacheBust: true,
  })
  try {
    const blob = await (await fetch(dataUrl)).blob()
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = makeFileName()
    a.rel = 'noopener'
    document.body.appendChild(a)
    a.click()
    setTimeout(() => {
      URL.revokeObjectURL(url)
      a.remove()
    }, 0)
  } catch {
    const a = document.createElement('a')
    a.href = dataUrl
    a.download = makeFileName()
    a.rel = 'noopener'
    a.click()
  }
}

function resetAll() {
  text.value = '在这里输入你的文本…'
  fontSize.value = 35
  color.value = '#1d7738'
  align.value = 'center'
  lineHeight.value = 1.5
  direction.value = 'horizontal'
  bgType.value = 'solid'
  bgColor.value = '#ffffff'
  outW.value = 600
  outH.value = 800
  bgImageData.value = ''
}

function makeFileName() {
  const now = new Date()
  const y = String(now.getFullYear())
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  const dateStr = `${y}${m}${d}` // 纯数字日期，便于按名称排序

  let t = (text.value || '').replace(/[\n\r]+/g, ' ').trim()
  // 移除非法字符并规范为连字符连接
  t = t.replace(/[\\\/:*?"<>|]/g, '') // Windows 不允许的字符
       .replace(/\s+/g, '-')            // 空白转为连字符
       .replace(/-+/g, '-')              // 合并重复连字符
       .replace(/^-+|-+$/g, '')          // 去除首尾连字符

  if (t.length > 20) t = t.slice(0, 20)
  if (!t) t = '图片'
  return `${dateStr}-${t}.png`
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
