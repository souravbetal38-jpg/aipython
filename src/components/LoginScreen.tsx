import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  GraduationCap,
  MessageSquare,
  ShieldCheck,
  Smartphone,
  Terminal,
} from 'lucide-react';
import { ClassLevel, LangMode, StudentProfile } from '../types';
import { BiText, LANG_LABELS } from './Bilingual';

interface LoginScreenProps {
  lang: LangMode;
  onCycleLang: () => void;
  student: StudentProfile;
  onCompleteLogin: (profile: StudentProfile) => void;
  onCancel?: () => void;
}

const CLASSES: ClassLevel[] = [5, 6, 7, 8];

export function LoginScreen({
  lang,
  onCycleLang,
  student,
  onCompleteLogin,
  onCancel,
}: LoginScreenProps) {
  const [name, setName] = useState(student.name);
  const [phone, setPhone] = useState(student.phone);
  const [selectedClass, setSelectedClass] = useState<ClassLevel>(student.cls);

  const [generatedOtp, setGeneratedOtp] = useState('');
  const [otpInput, setOtpInput] = useState('');
  const [otpTimer, setOtpTimer] = useState(0);
  const [otpError, setOtpError] = useState(false);

  useEffect(() => {
    if (otpTimer <= 0) return;
    const id = window.setInterval(() => {
      setOtpTimer((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [otpTimer]);

  const isOtpVerified = generatedOtp.length === 4 && otpInput.trim() === generatedOtp;

  function handleSendOtp() {
    const digits = phone.replace(/\D/g, '');
    if (digits.length < 10) return;
    const code = String(Math.floor(1000 + Math.random() * 9000));
    setGeneratedOtp(code);
    setOtpInput('');
    setOtpError(false);
    setOtpTimer(30);
  }

  function handleOtpChange(val: string) {
    const cleaned = val.replace(/\D/g, '').slice(0, 4);
    setOtpInput(cleaned);
    if (cleaned.length === 4) {
      setOtpError(cleaned !== generatedOtp);
    } else {
      setOtpError(false);
    }
  }

  function handleAutoFill() {
    if (!generatedOtp) return;
    setOtpInput(generatedOtp);
    setOtpError(false);
  }

  function handleEnterApp() {
    if (!isOtpVerified) return;
    onCompleteLogin({
      name: name.trim() || 'Aarav Sharma',
      phone: phone.trim(),
      cls: selectedClass,
      verified: true,
    });
  }

  return (
    <div className="cs-shell min-h-screen bg-background text-on-background flex flex-col justify-between px-4 py-6 lg:py-10">
      <div className="w-full max-w-md lg:max-w-4xl mx-auto flex-1 flex flex-col justify-between gap-6">
        {/* Top Brand & Language Bar */}
        <header className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            {onCancel && (
              <button
                type="button"
                onClick={onCancel}
                aria-label="Back to app"
                className="w-10 h-10 rounded-xl bg-surface border border-outline-variant text-on-surface flex items-center justify-center hover:bg-surface-container cursor-pointer"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
            )}
            <div className="w-11 h-11 rounded-xl bg-primary text-on-primary flex items-center justify-center shrink-0">
              <Terminal className="w-6 h-6" />
            </div>
            <div>
              <p className="font-headline text-base font-bold text-on-background leading-tight">
                CodeShala
              </p>
              <p className="font-title text-xs text-on-surface-variant">
                कोडशाला · Learn Python
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onCycleLang}
            className="min-h-[36px] px-3.5 py-1 rounded-lg bg-surface text-primary border border-outline-variant font-label text-xs font-bold hover:bg-surface-container cursor-pointer"
          >
            {LANG_LABELS[lang]}
          </button>
        </header>

        {/* Main Content: Single Column Mobile / Balanced 2-Column Desktop */}
        <main className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center my-auto">
          <section className="lg:col-span-6 flex flex-col gap-3">
            <span className="inline-flex items-center gap-1.5 font-label text-xs font-bold text-saffron-deep">
              <GraduationCap className="w-4 h-4 shrink-0" />
              <BiText mode={lang} en="Class 5 to 8" hi="कक्षा 5 से 8" />
            </span>

            <h1 className="font-display text-3xl lg:text-4xl font-extrabold text-on-background text-balance leading-tight">
              <BiText
                mode={lang}
                en="Welcome to CodeShala"
                hi="कोडशाला में आपका स्वागत है"
                block
                hiClassName="text-xl lg:text-2xl font-bold text-primary mt-1.5"
              />
            </h1>

            <p className="font-body text-sm lg:text-base text-on-surface-variant leading-relaxed max-w-md">
              <BiText
                mode={lang}
                en="Start coding with easy stories, 200-step games, and a free Python sandbox."
                hi="आसान कहानियों, 200-स्टेप गेम्स और फ्री कोड स्पेस के साथ सीखें।"
                block
                hiClassName="text-sm text-on-surface-variant mt-1"
              />
            </p>
          </section>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleEnterApp();
            }}
            className="lg:col-span-6 bg-surface border border-outline-variant rounded-2xl p-5 flex flex-col gap-4"
          >
            {/* Student Name */}
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-xs font-bold text-on-surface">
                <BiText mode={lang} en="Student Name" hi="छात्र का नाम" sep=" / " />
              </span>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your name"
                required
                className="min-h-[44px] px-3.5 py-2 rounded-xl bg-background text-on-background border border-outline-variant font-body text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
              />
            </label>

            {/* Phone Number */}
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-xs font-bold text-on-surface">
                <BiText
                  mode={lang}
                  en="Phone Number (OTP Required)"
                  hi="फ़ोन नंबर"
                  sep=" / "
                />
              </span>
              <div className="relative flex items-center">
                <Smartphone className="w-4 h-4 text-on-surface-variant absolute left-3.5 pointer-events-none" />
                <input
                  type="tel"
                  inputMode="numeric"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  required
                  className="w-full min-h-[44px] pl-10 pr-3.5 py-2 rounded-xl bg-background text-on-background border border-outline-variant font-body text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </div>
            </label>

            {/* Class 5, 6, 7, 8 Selector */}
            <div className="flex flex-col gap-1.5">
              <span className="font-label text-xs font-bold text-on-surface">
                <BiText mode={lang} en="Select Your Class" hi="अपनी कक्षा चुनें" sep=" / " />
              </span>
              <div className="grid grid-cols-4 gap-2" role="radiogroup" aria-label="Select Class">
                {CLASSES.map((cls) => {
                  const active = selectedClass === cls;
                  return (
                    <button
                      key={cls}
                      type="button"
                      onClick={() => setSelectedClass(cls)}
                      className={`min-h-[44px] rounded-xl font-label text-sm font-bold border cursor-pointer ${
                        active
                          ? 'bg-primary text-on-primary border-primary'
                          : 'bg-surface-container text-on-surface-container border-outline-variant hover:bg-primary-container/60'
                      }`}
                    >
                      {cls}th
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Send OTP CTA */}
            <button
              type="button"
              onClick={handleSendOtp}
              className="w-full min-h-[48px] px-5 py-2.5 rounded-xl bg-primary text-on-primary border-b-4 border-on-primary-container font-label text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <MessageSquare className="w-4 h-4" />
              <span>
                {generatedOtp ? (
                  'Resend OTP'
                ) : (
                  <BiText mode={lang} en="Send Automated OTP" hi="OTP भेजें" sep=" / " />
                )}
              </span>
            </button>

            {/* Auto-SMS Preview & Verification Box */}
            {generatedOtp && (
              <div className="bg-ai-sky border border-ai-sky-border rounded-xl p-4 flex flex-col gap-2.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-label font-bold text-primary inline-flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" />
                    Auto-SMS Sent
                  </span>
                  <span className="font-code text-on-surface-variant tabular-nums">
                    {otpTimer > 0 ? `${otpTimer}s` : 'Ready'}
                  </span>
                </div>

                <p className="font-body text-sm text-on-ai-sky">
                  CodeShala SMS: Your OTP is{' '}
                  <strong className="font-code text-primary">{generatedOtp}</strong>
                </p>

                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={4}
                    value={otpInput}
                    onChange={(e) => handleOtpChange(e.target.value)}
                    placeholder="4-digit OTP"
                    aria-label="Enter 4-digit OTP"
                    className="flex-1 min-h-[44px] px-3.5 py-2 rounded-xl bg-surface text-on-surface border border-outline-variant font-code text-sm tracking-widest focus:outline-none focus:border-primary"
                  />
                  <button
                    type="button"
                    onClick={handleAutoFill}
                    className="min-h-[44px] px-3.5 rounded-xl bg-surface-container text-on-surface-container font-label text-xs font-bold shrink-0 cursor-pointer"
                  >
                    Auto-Fill
                  </button>
                </div>

                {otpError && (
                  <p className="font-label text-xs font-semibold text-error">
                    Invalid OTP. Please enter the 4-digit code shown above.
                  </p>
                )}
              </div>
            )}

            {/* Verified Enter App CTA */}
            {isOtpVerified && (
              <button
                type="submit"
                className="w-full min-h-[48px] px-5 py-2.5 rounded-xl bg-emerald-action text-on-emerald-action border-b-4 border-on-emerald font-label text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <ShieldCheck className="w-5 h-5" />
                <span>
                  <BiText
                    mode={lang}
                    en="OTP Verified · Enter App"
                    hi="प्रवेश करें"
                    sep=" / "
                  />
                </span>
              </button>
            )}
          </form>
        </main>

        {/* Trust Footer */}
        <footer className="bg-ai-sky border border-ai-sky-border rounded-2xl p-4 flex items-center gap-3">
          <ShieldCheck className="w-5 h-5 text-primary shrink-0" />
          <p className="font-label text-xs font-semibold text-on-ai-sky">
            Phone + Automated OTP verification is required to join daily contests &amp; save progress.
          </p>
        </footer>
      </div>
    </div>
  );
}
