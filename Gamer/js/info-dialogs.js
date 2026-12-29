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

const helpGuide = (() => {
  const faq = document.getElementById('faqScroll');
  const search = document.getElementById('guideSearch');
  const group = document.getElementById('guideGroup');
  const result = document.getElementById('guideResult');
  const top = document.getElementById('guideTop');
  const toggle = document.getElementById('guideSwitch');
  const sections = Array.from(infoScroll.querySelectorAll('section'));
  const chapters = Array.from(infoScroll.querySelectorAll('details'));
  const text = chapters.map(item => item.textContent.replace(/\s+/g,' ').toLocaleLowerCase('de'));
  sections.forEach((section,i) => group.add(new Option(section.querySelector('h4').textContent,String(i))));
  function filter(){
    const term = search.value.trim().toLocaleLowerCase('de');
    group.value = '';
    let count = 0;
    chapters.forEach((item,i) => {
      item.open = false;
      item.hidden = !text[i].includes(term);
      if(!item.hidden) count++;
    });
    sections.forEach(section => section.hidden = !section.querySelector('details:not([hidden])'));
    result.hidden = !term;
    result.textContent = count ? count + ' passende Kapitel' : 'Kein Treffer. Versuche einen kürzeren Suchbegriff.';
    infoScroll.scrollTop = 0;
  }
  function jump(node){
    node.focus({preventScroll:true});
    node.scrollIntoView({block:'start',inline:'nearest'});
  }
  function show(isFaq, number){
    infoBackdrop.hidden = false;
    document.getElementById('infoTitle').textContent = isFaq ? 'Häufige Fragen (FAQ)' : 'Gamer – Handbuch';
    infoScroll.hidden = isFaq;
    faq.hidden = !isFaq;
    search.parentElement.hidden = isFaq;
    toggle.textContent = isFaq ? 'Handbuch' : 'FAQ';
    top.textContent = isFaq ? '↑ Fragen' : '↑ Inhalt';
    search.value = '';
    filter();
    faq.querySelectorAll('details[open]').forEach(item => item.open = false);
    const pane = isFaq ? faq : infoScroll;
    pane.scrollTop = 0;
    pane.focus({preventScroll:true});
    if(number){
      const target = chapters.find(item => item.querySelector('summary').textContent.startsWith(number + '. '));
      if(target){ target.open = true; jump(target.querySelector('summary')); }
    }
  }
  search.addEventListener('input', filter);
  group.addEventListener('change', () => {
    const section = group.value === '' ? null : sections[Number(group.value)];
    search.value = '';
    filter();
    if(section) jump(section.querySelector('h4'));
  });
  for(const pane of [infoScroll,faq]){
    pane.addEventListener('toggle', event => {
      const item = event.target;
      if(!item.open) return;
      pane.querySelectorAll('details[open]').forEach(other => { if(other !== item) other.open = false; });
      const heading = item.querySelector('summary');
      if(heading.getBoundingClientRect().top < pane.getBoundingClientRect().top ||
         heading.getBoundingClientRect().bottom > pane.getBoundingClientRect().bottom - 80)
        heading.scrollIntoView({block:'start'});
    },true);
  }
  faq.querySelectorAll('[data-guide]').forEach(button => button.addEventListener('click',()=>show(false,button.dataset.guide)));
  toggle.addEventListener('click',()=>show(faq.hidden));
  top.addEventListener('click',()=>show(!faq.hidden));
  document.getElementById('faqOpenBtn').addEventListener('click',()=>{
    if(typeof closeEmbeddedTools === 'function') closeEmbeddedTools();
    show(true);
  });
  infoBackdrop.addEventListener('keydown',event=>{
    if(event.key !== 'Tab') return;
    const first = faq.hidden ? search : faq;
    if(event.shiftKey && document.activeElement === first){ event.preventDefault(); infoCloseBtn.focus(); }
    else if(!event.shiftKey && document.activeElement === infoCloseBtn){ event.preventDefault(); first.focus(); }
  });
  return {show};
})();
function openInfoDialog(){ helpGuide.show(false); }
function closeInfoDialog(){
  if(!infoBackdrop || infoBackdrop.hidden) return;
  infoBackdrop.hidden = true;
  const mobile = document.getElementById('mobileNavTestOpen');
  (mobile?.getClientRects().length ? mobile : infoMenuBtn)?.focus({preventScroll:true});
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
