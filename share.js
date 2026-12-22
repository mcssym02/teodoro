'use strict';
(() => {
  const languages = {
    fr: {title:"Olá, mundo! Eu sou o Teodoro!",text:"Découvrez le faire-part de Teodoro ❤️",copied:"Lien copié !",unavailable:"Le partage sera disponible après la publication du faire-part.",manual:"Copiez ce lien :"},
    pt: {title:"Olá, mundo! Eu sou o Teodoro!",text:"Conheça o anúncio de nascimento do Teodoro ❤️",copied:"Link copiado!",unavailable:"O compartilhamento estará disponível após a publicação do anúncio.",manual:"Copie este link:"},
    es: {title:"Olá, mundo! Eu sou o Teodoro!",text:"Descubre el anuncio de nacimiento de Teodoro ❤️",copied:"¡Enlace copiado!",unavailable:"Podrás compartir el anuncio una vez publicado.",manual:"Copia este enlace:"},
    en: {title:"Olá, mundo! Eu sou o Teodoro!",text:"Discover Teodoro’s birth announcement ❤️",copied:"Link copied!",unavailable:"Sharing will be available after the announcement is published.",manual:"Copy this link:"}
  };
  const root=document.documentElement;
  const preview=root.dataset.privatePreview==='true';
  function publicUrl(lang) {
    if(preview||!root.dataset.shareUrl) return null;
    try {
      const u=new URL(root.dataset.shareUrl);
      if(u.protocol!=='https:'||u.username||u.password||u.search||u.hash||u.origin!==location.origin) return null;
      u.hash=lang; return u.href;
    } catch { return null; }
  }
  document.querySelectorAll('.share-panel').forEach(panel=>{
    const lang=panel.dataset.lang, t=languages[lang];
    if(!t)return;
    const status=panel.querySelector('.share-status'), field=panel.querySelector('.share-link');
    function reset(){status.textContent='';field.hidden=true;field.value='';}
    panel.addEventListener('toggle',()=>{if(!panel.open)reset();});
    panel.querySelectorAll('button[data-share-action]').forEach(button=>button.addEventListener('click',async()=>{
      reset();
      const url=publicUrl(lang);
      if(!url){status.textContent=t.unavailable;return;}
      const action=button.dataset.shareAction;
      if(action==='whatsapp'||action==='facebook'){
        const target=action==='whatsapp'?'https://wa.me/?text='+encodeURIComponent(t.text+'\n'+url):'https://www.facebook.com/sharer/sharer.php?u='+encodeURIComponent(url);
        window.open(target,'_blank','noopener,noreferrer');return;
      }
      if(action==='native'&&typeof navigator.share==='function'){
        try {await navigator.share({title:t.title,text:t.text,url});return;}catch(e){if(e?.name==='AbortError')return;}
      }
      try {await navigator.clipboard.writeText(url);status.textContent=t.copied;}
      catch {field.value=url;field.hidden=false;status.textContent=t.manual;field.focus();field.select();}
    }));
  });
})();
