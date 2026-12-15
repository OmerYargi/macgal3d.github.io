"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef, useState } from "react";
import { Send } from "lucide-react";
import { sendContact, type ContactState } from "./submit";
import { ContactSuccess } from "./ContactSuccess";

const initial: ContactState = { status: "idle" };

/** Girdi ve metin alanı ortak görünümü: beyaz yüzey, ince çerçeve; odakta vurgu rengi, hatada uyarı rengi */
const control =
  "w-full rounded-btn border border-ink/50 bg-surface px-4 py-3 text-ink transition-[border-color,box-shadow] placeholder:text-muted focus:border-primary focus:ring-3 focus:ring-primary/20 focus:outline-none aria-invalid:border-alert aria-invalid:focus:ring-alert/20";
const labelCls = "mb-2 block text-sm font-medium text-ink";
const errorCls = "mt-1.5 text-sm text-alert";

type FieldName = keyof NonNullable<ContactState["fieldErrors"]>;

export function ContactForm() {
  // "Yeni bir mesaj gönder" → key değişir, form (ve action durumu) sıfırdan oluşturulur
  const [round, setRound] = useState(0);
  return <ContactFormInner key={round} onReset={() => setRound((r) => r + 1)} />;
}

function ContactFormInner({ onReset }: { onReset: () => void }) {
  const [state, action, pending] = useActionState(sendContact, initial);
  // Bot tespiti için formun ekrana geldiği an — hidrasyon uyumsuzluğu olmasın diye istemcide atanır
  // (ilk yükleme anı sabit tutulur; form sıfırlansa da yeniden yazılır)
  const startedAt = useRef<HTMLInputElement>(null);
  const mountedAt = useRef(0);
  useEffect(() => {
    mountedAt.current ||= Date.now();
  }, []);
  // onSubmit, FormData oluşturulmadan önce çalışır
  const stamp = () => {
    if (startedAt.current) startedAt.current.value = String(mountedAt.current);
  };

  if (state.status === "success") {
    return <ContactSuccess firstName={state.sender?.firstName} email={state.sender?.email} onReset={onReset} />;
  }

  const field = (name: FieldName, label: string, placeholder: string, type = "text") => {
    const err = state.fieldErrors?.[name];
    return (
      <div>
        <label htmlFor={name} className={labelCls}>
          {label} <span className="text-alert">*</span>
        </label>
        <input
          id={name}
          name={name}
          type={type}
          required
          defaultValue={state.values?.[name]}
          placeholder={placeholder}
          aria-invalid={!!err}
          aria-describedby={err ? `${name}-error` : undefined}
          autoComplete={name === "firstName" ? "given-name" : name === "lastName" ? "family-name" : name === "email" ? "email" : "off"}
          className={control}
        />
        {err && (
          <p id={`${name}-error`} className={errorCls}>
            {err}
          </p>
        )}
      </div>
    );
  };

  const msgErr = state.fieldErrors?.message;

  return (
    <form action={action} onSubmit={stamp} noValidate className="relative space-y-5">
      <input ref={startedAt} type="hidden" name="startedAt" defaultValue="" />
      {/* Honeypot — insanlar görmez, botlar doldurur */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label htmlFor="website">Web siteniz</label>
        <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {field("firstName", "İsim", "Bir isim girin")}
        {field("lastName", "Soyisim", "Bir soyisim girin")}
        {field("email", "E-posta Adresi", "E-posta adresinizi girin", "email")}
        {field("subject", "Konu", "Size nasıl yardımcı olabiliriz?")}
      </div>

      <div>
        <label htmlFor="message" className={labelCls}>
          Mesajınız <span className="text-alert">*</span>
        </label>
        <textarea
          id="message"
          name="message"
          required
          rows={7}
          defaultValue={state.values?.message}
          placeholder="Mesajınızı buraya yazın"
          aria-invalid={!!msgErr}
          aria-describedby={msgErr ? "message-error" : undefined}
          className={`${control} resize-y`}
        />
        {msgErr && (
          <p id="message-error" className={errorCls}>
            {msgErr}
          </p>
        )}
      </div>

      <p className="text-sm leading-6">
        Formu göndererek kişisel verilerinizin talebinizi yanıtlamak amacıyla işlenmesine ilişkin{" "}
        <Link href="/gizlilik-politikasi/" className="link">
          Gizlilik Politikası
        </Link>
        &apos;nı okuduğunuzu kabul etmiş olursunuz.
      </p>

      {state.status === "error" && state.message && (
        <p role="alert" className="rounded-btn border border-alert/30 bg-surface px-4 py-3 text-sm text-alert">
          {state.message}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="btn-primary disabled:cursor-wait disabled:opacity-70"
      >
        {pending ? "Gönderiliyor…" : "Mesajınızı Gönderin"}
        <Send aria-hidden="true" className="size-4" />
      </button>
    </form>
  );
}
