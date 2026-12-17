/**
 * Progressive enhancement for on-site forms (/join, /find-a-place).
 * Validates inputs, posts JSON to POST /api/submit, updates the polite
 * status banner using textContent only, and surfaces an email fallback if the
 * webhook is unconfigured or unavailable.
 */

interface FormMessages {
  form: 'membership' | 'place';
  lang: 'en' | 'bn';
  email: string;
  mailtoSubject: string;
  sending: string;
  saved: string;
  invalid: string;
  requiredField: string;
  tooLongField: string;
  rateLimited: string;
  error: string;
}

const instances = new WeakSet<HTMLFormElement>();

function parseMessages(formEl: HTMLFormElement): FormMessages | null {
  const raw = formEl.dataset.paFormConfig;
  if (!raw) return null;
  try {
    return JSON.parse(raw) as FormMessages;
  } catch {
    return null;
  }
}

function setFieldError(formEl: HTMLFormElement, name: string, message: string): void {
  const input = formEl.querySelector<HTMLInputElement | HTMLTextAreaElement>(`[name="${CSS.escape(name)}"]`);
  const errEl = formEl.querySelector<HTMLElement>(`[data-field-error="${CSS.escape(name)}"]`);
  if (input) {
    if (message) input.setAttribute('aria-invalid', 'true');
    else input.removeAttribute('aria-invalid');
  }
  if (errEl) {
    errEl.textContent = message;
    errEl.hidden = !message;
  }
}

function clearAllErrors(formEl: HTMLFormElement): void {
  formEl.querySelectorAll<HTMLElement>('[data-field-error]').forEach((el) => {
    const key = el.dataset.fieldError;
    if (key) setFieldError(formEl, key, '');
  });
}

function setStatus(
  statusEl: HTMLElement,
  kind: 'idle' | 'sending' | 'saved' | 'error',
  text: string,
  emailFallback?: { email: string; subject: string },
): void {
  statusEl.textContent = '';
  statusEl.dataset.state = kind;
  statusEl.hidden = kind === 'idle' || !text;
  if (!text) return;

  const msgSpan = document.createElement('span');
  msgSpan.textContent = text;
  statusEl.appendChild(msgSpan);

  if (emailFallback) {
    statusEl.appendChild(document.createTextNode(' '));
    const link = document.createElement('a');
    link.href = `mailto:${emailFallback.email}?subject=${encodeURIComponent(emailFallback.subject)}`;
    link.textContent = emailFallback.email;
    statusEl.appendChild(link);
  }
}

export function initPaForm(formEl: HTMLFormElement): void {
  if (instances.has(formEl)) return;
  const cfg = parseMessages(formEl);
  if (!cfg) return;
  instances.add(formEl);

  const submitBtn = formEl.querySelector<HTMLButtonElement>('[data-pa-submit]');
  const statusEl = formEl.querySelector<HTMLElement>('[data-pa-status]');
  if (!submitBtn || !statusEl) return;

  // Clear individual field errors as the visitor edits.
  formEl.addEventListener('input', (event) => {
    const target = event.target;
    if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) {
      if (target.name) setFieldError(formEl, target.name, '');
    }
  });

  formEl.addEventListener('submit', async (event) => {
    event.preventDefault();
    clearAllErrors(formEl);

    const payload: Record<string, string> = {
      form: cfg.form,
      lang: cfg.lang,
    };
    const fd = new FormData(formEl);
    let firstInvalid: HTMLInputElement | HTMLTextAreaElement | null = null;

    formEl.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('input[name], textarea[name]').forEach((el) => {
      if (!el.name || el.name === 'form' || el.name === 'lang') return;
      const val = String(fd.get(el.name) ?? '').trim();
      payload[el.name] = val;
      if (el.required && !val) {
        setFieldError(formEl, el.name, cfg.requiredField);
        if (!firstInvalid) firstInvalid = el;
      } else if (el.maxLength > 0 && val.length > el.maxLength) {
        setFieldError(formEl, el.name, cfg.tooLongField);
        if (!firstInvalid) firstInvalid = el;
      }
    });

    if (firstInvalid) {
      setStatus(statusEl, 'error', cfg.invalid);
      (firstInvalid as HTMLElement).focus();
      return;
    }

    submitBtn.disabled = true;
    setStatus(statusEl, 'sending', cfg.sending);

    try {
      const res = await fetch('/api/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = (await res.json().catch(() => null)) as {
        ok?: boolean;
        status?: string;
        fieldErrors?: Record<string, string>;
      } | null;

      if (res.ok && data?.ok) {
        formEl.reset();
        setStatus(statusEl, 'saved', cfg.saved);
        return;
      }

      if (data?.status === 'invalid' && data.fieldErrors) {
        let focusEl: HTMLElement | null = null;
        for (const [key, code] of Object.entries(data.fieldErrors)) {
          const msg = code === 'too_long' ? cfg.tooLongField : cfg.requiredField;
          setFieldError(formEl, key, msg);
          if (!focusEl) {
            focusEl = formEl.querySelector<HTMLElement>(`[name="${CSS.escape(key)}"]`);
          }
        }
        setStatus(statusEl, 'error', cfg.invalid);
        focusEl?.focus();
        return;
      }

      if (data?.status === 'rate_limited') {
        setStatus(statusEl, 'error', cfg.rateLimited);
        return;
      }

      setStatus(statusEl, 'error', cfg.error, {
        email: cfg.email,
        subject: cfg.mailtoSubject,
      });
    } catch {
      setStatus(statusEl, 'error', cfg.error, {
        email: cfg.email,
        subject: cfg.mailtoSubject,
      });
    } finally {
      submitBtn.disabled = false;
    }
  });
}

document.querySelectorAll<HTMLFormElement>('form[data-pa-form]').forEach(initPaForm);
