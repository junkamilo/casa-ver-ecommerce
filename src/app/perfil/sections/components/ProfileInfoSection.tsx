"use client";

import Image from "next/image";
import {
  User,
  Mail,
  Calendar,
  Lock,
  Eye,
  EyeOff,
  Loader2,
  Save,
  Pencil,
  ShieldCheck,
  Phone,
  MailCheck,
  Chrome,
  CreditCard,
} from "lucide-react";
import { ProfileInfoSectionProps } from "../types";
import { useProfileInfo } from "../hooks/useProfileInfo";
import { formatDate } from "../utils";

function EditableField({
  label,
  icon,
  value,
  placeholder,
  editing,
  saving,
  inputValue,
  onChange,
  onStart,
  onSave,
  onCancel,
  type = "text",
}: {
  label: string;
  icon: React.ReactNode;
  value: string | null;
  placeholder: string;
  editing: boolean;
  saving: boolean;
  inputValue: string;
  onChange: (v: string) => void;
  onStart: () => void;
  onSave: () => void;
  onCancel: () => void;
  type?: string;
}) {
  return (
    <div className="group px-1 py-4 sm:px-2 sm:py-5">
      {editing ? (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="min-w-0 flex-1 space-y-1.5">
            <label className="flex items-center gap-2 text-[11px] font-bold tracking-[0.18em] text-[color:var(--theme-primary)]/60 uppercase">
              {icon}
              {label}
            </label>
            <input
              type={type}
              value={inputValue}
              onChange={(e) => onChange(e.target.value)}
              placeholder={placeholder}
              className="w-full rounded-xl border border-[color:var(--theme-primary)]/20 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-[color:var(--theme-primary)] focus:ring-4 focus:ring-[color:var(--theme-primary)]/10"
            />
          </div>
          <div className="flex shrink-0 gap-2">
            <button
              type="button"
              onClick={onSave}
              disabled={saving}
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-[color:var(--theme-primary)] px-4 text-sm font-semibold text-[color:var(--theme-primary-fg)] transition hover:bg-[color:color-mix(in_srgb,var(--theme-primary)_80%,black)] disabled:opacity-50"
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              Guardar
            </button>
            <button
              type="button"
              onClick={onCancel}
              className="inline-flex h-11 items-center rounded-xl px-4 text-sm font-medium text-gray-500 transition hover:bg-gray-100"
            >
              Cancelar
            </button>
          </div>
        </div>
      ) : (
        <div className="flex items-center gap-3 sm:gap-4">
          <span
            aria-hidden="true"
            className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-[color:var(--theme-primary)]/8 text-[color:var(--theme-primary)]"
          >
            {icon}
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-bold tracking-[0.16em] text-gray-400 uppercase">{label}</p>
            <p className="mt-0.5 truncate text-base font-semibold text-gray-900">
              {value || <span className="font-normal italic text-gray-400">{placeholder}</span>}
            </p>
          </div>
          <button
            type="button"
            onClick={onStart}
            aria-label={`Editar ${label}`}
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-gray-400 transition hover:bg-[color:var(--theme-primary)]/8 hover:text-[color:var(--theme-primary)]"
          >
            <Pencil className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}

function ReadOnlyField({
  label,
  icon,
  value,
}: {
  label: string;
  icon: React.ReactNode;
  value: string;
}) {
  return (
    <div className="flex items-center gap-3 px-1 py-4 sm:gap-4 sm:px-2 sm:py-5">
      <span
        aria-hidden="true"
        className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-[color:var(--theme-primary)]/8 text-[color:var(--theme-primary)]"
      >
        {icon}
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[11px] font-bold tracking-[0.16em] text-gray-400 uppercase">{label}</p>
        <p className="mt-0.5 truncate text-base font-semibold text-gray-900">{value}</p>
      </div>
    </div>
  );
}

export function ProfileInfoSection({ profile, onProfileUpdate, onToast }: ProfileInfoSectionProps) {
  const {
    editingName, name, savingName, setName, startEditName, cancelEditName, handleSaveName,
    editingPhone, phone, savingPhone, setPhone, startEditPhone, cancelEditPhone, handleSavePhone,
    editingCedula, cedula, savingCedula, setCedula, startEditCedula, cancelEditCedula, handleSaveCedula,
    editingRecoveryEmail, recoveryEmail, savingRecoveryEmail, setRecoveryEmail,
    startEditRecoveryEmail, cancelEditRecoveryEmail, handleSaveRecoveryEmail,
    showPasswordSection, currentPassword, newPassword, confirmPassword,
    showCurrentPw, showNewPw, savingPassword,
    setCurrentPassword, setNewPassword, setConfirmPassword,
    toggleCurrentPw, toggleNewPw, showPasswordForm, cancelPasswordForm, handleChangePassword,
  } = useProfileInfo({ profile, onProfileUpdate, onToast });

  const providerLabel: Record<string, string> = {
    google: "Google",
    github: "GitHub",
    facebook: "Facebook",
  };

  const initial = profile.name?.charAt(0).toUpperCase() ?? "U";

  return (
    <div className="w-full pb-8">
      {/* Hero de perfil: avatar grande centrado, estilo app moderna */}
      <section className="relative overflow-hidden rounded-[28px] bg-white shadow-[0_20px_50px_-28px_rgba(21,71,52,0.35)]">
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-36 bg-[color:var(--theme-primary)] sm:h-44"
        >
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,color-mix(in_srgb,var(--theme-accent)_35%,transparent),transparent_55%)]" />
          <div className="absolute inset-0 opacity-[0.08]" style={{ backgroundImage: "radial-gradient(circle at 1px 1px, white 1px, transparent 0)", backgroundSize: "18px 18px" }} />
        </div>

        <div className="relative flex flex-col items-center px-5 pt-16 pb-8 text-center sm:px-10 sm:pt-20 sm:pb-10">
          <div className="relative">
            <span
              aria-hidden="true"
              className="absolute -inset-2 rounded-full bg-[color:var(--theme-accent)]/25 blur-xl"
            />
            {profile.image ? (
              <Image
                src={profile.image}
                alt={profile.name ?? "Foto de perfil"}
                width={128}
                height={128}
                className="relative h-28 w-28 rounded-full border-[5px] border-white object-cover shadow-xl ring-1 ring-black/5 sm:h-32 sm:w-32"
              />
            ) : (
              <div className="relative flex h-28 w-28 items-center justify-center rounded-full border-[5px] border-white bg-[color:var(--theme-accent)] text-4xl font-bold text-[color:var(--theme-accent-fg)] shadow-xl ring-1 ring-black/5 sm:h-32 sm:w-32 sm:text-5xl">
                {initial}
              </div>
            )}
          </div>

          <h1
            className="mt-5 text-3xl font-bold tracking-tight text-[color:var(--theme-primary)] sm:text-4xl"
            style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}
          >
            {profile.name ?? "Usuario"}
          </h1>
          <p className="mt-2 flex items-center gap-2 text-sm text-gray-500">
            <Mail className="h-3.5 w-3.5" />
            {profile.email}
          </p>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[color:var(--theme-primary)]/8 px-3.5 py-1.5 text-xs font-semibold text-[color:var(--theme-primary)]">
              <User className="h-3.5 w-3.5" />
              Cliente
            </span>
            {profile.linkedProviders.map((p) => (
              <span
                key={p}
                className="inline-flex items-center gap-1.5 rounded-full bg-gray-100 px-3.5 py-1.5 text-xs font-medium text-gray-600"
              >
                <Chrome className="h-3.5 w-3.5" />
                {providerLabel[p] ?? p}
              </span>
            ))}
            {profile.createdAt ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-gray-100 px-3.5 py-1.5 text-xs font-medium text-gray-600">
                <Calendar className="h-3.5 w-3.5" />
                Desde {formatDate(profile.createdAt)}
              </span>
            ) : null}
          </div>
        </div>
      </section>

      {/* Datos personales */}
      <section className="mt-5 overflow-hidden rounded-[28px] border border-gray-100 bg-white shadow-[0_12px_40px_-24px_rgba(21,71,52,0.28)] sm:mt-6">
        <header className="border-b border-gray-100 px-5 py-4 sm:px-7">
          <p className="text-[11px] font-bold tracking-[0.2em] text-[color:var(--theme-accent)] uppercase">
            Información personal
          </p>
          <h2 className="mt-1 text-lg font-bold text-[color:var(--theme-primary)]" style={{ fontFamily: "Georgia, serif" }}>
            Tus datos de cuenta
          </h2>
        </header>

        <div className="divide-y divide-gray-100 px-4 sm:px-5">
          <EditableField
            label="Nombre"
            icon={<User className="h-5 w-5" />}
            value={profile.name}
            placeholder="Sin nombre"
            editing={editingName}
            saving={savingName}
            inputValue={name}
            onChange={setName}
            onStart={startEditName}
            onSave={handleSaveName}
            onCancel={cancelEditName}
          />
          <EditableField
            label="Teléfono"
            icon={<Phone className="h-5 w-5" />}
            value={profile.phone}
            placeholder="Agregar teléfono"
            editing={editingPhone}
            saving={savingPhone}
            inputValue={phone}
            onChange={setPhone}
            onStart={startEditPhone}
            onSave={handleSavePhone}
            onCancel={cancelEditPhone}
            type="tel"
          />
          <EditableField
            label="Cédula / NIT"
            icon={<CreditCard className="h-5 w-5" />}
            value={profile.cedula}
            placeholder="Agregar cédula o NIT"
            editing={editingCedula}
            saving={savingCedula}
            inputValue={cedula}
            onChange={setCedula}
            onStart={startEditCedula}
            onSave={handleSaveCedula}
            onCancel={cancelEditCedula}
          />
          <ReadOnlyField
            label="Correo electrónico"
            icon={<Mail className="h-5 w-5" />}
            value={profile.email}
          />
          <EditableField
            label="Email de recuperación"
            icon={<MailCheck className="h-5 w-5" />}
            value={profile.recoveryEmail}
            placeholder="Agregar email de recuperación"
            editing={editingRecoveryEmail}
            saving={savingRecoveryEmail}
            inputValue={recoveryEmail}
            onChange={setRecoveryEmail}
            onStart={startEditRecoveryEmail}
            onSave={handleSaveRecoveryEmail}
            onCancel={cancelEditRecoveryEmail}
            type="email"
          />
          <ReadOnlyField
            label="Miembro desde"
            icon={<Calendar className="h-5 w-5" />}
            value={profile.createdAt ? formatDate(profile.createdAt) : "—"}
          />
        </div>
      </section>

      {/* Seguridad */}
      <section className="mt-5 overflow-hidden rounded-[28px] border border-gray-100 bg-white shadow-[0_12px_40px_-24px_rgba(21,71,52,0.28)] sm:mt-6">
        <header className="border-b border-gray-100 px-5 py-4 sm:px-7">
          <p className="text-[11px] font-bold tracking-[0.2em] text-[color:var(--theme-accent)] uppercase">
            Seguridad
          </p>
          <h2 className="mt-1 text-lg font-bold text-[color:var(--theme-primary)]" style={{ fontFamily: "Georgia, serif" }}>
            Acceso a tu cuenta
          </h2>
        </header>

        <div className="px-5 py-5 sm:px-7">
          {profile.hasPassword ? (
            !showPasswordSection ? (
              <button
                type="button"
                onClick={showPasswordForm}
                className="flex w-full items-center gap-4 rounded-2xl border border-gray-100 bg-[color:var(--theme-primary)]/[0.03] px-4 py-4 text-left transition hover:border-[color:var(--theme-primary)]/20 hover:bg-[color:var(--theme-primary)]/[0.06]"
              >
                <span className="grid h-11 w-11 place-items-center rounded-2xl bg-[color:var(--theme-primary)]/10 text-[color:var(--theme-primary)]">
                  <Lock className="h-5 w-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-base font-semibold text-gray-900">Cambiar contraseña</span>
                  <span className="mt-0.5 block text-sm text-gray-500">
                    Actualiza tu clave de acceso cuando lo necesites
                  </span>
                </span>
                <Pencil className="h-4 w-4 shrink-0 text-gray-400" />
              </button>
            ) : (
              <form onSubmit={handleChangePassword} className="space-y-4">
                <h3 className="flex items-center gap-2 text-sm font-bold text-gray-900">
                  <Lock className="h-4 w-4 text-[color:var(--theme-primary)]" />
                  Cambiar contraseña
                </h3>

                <div className="space-y-3">
                  <div className="relative">
                    <input
                      type={showCurrentPw ? "text" : "password"}
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      placeholder="Contraseña actual"
                      required
                      className="w-full rounded-xl border border-gray-200 px-4 py-3 pr-11 text-sm outline-none transition focus:border-[color:var(--theme-primary)] focus:ring-4 focus:ring-[color:var(--theme-primary)]/10"
                    />
                    <button
                      type="button"
                      onClick={toggleCurrentPw}
                      className="absolute top-1/2 right-3 -translate-y-1/2 text-gray-400"
                      aria-label={showCurrentPw ? "Ocultar contraseña" : "Mostrar contraseña"}
                    >
                      {showCurrentPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>

                  <div className="relative">
                    <input
                      type={showNewPw ? "text" : "password"}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Nueva contraseña (mín. 6 caracteres)"
                      required
                      minLength={6}
                      className="w-full rounded-xl border border-gray-200 px-4 py-3 pr-11 text-sm outline-none transition focus:border-[color:var(--theme-primary)] focus:ring-4 focus:ring-[color:var(--theme-primary)]/10"
                    />
                    <button
                      type="button"
                      onClick={toggleNewPw}
                      className="absolute top-1/2 right-3 -translate-y-1/2 text-gray-400"
                      aria-label={showNewPw ? "Ocultar contraseña" : "Mostrar contraseña"}
                    >
                      {showNewPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>

                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirmar nueva contraseña"
                    required
                    minLength={6}
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-[color:var(--theme-primary)] focus:ring-4 focus:ring-[color:var(--theme-primary)]/10"
                  />
                </div>

                <div className="flex flex-wrap gap-3">
                  <button
                    type="submit"
                    disabled={savingPassword}
                    className="inline-flex h-11 items-center gap-2 rounded-xl bg-[color:var(--theme-primary)] px-5 text-sm font-semibold text-[color:var(--theme-primary-fg)] transition hover:bg-[color:color-mix(in_srgb,var(--theme-primary)_80%,black)] disabled:opacity-50"
                  >
                    {savingPassword ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-4 w-4" />}
                    Actualizar contraseña
                  </button>
                  <button
                    type="button"
                    onClick={cancelPasswordForm}
                    className="inline-flex h-11 items-center rounded-xl px-4 text-sm font-medium text-gray-500 transition hover:bg-gray-100"
                  >
                    Cancelar
                  </button>
                </div>
              </form>
            )
          ) : profile.linkedProviders.length > 0 ? (
            <p className="flex items-start gap-3 rounded-2xl bg-[color:var(--theme-primary)]/[0.04] px-4 py-4 text-sm leading-relaxed text-gray-600">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[color:var(--theme-primary)]" />
              <span>
                Tu cuenta usa{" "}
                <strong>{profile.linkedProviders.map((p) => providerLabel[p] ?? p).join(", ")}</strong>{" "}
                para iniciar sesión — no necesitas contraseña.
              </span>
            </p>
          ) : (
            <p className="text-sm text-gray-500">No hay opciones de seguridad adicionales.</p>
          )}
        </div>
      </section>
    </div>
  );
}
