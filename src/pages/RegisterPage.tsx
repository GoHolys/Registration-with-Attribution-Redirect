import { useState, type FormEvent } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Loader2, UserPlus } from 'lucide-react';
import { AttributionPanel } from '../components/AttributionPanel';
import { useAuth } from '../features/auth/AuthContext';
import { useToast } from '../features/toast/ToastProvider';
import { registerWithAttribution } from '../features/registration/registrationService';
import {
  hasRegistrationErrors,
  validateRegistration,
  type RegistrationErrors,
  type RegistrationFormValues,
} from '../features/registration/registrationValidation';

const emptyForm: RegistrationFormValues = {
  name: '',
  email: '',
  password: '',
};

export function RegisterPage() {
  const [values, setValues] = useState(emptyForm);
  const [errors, setErrors] = useState<RegistrationErrors>({});
  const { completeRegistration, isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const mutation = useMutation({
    mutationFn: registerWithAttribution,
    onSuccess: (response) => {
      completeRegistration(response.user);
      showToast('Registration complete. Attribution payload sent.', 'success');
      navigate({ pathname: '/account', search: location.search }, { replace: true });
    },
  });

  if (isAuthenticated) {
    return <Navigate to={{ pathname: '/account', search: location.search }} replace />;
  }

  function updateField(field: keyof RegistrationFormValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validateRegistration(values);
    setErrors(nextErrors);

    if (hasRegistrationErrors(nextErrors)) {
      return;
    }

    mutation.mutate({ values });
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
      <section className="rounded-lg border border-stone-200 bg-white p-6 shadow-sm">
        <div className="mb-6 flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
            <UserPlus className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h1 className="text-2xl font-semibold text-stone-950">Create account</h1>
            <p className="text-sm text-stone-600">
              {location.search ? 'Registration opened from a query link' : 'Registration'}
            </p>
          </div>
        </div>

        <form className="grid gap-5" onSubmit={submit} noValidate>
          <Field
            id="name"
            label="Name"
            value={values.name}
            error={errors.name}
            autoComplete="name"
            onChange={(value) => updateField('name', value)}
          />
          <Field
            id="email"
            label="Email"
            type="email"
            value={values.email}
            error={errors.email}
            autoComplete="email"
            onChange={(value) => updateField('email', value)}
          />
          <Field
            id="password"
            label="Password"
            type="password"
            value={values.password}
            error={errors.password}
            autoComplete="new-password"
            onChange={(value) => updateField('password', value)}
          />

          {mutation.error ? (
            <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
              {mutation.error instanceof Error
                ? mutation.error.message
                : 'Registration failed.'}
            </div>
          ) : null}

          <button
            type="submit"
            disabled={mutation.isPending}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-stone-950 px-4 text-sm font-semibold text-white transition hover:bg-stone-800 disabled:cursor-not-allowed disabled:opacity-65"
          >
            {mutation.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <UserPlus className="h-4 w-4" aria-hidden="true" />
            )}
            Create account
          </button>
        </form>
      </section>
      <AttributionPanel />
    </div>
  );
}

function Field({
  id,
  label,
  value,
  error,
  type = 'text',
  autoComplete,
  onChange,
}: {
  id: keyof RegistrationFormValues;
  label: string;
  value: string;
  error?: string;
  type?: string;
  autoComplete: string;
  onChange: (value: string) => void;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-medium text-stone-800">
        {label}
      </label>
      <input
        id={id}
        name={id}
        type={type}
        value={value}
        autoComplete={autoComplete}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        onChange={(event) => onChange(event.currentTarget.value)}
        className="h-11 w-full rounded-md border border-stone-300 bg-white px-3 text-stone-950 transition placeholder:text-stone-400 hover:border-stone-400 focus:border-blue-600"
      />
      {error ? (
        <p id={`${id}-error`} className="mt-2 text-sm text-red-700">
          {error}
        </p>
      ) : null}
    </div>
  );
}
