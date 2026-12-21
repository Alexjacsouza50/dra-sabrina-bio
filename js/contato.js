(() => {
  'use strict';
  const id = 'G-NSNVSBGMEZ';
  const key = 'sabrina:metricas:v1';
  const origin = 'https://drasabrinaalves.com';
  const isHome = location.pathname === '/';
  // Não incluir a URL específica do procedimento, parâmetros ou texto dos links.
  const context = {
    page_location: origin + (isHome ? '/' : '/guia'),
    page_title: isHome ? 'Dra. Sabrina Alves' : 'Guia de consulta',
    page_referrer: ''
  };
  let active = false;
  function tag() { window.dataLayer.push(arguments); }
  function start() {
    if (active || location.origin !== origin) return;
    active = true;
    window.dataLayer = window.dataLayer || [];
    tag('consent', 'default', {
      analytics_storage:'granted', ad_storage:'denied',
      ad_user_data:'denied', ad_personalization:'denied'
    });
    tag('js', new Date());
    tag('config', id, {
      ...context, send_page_view:false, allow_google_signals:false,
      allow_ad_personalization_signals:false, cookie_expires:15552000
    });
    tag('event', 'page_view', context);
    const script = document.createElement('script');
    script.async = true;
    script.referrerPolicy = 'no-referrer';
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
    document.head.append(script);
  }
  document.addEventListener('click', e => {
    if (!active) return;
    const link = e.target.closest('a');
    if (!link) return;
    const canal = link.hostname === 'wa.me' ? 'whatsapp'
      : link.protocol === 'tel:' ? 'telefone'
      : link.classList.contains('reviews') ? 'avaliacoes'
      : link.hostname === 'www.google.com' ? 'mapa'
      : link.hostname === 'www.instagram.com' ? 'instagram' : '';
    if (!canal) return;
    const posicao = link.closest('header') ? 'inicio' : link.closest('#contato') ? 'contato'
      : link.closest('.reel') ? 'videos' : 'conteudo';
    tag('event', 'clique_' + canal, {...context, canal, posicao});
  });
  const box = document.createElement('section');
  box.id = 'preferencias-metricas';
  box.setAttribute('aria-label','Preferências de cookies');
  box.innerHTML = `<style>
    #preferencias-metricas{box-sizing:border-box;position:fixed;z-index:999;bottom:max(14px,env(safe-area-inset-bottom));right:16px;width:min(428px,calc(100% - 32px));max-height:80vh;overflow:auto;background:#fffaf5;color:#432f26;border:1px solid #dbccbd;padding:18px 21px;border-radius:20px;box-shadow:0 10px 40px #2f1b132b;text-align:left;font:15px/1.4 "Hanken Grotesk",Hanken,system-ui,sans-serif}
    #preferencias-metricas[hidden]{display:none}
    #preferencias-metricas p{font:inherit;color:inherit;margin:0 0 13px}
    #preferencias-metricas a{color:inherit;text-decoration:underline}
    #preferencias-metricas div{display:flex;gap:10px}
    #preferencias-metricas button{flex:1;cursor:pointer;min-height:44px;font:inherit;border:1px solid #674b39;border-radius:30px;color:#432f26;background:transparent}
    #preferencias-metricas button:last-child{background:#432f26;color:white}
    #rever-cookies{cursor:pointer;display:block;margin:12px auto 0;color:inherit;font:inherit;text-decoration:underline;text-underline-offset:3px;background:none;border:0;padding:8px}
  </style><p>Podemos usar cookies do Google Analytics para medir visitas e cliques, inclusive no WhatsApp? Você pode mudar sua escolha no rodapé. <a href="https://policies.google.com/technologies/partner-sites?hl=pt-BR" target="_blank" rel="noopener noreferrer">Saiba mais</a></p>
  <div><button type="button">Recusar</button><button type="button">Aceitar</button></div>`;
  const review = document.createElement('button');
  review.id = 'rever-cookies';
  review.type = 'button';
  review.textContent = 'Preferências de cookies';
  const [no, yes] = box.querySelectorAll('button');
  let choice;
  try { choice = localStorage.getItem(key); } catch {}
  box.hidden = choice === 'sim' || choice === 'nao';
  document.body.append(box);
  (document.querySelector('footer') || document.body).append(review);
  review.onclick = () => { box.hidden = false; no.focus({preventScroll:true}); };
  function choose(allow) {
    try { localStorage.setItem(key, allow ? 'sim' : 'nao'); } catch {}
    box.hidden = true;
    if (allow) { start(); return; }
    if (active) {
      active = false;
      window['ga-disable-' + id] = true;
      for (const name of ['_ga', '_ga_' + id.slice(2)]) {
        for (const domain of ['', '; Domain=drasabrinaalves.com']) {
          document.cookie = name + '=; Max-Age=0; Path=/' + domain;
        }
      }
      location.reload();
    }
  }
  no.onclick = () => choose(false);
  yes.onclick = () => choose(true);
  if (choice === 'sim') start();
})();
