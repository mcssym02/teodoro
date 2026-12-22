'use strict';
(() => {
 const langs=['fr','pt','es','en'];
 const catalog=[
 ['🇪🇺',['Europe','Europa','Europa','Europe'],[['wero','Wero · Nickel'],['sepa','SEPA · Wise EUR'],['card-eur','Carte bancaire · Papayoux','Cartão · Papayoux','Tarjeta · Papayoux','Bank card · Papayoux']]],
 ['🇺🇸',['États-Unis','Estados Unidos','Estados Unidos','United States'],[['ach','ACH · Wise USD'],['card-usd','Carte bancaire · USD → EUR','Cartão · USD → EUR','Tarjeta · USD → EUR','Bank card · USD → EUR']]],
 ['🇨🇦',['Canada','Canadá','Canadá','Canada'],[['interac','Interac · Wise CAD']]],
 ['🇧🇷',['Brésil','Brasil','Brasil','Brazil'],[['pix','Pix · Wise BRL']]],
 ['🇦🇷',['Argentine','Argentina','Argentina','Argentina'],[['cocos','Virement en pesos argentins (ARS)','Transferência em pesos argentinos (ARS)','Transferencia en pesos argentinos (ARS)','Bank transfer in Argentine pesos (ARS)']]],
 ['🌐',['Wise — Wisetag','Wise — Wisetag','Wise — Wisetag','Wise — Wisetag'],[['wisetag','Wisetag · Wise']]],
 ['',['Cryptomonnaies','Criptomoedas','Criptomonedas','Cryptocurrencies'],[['usdc','USDC · Base'],['eurc','EURC · Base']]]];
 const labels={
 fr:['Choisissez votre région ou votre moyen de paiement','Moyens de paiement à venir.','Continuer vers le paiement','Prévisualisation privée : aucun paiement réel.','Vous pourrez laisser un message après votre paiement.','Indisponible — validation en cours'],
 pt:['Escolha sua região ou forma de pagamento','Dados de pagamento em breve.','Continuar para o pagamento','Prévia privada: sem pagamento real.','Você poderá deixar uma mensagem após o pagamento.','Indisponível — aguardando validação'],
 es:['Elige tu región o medio de pago','Medios de pago próximamente.','Continuar al pago','Vista privada: sin pagos reales.','Podrás dejar un mensaje después del pago.','No disponible — pendiente de validación'],
 en:['Choose your region or payment method','Payment options coming soon.','Continue to payment','Private preview: no actual payment.','You can leave a message after payment.','Unavailable — pending validation']
 };
 const cardFeeNote={"fr":"Des frais seront déduits du montant reçu.","pt":"Serão descontadas taxas do valor recebido.","es":"Se descontarán comisiones del importe recibido.","en":"Fees will be deducted from the amount received."};
 const buttonLabels={fr:'Participer à la cagnotte ❤️',pt:'Participar da vaquinha ❤️',es:'Participar en la colecta ❤️',en:'Contribute to the baby fund ❤️'};
 const demo=document.documentElement.dataset.privatePreview==='true';
 const make=(tag,txt,cls)=>{const n=document.createElement(tag);if(txt)n.textContent=txt;if(cls)n.className=cls;return n;};
 function validForm(raw){try{const u=new URL(raw);return u.origin==='https://script.google.com'&&/^\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(u.pathname)&&!u.search&&!u.hash&&!u.username&&!u.password?u:null;}catch{return null;}}
 function render(cfg){
  const form=validForm(cfg.formUrl),enabled=Array.isArray(cfg.enabled)?cfg.enabled:[], cardReady=cfg.papayouxReady===true;
  for(const section of document.querySelectorAll('.translation')){
   const lang=section.id,i=langs.indexOf(lang),l=labels[lang];if(!l)continue;
   const box=section.querySelector('.methods'),pending=section.querySelector('.pending');box.replaceChildren();
   const groups=catalog.map(([flag,names,rows])=>[flag,names[i],rows.filter(([id])=>(!id.startsWith('card-')||cardReady)&&(demo||form&&enabled.includes(id)))]).filter(g=>g[2].length);
   pending.hidden=groups.length>0;pending.textContent=l[1];const heading=section.querySelector('.payment h3');if(heading)heading.hidden=groups.length>0;if(!groups.length)continue;
   const trigger=make('button',buttonLabels[lang],'pay-action');trigger.type='button';trigger.setAttribute('aria-expanded','false');const panel=make('div',null,'payment-selection');panel.hidden=true;trigger.addEventListener('click',()=>{panel.hidden=!panel.hidden;trigger.setAttribute('aria-expanded',String(!panel.hidden));});box.append(trigger,panel);panel.append(make('p',l[0],'pay-note'));if(demo)panel.append(make('p',l[3],'pay-note'));
   for(const [flag,name,rows] of groups){const region=make('details',null,'pay-region');region.append(make('summary',(flag?flag+' ':'')+name));
    for(const item of rows){const id=item[0],method=make('details',null,'pay-method'),body=make('div',null,'pay-body');method.append(make('summary',item[i+1]||item[1]),body);
     if(id.startsWith('card-')&&!cardReady){body.append(make('p',l[5],'pay-note'));}
     else{if(id.startsWith('card-'))body.append(make('p',cardFeeNote[lang],'pay-note'));body.append(make('p',l[4],'pay-note'));const a=make('a',l[2],'pay-action');if(demo){a.href='tests/form-demo.html?lang='+lang+'&method='+id;}else{const u=new URL(form.href);u.searchParams.set('lang',lang);u.searchParams.set('method',id);a.href=u.href;}a.target='_blank';a.rel='noopener noreferrer';body.append(a);}
     region.append(method);
    }panel.append(region);
   }
  }
 }
 if(demo){render({});return;}
 const c=new AbortController(),timer=setTimeout(()=>c.abort(),6000);
 fetch('./payment-config.json',{credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',cache:'no-store',signal:c.signal}).then(r=>{if(!r.ok)throw Error('config');return r.json();}).then(render).catch(()=>render({})).finally(()=>clearTimeout(timer));
})();
