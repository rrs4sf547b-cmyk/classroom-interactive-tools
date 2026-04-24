<script setup>
import { computed, onBeforeUnmount, ref } from 'vue'

const studentsText = ref('小明\n小華\n小美\n小強\n小安\n小晴')
const groupCount = ref(3)
const groups = ref([])

const teams = ref([
  { id: 1, name: '第一組', score: 0 },
  { id: 2, name: '第二組', score: 0 },
  { id: 3, name: '第三組', score: 0 },
  { id: 4, name: '第四組', score: 0 },
])

const timerMinutes = ref(5)
const remainingSeconds = ref(5 * 60)
const timerRunning = ref(false)
let timerId = null

const quizQuestion = ref('')
const quizOptions = ref('')
const quizAnswer = ref('')
const questions = ref([])
const selectedAnswers = ref({})
const quizSubmitted = ref(false)

function seededShuffle(items) {
  return [...items]
    .map((item) => ({ item, sort: Math.random() }))
    .sort((a, b) => a.sort - b.sort)
    .map(({ item }) => item)
}

function drawGroups() {
  const students = studentsText.value
    .split('\n')
    .map((student) => student.trim())
    .filter(Boolean)
  const count = Math.max(1, Math.min(Number(groupCount.value) || 1, students.length || 1))
  const nextGroups = Array.from({ length: count }, (_, index) => ({
    name: `第 ${index + 1} 組`,
    members: [],
  }))

  seededShuffle(students).forEach((student, index) => {
    nextGroups[index % count].members.push(student)
  })

  groups.value = nextGroups
}

function adjustScore(teamId, delta) {
  const team = teams.value.find((item) => item.id === teamId)
  if (team) team.score = Math.max(0, team.score + delta)
}

function resetScores() {
  teams.value.forEach((team) => {
    team.score = 0
  })
}

function setTimer() {
  remainingSeconds.value = Math.max(1, Number(timerMinutes.value) || 1) * 60
}

function startTimer() {
  if (timerRunning.value) return
  timerRunning.value = true
  timerId = window.setInterval(() => {
    remainingSeconds.value -= 1
    if (remainingSeconds.value <= 0) {
      stopTimer()
      remainingSeconds.value = 0
    }
  }, 1000)
}

function stopTimer() {
  timerRunning.value = false
  if (timerId) window.clearInterval(timerId)
  timerId = null
}

function resetTimer() {
  stopTimer()
  setTimer()
}

const timerLabel = computed(() => {
  const minutes = Math.floor(remainingSeconds.value / 60)
  const seconds = remainingSeconds.value % 60
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
})

function addQuestion() {
  const prompt = quizQuestion.value.trim()
  const options = quizOptions.value
    .split('\n')
    .map((option) => option.trim())
    .filter(Boolean)
  const answer = quizAnswer.value.trim()

  if (!prompt || options.length < 2 || !answer) return

  questions.value.push({ prompt, options, answer })
  quizQuestion.value = ''
  quizOptions.value = ''
  quizAnswer.value = ''
  quizSubmitted.value = false
}

const quizScore = computed(() =>
  questions.value.reduce((score, question, index) => {
    return score + (selectedAnswers.value[index] === question.answer ? 1 : 0)
  }, 0),
)

function submitQuiz() {
  quizSubmitted.value = true
}

onBeforeUnmount(() => stopTimer())

drawGroups()
</script>

<template>
  <main class="app-shell">
    <section class="hero-panel">
      <p class="eyebrow">Teacher Interaction Studio</p>
      <h1>互動教學工具箱</h1>
      <p>
        幫助教師在課堂中快速完成分組、競賽加分、報告控時與即時測驗，讓活動節奏更清楚、學生參與更集中。
      </p>
      <div class="hero-actions">
        <a href="#grouping">開始分組</a>
        <a href="#quiz" class="secondary">建立測驗</a>
      </div>
    </section>

    <section id="grouping" class="tool-card wide">
      <div class="card-heading">
        <span>01</span>
        <div>
          <h2>學生分組抽籤</h2>
          <p>貼上學生名單，設定組數，一鍵隨機平均分配。</p>
        </div>
      </div>
      <div class="split-layout">
        <div class="control-panel">
          <label>
            學生名單（每行一位）
            <textarea data-testid="students-input" v-model="studentsText" rows="8" />
          </label>
          <label>
            組數
            <input data-testid="group-count" v-model.number="groupCount" type="number" min="1" />
          </label>
          <button data-testid="draw-groups" @click="drawGroups">重新抽籤分組</button>
        </div>
        <div class="groups-grid">
          <article v-for="group in groups" :key="group.name" class="mini-card" data-testid="group-card">
            <h3>{{ group.name }}</h3>
            <ul>
              <li v-for="member in group.members" :key="member">{{ member }}</li>
            </ul>
          </article>
        </div>
      </div>
    </section>

    <section class="tool-card">
      <div class="card-heading">
        <span>02</span>
        <div>
          <h2>小組競賽積分</h2>
          <p>即時計分、扣分與歸零，適合搶答、討論任務與闖關活動。</p>
        </div>
      </div>
      <div class="scoreboard">
        <article v-for="team in teams" :key="team.id" class="score-card">
          <h3>{{ team.name }}</h3>
          <strong :data-testid="`score-value-${team.id}`">{{ team.score }}</strong>
          <div>
            <button :data-testid="`score-minus-${team.id}`" @click="adjustScore(team.id, -1)">-1</button>
            <button :data-testid="`score-plus-${team.id}`" @click="adjustScore(team.id, 1)">+1</button>
          </div>
        </article>
      </div>
      <button class="ghost" @click="resetScores">積分歸零</button>
    </section>

    <section class="tool-card timer-card">
      <div class="card-heading">
        <span>03</span>
        <div>
          <h2>報告計時管理</h2>
          <p>設定每組報告時間，投影時清楚顯示倒數狀態。</p>
        </div>
      </div>
      <div class="timer-display">{{ timerLabel }}</div>
      <label>
        分鐘
        <input v-model.number="timerMinutes" type="number" min="1" @change="setTimer" />
      </label>
      <div class="timer-actions">
        <button @click="startTimer">開始</button>
        <button @click="stopTimer">暫停</button>
        <button class="ghost" @click="resetTimer">重設</button>
      </div>
    </section>

    <section id="quiz" class="tool-card wide">
      <div class="card-heading">
        <span>04</span>
        <div>
          <h2>即時數位測驗卷</h2>
          <p>快速建立選擇題，學生回答後立即顯示得分，適合課堂 exit ticket。</p>
        </div>
      </div>
      <div class="split-layout">
        <div class="control-panel">
          <label>
            題目
            <input data-testid="quiz-question" v-model="quizQuestion" placeholder="例如：水的化學式是？" />
          </label>
          <label>
            選項（每行一個）
            <textarea data-testid="quiz-options" v-model="quizOptions" rows="5" placeholder="H2O&#10;CO2&#10;O2" />
          </label>
          <label>
            正確答案
            <input data-testid="quiz-answer" v-model="quizAnswer" placeholder="請輸入與選項完全相同的答案" />
          </label>
          <button data-testid="add-question" @click="addQuestion">新增題目</button>
        </div>
        <div class="quiz-preview">
          <article v-for="(question, index) in questions" :key="question.prompt" class="question-card">
            <h3>{{ index + 1 }}. {{ question.prompt }}</h3>
            <label v-for="option in question.options" :key="option" class="option-row">
              <input
                v-model="selectedAnswers[index]"
                type="radio"
                :name="`question-${index}`"
                :value="option"
                :data-testid="`answer-${index}-${option}`"
              />
              {{ option }}
            </label>
          </article>
          <button data-testid="submit-quiz" @click="submitQuiz">送出測驗</button>
          <p v-if="quizSubmitted" class="score-result">得分：{{ quizScore }} / {{ questions.length }}</p>
        </div>
      </div>
    </section>
  </main>
</template>
