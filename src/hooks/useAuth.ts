import { useCallback, useEffect, useRef, useState } from 'react'
import {
  fetchCurrentUser,
  loginAccount,
  logoutAccount,
  registerAccount,
} from '../api/authApi'
import {
  ApiError,
  clearStoredAuthToken,
  getStoredAuthToken,
  setStoredAuthToken,
  setUnauthorizedListener,
} from '../api/client'
import type {
  ApiFieldErrors,
  AuthUser,
  LoginPayload,
  RegisterPayload,
} from '../api/types'

export function useAuth() {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [isVerifying, setIsVerifying] = useState<boolean>(() =>
    Boolean(getStoredAuthToken()),
  )
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isLoggingOut, setIsLoggingOut] = useState(false)
  const [authError, setAuthError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<ApiFieldErrors>({})

  const sessionVersionRef = useRef(0)
  const verifyAbortRef = useRef<AbortController | null>(null)

  const clearErrors = useCallback(() => {
    setAuthError(null)
    setFieldErrors({})
  }, [])

  useEffect(() => {
    return setUnauthorizedListener(() => {
      sessionVersionRef.current += 1
      verifyAbortRef.current?.abort()
      clearStoredAuthToken()
      setUser(null)
      setIsVerifying(false)
      setAuthError('Your session expired. Please sign in again.')
      setFieldErrors({})
    })
  }, [])

  useEffect(() => {
    const token = getStoredAuthToken()
    if (!token) {
      return
    }

    const controller = new AbortController()
    verifyAbortRef.current = controller
    const startedVersion = sessionVersionRef.current

    fetchCurrentUser(controller.signal)
      .then((currentUser) => {
        if (
          controller.signal.aborted ||
          sessionVersionRef.current !== startedVersion
        ) {
          return
        }
        setUser(currentUser)
        setAuthError(null)
        setFieldErrors({})
      })
      .catch((error: unknown) => {
        if (
          controller.signal.aborted ||
          sessionVersionRef.current !== startedVersion
        ) {
          return
        }
        if (error instanceof DOMException && error.name === 'AbortError') {
          return
        }
        if (error instanceof ApiError) {
          if (error.status === 401) {
            clearStoredAuthToken()
            setUser(null)
            setAuthError('Your session expired. Please sign in again.')
          } else {
            setUser(null)
            setAuthError(error.message)
          }
        } else {
          setUser(null)
          setAuthError('Unable to verify your session. Please sign in.')
        }
      })
      .finally(() => {
        if (
          !controller.signal.aborted &&
          sessionVersionRef.current === startedVersion
        ) {
          setIsVerifying(false)
        }
      })

    return () => {
      controller.abort()
    }
  }, [])

  const login = useCallback(async (payload: LoginPayload): Promise<boolean> => {
    sessionVersionRef.current += 1
    verifyAbortRef.current?.abort()
    setIsVerifying(false)
    setIsSubmitting(true)
    setAuthError(null)
    setFieldErrors({})

    try {
      const response = await loginAccount(payload)
      setStoredAuthToken(response.token)
      setUser(response.user)
      return true
    } catch (error: unknown) {
      if (error instanceof ApiError) {
        setAuthError(error.message)
        setFieldErrors(error.fieldErrors)
      } else {
        setAuthError('Unable to sign in. Please try again.')
      }
      return false
    } finally {
      setIsSubmitting(false)
    }
  }, [])

  const register = useCallback(
    async (payload: RegisterPayload): Promise<boolean> => {
      sessionVersionRef.current += 1
      verifyAbortRef.current?.abort()
      setIsVerifying(false)
      setIsSubmitting(true)
      setAuthError(null)
      setFieldErrors({})

      try {
        const response = await registerAccount(payload)
        setStoredAuthToken(response.token)
        setUser(response.user)
        return true
      } catch (error: unknown) {
        if (error instanceof ApiError) {
          setAuthError(error.message)
          setFieldErrors(error.fieldErrors)
        } else {
          setAuthError('Unable to create account. Please try again.')
        }
        return false
      } finally {
        setIsSubmitting(false)
      }
    },
    [],
  )

  const logout = useCallback(async (): Promise<void> => {
    sessionVersionRef.current += 1
    verifyAbortRef.current?.abort()
    setIsLoggingOut(true)

    try {
      if (getStoredAuthToken()) {
        await logoutAccount()
      }
    } catch {
      // Clear local auth state even if server token was already invalidated.
    } finally {
      clearStoredAuthToken()
      setUser(null)
      setAuthError(null)
      setFieldErrors({})
      setIsLoggingOut(false)
    }
  }, [])

  return {
    user,
    isVerifying,
    isSubmitting,
    isLoggingOut,
    authError,
    fieldErrors,
    login,
    register,
    logout,
    clearErrors,
  }
}
