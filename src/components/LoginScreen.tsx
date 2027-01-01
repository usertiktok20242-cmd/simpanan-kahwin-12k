import { useState } from 'react';
import { Lock, ShieldCheck } from 'lucide-react';
import {
  APP_NAME,
  LOGIN_HERO_IMAGE,
  MOTIVATION_REMINDER,
} from '../constants/defaults';

interface LoginScreenProps {
  onSignIn: () => Promise<void>;
  errorMessage: string | null;
  isSigningIn: boolean;
}

export function LoginScreen({
  onSignIn,
  errorMessage,
  isSigningIn,
}: LoginScreenProps) {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <div className="min-h-screen bg-[#FAF6EF] flex items-center justify-center px-4 py-8 sm:px-6 lg:px-10">
      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 items-stretch bg-[#FFFDF9] border border-[#E6DCCB] rounded-3xl overflow-hidden shadow-[0_18px_50px_-28px_rgba(35,28,20,0.22)]">
        {/* Visual column */}
        <div className="relative lg:col-span-6 min-h-[240px] sm:min-h-[300px] lg:min-h-[540px] bg-[#EFE6D8]">
          {!imageFailed ? (
            <img
              src={LOGIN_HERO_IMAGE}
              alt="Cincin perkahwinan emas di atas buku simpanan linen berwarna krim"
              referrerPolicy="no-referrer"
              onError={() => setImageFailed(true)}
              className="w-full h-full lg:absolute lg:inset-0 object-cover"
            />
          ) : (
            <div className="w-full h-full min-h-[240px] flex flex-col items-center justify-center p-10 bg-gradient-to-br from-[#F3E8D4] via-[#EFE2C6] to-[#E5D2AE] text-[#5C3E0B]">
              <p className="font-display text-4xl font-semibold tabular-nums">
                RM12,000
              </p>
              <p className="mt-2 text-sm text-[#665B4D]">
                Januari – September 2027
              </p>
            </div>
          )}
          <div
            className="absolute inset-0 bg-gradient-to-t from-[#231C14]/75 via-[#231C14]/20 to-transparent"
            aria-hidden="true"
          />
          <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-8 text-[#FAF6EF]">
            <p className="text-xs tracking-wide text-[#EFE3C8] mb-1.5">
              1 Januari 2027 – 30 September 2027
            </p>
            <p className="font-display text-xl sm:text-2xl leading-snug text-balance">
              {MOTIVATION_REMINDER}
            </p>
          </div>
        </div>

        {/* Auth column */}
        <div className="lg:col-span-6 p-7 sm:p-10 lg:p-12 flex flex-col justify-between">
          <div>
            <div className="inline-flex items-center gap-2 text-xs text-[#7C5613] font-medium mb-5">
              <span className="h-[1px] w-6 bg-[#B6842D]" aria-hidden="true" />
              <span>Tabung Perkahwinan Peribadi</span>
            </div>

            <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#231C14] leading-tight text-balance">
              {APP_NAME}
            </h1>
            <p className="mt-3 text-sm sm:text-[15px] text-[#665B4D] leading-relaxed max-w-md">
              Catat simpanan masuk, rekod pengeluaran dengan jujur, dan pantau
              kemajuan 9 bulan menuju sasaran RM12,000 dengan tenang.
            </p>

            {/* Default plan overview */}
            <div className="mt-8 border-t border-b border-[#E6DCCB] py-5 grid grid-cols-2 gap-y-4 gap-x-6">
              <div>
                <p className="text-xs text-[#665B4D]">Sasaran Utama</p>
                <p className="mt-0.5 text-lg font-semibold text-[#231C14] tabular-nums">
                  RM12,000
                </p>
              </div>
              <div>
                <p className="text-xs text-[#665B4D]">Tempoh Pelan</p>
                <p className="mt-0.5 text-lg font-semibold text-[#231C14]">
                  9 bulan
                </p>
              </div>
              <div>
                <p className="text-xs text-[#665B4D]">Gaji Bulanan</p>
                <p className="mt-0.5 text-base font-medium text-[#231C14] tabular-nums">
                  RM450 / bulan
                </p>
              </div>
              <div>
                <p className="text-xs text-[#665B4D]">Affiliate &amp; Bonus</p>
                <p className="mt-0.5 text-base font-medium text-[#231C14] tabular-nums">
                  RM662/bln · RM2,000
                </p>
              </div>
            </div>
          </div>

          <div className="mt-8">
            {errorMessage && (
              <div
                role="alert"
                className="mb-4 rounded-xl bg-[#F6E6E4] border border-[#E6C3BF] px-4 py-3 text-sm text-[#862B24]"
              >
                {errorMessage}
              </div>
            )}

            <button
              type="button"
              onClick={onSignIn}
              disabled={isSigningIn}
              className="w-full min-h-[48px] px-6 py-3 rounded-xl bg-[#231C14] text-[#FAF6EF] text-sm font-medium flex items-center justify-center gap-3 hover:bg-[#3A2F22] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A17421] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FFFDF9] transition-colors disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
            >
              <svg
                viewBox="0 0 24 24"
                className="w-4 h-4 shrink-0"
                aria-hidden="true"
              >
                <path
                  fill="#FBBB00"
                  d="M21.8 12.23c0-.68-.06-1.36-.18-2.02H12v3.83h5.5a4.7 4.7 0 0 1-2.04 3.09v2.56h3.3c1.93-1.78 3.04-4.4 3.04-7.46Z"
                />
                <path
                  fill="#518EF8"
                  d="M12 22c2.76 0 5.08-.91 6.77-2.47l-3.3-2.56c-.92.62-2.1.98-3.47.98-2.67 0-4.93-1.8-5.74-4.22H2.85v2.64A10 10 0 0 0 12 22Z"
                />
                <path
                  fill="#28B446"
                  d="M6.26 13.73A6.01 6.01 0 0 1 5.95 12c0-.6.11-1.18.31-1.73V7.63H2.85A10 10 0 0 0 2 12c0 1.61.39 3.14 1.07 4.37l3.19-2.64Z"
                />
                <path
                  fill="#F14336"
                  d="M12 6.05c1.5 0 2.85.52 3.91 1.53l2.93-2.93C17.07 3 14.76 2 12 2a10 10 0 0 0-9.15 5.63l3.41 2.64C7.07 7.85 9.33 6.05 12 6.05Z"
                />
              </svg>
              <span>
                {isSigningIn
                  ? 'Sedang membuka log masuk...'
                  : 'Log masuk dengan Google'}
              </span>
            </button>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-[#665B4D]">
              <span className="inline-flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-[#7C5613]" aria-hidden="true" />
                Data disimpan peribadi ikut akaun anda
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck
                  className="w-3.5 h-3.5 text-[#24664B]"
                  aria-hidden="true"
                />
                Selamat di Firestore
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
