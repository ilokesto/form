<script setup lang="ts">
import { useForm } from '@ilokesto/form/vue';
import { form, emailSchema, passwordSchema } from './main';

const { useRegister, useFormState, handleSubmit } = useForm(form);
const email = useRegister({ name: 'email', schema: emailSchema });
const password = useRegister({ name: 'password', type: 'password', schema: passwordSchema });
const state = useFormState();

const onSubmit = handleSubmit(() => undefined);
</script>

<template>
  <main class="page-shell">
    <section class="example-card" aria-labelledby="example-title">
      <p class="eyebrow">Vue 3 + Vite + TypeScript</p>
      <h1 id="example-title">Login form example</h1>
      <p class="description">
        Try sample credentials. Each field validates when you leave it or submit.
      </p>

      <form class="form-grid" @submit="onSubmit">
        <label>
          Email
          <input v-bind="email" autocomplete="username" placeholder="ada@example.com" />
        </label>

        <label>
          Password
          <input v-bind="password" autocomplete="current-password" placeholder="At least 6 characters" />
        </label>

        <p role="status">{{ Object.values(state.errors).flat().map(error => error.message).join('. ') }}</p>
        <button type="submit" :disabled="state.isSubmitting">
          Log in
        </button>
      </form>

      <p role="status">{{ state.isSubmitSuccessful ? 'Demo submission successful.' : '' }}</p>
    </section>
  </main>
</template>

<style>
:root {
  color: #172033;
  background: #f4f7fb;
  font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
}

* { box-sizing: border-box; }
body { margin: 0; }
button, input { font: inherit; }

.page-shell {
  display: grid;
  min-height: 100vh;
  place-items: center;
  padding: 32px;
}

.example-card {
  width: min(100%, 560px);
  padding: 32px;
  border: 1px solid #dce4f0;
  border-radius: 24px;
  background: #ffffff;
  box-shadow: 0 24px 70px rgb(23 32 51 / 12%);
}

.eyebrow {
  margin: 0 0 8px;
  color: #54617a;
  font-size: 0.78rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

h1 { margin: 0; font-size: clamp(2rem, 7vw, 3rem); line-height: 1; }

.description {
  margin: 16px 0 28px;
  color: #54617a;
  line-height: 1.6;
}

.form-grid { display: grid; gap: 16px; }

label {
  display: grid;
  gap: 8px;
  color: #2b3448;
  font-weight: 700;
}

input {
  width: 100%;
  border: 1px solid #c9d4e5;
  border-radius: 12px;
  padding: 12px 14px;
  color: #172033;
  background: #f9fbff;
}

input:focus-visible {
  border-color: #4f7cff;
  outline: 3px solid rgb(79 124 255 / 20%);
}

button {
  border: 0;
  border-radius: 12px;
  padding: 12px 16px;
  color: #ffffff;
  background: #345cf6;
  font-weight: 800;
  cursor: pointer;
}

button:disabled {
  background: #aab4c8;
  cursor: not-allowed;
}

[role="status"]:empty {
  display: none;
}
</style>
