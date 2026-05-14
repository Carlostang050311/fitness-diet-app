import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { Dumbbell, Eye, EyeOff, Camera, Check, X } from 'lucide-react'
import { useAuthStore } from '@/stores/authStore'
import { validatePassword, isPasswordValid } from '@/utils/password'
import { soundManager } from '@/utils/sound'
import type { PasswordValidationResult } from '@/types'

export default function LoginPage() {
  const navigate = useNavigate()
  const { login, register, isLoading, error, clearError } = useAuthStore()
  const [isRegister, setIsRegister] = useState(false)
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [avatar, setAvatar] = useState<string>('')
  const [passwordValidation, setPasswordValidation] = useState<PasswordValidationResult | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handlePasswordChange = (value: string) => {
    setPassword(value)
    if (isRegister && value) {
      setPasswordValidation(validatePassword(value))
    } else {
      setPasswordValidation(null)
    }
  }

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        setAvatar(reader.result as string)
        soundManager.playSuccess()
      }
      reader.readAsDataURL(file)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    clearError()

    if (!username.trim() || !password.trim()) {
      soundManager.playError()
      return
    }

    if (isRegister) {
      if (!isPasswordValid(password)) {
        soundManager.playError()
        return
      }
      if (password !== confirmPassword) {
        soundManager.playError()
        return
      }
      const success = await register(username.trim(), password)
      if (success) {
        soundManager.playSuccess()
        navigate('/')
      } else {
        soundManager.playError()
      }
    } else {
      const success = await login(username.trim(), password)
      if (success) {
        soundManager.playSuccess()
        navigate('/')
      } else {
        soundManager.playError()
      }
    }
  }

  const toggleMode = () => {
    soundManager.playToggle()
    setIsRegister(!isRegister)
    clearError()
    setPassword('')
    setConfirmPassword('')
    setPasswordValidation(null)
    setAvatar('')
  }

  return (
    <div className="min-h-screen bg-neutral-900 flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-white rounded-2xl shadow-xl mb-4 bounce-click">
            <Dumbbell size={32} className="text-neutral-900" />
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">练了吗</h1>
          <p className="text-neutral-400 mt-1 text-sm">记录每一次进步</p>
        </div>

        <div className="bg-white rounded-3xl shadow-2xl p-6">
          <h2 className="text-lg font-bold text-neutral-900 mb-6">
            {isRegister ? '创建账号' : '欢迎回来'}
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            {isRegister && (
              <div className="flex justify-center mb-4">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="relative w-20 h-20 rounded-full bg-neutral-100 flex items-center justify-center overflow-hidden border-2 border-dashed border-neutral-300 hover:border-neutral-900 transition-colors bounce-click"
                >
                  {avatar ? (
                    <img src={avatar} alt="Avatar" className="w-full h-full object-cover" />
                  ) : (
                    <Camera size={24} className="text-neutral-400" />
                  )}
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarUpload}
                    className="hidden"
                  />
                </button>
              </div>
            )}

            <div>
              <input
                type="text"
                placeholder="用户名"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="input-field"
              />
            </div>

            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="密码"
                value={password}
                onChange={(e) => handlePasswordChange(e.target.value)}
                className="input-field pr-10"
              />
              <button
                type="button"
                onClick={() => {
                  setShowPassword(!showPassword)
                  soundManager.playToggle()
                }}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600 transition-colors"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            {isRegister && passwordValidation && (
              <div className="space-y-2 bg-neutral-50 rounded-xl p-3">
                <div className="flex items-center gap-2">
                  <div className="flex-1 h-1.5 bg-neutral-200 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        passwordValidation.strength === 'weak' ? 'bg-red-500 w-1/3' :
                        passwordValidation.strength === 'medium' ? 'bg-yellow-500 w-2/3' :
                        'bg-green-500 w-full'
                      }`}
                    />
                  </div>
                  <span className={`text-xs font-medium ${
                    passwordValidation.strength === 'weak' ? 'text-red-500' :
                    passwordValidation.strength === 'medium' ? 'text-yellow-600' :
                    'text-green-600'
                  }`}>
                    {passwordValidation.strength === 'weak' ? '弱' :
                     passwordValidation.strength === 'medium' ? '中' : '强'}
                  </span>
                </div>
                <div className="space-y-1">
                  {Object.entries(passwordValidation.requirements).map(([key, met]) => (
                    <div key={key} className="flex items-center gap-1.5">
                      {met ? (
                        <Check size={12} className="text-green-500" />
                      ) : (
                        <X size={12} className="text-neutral-300" />
                      )}
                      <span className={`text-xs ${met ? 'text-neutral-600' : 'text-neutral-400'}`}>
                        {key === 'minLength' && '至少8个字符'}
                        {key === 'hasUppercase' && '包含大写字母'}
                        {key === 'hasLowercase' && '包含小写字母'}
                        {key === 'hasNumber' && '包含数字'}
                        {key === 'hasSpecial' && '包含特殊字符'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {isRegister && (
              <div>
                <input
                  type="password"
                  placeholder="确认密码"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="input-field"
                />
                {confirmPassword && password !== confirmPassword && (
                  <p className="text-xs text-red-500 mt-1">密码不一致</p>
                )}
              </div>
            )}

            {error && (
              <p className="text-sm text-red-500 bg-red-50 px-3 py-2 rounded-xl animate-shake">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full btn-primary py-3.5 disabled:opacity-50 text-base"
            >
              {isLoading ? '请稍候...' : isRegister ? '创建账号' : '登录'}
            </button>
          </form>

          <div className="mt-6 text-center">
            <button
              onClick={toggleMode}
              className="text-sm text-neutral-500 font-medium hover:text-neutral-900 transition-colors"
            >
              {isRegister ? '已有账号？去登录' : '没有账号？去注册'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
