import { useEffect, useState } from 'react';
import { Car, CheckCircle2, LogOut, Store, Users, X } from 'lucide-react';
import { CITIES } from '../data/cities';
import type { TranslationStrings } from '../data/i18n';
import type { CityId, PartnerApplication, PartnerRole, PartnerSession } from '../types/app';

interface PartnerModalProps {
  open: boolean;
  initialRole?: PartnerRole;
  onClose: () => void;
  defaultCityId: CityId | null;
  applications: PartnerApplication[];
  onSubmitApplication: (app: PartnerApplication) => void;
  session: PartnerSession | null;
  onSignIn: (session: PartnerSession) => void;
  onToggleOnline: () => void;
  onSignOut: () => void;
  t: TranslationStrings;
}

export function PartnerModal({
  open,
  initialRole = 'driver',
  onClose,
  defaultCityId,
  applications,
  onSubmitApplication,
  session,
  onSignIn,
  onToggleOnline,
  onSignOut,
  t,
}: PartnerModalProps) {
  const [tab, setTab] = useState<'apply' | 'login'>(session ? 'login' : 'apply');
  const [role, setRole] = useState<PartnerRole>(initialRole);
  const [fullName, setFullName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [cityId, setCityId] = useState<CityId | ''>(defaultCityId ?? '');
  const [detail, setDetail] = useState('');
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const [loginEmail, setLoginEmail] = useState('');
  const [loginName, setLoginName] = useState('');
  const [loginRole, setLoginRole] = useState<PartnerRole>('driver');

  useEffect(() => {
    if (open) {
      setRole(initialRole);
      setCityId(defaultCityId ?? '');
      if (session) setTab('login');
    }
  }, [open, initialRole, defaultCityId, session]);

  if (!open) return null;

  function handleApply(e: React.FormEvent) {
    e.preventDefault();
    if (!fullName.trim() || !email.trim() || !phone.trim()) return;
    const id = `PRT-${Math.floor(100000 + Math.random() * 900000)}`;
    const app: PartnerApplication = {
      id,
      role,
      fullName: fullName.trim(),
      businessName: businessName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      cityId: cityId || null,
      detail: detail.trim(),
      submittedAt: new Date().toLocaleDateString(),
      status: 'Under Review',
    };
    onSubmitApplication(app);
    setSubmittedRef(id);
    setLoginEmail(app.email);
    setLoginName(app.fullName);
    setLoginRole(app.role);
    setFullName('');
    setBusinessName('');
    setEmail('');
    setPhone('');
    setDetail('');
  }

  function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    if (!loginEmail.trim()) return;
    const existing = applications.find(
      (a) => a.email.toLowerCase() === loginEmail.trim().toLowerCase()
    );
    onSignIn({
      email: loginEmail.trim(),
      name: loginName.trim() || existing?.fullName || loginEmail.split('@')[0],
      role: existing?.role || loginRole,
      cityId: existing?.cityId ?? defaultCityId,
      online: true,
    });
  }

  const detailPlaceholder =
    role === 'driver'
      ? t.detailDriver
      : role === 'fleet'
        ? t.detailFleet
        : t.detailRestaurant;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={t.partnerModalTitle}
      onClick={onClose}
    >
      <div
        className="w-full max-w-[100vw] sm:max-w-lg rounded-t-3xl sm:rounded-2xl bg-[#101014] border border-[#26242C] p-5 sm:p-6 max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#F5F2EB] leading-tight">
              {t.partnerModalTitle}
            </h2>
            <p className="text-xs text-[#A8A29E] mt-1">{t.partnerModalSub}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-10 h-10 rounded-lg hover:bg-[#1A1A22] flex items-center justify-center text-[#A8A29E] hover:text-[#F5F2EB] shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tabs */}
        <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#0A0A0D] border border-[#222028] mt-5">
          <button
            type="button"
            onClick={() => {
              setTab('apply');
              setSubmittedRef(null);
            }}
            className={`min-h-[40px] rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              tab === 'apply'
                ? 'bg-[#D4AF37] text-[#070709]'
                : 'text-[#A8A29E] hover:text-[#F5F2EB]'
            }`}
          >
            {t.tabApply}
          </button>
          <button
            type="button"
            onClick={() => setTab('login')}
            className={`min-h-[40px] rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              tab === 'login'
                ? 'bg-[#D4AF37] text-[#070709]'
                : 'text-[#A8A29E] hover:text-[#F5F2EB]'
            }`}
          >
            {session ? t.partnerPortal : t.tabLogin}
          </button>
        </div>

        {tab === 'apply' ? (
          submittedRef ? (
            <div className="py-8 text-center space-y-3">
              <CheckCircle2 className="w-11 h-11 text-[#2DD4BF] mx-auto" />
              <h3 className="text-lg font-semibold text-[#F5F2EB]">{t.applicationReceived}</h3>
              <p className="text-xs font-mono-num text-[#E6C768]">
                {t.applicationRef}: #{submittedRef}
              </p>
              <p className="text-xs text-[#A8A29E] max-w-sm mx-auto">{t.localWorkspaceNote}</p>
              <div className="pt-2 flex items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setTab('login')}
                  className="min-h-[42px] px-5 rounded-xl gold-surface text-[#070709] text-xs font-semibold cursor-pointer"
                >
                  {t.tabLogin}
                </button>
                <button
                  type="button"
                  onClick={() => setSubmittedRef(null)}
                  className="min-h-[42px] px-4 rounded-xl border border-[#2A2832] text-xs text-[#D6D2C9] hover:text-[#F5F2EB] cursor-pointer"
                >
                  {t.tabApply}
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleApply} className="mt-5 space-y-3.5">
              {/* Role selector */}
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: 'driver', label: t.roleDriver, icon: Car },
                    { id: 'fleet', label: t.roleFleet, icon: Users },
                    { id: 'restaurant', label: t.roleRestaurant, icon: Store },
                  ] as const
                ).map((item) => {
                  const Icon = item.icon;
                  const active = role === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setRole(item.id)}
                      className={`flex flex-col items-center justify-center gap-1.5 py-3 px-2 rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#D4AF37]/12 border-[#D4AF37]/60 text-[#F3DF99]'
                          : 'bg-[#0A0A0D] border-[#24222A] text-[#A8A29E] hover:text-[#F5F2EB]'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span className="text-center leading-tight">{item.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder={t.fullName}
                  className="w-full min-h-[44px] rounded-xl bg-[#0A0A0D] border border-[#26242C] focus:border-[#D4AF37]/60 px-3.5 text-sm text-[#F5F2EB] placeholder:text-[#78716C] outline-none"
                />
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder={t.phone}
                  className="w-full min-h-[44px] rounded-xl bg-[#0A0A0D] border border-[#26242C] focus:border-[#D4AF37]/60 px-3.5 text-sm text-[#F5F2EB] placeholder:text-[#78716C] outline-none"
                />
              </div>

              {role !== 'driver' && (
                <input
                  type="text"
                  required
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  placeholder={t.businessName}
                  className="w-full min-h-[44px] rounded-xl bg-[#0A0A0D] border border-[#26242C] focus:border-[#D4AF37]/60 px-3.5 text-sm text-[#F5F2EB] placeholder:text-[#78716C] outline-none"
                />
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t.email}
                  className="w-full min-h-[44px] rounded-xl bg-[#0A0A0D] border border-[#26242C] focus:border-[#D4AF37]/60 px-3.5 text-sm text-[#F5F2EB] placeholder:text-[#78716C] outline-none"
                />
                <select
                  value={cityId}
                  onChange={(e) => setCityId(e.target.value as CityId | '')}
                  aria-label={t.city}
                  className="w-full min-h-[44px] rounded-xl bg-[#0A0A0D] border border-[#26242C] focus:border-[#D4AF37]/60 px-3 text-sm text-[#F5F2EB] outline-none cursor-pointer"
                >
                  <option value="">{t.city} —</option>
                  {CITIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>

              <input
                type="text"
                required
                value={detail}
                onChange={(e) => setDetail(e.target.value)}
                placeholder={detailPlaceholder}
                className="w-full min-h-[44px] rounded-xl bg-[#0A0A0D] border border-[#26242C] focus:border-[#D4AF37]/60 px-3.5 text-sm text-[#F5F2EB] placeholder:text-[#78716C] outline-none"
              />

              <button
                type="submit"
                className="w-full min-h-[48px] rounded-xl gold-surface text-[#070709] text-sm font-semibold transition-transform active:scale-[0.99] cursor-pointer"
              >
                {t.submitApplication}
              </button>
            </form>
          )
        ) : session ? (
          <div className="mt-5 space-y-5">
            <div className="flex items-center justify-between gap-3 pb-4 border-b border-[#222028]">
              <div className="min-w-0">
                <p className="text-base font-semibold text-[#F5F2EB] truncate">{session.name}</p>
                <p className="text-xs text-[#A8A29E] truncate">{session.email}</p>
                <p className="text-xs mt-1 font-medium text-[#2DD4BF]">
                  {session.online ? t.onlineStatus : t.offlineStatus}
                </p>
              </div>
              <button
                type="button"
                onClick={onToggleOnline}
                className={`min-h-[40px] px-4 rounded-xl text-xs font-semibold border transition-colors cursor-pointer shrink-0 ${
                  session.online
                    ? 'bg-[#14B89A]/18 border-[#14B89A]/45 text-[#5EEAD4]'
                    : 'bg-[#16161C] border-[#2A2832] text-[#D6D2C9]'
                }`}
              >
                {session.online ? t.goOffline : t.goOnline}
              </button>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-[#F5F2EB] mb-2.5">{t.myApplications}</h3>
              {applications.length === 0 ? (
                <p className="text-xs text-[#8A847E]">{t.noApplications}</p>
              ) : (
                <div className="divide-y divide-[#1E1D24] border-y border-[#1E1D24]">
                  {applications.map((app) => (
                    <div key={app.id} className="py-3 flex items-center justify-between gap-3 text-xs">
                      <div className="min-w-0">
                        <p className="text-[#F5F2EB] font-medium truncate">
                          {app.businessName || app.fullName}
                        </p>
                        <p className="text-[#8A847E] font-mono-num mt-0.5">
                          #{app.id} · {app.detail}
                        </p>
                      </div>
                      <span className="text-[#E6C768] font-medium shrink-0">{app.status}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-4 rounded-xl border border-[#2A2832] text-xs text-[#D6D2C9] hover:text-rose-300 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>{t.signOut}</span>
            </button>
          </div>
        ) : (
          <form onSubmit={handleLogin} className="mt-5 space-y-3.5">
            <p className="text-xs text-[#A8A29E] leading-relaxed">{t.localWorkspaceNote}</p>
            <input
              type="email"
              required
              value={loginEmail}
              onChange={(e) => setLoginEmail(e.target.value)}
              placeholder={t.email}
              className="w-full min-h-[44px] rounded-xl bg-[#0A0A0D] border border-[#26242C] focus:border-[#D4AF37]/60 px-3.5 text-sm text-[#F5F2EB] placeholder:text-[#78716C] outline-none"
            />
            <input
              type="text"
              value={loginName}
              onChange={(e) => setLoginName(e.target.value)}
              placeholder={t.fullName}
              className="w-full min-h-[44px] rounded-xl bg-[#0A0A0D] border border-[#26242C] focus:border-[#D4AF37]/60 px-3.5 text-sm text-[#F5F2EB] placeholder:text-[#78716C] outline-none"
            />
            <select
              value={loginRole}
              onChange={(e) => setLoginRole(e.target.value as PartnerRole)}
              className="w-full min-h-[44px] rounded-xl bg-[#0A0A0D] border border-[#26242C] px-3 text-sm text-[#F5F2EB] outline-none cursor-pointer"
            >
              <option value="driver">{t.roleDriver}</option>
              <option value="fleet">{t.roleFleet}</option>
              <option value="restaurant">{t.roleRestaurant}</option>
            </select>
            <button
              type="submit"
              className="w-full min-h-[46px] rounded-xl gold-surface text-[#070709] text-sm font-semibold cursor-pointer"
            >
              {t.signInPreview}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
