'use client';

import { useEffect, useSyncExternalStore } from 'react';

/**
 * English / Italian switch, the same mechanism as the Masterclass portal's: Google Translate reads the
 * `googtrans` cookie ("/en/it") on load, so choosing a language sets the cookie and reloads.
 * English is the source language and needs no script at all.
 */
const LANGUAGES = [
  { code: 'en', label: 'English' },
  { code: 'it', label: 'Italiano' },
] as const;
type Lang = (typeof LANGUAGES)[number]['code'];

declare global {
  interface Window {
    googleTranslateInit?: () => void;
    google?: { translate: { TranslateElement: new (opts: object, id: string) => unknown } };
  }
}

const currentLang = (): Lang => (/googtrans=\/en\/it/.test(document.cookie) ? 'it' : 'en');

function setLang(lang: Lang) {
  // Clear on the host and its parent domain (Google may set either), then set the new value.
  const host = location.hostname;
  for (const domain of ['', `; domain=${host}`, `; domain=.${host.split('.').slice(-2).join('.')}`]) {
    document.cookie = `googtrans=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${domain}`;
  }
  if (lang !== 'en') document.cookie = `googtrans=/en/${lang}; path=/; max-age=31536000`;
  location.reload();
}

/** Google wraps translated text in <font> nodes, which can trip React's DOM updates; tolerate that (facebook/react#11538). */
function patchDomForTranslation() {
  const proto = Node.prototype as Node & { __gtPatched?: boolean };
  if (proto.__gtPatched) return;
  proto.__gtPatched = true;
  const remove = proto.removeChild;
  proto.removeChild = function <T extends Node>(this: Node, child: T): T {
    if (child.parentNode !== this) return child;
    return remove.call(this, child) as T;
  };
  const insert = proto.insertBefore;
  proto.insertBefore = function <T extends Node>(this: Node, node: T, ref: Node | null): T {
    if (ref && ref.parentNode !== this) return node;
    return insert.call(this, node, ref) as T;
  };
}

const noop = () => () => {};

let loaded = false;
function loadTranslator() {
  if (loaded || document.getElementById('google-translate-script')) return;
  loaded = true;
  patchDomForTranslation();
  if (!document.getElementById('google_translate_element')) {
    const el = document.createElement('div');
    el.id = 'google_translate_element';
    el.style.display = 'none';
    document.body.appendChild(el);
  }
  window.googleTranslateInit = () =>
    new window.google!.translate.TranslateElement(
      { pageLanguage: 'en', includedLanguages: 'en,it', autoDisplay: false },
      'google_translate_element'
    );
  const s = document.createElement('script');
  s.id = 'google-translate-script';
  s.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateInit';
  s.async = true;
  document.body.appendChild(s);
}

/** `light` = white text over the home video; `dark` = ink text on the white header. */
export default function LanguageSwitch({ tone = 'dark', className = '' }: { tone?: 'light' | 'dark'; className?: string }) {
  // The cookie only changes with a reload, so there is nothing to subscribe to. The server renders English.
  const lang = useSyncExternalStore(noop, currentLang, () => 'en' as Lang);

  useEffect(() => {
    if (lang !== 'en') loadTranslator();
  }, [lang]);

  const idle = tone === 'light' ? 'text-white/60 hover:text-white' : 'text-ink/50 hover:text-ink';
  const on = tone === 'light' ? 'text-white' : 'text-accent';

  return (
    <div role="group" aria-label="Language" translate="no" className={`notranslate flex items-center gap-2 mono-tag text-[11px] xl:text-xs ${className}`}>
      {LANGUAGES.map((l, i) => (
        <span key={l.code} className="flex items-center gap-2">
          {i > 0 && <span className={tone === 'light' ? 'text-white/30' : 'text-ink/20'}>|</span>}
          <button
            type="button"
            onClick={() => l.code !== lang && setLang(l.code)}
            aria-pressed={l.code === lang}
            title={l.label}
            className={`transition-colors ${l.code === lang ? on : idle}`}
          >
            {l.code.toUpperCase()}
          </button>
        </span>
      ))}
    </div>
  );
}
