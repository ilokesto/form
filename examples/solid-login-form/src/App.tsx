import { CreateForm } from '@ilokesto/form';
import type { Form, StandardSchemaV1 } from '@ilokesto/form';
import { useForm } from '@ilokesto/form/solid';
import './styles.css';

type LoginValues = {
  email: string;
  password: string;
};

const emailSchema = {
  '~standard': {
    version: 1,
    vendor: 'example',
    validate(value: unknown) {
      if (typeof value !== 'string' || value.trim() === '') {
        return { issues: [{ message: 'Email is required', path: [] }] };
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        return { issues: [{ message: 'Enter a valid email address', path: [] }] };
      }
      return { value };
    },
  },
} satisfies StandardSchemaV1<unknown, string>;

const passwordSchema = {
  '~standard': {
    version: 1,
    vendor: 'example',
    validate(value: unknown) {
      if (typeof value !== 'string' || value.length === 0) {
        return { issues: [{ message: 'Password is required', path: [] }] };
      }
      if (value.length < 6) {
        return { issues: [{ message: 'Password must be at least 6 characters', path: [] }] };
      }
      return { value };
    },
  },
} satisfies StandardSchemaV1<unknown, string>;

const toInputValue = (value: unknown): string | number | string[] | undefined => {
  if (typeof value === 'string' || typeof value === 'number') return value;
  return Array.isArray(value) ? value.map(String) : undefined;
};

const form: Form<LoginValues> = new CreateForm({
  defaultValues: { email: '', password: '' },
  validateOn: ['blur', 'submit'],
});

export default function App() {
  const { useRegister, useFormState, handleSubmit } = useForm(form);
  const [email, password] = useRegister([
    { name: 'email', schema: emailSchema },
    { name: 'password', type: 'password', schema: passwordSchema },
  ]);
  const state = useFormState();

  const onSubmit = handleSubmit(() => undefined);

  return (
    <main class="page-shell">
      <section class="example-card" aria-labelledby="example-title">
        <p class="eyebrow">Solid + Vite + TypeScript</p>
        <h1 id="example-title">Login form example</h1>
        <p class="description">
          Try sample credentials. Each field validates when you leave it or submit.
        </p>

        <form class="form-grid" onSubmit={onSubmit}>
          <label>
            Email
            <input {...email} autocomplete="username" value={toInputValue(email.value)} placeholder="ada@example.com" />
          </label>

          <label>
            Password
            <input {...password} autocomplete="current-password" value={toInputValue(password.value)} placeholder="At least 6 characters" />
          </label>

          <p role="status">{Object.values(state.errors).flat().map(error => error.message).join('. ')}</p>
          <button type="submit" disabled={state.isSubmitting}>
            Log in
          </button>
        </form>

        <p role="status">{state.isSubmitSuccessful && 'Demo submission successful.'}</p>
      </section>
    </main>
  );
}
