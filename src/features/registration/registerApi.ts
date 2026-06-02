import type { AttributionParams } from '../../lib/attribution.ts';
import type { AuthUser } from '../auth/AuthContext';
import type { RegistrationFormValues } from './registrationValidation.ts';

export interface RegisterRequest extends RegistrationFormValues {
  attribution: AttributionParams;
}

export interface RegisterResponse {
  user: AuthUser;
  receivedAttribution: AttributionParams;
}

export async function postRegister(payload: RegisterRequest): Promise<RegisterResponse> {
  await new Promise((resolve) => window.setTimeout(resolve, 350));

  if (payload.email.toLowerCase().endsWith('@fail.test')) {
    throw new Error('Registration is unavailable for this email domain.');
  }

  return {
    user: {
      id: crypto.randomUUID(),
      name: payload.name.trim(),
      email: payload.email.trim().toLowerCase(),
    },
    receivedAttribution: payload.attribution,
  };
}
