import { z } from "zod";
import { site } from "@/lib/site";

/*
 * İletişim formu — tarayıcıda çalışır (statik site; sunucu yok).
 * Doğrulama burada yapılır, mesaj Web3Forms'a gönderilir, Web3Forms da site.contactFormKey'in bağlı olduğu
 * e-posta adresine iletir. Ziyaretçinin e-postası yanıt adresi (reply-to) olarak kullanılır.
 */

export type ContactState = {
  status: "idle" | "success" | "error";
  message?: string;
  fieldErrors?: Partial<Record<Field, string>>;
  // Hata durumunda React 19 formu sıfırladığı için girilen değerler geri gönderilir
  values?: Partial<Record<Field, string>>;
  // Başarı ekranında kişiselleştirme için (yalnızca gerçek gönderimde dolu)
  sender?: { firstName: string; email: string };
};

type Field = "firstName" | "lastName" | "email" | "subject" | "message";

const schema = z.object({
  firstName: z.string().trim().min(2, "Lütfen adınızı girin.").max(60),
  lastName: z.string().trim().min(2, "Lütfen soyadınızı girin.").max(60),
  email: z.email("Geçerli bir e-posta adresi girin.").max(120),
  subject: z.string().trim().min(3, "Lütfen bir konu girin.").max(150),
  message: z.string().trim().min(10, "Mesajınız en az 10 karakter olmalı.").max(5000),
});

const ENDPOINT = "https://api.web3forms.com/submit";

// Aynı tarayıcıdan 10 dakikada en çok 5 gönderim (yalnızca kazara tekrarları önler; asıl spam süzgeci Web3Forms'tadır)
const WINDOW_MS = 10 * 60 * 1000;
const LIMIT = 5;
const STORE_KEY = "mobvend-contact-sent";
function rateLimited() {
  try {
    const now = Date.now();
    const recent = (JSON.parse(localStorage.getItem(STORE_KEY) ?? "[]") as number[]).filter((t) => now - t < WINDOW_MS);
    if (recent.length >= LIMIT) return true;
    localStorage.setItem(STORE_KEY, JSON.stringify([...recent, now]));
  } catch {
    // gizli sekme vb.: sınır uygulanmaz
  }
  return false;
}

const SUCCESS = "Mesajınız alındı. En kısa sürede size dönüş yapacağız.";

export async function sendContact(_prev: ContactState, formData: FormData): Promise<ContactState> {
  // Bot tuzakları: gizli alan dolu ya da form 3 saniyeden kısa sürede gönderilmişse sessizce "başarılı" dön
  const honeypot = formData.get("website");
  const startedAt = Number(formData.get("startedAt"));
  if (honeypot || !startedAt || Date.now() - startedAt < 3000) {
    return { status: "success", message: SUCCESS };
  }

  const values = Object.fromEntries(
    (["firstName", "lastName", "email", "subject", "message"] as const).map((k) => [k, String(formData.get(k) ?? "")]),
  ) as Record<Field, string>;

  const parsed = schema.safeParse(values);
  if (!parsed.success) {
    const fieldErrors: ContactState["fieldErrors"] = {};
    for (const issue of parsed.error.issues) {
      fieldErrors[issue.path[0] as Field] ??= issue.message;
    }
    return { status: "error", message: "Lütfen işaretli alanları kontrol edin.", fieldErrors, values };
  }

  if (!site.contactFormKey) {
    return { status: "error", message: `Mesajınız şu anda gönderilemiyor. Lütfen ${site.email} adresine doğrudan yazın.`, values };
  }
  if (rateLimited()) {
    return { status: "error", message: "Çok fazla deneme yapıldı. Lütfen birkaç dakika sonra tekrar deneyin.", values };
  }

  const { firstName, lastName, email, subject, message } = parsed.data;
  const name = `${firstName} ${lastName}`;

  try {
    const res = await fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        access_key: site.contactFormKey,
        subject: `[mobvend.com] ${subject}`,
        from_name: "MOBVEND Web",
        name,
        email,
        replyto: email,
        konu: subject,
        message,
      }),
    });
    const data = (await res.json().catch(() => ({}))) as { success?: boolean };
    if (!res.ok || !data.success) throw new Error(`HTTP ${res.status}`);
  } catch (err) {
    console.error("[contact] Gönderim hatası:", err);
    return {
      status: "error",
      message: `Mesajınız gönderilemedi. Lütfen tekrar deneyin veya ${site.email} adresine yazın.`,
      values,
    };
  }

  return { status: "success", message: SUCCESS, sender: { firstName, email } };
}
