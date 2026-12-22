'use strict';
(() => {
  const labels = {
    fr: ['Montant actualisé le', 'Taux de change du', 'Conversions indisponibles', 'Montant indisponible'],
    pt: ['Total atualizado em', 'Taxas de câmbio de', 'Conversões indisponíveis', 'Total indisponível'],
    es: ['Importe actualizado el', 'Tipos de cambio del', 'Conversiones no disponibles', 'Importe no disponible'],
    en: ['Total updated on', 'Exchange rates dated', 'Conversions unavailable', 'Total unavailable']
  };
  const counterLabels = {fr:['Montant de départ (hors dons reçus)','Grâce à votre générosité'],pt:['Valor inicial (sem doações recebidas)','Graças à sua generosidade'],es:['Importe inicial (sin donaciones recibidas)','Gracias a su generosidad'],en:['Starting amount (excluding donations received)','Thanks to your generosity']};
  const locales = {fr:'fr-FR', pt:'pt-BR', es:'es-AR', en:'en'};
  const currencies = ['BRL','ARS','USD','CAD'];
  const sections = [...document.querySelectorAll('.translation')];
  const links = [...document.querySelectorAll('nav a')];
  function show(lang) {
    if (!Object.hasOwn(labels, lang)) lang = 'fr';
    sections.forEach(s => { s.hidden = s.id !== lang; });
    links.forEach(a => a.setAttribute('aria-current', String(a.dataset.language === lang)));
    document.documentElement.lang = locales[lang];
  }
  links.forEach(a => a.addEventListener('click', e => { e.preventDefault(); show(a.dataset.language); }));
  show(location.hash.slice(1) || 'fr');
  const validDate = s => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) &&
    Number.isFinite(Date.parse(s)) && new Date(s).toISOString().slice(0,10) === s &&
    Date.parse(s) <= Date.now() + 86400000;
  const fmtDate = (s, lang) => new Intl.DateTimeFormat(locales[lang], {dateStyle:'medium',timeZone:'UTC'}).format(new Date(s));
  const money = (n,c,lang) => new Intl.NumberFormat(locales[lang], {style:'currency',currency:c,currencyDisplay:c==='EUR'?'symbol':'code',maximumFractionDigits:2}).format(n);
  async function getJson(url) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);
    try {
      const r = await fetch(url, {signal:controller.signal,credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',cache:'no-store'});
      if (!r.ok || !r.headers.get('content-type')?.includes('json')) throw Error('Invalid response');
      return await r.json();
    } finally { clearTimeout(timeout); }
  }
  async function run() {
    let amount;
    try {
      const d = await getJson('./cagnotte.json');
      if (!d || typeof d.montant_eur !== 'number' || !Number.isFinite(d.montant_eur) ||
          d.montant_eur < 0 || d.montant_eur > Number.MAX_SAFE_INTEGER/100 ||
          Math.abs(d.montant_eur*100 - Math.round(d.montant_eur*100)) > 0.00001 ||
          !validDate(d.actualise_le)) throw Error('Invalid total');
      amount = d.montant_eur;
      sections.forEach(s => {
        s.querySelector('.received').textContent = money(amount,'EUR',s.id);
        s.querySelector('.counter-label').textContent = counterLabels[s.id][d.montant_depart === true ? 0 : 1];
        s.querySelector('.amount-date').textContent = labels[s.id][0] + ' ' + fmtDate(d.actualise_le,s.id);
      });
    } catch {
      sections.forEach(s => {s.querySelector('.amount-date').textContent = labels[s.id][3];});
      return;
    }
    try {
      const rows = await getJson('https://api.frankfurter.dev/v2/rates?base=EUR&quotes=BRL,ARS,USD,CAD');
      if (!Array.isArray(rows)) throw Error('Invalid rates');
      const rates = new Map();
      for (const c of currencies) {
        const candidates = rows.filter(r => r && r.base === 'EUR' && r.quote === c);
        if (candidates.length !== 1) continue;
        const r = candidates[0];
        if (typeof r.rate !== 'number' || !Number.isFinite(r.rate) || r.rate <= 0 ||
            !Number.isFinite(amount*r.rate) || !validDate(r.date) || Date.now() - Date.parse(r.date) > 7*86400000) continue;
        rates.set(c,r);
      }
      if (rates.size !== currencies.length) throw Error('Incomplete rates');
      sections.forEach(s => {
        const target = s.querySelector('.rates');
        const dates = new Set();
        for (const c of currencies) {
          const r = rates.get(c); dates.add(r.date);
          const item = document.createElement('span');
          item.textContent = '≈ ' + money(amount*r.rate,c,s.id);
          if (new Set([...rates.values()].map(x=>x.date)).size > 1) item.textContent += ' (' + fmtDate(r.date,s.id) + ')';
          target.appendChild(item);
        }
        s.querySelector('.rate-date').textContent = labels[s.id][1] + ' ' + [...dates].sort().map(d=>fmtDate(d,s.id)).join(' / ') + ' · Frankfurter';
      });
    } catch {
      sections.forEach(s => {s.querySelector('.rates').replaceChildren();s.querySelector('.rate-date').textContent = labels[s.id][2];});
    }
  }
  run();
})();
