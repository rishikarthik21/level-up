import { apiRequest } from './client'
import type {
  AuthResponse,
  AuthUser,
  LoginPayload,
  RegisterPayload,
} from './types'

export function registerAccount(payload: RegisterPayload): Promise<AuthResponse> {
  return apiRequest<AuthResponse>('/accounts/register/', {
    method: 'POST',
    body: payload,
    skipAuth: true,
    skipUnauthorizedHandler: true,
  })
}

export function loginAccount(payload: LoginPayload): Promise<AuthResponse> {
  return apiRequest<AuthResponse>('/accounts/login/', {
    method: 'POST',
    body: payload,
    skipAuth: true,
    skipUnauthorizedHandler: true,
  })
}

export function logoutAccount(): Promise<void> {
  return apiRequest<void>('/accounts/logout/', {
    method: 'POST',
    skipUnauthorizedHandler: true,
  })
}

export function fetchCurrentUser(signal?: AbortSignal): Promise<AuthUser> {
  return apiRequest<AuthUser>('/accounts/me/', {
    method: 'GET',
    signal,
  })
}
