import {
  clearAttribution,
  readStoredAttribution,
  type AttributionParams,
} from '../../lib/attribution.ts';
import type { KeyValueStorage } from '../../lib/storage.ts';
import {
  postRegister,
  type RegisterRequest,
  type RegisterResponse,
} from './registerApi.ts';
import type { RegistrationFormValues } from './registrationValidation.ts';

type PostRegister = (payload: RegisterRequest) => Promise<RegisterResponse>;

export async function registerWithAttribution({
  values,
  storage = window.localStorage,
  post = postRegister,
}: {
  values: RegistrationFormValues;
  storage?: KeyValueStorage;
  post?: PostRegister;
}) {
  const attribution = readStoredAttribution(storage)?.params ?? {};
  const payload = buildRegisterPayload(values, attribution);
  const response = await post(payload);
  clearAttribution(storage);
  return response;
}

export function buildRegisterPayload(
  values: RegistrationFormValues,
  attribution: AttributionParams,
): RegisterRequest {
  return {
    name: values.name.trim(),
    email: values.email.trim().toLowerCase(),
    password: values.password,
    attribution,
  };
}
