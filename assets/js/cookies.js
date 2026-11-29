// /assets/js/cookies.js
(function () {
  // ====== Конфиг из страницы ======
  const CFG      = window.ANALYTICS_CONFIG || {};
  const GA_ID    = (CFG.GA_ID || "").trim();     // напр. "G-ABC1234"
  const YM_ID    = Number(CFG.YM_ID || 0) || 0;  // напр. 12345678
  const VERSION  = String(CFG.consentVersion || "v1");
  const LS_KEY   = `cookieConsent.${VERSION}`;

  // Исключение собственного трафика из аналитики на этом браузере.
  // Включить один раз: добавить ?exclude_me=1 к адресу сайта.
  const INTERNAL_KEY = "site:excludeAnalytics";
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get("exclude_me") === "1") {
      localStorage.setItem(INTERNAL_KEY, "1");
      params.delete("exclude_me");
      const query = params.toString();
      history.replaceState({}, "", location.pathname + (query ? "?" + query : "") + location.hash);
    } else if (params.get("exclude_me") === "0") {
      localStorage.removeItem(INTERNAL_KEY);
      params.delete("exclude_me");
      const query = params.toString();
      history.replaceState({}, "", location.pathname + (query ? "?" + query : "") + location.hash);
    }
  } catch (_) {}
  const isInternalTraffic = () => {
    try { return localStorage.getItem(INTERNAL_KEY) === "1"; }
    catch (_) { return false; }
  };

  // ====== Заглушка Consent Mode (v2): denied по умолчанию ======
  window.dataLayer = window.dataLayer || [];
  window.gtag = function(){ dataLayer.push(arguments); };
  gtag('consent', 'default', {
    ad_storage: 'denied',
    analytics_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    wait_for_update: 500
  });

  // ====== Тексты RU/FR ======
  const lang = (document.documentElement.lang || "ru").toLowerCase().startsWith("fr") ? "fr" : "ru";
  const T = lang === "fr" ? {
    title:  "🍪 Cookies",
    text:   "Nous utilisons des cookies essentiels pour le bon fonctionnement du site et, avec votre accord, l’analyse (GA4 / Yandex) pour améliorer nos services.",
    accept: "Tout accepter",
    essential: "Essentiels seulement"
  } : {
    title:  "🍪 Cookies",
    text:   "Мы используем необходимые файлы cookie для работы сайта и, с вашего согласия, аналитику (GA4 / Яндекс) для улучшения сервиса.",
    accept: "Согласиться",
    essential: "Только необходимые"
  };

  // ====== Стили баннера ======
  const style = document.createElement("style");
  style.textContent = `
#ck-banner{position:fixed;left:1rem;right:1rem;bottom:1rem;z-index:9999;max-width:900px;margin:auto;
  background:#fff;border:1px solid #e6e6e6;box-shadow:0 10px 30px rgba(0,0,0,.08);padding:14px 16px;border-radius:12px;
  font:14px/1.45 Inter,system-ui,-apple-system,Segoe UI,Roboto,Arial}
#ck-banner h3{margin:0 0 6px 0;font-size:16px;color:#0D2B1E}
#ck-banner p{margin:0 0 10px 0}
#ck-banner .row{display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap}
#ck-banner button{cursor:pointer;border:1px solid #d0d0d0;background:#fff;border-radius:10px;padding:8px 12px;font-weight:600}
#ck-banner .primary{background:#0D2B1E;color:#fff;border-color:#0D2B1E}
  `;
  document.head.appendChild(style);

  // ====== Разметка баннера ======
  const box = document.createElement("div");
  box.id = "ck-banner";
  box.innerHTML = `
    <h3>${T.title}</h3>
    <p>${T.text}</p>
    <div class="row">
      <button id="ck-essential">${T.essential}</button>
      <button id="ck-accept" class="primary">${T.accept}</button>
    </div>
  `;

  // Показ баннера
  function show() {
    if (!document.getElementById("ck-banner")) {
      if (document.body) document.body.appendChild(box);
      else document.addEventListener("DOMContentLoaded", () => document.body.appendChild(box), {once:true});
    }
  }

  // Сохраняем выбор пользователя
  function save(consent) {
    try { localStorage.setItem(LS_KEY, JSON.stringify(consent)); } catch(_) {}
  }

  // ====== Подключение аналитики ======
  function loadScript(src, onload, onerror) {
    const s = document.createElement("script");
    s.async = true;
    s.src = src;
    if (onload) s.addEventListener("load", onload, { once: true });
    if (onerror) s.addEventListener("error", onerror, { once: true });
    document.head.appendChild(s);
    return s;
  }

  // Google Analytics 4
  function enableGA() {
    if (isInternalTraffic() || !GA_ID || window.__ga_enabled__) return;
    window.__ga_enabled__ = "loading";

    // Разрешаем только аналитическое хранилище: рекламные функции сайту не нужны.
    gtag("consent", "update", {
      analytics_storage: "granted",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied"
    });
    gtag("js", new Date());
    gtag("config", GA_ID, { anonymize_ip: true, send_page_view: true });

    loadScript(
      "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(GA_ID),
      function () {
        window.__ga_enabled__ = true;
        console.log("[cookies] GA4 loaded:", GA_ID);
      },
      function () {
        window.__ga_enabled__ = false;
        console.error("[cookies] GA4 failed to load. Check network/ad blocker/CSP:", GA_ID);
      }
    );
  }

  // Яндекс.Метрика
  function enableYM() {
    if (isInternalTraffic() || !YM_ID || window.__ym_enabled__) return;
    window.__ym_enabled__ = true;

    (function(m,e,t,r,i,k,a){
      m[i]=m[i]||function(){ (m[i].a=m[i].a||[]).push(arguments); };
      m[i].l=1*new Date();
      k=e.createElement(t),a=e.getElementsByTagName(t)[0];
      k.async=1;k.src=r;a.parentNode.insertBefore(k,a);
    })(window, document, "script", "https://mc.yandex.ru/metrika/tag.js", "ym");

    window.ym(YM_ID, "init", {
      clickmap:true, trackLinks:true, accurateTrackBounce:true, webvisor:true
    });
    console.log("[cookies] Yandex Metrica enabled:", YM_ID);
  }

  function apply(consent) {
    if (isInternalTraffic()) return;
    if (consent && consent.analytics) {
      enableGA();
      enableYM();
      trackProgramView();
    }
  }

  // Единая аналитика событий на всех страницах сайта.
  function trackEvent(name, params) {
    if (isInternalTraffic()) return;
    const data = params || {};
    if (window.__ga_enabled__ && typeof window.gtag === "function") {
      window.gtag("event", name, data);
    }
    if (window.__ym_enabled__ && typeof window.ym === "function") {
      window.ym(YM_ID, "reachGoal", name, data);
    }
  }

  document.addEventListener("click", function (event) {
    const link = event.target && event.target.closest
      ? event.target.closest("a, button, [data-whatsapp], [data-telegram]")
      : null;
    if (!link) return;

    const href = (link.getAttribute("href") || "").toLowerCase();
    const label = (link.innerText || link.getAttribute("aria-label") || link.title || "").trim().slice(0, 100);
    let method = "";
    if (link.hasAttribute("data-whatsapp") || /wa\.me|whatsapp/.test(href)) method = "whatsapp";
    else if (link.hasAttribute("data-telegram") || /t\.me|telegram/.test(href)) method = "telegram";
    else if (href.startsWith("tel:")) method = "phone";
    else if (href.startsWith("mailto:")) method = "email";
    if (method) trackEvent("contact_click", { contact_method: method, link_url: href, link_text: label });
  }, true);

  document.addEventListener("submit", function (event) {
    const form = event.target;
    if (form && form.tagName === "FORM") {
      trackEvent("lead_form_submit", {
        form_id: form.id || "",
        form_name: form.getAttribute("name") || "",
        page_path: location.pathname
      });
    }
  }, true);

  // Отдельное событие просмотра программы. Отправляем после согласия,
  // даже если DOMContentLoaded уже произошёл до нажатия «Согласиться».
  let programViewTracked = false;
  function trackProgramView() {
    if (programViewTracked || !window.__ga_enabled__ || isInternalTraffic()) return;
    const page = document.querySelector("[data-program-id]");
    if (!page) return;
    programViewTracked = true;
    trackEvent("view_program", {
      program_id: page.getAttribute("data-program-id") || "",
      program_title: page.getAttribute("data-program-title") || document.title
    });
  }
  document.addEventListener("DOMContentLoaded", trackProgramView, { once: true });

  // ====== Обработчики ======
  function acceptAll() {
    const c = { essential:true, analytics:true, ts:Date.now() };
    save(c); apply(c); box.remove();
  }
  function essentialsOnly() {
    const c = { essential:true, analytics:false, ts:Date.now() };
    save(c); box.remove();
  }

  function bind() {
    const yes = document.getElementById("ck-accept");
    const no  = document.getElementById("ck-essential");
    if (yes && no) {
      yes.addEventListener("click", acceptAll, {once:true});
      no.addEventListener("click", essentialsOnly, {once:true});
    }
  }

  // ====== API доступно даже при ранее сохранённом выборе ======
  window.cookieConsent = {
    reset() { try { localStorage.removeItem(LS_KEY); } catch(_) {} location.reload(); },
    open()  { show(); bind(); },
    excludeMyTraffic() { try { localStorage.setItem(INTERNAL_KEY, "1"); } catch(_) {} location.reload(); },
    includeMyTraffic() { try { localStorage.removeItem(INTERNAL_KEY); } catch(_) {} location.reload(); },
    isInternalTraffic: isInternalTraffic
  };
  window.cookieConsentReset = window.cookieConsent.reset;

  // Сохранённый выбор применяем без повторного показа баннера.
  let saved = null;
  try { saved = JSON.parse(localStorage.getItem(LS_KEY) || "null"); } catch (_) {}
  if (saved) {
    apply(saved);
  } else {
    show();
    if (document.readyState === "complete" || document.readyState === "interactive") bind();
    else document.addEventListener("DOMContentLoaded", bind, {once:true});
  }
})();
