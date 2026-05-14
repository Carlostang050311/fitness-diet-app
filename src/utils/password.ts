import type { PasswordValidationResult } from '@/types'

export const validatePassword = (password: string): PasswordValidationResult => {
  const requirements = {
    minLength: password.length >= 8,
    hasUppercase: /[A-Z]/.test(password),
    hasLowercase: /[a-z]/.test(password),
    hasNumber: /[0-9]/.test(password),
    hasSpecial: /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)
  }

  const score = Object.values(requirements).filter(Boolean).length

  let strength: 'weak' | 'medium' | 'strong'
  let message: string

  if (score <= 2) {
    strength = 'weak'
    message = '密码强度较弱，建议包含大小写字母、数字和特殊字符'
  } else if (score <= 4) {
    strength = 'medium'
    message = '密码强度中等，可增加特殊字符提升安全性'
  } else {
    strength = 'strong'
    message = '密码强度优秀'
  }

  return {
    strength,
    score,
    requirements,
    message
  }
}

export const getPasswordStrengthColor = (strength: string): string => {
  switch (strength) {
    case 'weak':
      return 'bg-red-500'
    case 'medium':
      return 'bg-yellow-500'
    case 'strong':
      return 'bg-green-500'
    default:
      return 'bg-gray-200'
  }
}

export const isPasswordValid = (password: string): boolean => {
  const result = validatePassword(password)
  return result.score >= 3 && password.length >= 8
}
