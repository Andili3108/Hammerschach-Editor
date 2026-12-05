'use strict';

function openFirstStepsDialog(){
  if(!firstStepsBackdrop) return;
  firstStepsBackdrop.hidden = false;
  setTimeout(() => {
    try{
      if(firstStepsScroll){
        firstStepsScroll.scrollTop = 0;
        firstStepsScroll.focus();
      }
    } catch(_){}
  }, 0);
}
function closeFirstStepsDialog(){
  if(firstStepsBackdrop) firstStepsBackdrop.hidden = true;
}
if(firstStepsOpenBtn) firstStepsOpenBtn.addEventListener('click', openFirstStepsDialog);
if(firstStepsCloseBtn) firstStepsCloseBtn.addEventListener('click', closeFirstStepsDialog);
if(firstStepsBackdrop) firstStepsBackdrop.addEventListener('click', ev => { if(ev.target === firstStepsBackdrop) closeFirstStepsDialog(); });
document.addEventListener('keydown', ev => { if(ev.key === 'Escape' && firstStepsBackdrop && !firstStepsBackdrop.hidden) closeFirstStepsDialog(); });

function openInfoDialog(){
  if(!infoBackdrop) return;
  infoBackdrop.hidden = false;
  setTimeout(() => {
    try{ if(infoScroll) infoScroll.focus(); }
    catch(_){}
  }, 0);
}
function closeInfoDialog(){
  if(infoBackdrop) infoBackdrop.hidden = true;
}
if(infoGuideOpenBtn) infoGuideOpenBtn.addEventListener('click', openInfoDialog);
if(infoCloseBtn) infoCloseBtn.addEventListener('click', closeInfoDialog);
if(infoBackdrop) infoBackdrop.addEventListener('click', ev => { if(ev.target === infoBackdrop) closeInfoDialog(); });
document.addEventListener('keydown', ev => { if(ev.key === 'Escape' && infoBackdrop && !infoBackdrop.hidden) closeInfoDialog(); });

const webAppBackdrop = document.getElementById('webAppBackdrop');
const webAppScroll = webAppBackdrop.querySelector('.info-scroll');
document.getElementById('webAppOpenBtn').addEventListener('click', () => {
  webAppScroll.querySelectorAll('details[open]').forEach(section => { section.open = false; });
  webAppBackdrop.hidden = false;
  webAppScroll.scrollTop = 0;
  webAppScroll.focus();
});

function closeWebAppDialog(){
  webAppBackdrop.hidden = true;
  const mobileMenu = document.getElementById('mobileNavTestOpen');
  (mobileMenu.getClientRects().length ? mobileMenu : infoMenuBtn).focus();
}
document.getElementById('webAppCloseBtn').addEventListener('click', closeWebAppDialog);
webAppBackdrop.addEventListener('click', event => {
  if(event.target === webAppBackdrop) closeWebAppDialog();
});
document.addEventListener('keydown', event => {
  if(event.key === 'Escape' && !webAppBackdrop.hidden) closeWebAppDialog();
});
