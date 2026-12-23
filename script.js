// ---------- page links ----------
// Each service has its own page. Old one-page links (/#security etc.) forward to the new page.
const ROUTES={"home":"/","consulting":"/about/","var":"/about/","about":"/about/","staffaug":"/staff-augmentation/","security":"/security/","voicedata":"/voice-data/","contact":"/contact/"};
const legacy=location.hash.slice(1);
if(legacy!=='home'&&ROUTES[legacy]&&/(^\/$|\/index\.html$)/.test(location.pathname))location.replace(ROUTES[legacy]);
function track(name,params){if(window.gtag)window.gtag('event',name,params);}
// Remember the first page of this visit and where the visitor came from, so a lead can be traced to its article or search
let LANDING={page:location.pathname,from:document.referrer?new URL(document.referrer).hostname:'direct'};
try{const saved=sessionStorage.getItem('itsn_landing');if(saved)LANDING=JSON.parse(saved);else sessionStorage.setItem('itsn_landing',JSON.stringify(LANDING));}catch(e){}
// Button clicks. Most buttons open another page, and the browser used to leave before the click reached
// Analytics, so cta_click was lost. For same-tab links on this site: send the click first, then open the page
// (at most 0.7 s later, even if Analytics is blocked or slow).
document.querySelectorAll('a.btn').forEach(a=>a.addEventListener('click',e=>{
  const params={cta_label:a.textContent.trim(),cta_target:a.getAttribute('href')};
  const href=a.getAttribute('href')||'';
  const sameTab=/^\/(?!\/)/.test(href)&&!a.target&&e.button===0&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey&&!e.defaultPrevented;
  if(!sameTab||!window.gtag||window['ga-disable-G-4NRDP2X7Q0']){track('cta_click',params);return;}
  e.preventDefault();
  let gone=false;const go=()=>{if(gone)return;gone=true;location.href=a.href;};
  window.gtag('event','cta_click',Object.assign(params,{transport_type:'beacon',event_callback:go,event_timeout:700}));
  setTimeout(go,700);
}));
// Phone and email links anywhere on the page (header, footer, contact page)
document.addEventListener('click',e=>{
  const a=e.target.closest&&e.target.closest('a[href^="tel:"],a[href^="mailto:"]');if(!a)return;
  const tel=a.getAttribute('href').startsWith('tel:');
  track(tel?'phone_click':'email_click',{link_location:a.closest('footer')?'footer':a.closest('header')?'header':'page'});
});

// ---------- mobile menu ----------
const nav=document.getElementById('nav'),menuBtn=document.getElementById('menuBtn');
function closeMenu(){nav.classList.remove('open');menuBtn.setAttribute('aria-expanded','false');}
menuBtn.addEventListener('click',()=>{
  const open=nav.classList.toggle('open');
  menuBtn.setAttribute('aria-expanded',open?'true':'false');
});
// Services dropdown: click (or tap) opens and closes it; clicking elsewhere or pressing Escape closes it
document.querySelectorAll('.nav-dd').forEach(dd=>{
  const btn=dd.querySelector('.nav-dd-btn');
  const set=o=>{dd.classList.toggle('open',o);btn.setAttribute('aria-expanded',o?'true':'false');};
  btn.addEventListener('click',e=>{e.stopPropagation();set(!dd.classList.contains('open'));});
  document.addEventListener('click',e=>{if(!dd.contains(e.target))set(false);});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&dd.classList.contains('open')){set(false);btn.focus();}});
  dd.addEventListener('focusout',e=>{if(!dd.contains(e.relatedTarget)&&window.matchMedia('(min-width:1141px)').matches)set(false);});
});

// ---------- forms (emailed to info@itsecuritynow.com via FormSubmit) ----------
const FORM_ENDPOINT='https://formsubmit.co/ajax/info@itsecuritynow.com';
// If Cloudflare's check breaks (outage, address not allowed in the widget settings), let real people still send the form.
// Only set-up (1xxxxx) and loading (200xxx) errors count; failed bot checks (300xxx, 600xxx) stay blocked.
window.itsnTurnstileError=code=>{if(/^(1\d{5}|200\d{3})$/.test(String(code)))window.itsnTurnstileFailed=true;return true;};
document.querySelectorAll('[data-form]').forEach(f=>{
  // Someone started typing in the form: lets Analytics show how many start but don't send
  f.addEventListener('focusin',()=>{if(f.dataset.started)return;f.dataset.started='1';track('form_start',{form_name:f.dataset.form||'unknown'});});
  f.addEventListener('submit',async e=>{
    e.preventDefault();
    if(f.querySelector('[name="_honey"]').value)return; // spam bot
    const note=f.querySelector('.form-note');
    const btn=f.querySelector('button[type="submit"]');
    const label=btn.textContent;
    const data=Object.fromEntries(new FormData(f));
    // Cloudflare Turnstile spam check. If Cloudflare's check could not load at all, the form still sends so no lead is lost.
    const ts=f.querySelector('.cf-turnstile');
    const tsReset=()=>{try{if(ts&&window.turnstile)window.turnstile.reset(ts);}catch(_){}};
    if(ts&&window.turnstile&&!window.itsnTurnstileFailed&&!data['cf-turnstile-response']){
      note.textContent='Please wait for the security check above the button to finish, then try again.';
      note.classList.add('show','error');
      return;
    }
    delete data['cf-turnstile-response'];
    data._subject='New website enquiry: '+(f.dataset.form||'Contact form')+' — '+(data.name||'');
    data._template='table';
    data._replyto=data.email;
    data.landing_page=LANDING.page;data.came_from=LANDING.from;
    btn.disabled=true;btn.textContent='Sending…';
    note.classList.remove('show','error');
    // The form service can be slow (tested Dec 2026: up to ~90s). Tell people to wait instead of leaving.
    const slow=setTimeout(()=>{note.textContent='Still sending — this can take up to a minute. Please keep this page open.';note.classList.add('show');},8000);
    const ctrl=window.AbortController?new AbortController():null;
    const stop=ctrl?setTimeout(()=>ctrl.abort(),150000):null;
    try{
      const res=await fetch(FORM_ENDPOINT,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(data),signal:ctrl?ctrl.signal:undefined});
      const out=await res.json().catch(()=>({}));
      if(!res.ok||out.success===false||out.success==='false')throw new Error(out.message||res.status);
      note.textContent='Thanks — an ITSN expert will be in touch shortly.';
      note.classList.add('show');
      track('generate_lead',{form_name:f.dataset.form||'unknown',landing_page:LANDING.page,came_from:LANDING.from});
      f.reset();
    }catch(err){
      // Don't lose the lead: offer a ready-to-send email with what they typed.
      const body=['name','email','phone','organization','company','message'].filter(k=>data[k]).map(k=>k[0].toUpperCase()+k.slice(1)+': '+data[k]).join('\n');
      const mail='mailto:info@itsecuritynow.com?subject='+encodeURIComponent('Website enquiry: '+(f.dataset.form||'Contact'))+'&body='+encodeURIComponent(body);
      note.textContent='Sorry, your message didn’t send. ';
      const a=document.createElement('a');a.href=mail;a.textContent='Click here to email it to us instead';
      a.addEventListener('click',()=>track('form_mailto_fallback',{form_name:f.dataset.form||'unknown'}));
      note.append(a,' (your message is already filled in), or email info@itsecuritynow.com.');
      track('form_error',{form_name:f.dataset.form||'unknown',error:String(err&&err.name==='AbortError'?'timeout':(err&&err.message)||'unknown').slice(0,90)});
      note.classList.add('show','error');
    }finally{
      clearTimeout(slow);if(stop)clearTimeout(stop);
      tsReset(); // each check can be used once
      btn.disabled=false;btn.textContent=label;
    }
  });
});

// ---------- scroll reveal ----------
document.querySelectorAll('section').forEach(s=>{
  if(s.classList.contains('hero')||s.classList.contains('page-hero')||document.querySelector('.article-body'))return;
  s.classList.add('reveal');
});
if('IntersectionObserver' in window){
  const io=new IntersectionObserver(entries=>{
    entries.forEach(entry=>{
      if(entry.isIntersecting){entry.target.classList.add('in-view');io.unobserve(entry.target);}
    });
  },{threshold:.12,rootMargin:'0px 0px -8% 0px'});
  document.querySelectorAll('section.reveal').forEach(s=>io.observe(s));
}else{
  document.querySelectorAll('section.reveal').forEach(s=>s.classList.add('in-view'));
}
