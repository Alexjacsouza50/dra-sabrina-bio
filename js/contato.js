// Sem cookies, persistência, texto de mensagens ou envio para terceiros.
document.addEventListener('click',event=>{
  const link=event.target.closest('a');
  if(!link)return;
  let canal;
  if(link.hostname==='wa.me') canal='whatsapp';
  else if(link.protocol==='tel:') canal='telefone';
  else if(link.classList.contains('reviews')) canal='avaliacoes';
  else if(link.hostname==='www.google.com') canal='mapa';
  else if(link.hostname==='www.instagram.com') canal='instagram';
  if(!canal)return;
  const posicao=link.closest('header')?'inicio':link.closest('#contato')?'contato':link.closest('.reel')?'videos':'conteudo';
  window.dataLayer=window.dataLayer||[];
  window.dataLayer.push({event:'clique_contato',canal,posicao});
});
