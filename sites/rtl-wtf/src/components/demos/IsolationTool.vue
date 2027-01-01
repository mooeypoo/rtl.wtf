<script setup lang="ts">
import { reactive, useId } from 'vue'

const id = useId()
const fields = reactive([
  { text: 'Test string', parens: false, bdi: false },
  { text: 'עברית עם אנגלית (english parenthetical)', parens: true, bdi: false },
  { text: 'ויקידאטא Q12345', parens: false, bdi: true },
])
const wrap = (text: string, parens: boolean) => parens ? `(${text})` : text
const plain = () => fields.map((f, i) => wrap(`field${i + 1}`, f.parens)).join(' ')
const tagged = () => fields.map((f, i) => {
  const tag = f.bdi ? 'bdi' : 'span'
  return `<${tag}>${wrap(`field${i + 1}`, f.parens)}</${tag}>`
}).join(' ')
</script>

<template>
  <div class="tool">
    <!-- The labels aren't isolated, on purpose: the page points at them. -->
    <fieldset v-for="(field, i) in fields" :key="i">
      <legend>Field #{{ i + 1 }}</legend>
      <label class="unseen" :for="`${id}-${i}`">Text of field #{{ i + 1 }}</label>
      <input :id="`${id}-${i}`" v-model="field.text" type="text" autocomplete="off">
      <label class="check"><input v-model="field.parens" type="checkbox"> Wrap with parentheses</label>
      <label class="check"><input v-model="field.bdi" type="checkbox"> Wrap with &lt;bdi&gt;</label>
    </fieldset>
    <h3>Rendering:</h3>
    <div class="result">
      <h4>Plain text</h4>
      <p><code>{{ plain() }}</code></p>
      <p class="shown" data-result="plain"><template v-for="(f, i) in fields" :key="i">{{ i ? ' ' : '' }}<span>{{ wrap(f.text, f.parens) }}</span></template></p>
    </div>
    <div class="result">
      <h4>With html tags</h4>
      <p><code>{{ tagged() }}</code></p>
      <p class="shown" data-result="tags"><template v-for="(f, i) in fields" :key="i">{{ i ? ' ' : '' }}<component :is="f.bdi ? 'bdi' : 'span'">{{ wrap(f.text, f.parens) }}</component></template></p>
    </div>
  </div>
</template>

<style scoped>
.tool { display: grid; gap: 20px; padding: clamp(18px, 3vi, 32px); background: var(--card); }
.tool h3, .tool h4 { margin: 0; color: var(--ink); }
fieldset { display: grid; gap: 4px; padding: 0; border: 0; }
legend { padding: 0 0 6px; color: var(--ink); font-weight: 700; }
input[type="text"] { inline-size: 100%; min-block-size: 52px; padding-inline: 14px; border: 2px solid var(--line-strong); border-radius: 8px; background: #fff; color: #111; }
.check { display: flex; gap: 12px; align-items: center; min-block-size: 44px; font-weight: 400; }
.check input { flex: none; inline-size: 24px; block-size: 24px; margin: 0; accent-color: var(--secondary); }
.result { display: grid; gap: 8px; }
.shown { padding: 14px 16px; background: #fff; color: #111; font-weight: 700; overflow-wrap: anywhere; }
</style>
