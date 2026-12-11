'use client';

import { useState } from 'react';
import type { Settings } from '@/lib/content';

const OK = '2px solid #7fc34b';
const ERR = '2px solid red';

/**
 * Request form. Submits to Netlify Forms (form "contact", registered via public/__forms.html).
 * Same fields and validation as the original Bitrix form (name + phone required).
 */
export default function ContactForm({ form, lang }: { form: Settings['form']; lang: string }) {
  const [values, setValues] = useState({ name: '', phone: '', email: '', comment: '' });
  const [touched, setTouched] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState(false);

  const set = (k: keyof typeof values) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setValues({ ...values, [k]: e.target.value });

  const border = (v: string) => (touched ? { border: v.trim() ? OK : ERR } : undefined);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (!values.name.trim() || !values.phone.trim()) return;
    setError(false);
    try {
      const res = await fetch('/__forms.html', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({ 'form-name': 'contact', language: lang, ...values }).toString(),
      });
      if (!res.ok) throw new Error(String(res.status));
      setSent(true);
    } catch {
      setError(true);
    }
  };

  return (
    <div className="container-fluid form-block">
      <form className="container" name="contact" onSubmit={submit} noValidate>
        <div className="row">
          <div className="col-lg-12">
            <p className="h2">{form.title}</p>
            <p className="subh1">{form.subtitle}</p>
          </div>
          <div className="col-lg-4">
            <div className="f-bl">
              <input id="name" name="name" placeholder={form.namePlaceholder} value={values.name} onChange={set('name')} style={border(values.name)} />
            </div>
            <div className="f-bl">
              <input id="phone" name="phone" type="tel" placeholder={form.phonePlaceholder} value={values.phone} onChange={set('phone')} style={border(values.phone)} />
            </div>
            <div className="f-bl">
              <input id="mail" name="email" type="email" placeholder={form.emailPlaceholder} value={values.email} onChange={set('email')} />
            </div>
          </div>
          <div className="col-lg-5">
            <div className="f-bl">
              <textarea id="text" name="comment" placeholder={form.commentPlaceholder} value={values.comment} onChange={set('comment')} />
            </div>
          </div>
          <div className="col-lg-3">
            <div className="simple-box">
              <p>{form.requiredNote}</p>
            </div>
            <input type="submit" className="submit" value={form.submitLabel} />
          </div>
          <div className="ok-tab col-12">
            {sent && <div className="thk wrapper">{form.successMessage}</div>}
            {error && <div className="thk wrapper">Error. Please try again later.</div>}
          </div>
        </div>
      </form>
    </div>
  );
}
