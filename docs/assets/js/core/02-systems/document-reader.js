// Shared Docs-style outline enhancement. Reading never depends on hidden panels.
export function bindDocumentReaders(root=document){
  root.querySelectorAll('[data-document-reader]').forEach(page=>{
    if(page.dataset.readerBound)return;
    page.dataset.readerBound='true';
    if(page.hasAttribute('data-reader-progress')){bindReadingProgress(page);return;}
    const summary=page.querySelector('.document-reader__toc summary');
    if(summary){
      const label=document.createElement('span');
      label.textContent=summary.textContent;
      summary.replaceChildren(label);
      const focus=document.createElement('button');
      focus.type='button';
      focus.className='document-reader__focus';
      focus.setAttribute('aria-label','Hide navigation for focused reading');
      focus.setAttribute('aria-pressed','false');
      const icon=document.createElement('img');
      icon.className='document-reader__focus-icon ui-icon-theme-aware';
      icon.setAttribute('data-monochrome','true');
      icon.src='/registry/icons/public/assets/core/identity/access/visibility-off.svg';
      icon.alt='';
      icon.setAttribute('aria-hidden','true');
      focus.append(icon);
      focus.addEventListener('click',event=>{
        event.preventDefault();
        event.stopPropagation();
        const active=page.dataset.readerFocus!=='true';
        page.dataset.readerFocus=String(active);
        focus.setAttribute('aria-pressed',String(active));
        focus.setAttribute('aria-label',active?'Show reading navigation':'Hide navigation for focused reading');
        icon.src=active?'/registry/icons/public/assets/core/identity/access/visibility-on.svg':'/registry/icons/public/assets/core/identity/access/visibility-off.svg';
      });
      summary.append(focus);
    }
    const links=[...page.querySelectorAll('.document-reader__toc a')];
    const sections=links.map(link=>page.querySelector(link.hash)).filter(Boolean);
    const compact=matchMedia('(max-width: 1024px), (hover: none), (pointer: coarse)');
    const disclosures=[...page.querySelectorAll('[data-reader-disclosure]')];
    const resetDisclosures=()=>disclosures.forEach(group=>{group.open=!compact.matches;});
    resetDisclosures();
    compact.addEventListener('change',resetDisclosures);
    addEventListener('pageshow',resetDisclosures);
    let frame=0;
    const update=()=>{
      frame=0;
      const threshold=Math.max(innerHeight*0.22,120);
      const active=sections.reduce((current,section)=>section.getBoundingClientRect().top<=threshold?section:current,sections[0]);
      links.forEach(link=>link.setAttribute('aria-current',String(link.hash===`#${active?.id}`)));
    };
    const observe=()=>{if(!frame)frame=requestAnimationFrame(update);};
    addEventListener('scroll',observe,{passive:true});
    update();
  });
}

function bindReadingProgress(page){
 const article=page.querySelector('.document-reader__article'),track=page.querySelector('[data-reading-progress]'),thumb=page.querySelector('[data-reading-thumb]');
 if(!article||!track||!thumb)return;
 const compact=matchMedia('(max-width: 1024px), (pointer: coarse)');
 let navigation=null,resizeObserver;
 const toggle=page.querySelector('[data-reader-nav-toggle]'),links=page.querySelector('[data-reader-navigation]');
 const setNavigation=open=>{if(!toggle||!links)return;toggle.setAttribute('aria-expanded',String(open));const label=toggle.querySelector('[data-reader-nav-label]');if(label)label.textContent=open?toggle.dataset.hideLabel:toggle.dataset.showLabel;links.hidden=!open;page.dataset.readerFocus=String(!open);};
 const reset=()=>setNavigation(!compact.matches);
 reset();compact.addEventListener('change',reset);
 let frame=0;
 const update=()=>{
  frame=0;
  const currentNavigation=document.querySelector('.institutional-menu')||document.querySelector('.site-navigation')||document.querySelector('.docs-header')||document.querySelector('.site-header');
  if(currentNavigation!==navigation){if(navigation)resizeObserver?.unobserve(navigation);navigation=currentNavigation;if(navigation)resizeObserver?.observe(navigation);}
  const bounds=article.getBoundingClientRect(),header=navigation?.getBoundingClientRect().height||0,visible=Math.max(1,innerHeight-header);
  page.style.setProperty('--reader-header-height',`${header}px`);
  const progress=bounds.height<=visible?1:Math.min(1,Math.max(0,(header-bounds.top)/(bounds.height-visible)));
  const active=bounds.height>visible&&scrollY>0&&bounds.bottom>header&&bounds.top<innerHeight;
  page.dataset.readerProgressVisible=String(active);track.setAttribute('aria-hidden',String(!active));
  thumb.style.transform=`translate(-50%,${progress*Math.max(0,track.clientHeight-thumb.clientHeight)}px)`;
  track.setAttribute('aria-valuenow',String(Math.round(progress*100)));
  const sections=[...article.querySelectorAll('section[id]')];
  const current=sections.reduce((active,section)=>section.getBoundingClientRect().top<=header+visible*.22?section:active,sections[0]);
  track.setAttribute('aria-valuetext',(current?.querySelector('h2')?.textContent||'Reading')+' · '+Math.round(progress*100)+'%');
 };
 const observe=()=>{if(!frame)frame=requestAnimationFrame(update);};
 if(toggle)toggle.onclick=()=>{setNavigation(toggle.getAttribute('aria-expanded')!=='true');observe();};
 addEventListener('scroll',observe,{passive:true});addEventListener('resize',observe);addEventListener('pageshow',observe);
 document.addEventListener('fragment:mounted',observe);
 if(typeof ResizeObserver==='function'){resizeObserver=new ResizeObserver(observe);resizeObserver.observe(article);}
 document.fonts?.ready.then(observe);update();
}
