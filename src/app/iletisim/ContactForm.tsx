"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef, useState } from "react";
import { Send } from "lucide-react";
import { sendContact, type ContactState } from "./submit";
import { ContactSuccess } from "./ContactSuccess";

const initial: ContactState = { status: "idle" };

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
        <label htmlFor={name} className="mb-2 block text-heading">
          {label} <span className="text-primary">*</span>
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
          className="w-full rounded-md border border-line bg-[#f5f6fa] px-6 py-3.5 text-heading placeholder:text-body/70 focus:border-blue focus:bg-white focus:outline-none aria-invalid:border-primary"
        />
        {err && (
          <p id={`${name}-error`} className="mt-1.5 text-sm text-primary">
            {err}
          </p>
        )}
      </div>
    );
  };

  const msgErr = state.fieldErrors?.message;

  return (
    <form action={action} onSubmit={stamp} noValidate className="relative space-y-6">
      <input ref={startedAt} type="hidden" name="startedAt" defaultValue="" />
      {/* Honeypot — insanlar görmez, botlar doldurur */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label htmlFor="website">Web siteniz</label>
        <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {field("firstName", "İsim", "Bir isim girin")}
        {field("lastName", "Soyisim", "Bir soyisim girin")}
        {field("email", "E-posta Adresi", "E-posta adresinizi girin", "email")}
        {field("subject", "Konu", "Size nasıl yardımcı olabiliriz?")}
      </div>

      <div>
        <label htmlFor="message" className="mb-2 block text-heading">
          Mesajınız <span className="text-primary">*</span>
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
          className="w-full rounded-md border border-line bg-[#f5f6fa] px-6 py-4 text-heading placeholder:text-body/70 focus:border-blue focus:bg-white focus:outline-none aria-invalid:border-primary"
        />
        {msgErr && (
          <p id="message-error" className="mt-1.5 text-sm text-primary">
            {msgErr}
          </p>
        )}
      </div>

      <p className="text-sm leading-6">
        Formu göndererek kişisel verilerinizin talebinizi yanıtlamak amacıyla işlenmesine ilişkin{" "}
        <Link href="/gizlilik-politikasi/" className="text-blue underline underline-offset-2">
          Gizlilik Politikası
        </Link>
        &apos;nı okuduğunuzu kabul etmiş olursunuz.
      </p>

      {state.status === "error" && state.message && (
        <p role="alert" className="rounded-md bg-primary/10 px-4 py-3 text-sm text-primary-dark">
          {state.message}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="btn bg-blue px-7 py-3.5 text-white hover:bg-navy disabled:cursor-wait disabled:opacity-70"
      >
        {pending ? "Gönderiliyor…" : "Mesajınızı Gönderin"}
        <Send aria-hidden="true" className="size-4" />
      </button>
    </form>
  );
}
