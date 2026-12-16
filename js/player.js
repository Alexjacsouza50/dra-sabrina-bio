const modal=document.querySelector('dialog'), slot=document.querySelector('#player');
for(const btn of document.querySelectorAll('.hear')){
 const card=btn.closest('article'),title=card.querySelector('h3').textContent;
 btn.setAttribute('aria-label','Assistir com áudio — '+title);
 btn.onclick=()=>{
  const frame=document.createElement('iframe');
  frame.src=card.querySelector('.reel-link').href+'embed/';
  frame.title=title;
  frame.allow='autoplay; fullscreen; encrypted-media; picture-in-picture';
  slot.replaceChildren(frame);
  modal.querySelector('strong').textContent=title;
  modal.showModal();
  videos.forEach(v=>v.pause());
 };
}
modal.onclose=()=>{slot.replaceChildren();updatePreviews()};
modal.onclick=e=>{if(e.target===modal) modal.close()};
