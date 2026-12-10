import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import logoImg from '../assets/southeast-bank-logo.png';
import { 
  User, 
  KeyRound, 
  Eye, 
  EyeOff, 
  ShieldCheck, 
  ArrowRight, 
  Smartphone,
  AlertCircle
} from 'lucide-react';

export const Login: React.FC = () => {
  const { login, verifyCredentials, registerCustomer } = useApp();

  const [portalType, setPortalType] = useState<'STAFF' | 'CUSTOMER'>('STAFF');
  const [loginId, setLoginId] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [otpStep, setOtpStep] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);
  const [registrationAccountNo, setRegistrationAccountNo] = useState('');
  const [registrationNid, setRegistrationNid] = useState('');
  const [registrationEmail, setRegistrationEmail] = useState('');
  const [registrationPassword, setRegistrationPassword] = useState('');
  const [registrationPasswordConfirm, setRegistrationPasswordConfirm] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (isRegistering) {
      if (registrationPassword !== registrationPasswordConfirm) {
        setErrorMessage('The passwords do not match.');
        return;
      }
      setIsSubmitting(true);
      try {
        const result = registerCustomer({
          accountNo: registrationAccountNo,
          nid: registrationNid,
          email: registrationEmail,
          password: registrationPassword,
        });
        if (!result.success) {
          setErrorMessage(result.message);
          return;
        }
        setIsRegistering(false);
        setLoginId(registrationEmail);
        setPassword('');
        setRegistrationAccountNo('');
        setRegistrationNid('');
        setRegistrationEmail('');
        setRegistrationPassword('');
        setRegistrationPasswordConfirm('');
        setSuccessMessage('Account created. Sign in with your email and new password to continue verification.');
      } catch (err: any) {
        setErrorMessage(err.message || 'Account registration failed.');
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    if (!otpStep) {
      setIsSubmitting(true);
      const credentials = verifyCredentials(loginId, password);
      setIsSubmitting(false);
      if (!credentials.success) {
        setErrorMessage(credentials.message);
        return;
      }

      const randomOtp = Math.floor(100000 + Math.random() * 900000).toString();
      setGeneratedOtp(randomOtp);
      setOtpCode('');
      setOtpStep(true);
      return;
    }

    if (otpStep) {
      if (otpCode.trim() !== generatedOtp.trim()) {
        setErrorMessage('Invalid 6-digit OTP code. Please enter the verification code shown above.');
        return;
      }
    }

    setIsSubmitting(true);
    try {
      const result = login(loginId, password);
      if (!result.success) {
        setErrorMessage(result.message);
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Login encountered an unexpected error.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] flex flex-col justify-center items-center p-4">
      
      {/* Login Card */}
      <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
        
        {/* Brand Header with Authentic Logo */}
        <div className="text-center space-y-3">
          <div className="flex justify-center">
            <img 
              src={logoImg} 
              alt="Southeast Bank PLC" 
              className="h-16 w-16 object-contain rounded-xl shadow-xs"
              onError={(e) => {
                // Fallback to public path if needed
                (e.target as HTMLImageElement).src = '/southeast-bank-logo.png';
              }}
            />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              Southeast Bank PLC
            </h1>
            <p className="text-xs text-slate-500 font-medium mt-0.5">
              Card Service Management & Operations Center
            </p>
          </div>
        </div>

        {/* Portal Type Switcher */}
        <div className="flex rounded-lg bg-slate-100 p-1 border border-slate-200">
          <button
            type="button"
            onClick={() => {
              setPortalType('STAFF');
              setLoginId('');
              setPassword('');
              setOtpStep(false);
              setOtpCode('');
              setGeneratedOtp('');
              setErrorMessage('');
              setSuccessMessage('');
              setIsRegistering(false);
            }}
            className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition ${
              portalType === 'STAFF'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Bank Officer Portal
          </button>
          <button
            type="button"
            onClick={() => {
              setPortalType('CUSTOMER');
              setLoginId('');
              setPassword('');
              setOtpStep(false);
              setOtpCode('');
              setGeneratedOtp('');
              setErrorMessage('');
              setSuccessMessage('');
              setIsRegistering(false);
            }}
            className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition ${
              portalType === 'CUSTOMER'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Customer Self-Service
          </button>
        </div>

        {/* Error Notice */}
        {errorMessage && (
          <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-rose-500 flex-shrink-0 mt-0.5" />
            <div className="flex-1">{errorMessage}</div>
          </div>
        )}
        {successMessage && (
          <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800">
            {successMessage}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          
          {isRegistering ? (
            <div className="space-y-3">
              <div>
                <h2 className="text-sm font-semibold text-slate-900">Create customer account</h2>
                <p className="mt-1 text-[11px] text-slate-500">
                  Your account number, NID, and email must match the details registered by a bank officer.
                </p>
              </div>
              <label className="block space-y-1.5">
                <span className="font-medium text-slate-700">Bank account number</span>
                <input required inputMode="numeric" value={registrationAccountNo} onChange={event => setRegistrationAccountNo(event.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900" autoComplete="off" />
              </label>
              <label className="block space-y-1.5">
                <span className="font-medium text-slate-700">NID number</span>
                <input required inputMode="numeric" value={registrationNid} onChange={event => setRegistrationNid(event.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900" autoComplete="off" />
              </label>
              <label className="block space-y-1.5">
                <span className="font-medium text-slate-700">Registered email address</span>
                <input required type="email" value={registrationEmail} onChange={event => setRegistrationEmail(event.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900" autoComplete="email" />
              </label>
              <label className="block space-y-1.5">
                <span className="font-medium text-slate-700">Create password</span>
                <input required type="password" minLength={8} value={registrationPassword} onChange={event => setRegistrationPassword(event.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900" autoComplete="new-password" />
              </label>
              <label className="block space-y-1.5">
                <span className="font-medium text-slate-700">Confirm password</span>
                <input required type="password" minLength={8} value={registrationPasswordConfirm} onChange={event => setRegistrationPasswordConfirm(event.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900" autoComplete="new-password" />
              </label>
              <button type="button" onClick={() => setIsRegistering(false)} className="w-full py-1 text-[11px] text-slate-500 hover:underline">
                Back to sign in
              </button>
            </div>
          ) : !otpStep ? (
            <>
              {/* Email Input */}
              <div className="space-y-1.5">
                <label className="text-slate-700 font-medium block">
                  Email address
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="email"
                    value={loginId}
                    onChange={(e) => setLoginId(e.target.value)}
                    placeholder={portalType === 'STAFF' ? 'Enter your official email' : 'Enter your registered email'}
                    className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 text-xs text-slate-900 outline-none focus:border-slate-400 font-medium"
                    autoComplete="username"
                    required
                  />
                </div>
              </div>

              {/* Password Input */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <label className="text-slate-700 font-medium">Password</label>
                </div>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    className="w-full pl-9 pr-9 py-2 rounded-lg border border-slate-200 text-xs text-slate-900 outline-none focus:border-slate-400"
                    autoComplete="current-password"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="p-1 rounded text-slate-400 hover:text-slate-600 absolute right-2.5 top-2"
                  >
                    {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

            </>
          ) : (
            /* OTP Step */
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
              <div className="flex items-center gap-2 text-slate-900 font-medium">
                <Smartphone className="w-4 h-4 text-[#006747]" />
                <span>Two-Factor Authentication (OTP)</span>
              </div>
              <p className="text-[11px] text-slate-500">
                Enter the required 6-digit verification token. SMS delivery is not configured, so this environment generates the token locally:
              </p>
              
              <div className="p-2.5 rounded bg-emerald-50 text-emerald-800 font-mono text-center font-bold text-base tracking-widest border border-emerald-200">
                {generatedOtp}
              </div>

              <input
                type="text"
                maxLength={6}
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value)}
                placeholder="Enter 6-digit code"
                className="w-full text-center tracking-widest font-mono text-base font-bold py-2 rounded-lg border border-slate-200 bg-white outline-none focus:border-[#006747]"
                autoFocus
                required
              />

              <button
                type="button"
                onClick={() => {
                  setOtpStep(false);
                  setOtpCode('');
                  setGeneratedOtp('');
                }}
                className="text-[11px] text-slate-500 hover:underline block text-center w-full"
              >
                ← Back to credentials
              </button>
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-2.5 rounded-lg bg-[#006747] hover:bg-[#005238] text-white font-medium text-xs transition shadow-xs flex items-center justify-center gap-2 active:scale-[0.99]"
          >
            <span>{isRegistering ? 'Create Customer Account' : otpStep ? 'Verify & Access Console' : 'Continue to Verification'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
          {!isRegistering && portalType === 'CUSTOMER' && !otpStep && (
            <button
              type="button"
              onClick={() => {
                setIsRegistering(true);
                setErrorMessage('');
                setSuccessMessage('');
              }}
              className="w-full py-1 text-[11px] font-medium text-[#006747] hover:underline"
            >
              New to online banking? Create account
            </button>
          )}
        </form>

        {/* Security Notice */}
        <div className="text-center text-[10px] text-slate-400 pt-1 space-y-0.5">
          <p className="flex items-center justify-center gap-1 font-medium text-slate-500">
            <ShieldCheck className="w-3.5 h-3.5 text-[#006747]" />
            <span>Access is restricted to authorized users.</span>
          </p>
          <p>
            {portalType === 'STAFF'
              ? 'Officer access must be approved by the SVP.'
              : 'Southeast Bank PLC • Use your registered email address.'}
          </p>
        </div>

      </div>

    </div>
  );
};
