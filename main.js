(function(){
 const root=document.documentElement, toggle=document.querySelector('.theme-switch');
 function updateThemeButton(){
   const label=root.dataset.tone==='ink'?'Switch to light mode':'Switch to dark mode';
   toggle.setAttribute('aria-label',label);
   toggle.title=label;
   document.querySelector('meta[name="theme-color"]').content=getComputedStyle(root).getPropertyValue('--base').trim();
 }
 updateThemeButton();
 toggle.addEventListener('click',()=>{
   const next=root.dataset.tone==='ink'?'mineral':'ink';
   // Apply the new palette together, without replaying individual hover transitions.
   root.classList.add('changing-theme');
   root.dataset.tone=next;
   updateThemeButton();
   requestAnimationFrame(()=>root.classList.remove('changing-theme'));
   try{localStorage.setItem('xc-tone',next)}catch{}
   const url=new URL(location.href);
   if(url.searchParams.has('tone')){
     url.searchParams.set('tone',next);
     try{history.replaceState(history.state,'',url)}catch{}
   }
 });
 const menu=document.querySelector('.menu'),nav=document.querySelector('nav');
 function openNav(on){
   menu.setAttribute('aria-expanded',String(on));
   menu.setAttribute('aria-label',on?'Close navigation':'Open navigation');
   nav.classList.toggle('open',on);
 }
 menu.addEventListener('click',()=>openNav(!nav.classList.contains('open')));
 document.addEventListener('click',e=>{if(!menu.contains(e.target))openNav(false)});
 document.addEventListener('keydown',e=>{
   if(e.key==='Escape'&&nav.classList.contains('open')){openNav(false);menu.focus()}
 });
 document.addEventListener('focusin',e=>{if(!e.target.closest('header'))openNav(false)});
 matchMedia('(max-width:760px)').addEventListener('change',()=>openNav(false));
 const sections=[...nav.querySelectorAll('a')].map(link=>({link,section:document.querySelector(link.hash)}));
 const header=document.querySelector('header');
 let selected,queued=false;
 function updateSection(){
   queued=false;
   const line=header.offsetHeight+Math.min(window.innerHeight*.2,150);
   const bottom=window.scrollY+window.innerHeight>=root.scrollHeight-2;
   let current;
   for(const {section,link} of sections){
     const r=section.getBoundingClientRect();
     if(r.top<=line && r.bottom>line)current=link;
     if(bottom && r.bottom>header.offsetHeight && link.hash===location.hash){current=link;break}
   }
   if(bottom && !current)current=sections[sections.length-1].link;
   if(selected===current)return;
   selected?.removeAttribute('aria-current');
   current?.setAttribute('aria-current','location');
   selected=current;
 }
 function scheduleUpdate(){
   if(!queued){queued=true;requestAnimationFrame(updateSection)}
 }
 window.addEventListener('scroll',scheduleUpdate,{passive:true});
 window.addEventListener('hashchange',scheduleUpdate);
 new ResizeObserver(scheduleUpdate).observe(document.body);
 updateSection();
 const copy=document.querySelector('#copy'),msg=copy.querySelector('span');
 let tid;
 copy.addEventListener('click',async()=>{
   let ok=false;
   const a=copy.previousElementSibling;
   try{await navigator.clipboard.writeText(a.textContent);ok=true}catch{
     const sel=window.getSelection(),r=document.createRange();r.selectNodeContents(a);
     sel.removeAllRanges();sel.addRange(r);
     try{ok=document.execCommand('copy')}catch{}
     if(ok)sel.removeAllRanges();
   }
   msg.textContent=ok?'Copied':'Select and copy the address';
   clearTimeout(tid);tid=setTimeout(()=>msg.textContent='',2200);
 });
 // Small line studies. These illustrate the questions, not experimental results.
 const ns='http://www.w3.org/2000/svg';
 function add(parent,tag,attrs){
   const el=document.createElementNS(ns,tag);
   Object.entries(attrs).forEach(([k,v])=>el.setAttribute(k,v));parent.append(el);
 }
 const trajectories=document.querySelector('#trajectory');
 for(let i=0;i<18;i++){
   const d='M-5 73 C 42 '+(76-.32*i)+' 70 '+(34-1.6*i)+' 90 '+(42-1.4*i)+' S 132 '+(56-3.1*i)+' 154 '+(54-3.2*i);
   add(trajectories,'path',{d,fill:'none',stroke:'var(--artB)','stroke-width':.83,opacity:.48+i/37});
 }
 add(trajectories,'path',{d:'M70 10V82',stroke:'var(--subtle)','stroke-width':.9,'stroke-dasharray':'2 3'});
 const terrain=document.querySelector('#terrain');
 for(let i=0;i<18;i++){
   let d='';
   for(let j=0;j<=140;j++){
     const a=Math.PI*j/70,r=3+i*2.52;
     const x=78+r*(1.43*Math.cos(a)+.26*Math.sin(3*a+.8)+.2*Math.cos(2*a));
     const y=52+r*(.87*Math.sin(a)-.53*Math.cos(a)+.18*Math.cos(3*a));
     d+=(j===0?'M':'L')+x.toFixed(1)+' '+y.toFixed(1);
   }
   add(terrain,'path',{d:d+'Z',fill:'none',stroke:'var(--artB)','stroke-width':.84,opacity:.95-i/39});
 }
})();
