

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { ApiError, loginWithPin } from '@/services/api'

const router = useRouter()
const PIN_LENGTH = 4

const pin = ref('')
const loading = ref(false)
const errorMessage = ref('')
const errorType = ref<'incorrect' | 'blocked' | 'general'>('general')


function addDigit(digit: string) {
  if (loading.value || pin.value.length >= PIN_LENGTH) return

  pin.value += digit
  errorMessage.value = ''
}

function removeDigit() {
  if (loading.value) return

  pin.value = pin.value.slice(0, -1)
  errorMessage.value = ''
}

function clearPin() {
  if (loading.value) return

  pin.value = ''
  errorMessage.value = ''
}

function handleInput(event: Event) {
  const target = event.target as HTMLInputElement

  pin.value = target.value.replace(/\D/g, '').slice(0, PIN_LENGTH)
  errorMessage.value = ''
}

async function handleLogin() {
  if (pin.value.length !== PIN_LENGTH || loading.value) return

  loading.value = true
  errorMessage.value = ''

  try {
    await loginWithPin(pin.value)
    pin.value = ''
    await router.replace('/')
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Something went wrong.'
    const status = error instanceof ApiError ? error.status : undefined

    if (status === 429 || message.toLowerCase().includes('too many attempts')) {
      errorType.value = 'blocked'
      errorMessage.value =
        'Too many incorrect attempts. Please wait 5 minutes.'
    } else if (status === 401 || message.toLowerCase().includes('incorrect pin')) {
      errorType.value = 'incorrect'
      errorMessage.value = 'Incorrect PIN. Please try again.'
    } else if (status !== undefined && status >= 500) {
      errorType.value = 'general'
      errorMessage.value =
        "We couldn't check your PIN right now. Please try again shortly."
    } else if (message.toLowerCase().includes('failed to fetch')) {
      errorType.value = 'general'
      errorMessage.value =
        "Couldn't connect to the pantry. Check your internet connection and try again."
    } else {
      errorType.value = 'general'
      errorMessage.value = message
    }

    pin.value = ''
  } finally {
    loading.value = false
  }
}
</script>


<template>
  <main class="login-page">
    <div class="ambient ambient-one"></div>
    <div class="ambient ambient-two"></div>

    <section class="login-card">
      <div class="brand">
        <div class="brand-icon">
          <span>🌿</span>
        </div>

        <p class="brand-caption">A LITTLE MORE ORGANISATION</p>
        <h1>Amma's Pantry</h1>
        <p class="subtitle">A happier, more organised kitchen.</p>
      </div>

      <div class="divider"></div>

      <div class="login-content">
        <div class="welcome-icon">🏡</div>

        <h2>Welcome back, Amma!</h2>
        <p class="instruction">Enter your 4-digit PIN to open your pantry.</p>


<div class="pin-input-wrapper">
<input
  :value="pin"
  @input="handleInput"
  type="password"
  inputmode="numeric"
  maxlength="4"
  autocomplete="off"
  placeholder="Enter 4-digit PIN"
  class="pin-input"
  :disabled="loading"
/>
</div>

<div class="pin-display">
  <span
    v-for="index in PIN_LENGTH"
    :key="index"
    class="pin-dot"
    :class="{ filled: pin.length >= index }"
  />
</div>

        <div
          v-if="errorMessage"
          class="feedback"
          :class="errorType"
          role="alert"
          aria-live="polite"
        >
          <span class="feedback-icon">
            {{ errorType === 'blocked' ? '⏳' : '⚠️' }}
          </span>
          <span>{{ errorMessage }}</span>
        </div>

        <div v-else-if="loading" class="loading-message">
          <span class="spinner"></span>
          Checking your PIN...
        </div>

        <div class="keypad">
          <button
            v-for="digit in ['1','2','3','4','5','6','7','8','9']"
            :key="digit"
            type="button"
            class="key"
            :disabled="loading"
            @click="addDigit(digit)"
          >
            {{ digit }}
          </button>

          <button
            type="button"
            class="key secondary-key"
            :disabled="loading || pin.length === 0"
            @click="clearPin"
            aria-label="Clear PIN"
          >
            C
          </button>

          <button
            type="button"
            class="key"
            :disabled="loading"
            @click="addDigit('0')"
          >
            0
          </button>

          <button
            type="button"
            class="key secondary-key"
            :disabled="loading || pin.length === 0"
            @click="removeDigit"
            aria-label="Delete last digit"
          >
            ⌫
          </button>
        </div>

        <button
          type="button"
          class="unlock-button"
          :disabled="loading || pin.length !== PIN_LENGTH"
          @click="handleLogin"
        >
          <span v-if="loading" class="spinner light"></span>
          <span>{{ loading ? 'Verifying...' : 'Unlock my pantry' }}</span>
          <span v-if="!loading">→</span>
        </button>
      </div>

      <div class="card-footer">
        <span>🥬</span>
        <p>Made with love, for a happier home.</p>
        <span>❤️</span>
      </div>
    </section>
  </main>
</template>

<style scoped>
.login-page {
  min-height: 100vh;
  min-height: 100dvh;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  padding: 24px 16px;
  background:
    radial-gradient(circle at 10% 10%, #e6eadb 0, transparent 35%),
    radial-gradient(circle at 90% 90%, #f3e8d9 0, transparent 35%),
    #f7f5ed;
}

.ambient {
  position: absolute;
  width: 260px;
  height: 260px;
  border-radius: 50%;
  filter: blur(70px);
  opacity: 0.35;
  pointer-events: none;
}

.ambient-one {
  top: -100px;
  right: -70px;
  background: #b7c8a5;
}

.ambient-two {
  bottom: -120px;
  left: -70px;
  background: #e8c9a7;
}

.login-card {
  position: relative;
  z-index: 1;
  width: 100%;
  max-width: 430px;
  padding: 32px 30px 22px;
  background: rgba(255, 254, 250, 0.96);
  border: 1px solid #e9e8dc;
  border-radius: 26px;
  box-shadow: 0 20px 65px rgba(59, 74, 48, 0.11);
}

.brand {
  text-align: center;
}

.brand-icon {
  display: flex;
  width: 62px;
  height: 62px;
  align-items: center;
  justify-content: center;
  margin: 0 auto 14px;
  border-radius: 20px;
  background: #edf1e5;
  font-size: 32px;
}

.brand-caption {
  color: #84916e;
  font-size: 9px;
  font-weight: 800;
  letter-spacing: 2px;
}

h1 {
  margin: 8px 0;
  color: #354b35;
  font-family: Georgia, serif;
  font-size: 30px;
}

.subtitle {
  margin: 0;
  color: #929183;
  font-size: 13px;
}

.divider {
  height: 1px;
  margin: 25px 0;
  background: #eeeee5;
}

.login-content {
  text-align: center;
}

.welcome-icon {
  font-size: 27px;
  margin-bottom: 8px;
}

h2 {
  margin: 0;
  color: #40523c;
  font-family: Georgia, serif;
  font-size: 22px;
}

.instruction {
  margin: 8px 0 22px;
  color: #929183;
  font-size: 12px;
}

.pin-display {
  display: flex;
  justify-content: center;
  gap: 15px;
  margin: 24px 0 20px;
}

.pin-dot {
  width: 13px;
  height: 13px;
  border: 1.5px solid #b7c0a9;
  border-radius: 50%;
  background: transparent;
  transition: background 0.15s ease, transform 0.15s ease;
}

.pin-dot.filled {
  background: #6c825b;
  border-color: #6c825b;
  transform: scale(1.12);
}

.pin-error .pin-dot {
  border-color: #d37b70;
}

.feedback {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 11px 12px;
  margin: 0 0 16px;
  border-radius: 10px;
  font-size: 12px;
  line-height: 1.5;
}

.feedback.incorrect {
  color: #a9433c;
  background: #fff0ed;
  border: 1px solid #f3d4cf;
}

.feedback.blocked {
  color: #8b5b19;
  background: #fff5df;
  border: 1px solid #f1dfb6;
}

.feedback.general {
  color: #765c39;
  background: #f8f1e5;
  border: 1px solid #eadcc5;
}

.feedback-icon {
  flex-shrink: 0;
}

.loading-message {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 9px;
  margin-bottom: 16px;
  color: #718264;
  font-size: 12px;
}

.keypad {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 11px;
  max-width: 290px;
  margin: 0 auto;
}

.key {
  height: 52px;
  border: 1px solid #e7e9df;
  border-radius: 13px;
  background: #f7f8f2;
  color: #43543c;
  font-size: 19px;
  font-weight: 600;
  cursor: pointer;
  transition: transform 0.12s ease, background 0.12s ease;
}

.key:hover:not(:disabled) {
  background: #eaf0e3;
  transform: translateY(-2px);
}

.key:active:not(:disabled) {
  transform: scale(0.96);
}

.key:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.secondary-key {
  background: #edf0e7;
  font-size: 16px;
}

.unlock-button {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 10px;
  width: 100%;
  margin-top: 20px;
  padding: 15px;
  border: none;
  border-radius: 13px;
  background: #627b53;
  color: white;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
  transition: background 0.15s ease;
}

.unlock-button:hover:not(:disabled) {
  background: #4e6741;
}

.unlock-button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.spinner {
  width: 15px;
  height: 15px;
  border: 2px solid #dce5d3;
  border-top-color: #657b55;
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
}

.spinner.light {
  border-color: rgba(255,255,255,0.4);
  border-top-color: white;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.card-footer {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  margin-top: 27px;
  color: #a09f91;
  font-size: 10px;
}

.card-footer p {
  margin: 0;
}

@media (max-width: 420px) {
  .login-card {
    padding: 27px 20px 20px;
  }

  .key {
    height: 49px;
  }
}

.pin-input-wrapper {
  width: 100%;
  max-width: 290px;
  margin: 0 auto;
}

.pin-input {
  width: 100%;
  box-sizing: border-box;
  padding: 14px;
  text-align: center;
  font-size: 18px;
  letter-spacing: 5px;
  color: #40523c;
  background: #f7f8f2;
  border: 1.5px solid #dce3d3;
  border-radius: 12px;
  outline: none;
}

.pin-input:focus {
  border-color: #718b60;
  box-shadow: 0 0 0 3px rgba(113, 139, 96, 0.12);
}

.pin-input::placeholder {
  font-size: 13px;
  letter-spacing: 1px;
  color: #a0a494;
}

.pin-input:disabled {
  opacity: 0.6;
}

</style>
