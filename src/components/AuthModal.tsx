import React, { useState } from 'react';
import { X, Lock, Mail, User as UserIcon, LogIn, UserPlus, KeyRound, Check, AlertCircle, ShieldCheck, LogOut, Edit3, Loader2 } from 'lucide-react';
import { User, AuthMode, Language } from '../types';
import {
  registerUser,
  loginUser,
  loginWithGoogle,
  requestPasswordReset,
  updateUserProfile,
  logoutUser,
} from '../utils/auth';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: User | null;
  onUserChange: (user: User | null) => void;
  initialMode?: AuthMode;
  currentLang: Language;
  createdStoriesCount: number;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  onUserChange,
  initialMode = 'login',
  currentLang,
  createdStoriesCount,
}) => {
  const [mode, setMode] = useState<AuthMode>(currentUser ? 'profile' : initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editName, setEditName] = useState(currentUser?.name || '');

  if (!isOpen) return null;

  const isAr = currentLang === 'ar';

  const resetFormState = () => {
    setError(null);
    setSuccessMsg(null);
    setPassword('');
    setNewPassword('');
    setIsLoading(false);
  };

  const handleModeSwitch = (newMode: AuthMode) => {
    setMode(newMode);
    resetFormState();
  };

  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    resetFormState();
    const res = await loginWithGoogle();
    setIsLoading(false);
    if (res.error) {
      setError(res.error);
    } else if (res.user) {
      onUserChange(res.user);
      setSuccessMsg(isAr ? 'تم تسجيل الدخول باستخدام حساب Google بنجاح! 🚀' : 'Logged in with Google successfully! 🚀');
      setTimeout(() => {
        onClose();
        resetFormState();
      }, 1200);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    resetFormState();

    if (!email.trim() || !password || !name.trim()) {
      setError(isAr ? 'يرجى ملء جميع الحقول المطلوبة' : 'Please fill in all required fields.');
      return;
    }

    if (password.length < 6) {
      setError(isAr ? 'كلمة المرور يجب أن تكون 6 أحرف على الأقل' : 'Password must be at least 6 characters.');
      return;
    }

    setIsLoading(true);
    const res = await registerUser(email, password, name);
    setIsLoading(false);

    if (res.error) {
      setError(res.error);
    } else if (res.user) {
      onUserChange(res.user);
      setSuccessMsg(isAr ? 'تم إنشاء الحساب وتسجيل الدخول بنجاح! 🎉' : 'Account created and logged in successfully! 🎉');
      setTimeout(() => {
        onClose();
        resetFormState();
      }, 1200);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    resetFormState();

    if (!email.trim() || !password) {
      setError(isAr ? 'يرجى أدخال البريد وكلمة المرور' : 'Please enter your email and password.');
      return;
    }

    setIsLoading(true);
    const res = await loginUser(email, password);
    setIsLoading(false);

    if (res.error) {
      setError(res.error);
    } else if (res.user) {
      onUserChange(res.user);
      setSuccessMsg(isAr ? 'تم تسجيل الدخول بنجاح! 👋' : 'Welcome back! Logged in successfully. 👋');
      setTimeout(() => {
        onClose();
        resetFormState();
      }, 1200);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    resetFormState();

    if (!email.trim()) {
      setError(isAr ? 'أدخل عنوان البريد الإلكتروني' : 'Please enter your email address.');
      return;
    }

    setIsLoading(true);
    const res = await requestPasswordReset(email);
    setIsLoading(false);

    if (!res.success) {
      setError(res.message);
    } else {
      setSuccessMsg(res.message);
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    resetFormState();

    const updates: { name?: string; newPassword?: string } = {};
    if (editName.trim() && editName !== currentUser.name) {
      updates.name = editName.trim();
    }
    if (newPassword) {
      if (newPassword.length < 6) {
        setError(isAr ? 'كلمة المرور الجديدة يجب أن تكون 6 أحرف على الأقل' : 'New password must be at least 6 characters.');
        return;
      }
      updates.newPassword = newPassword;
    }

    setIsLoading(true);
    const res = await updateUserProfile(currentUser.id, updates);
    setIsLoading(false);

    if (res.error) {
      setError(res.error);
    } else if (res.user) {
      onUserChange(res.user);
      setIsEditingProfile(false);
      setSuccessMsg(isAr ? 'تم تحديث البيانات الشخصية بنجاح! ✨' : 'Profile updated successfully! ✨');
      setTimeout(() => setSuccessMsg(null), 2000);
    }
  };

  const handleLogout = async () => {
    await logoutUser();
    onUserChange(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
      <div className="w-full max-w-md bg-slate-900 border border-purple-500/30 rounded-3xl p-5 sm:p-6 shadow-2xl shadow-purple-950/80 relative overflow-hidden text-slate-100">
        {/* Glow Effects */}
        <div className="absolute -top-16 -right-16 w-40 h-40 bg-purple-600/20 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute -bottom-16 -left-16 w-40 h-40 bg-pink-600/20 rounded-full blur-2xl pointer-events-none" />

        {/* Modal Close */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-all z-10"
        >
          <X className="w-4 h-4" />
        </button>

        {/* PROFILE MODE */}
        {mode === 'profile' && currentUser ? (
          <div className="space-y-5 relative z-10">
            <div className="text-center space-y-2">
              <div className="relative w-20 h-20 mx-auto rounded-3xl bg-gradient-to-tr from-purple-600 via-pink-500 to-amber-400 p-0.5 shadow-xl shadow-purple-900/40">
                <img
                  src={currentUser.avatarUrl || `https://api.dicebear.com/7.x/bottts/svg?seed=${currentUser.email}`}
                  alt={currentUser.name}
                  className="w-full h-full bg-slate-950 rounded-[22px] object-cover"
                />
              </div>
              <h2 className="text-lg font-extrabold text-white">{currentUser.name}</h2>
              <p className="text-xs text-purple-300 font-mono">{currentUser.email}</p>
              <div className="flex items-center justify-center gap-2 pt-1">
                <span className="text-[11px] bg-purple-950/80 text-purple-300 px-3 py-1 rounded-full border border-purple-500/30 flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  {isAr ? 'عضو مسجل' : 'Verified Member'}
                </span>
                <span className="text-[11px] bg-slate-800 text-slate-300 px-3 py-1 rounded-full border border-slate-700">
                  {createdStoriesCount} {isAr ? 'قصص' : 'Stories'}
                </span>
              </div>
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-red-500/15 border border-red-500/30 text-red-300 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {successMsg && (
              <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
                <Check className="w-4 h-4 shrink-0" />
                <span>{successMsg}</span>
              </div>
            )}

            {isEditingProfile ? (
              <form onSubmit={handleUpdateProfile} className="space-y-3 pt-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    {isAr ? 'الاسم الكامل:' : 'Full Name:'}
                  </label>
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-400"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    {isAr ? 'تغيير كلمة المرور (اختياري):' : 'Change Password (optional):'}
                  </label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder={isAr ? 'أدخل كلمة مرور جديدة...' : 'Enter new password...'}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-400"
                  />
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsEditingProfile(false)}
                    className="flex-1 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition-all"
                  >
                    {isAr ? 'إلغاء' : 'Cancel'}
                  </button>
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="flex-1 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold transition-all shadow-md flex items-center justify-center gap-1.5"
                  >
                    {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : isAr ? 'حفظ التغييرات' : 'Save Changes'}
                  </button>
                </div>
              </form>
            ) : (
              <div className="space-y-2 pt-2">
                <button
                  onClick={() => {
                    setEditName(currentUser.name);
                    setIsEditingProfile(true);
                  }}
                  className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-semibold flex items-center justify-center gap-2 transition-all"
                >
                  <Edit3 className="w-3.5 h-3.5 text-purple-400" />
                  <span>{isAr ? 'تعديل الملف الشخصي' : 'Edit Profile Details'}</span>
                </button>

                <button
                  onClick={handleLogout}
                  className="w-full py-2.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-400 text-xs font-bold flex items-center justify-center gap-2 transition-all"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>{isAr ? 'تسجيل الخروج' : 'Log Out'}</span>
                </button>
              </div>
            )}
          </div>
        ) : (
          /* LOGIN / SIGNUP / FORGOT PASSWORD MODES */
          <div className="space-y-5 relative z-10">
            {/* Header Title */}
            <div className="text-center space-y-1">
              <div className="w-12 h-12 mx-auto rounded-2xl bg-gradient-to-tr from-purple-600 to-pink-500 p-0.5 shadow-lg shadow-purple-900/40 flex items-center justify-center mb-2">
                <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center text-purple-400">
                  {mode === 'login' ? <LogIn className="w-5 h-5" /> : mode === 'signup' ? <UserPlus className="w-5 h-5" /> : <KeyRound className="w-5 h-5" />}
                </div>
              </div>
              <h2 className="text-lg font-black text-white">
                {mode === 'login'
                  ? isAr ? 'تسجيل الدخول' : 'Welcome Back'
                  : mode === 'signup'
                  ? isAr ? 'إنشاء حساب جديد' : 'Create Free Account'
                  : isAr ? 'استعادة كلمة المرور' : 'Reset Password'}
              </h2>
              <p className="text-xs text-slate-400">
                {mode === 'login'
                  ? isAr ? 'أدخل بياناتك للمتابعة والوصول لجميع قصصك' : 'Sign in to access and sync your kids stories'
                  : mode === 'signup'
                  ? isAr ? 'سجل مجاناً لحفظ قصصك ومشاركتها بسهولة' : 'Register now to save, edit & export AI stories'
                  : isAr ? 'أدخل بريدك الإلكتروني لإعادة تعيين كلمة المرور' : 'Enter your email address to recover access'}
              </p>
            </div>

            {/* Error / Success Feedback */}
            {error && (
              <div className="p-3 rounded-xl bg-red-500/15 border border-red-500/30 text-red-300 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {successMsg && (
              <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
                <Check className="w-4 h-4 shrink-0" />
                <span>{successMsg}</span>
              </div>
            )}

            {/* Google Sign-In Button */}
            {mode !== 'forgot' && (
              <div className="space-y-3">
                <button
                  type="button"
                  onClick={handleGoogleSignIn}
                  disabled={isLoading}
                  className="w-full py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 font-bold text-xs flex items-center justify-center gap-2 transition-all active:scale-[0.98] shadow-md"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24">
                    <path
                      fill="#4285F4"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                    />
                  </svg>
                  <span>{isAr ? 'المتابعة باستخدام Google' : 'Continue with Google'}</span>
                </button>

                <div className="relative flex items-center justify-center">
                  <div className="border-t border-slate-800 w-full"></div>
                  <span className="bg-slate-900 px-3 text-[11px] text-slate-500 font-semibold uppercase absolute">
                    {isAr ? 'أو عبر البريد' : 'Or with Email'}
                  </span>
                </div>
              </div>
            )}

            {/* FORM */}
            <form
              onSubmit={mode === 'login' ? handleLogin : mode === 'signup' ? handleSignUp : handleForgotPassword}
              className="space-y-3.5"
            >
              {/* Name input for Signup */}
              {mode === 'signup' && (
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-300">
                    {isAr ? 'الاسم الكامل:' : 'Full Name:'}
                  </label>
                  <div className="relative">
                    <UserIcon className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder={isAr ? 'مثلاً: أمل محمد' : 'e.g. Alex Johnson'}
                      className="w-full bg-slate-950 border border-slate-700/80 rounded-xl pl-9 pr-3 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-400"
                    />
                  </div>
                </div>
              )}

              {/* Email Input */}
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-300">
                  {isAr ? 'البريد الإلكتروني:' : 'Email Address:'}
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full bg-slate-950 border border-slate-700/80 rounded-xl pl-9 pr-3 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-400"
                  />
                </div>
              </div>

              {/* Password Input for Login / Signup */}
              {mode !== 'forgot' && (
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-semibold text-slate-300">
                      {isAr ? 'كلمة المرور:' : 'Password:'}
                    </label>
                    {mode === 'login' && (
                      <button
                        type="button"
                        onClick={() => handleModeSwitch('forgot')}
                        className="text-[11px] text-purple-400 hover:underline"
                      >
                        {isAr ? 'نسيت كلمة المرور؟' : 'Forgot Password?'}
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full bg-slate-950 border border-slate-700/80 rounded-xl pl-9 pr-3 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-400"
                    />
                  </div>
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-purple-600 via-pink-600 to-amber-500 hover:from-purple-500 hover:to-amber-400 text-white font-extrabold text-xs shadow-lg shadow-purple-950/60 transition-all active:scale-[0.98] mt-2 flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : mode === 'login' ? (
                  isAr ? 'تسجيل الدخول' : 'Sign In'
                ) : mode === 'signup' ? (
                  isAr ? 'إنشاء حساب' : 'Create Account'
                ) : (
                  isAr ? 'إعادة تعيين كلمة المرور' : 'Reset Password'
                )}
              </button>
            </form>

            {/* Mode Switchers */}
            <div className="text-center pt-2 border-t border-slate-800 text-xs text-slate-400">
              {mode === 'login' ? (
                <p>
                  {isAr ? 'ليس لديك حساب؟ ' : "Don't have an account? "}
                  <button
                    onClick={() => handleModeSwitch('signup')}
                    className="font-bold text-purple-400 hover:underline ml-1"
                  >
                    {isAr ? 'سجل الآن مجاناً' : 'Sign Up Free'}
                  </button>
                </p>
              ) : (
                <p>
                  {isAr ? 'لديك حساب بالفعل؟ ' : 'Already have an account? '}
                  <button
                    onClick={() => handleModeSwitch('login')}
                    className="font-bold text-purple-400 hover:underline ml-1"
                  >
                    {isAr ? 'تسجيل الدخول' : 'Sign In'}
                  </button>
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
