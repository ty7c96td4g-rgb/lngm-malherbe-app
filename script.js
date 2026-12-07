const menuButton=document.querySelector('.menu-toggle');const nav=document.querySelector('.main-nav');
menuButton?.addEventListener('click',()=>{const open=nav.classList.toggle('open');menuButton.setAttribute('aria-expanded',String(open));menuButton.textContent=open?'✕':'☰'});
document.querySelectorAll('.main-nav a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');menuButton?.setAttribute('aria-expanded','false');if(menuButton)menuButton.textContent='☰'}));
document.getElementById('year').textContent=new Date().getFullYear();
document.querySelectorAll('[data-product]').forEach(link=>link.addEventListener('click',()=>{const select=document.querySelector('select[name="subject"]');if(select)select.value='Boutique / commande';const msg=document.querySelector('textarea[name="message"]');if(msg&&!msg.value)msg.value='Bonjour, je souhaite avoir des informations sur : '+link.dataset.product+'.'}));

const $=(q,r=document)=>r.querySelector(q);
const eur=c=>(c/100).toLocaleString('fr-FR',{style:'currency',currency:'EUR'});
const say=(el,t)=>{if(el)el.textContent=t;};
// Catalogue : prix et dates de sortie communiqués par l'association (prix en centimes). Modifier ici pour changer prix, tailles ou dates.
const Z=['S','M','L','XL','XXL'];
const PRODUCTS=[
 {id:'tshirt-noir',name:'T-shirt LNGM classique — Noir',category:'Textile',image:'tshirt-noir.webp',price:2199,from:'2027-03-25',sizes:Z},
 {id:'tshirt-blanc',name:'T-shirt LNGM classique — Blanc',category:'Textile',image:'tshirt-blanc.webp',price:2599,from:'2027-03-25',sizes:Z},
 {id:'casquette',name:'Casquette LNGM',category:'Accessoire',image:'casquette-1.webp',price:1599,from:'2027-05-15',sizes:[]},
 {id:'tshirt-exclusive',name:'T-shirt LNGM Exclusive Premium',category:'Textile',image:'collection-details.webp',price:3099,from:'2027-03-25',sizes:Z}];
const TODAY=new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Paris'});
const sel=$('#orderProduct');
const fillSz=()=>{const z=$('#orderSize');if(!z||!sel)return;const p=PRODUCTS.find(x=>x.id===sel.value),l=p?p.sizes:[];z.replaceChildren(...l.map(x=>new Option(x,x)));z.parentElement.style.display=l.length?'':'none';};
sel?.addEventListener('change',fillSz);
(()=>{const g=$('#shopGrid');if(!g)return;
 g.querySelectorAll('article').forEach(a=>{if(!a.querySelector('[data-product="Collection T-shirts LNGM"]'))a.remove();});
 PRODUCTS.forEach(p=>{const ok=TODAY>=p.from,c=document.createElement('article');c.className='product-card';
  const im=document.createElement('div');im.className='product-image';const img=new Image();img.src='assets/'+p.image;img.alt=p.name;img.loading='lazy';im.append(img);
  const m=document.createElement('div');m.className='product-meta';const d=document.createElement('div');const t=document.createElement('span');t.className='tag';t.textContent=p.category;const h=document.createElement('h3');h.textContent=p.name;d.append(t,h);
  const pr=document.createElement('span');pr.className='product-price';pr.textContent=eur(p.price);m.append(d,pr);c.append(im,m);
  const a=document.createElement('a');a.className='product-link';
  if(ok){a.href='#orderForm';a.textContent='Commander par virement';sel?.add(new Option(p.name+' — '+eur(p.price),p.id));a.onclick=()=>{if(sel){sel.value=p.id;fillSz();}};}
  else{a.classList.add('soon');a.textContent='Disponible le '+new Date(p.from+'T12:00:00').toLocaleDateString('fr-FR',{day:'numeric',month:'long',year:'numeric'});}
  c.append(a);g.append(c);});
 fillSz();if(sel&&!sel.options.length)$('#orderForm').style.display='none';})();

// Formulaires : version statique compatible GitHub Pages.
// Les demandes sont préparées dans l'application e-mail du visiteur (aucun faux envoi serveur).
const ref=k=>'LNGM-'+{order:'CMD',donation:'DON',membership:'ADH'}[k]+'-'+Array.from(crypto.getRandomValues(new Uint8Array(3)),x=>x.toString(16).padStart(2,'0')).join('').toUpperCase();
document.querySelectorAll('form[data-netlify]').forEach(f=>{
  f.removeAttribute('data-netlify');
  f.removeAttribute('data-netlify-honeypot');
  f.addEventListener('submit',e=>{
    e.preventDefault();
    const out=$('.transfer-result',f)||$('.form-status',f);
    const d=Object.fromEntries(new FormData(f));
    if(d.website) return;
    const k=f.dataset.kind;
    let subject='Message depuis le site LNGM Malherbe';
    let lines=['Bonjour LNGM,','', 'Voici ma demande :'];
    if(k==='order'){
      const p=PRODUCTS.find(x=>x.id===d.product), q=Math.floor(Number(d.qty));
      if(!p||TODAY<p.from||!(q>=1&&q<=10)) return say(out,'Article indisponible ou quantité invalide.');
      d.article=p.name; d.montant=eur(p.price*q); d.reference=ref('order');
      subject='Commande LNGM — '+d.article;
      lines.push('Article : '+d.article,'Quantité : '+q,'Taille : '+(d.size||'Sans taille'),'Montant indicatif : '+d.montant,'Référence : '+d.reference);
    } else if(k==='donation'){
      const cents=Math.round(Number(d.amount)*100);
      if(!(cents>=100&&cents<=500000)) return say(out,'Don de 1 € à 5 000 €.');
      d.reference=ref('donation'); subject='Proposition de don LNGM';
      lines.push('Montant proposé : '+eur(cents),'Référence : '+d.reference);
    } else if(k==='membership'){
      d.reference=ref('membership'); subject='Demande d’adhésion LNGM';
      lines.push('Demande d’adhésion annuelle','Cotisation indiquée sur le site : 5 €','Référence : '+d.reference);
    }
    for(const [key,value] of Object.entries(d)){
      if(['product','qty','size','amount','website','reference','montant','article'].includes(key)||!value) continue;
      lines.push(key.replace(/[_-]/g,' ')+ ' : '+String(value));
    }
    lines.push('','Merci.');
    const mailto='mailto:lngmalherbe@gmail.com?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(lines.join('\n'));
    say(out,'Votre demande va être préparée dans votre application e-mail. Vérifiez le message puis envoyez-le.');
    window.location.href=mailto;
  });
});
// Installation PWA : service worker requis pour le mode hors-ligne.
if ('serviceWorker' in navigator) {
  window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
}

// Calendrier du programme : seules les dates annoncées par l'association y figurent.
const PROG={months:[[2026,11],[2027,0],[2027,1],[2027,2],[2027,3],[2027,4]],periods:[
 {from:'2026-12-11',to:'2026-12-11',type:'event',label:'11 décembre : ouverture du site'},
 {from:'2027-01-01',to:'2027-01-14',type:'presence',label:'Janvier : un seul président présent'},
 {from:'2027-02-08',to:'2027-03-08',type:'pause',label:"8 février – 8 mars : vacances de l'équipe"},
 {from:'2027-03-25',to:'2027-03-25',type:'event',label:'25 mars : sortie des T-shirts'},
 {from:'2027-05-15',to:'2027-05-15',type:'event',label:'15 mai : sortie des casquettes'}]};
(()=>{const root=$('#calendar');if(!root)return;const pad=n=>String(n).padStart(2,'0'),mk=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;};
 PROG.months.forEach(([y,m])=>{const box=mk('div','cal-month');box.append(mk('h4','',new Date(y,m,1).toLocaleDateString('fr-FR',{month:'long',year:'numeric'})));
  const g=mk('div','cal-grid');['L','M','M','J','V','S','D'].forEach(d=>g.append(mk('span','cal-dow',d)));
  for(let i=0;i<(new Date(y,m,1).getDay()+6)%7;i++)g.append(mk('span'));
  for(let d=1;d<=new Date(y,m+1,0).getDate();d++){const iso=`${y}-${pad(m+1)}-${pad(d)}`,p=PROG.periods.find(p=>iso>=p.from&&iso<=p.to),c=mk('span','cal-day'+(p?' cal-'+p.type:''),d);if(p)c.title=p.label;g.append(c);}
  box.append(g);root.append(box);});
 const lg=mk('ul','cal-legend');PROG.periods.forEach(p=>lg.append(mk('li','cal-'+p.type,p.label)));
 lg.append(mk('li','cal-tbc','Repas, maraude et fête : dates à confirmer'));root.append(lg);})();

// Compte à rebours : ouverture du site (minuit, heure de Paris).
const OPEN_AT=new Date('2026-12-11T00:00:00+01:00');
(()=>{const cd=$('#countdown');if(!cd)return;const root=document.documentElement;let iv;
 const close=()=>{clearInterval(iv);cd.remove();root.classList.remove('cd-on');};
 if(Date.now()>=OPEN_AT||location.hash==='#apercu')return close(); // #apercu : voir le site avant l'ouverture
 root.classList.add('cd-on');if(window.LNGM_PREVIEW){const b=$('#cdPreview');b.hidden=false;b.onclick=close;}
 const set=(id,v)=>{$(id).textContent=String(v).padStart(2,'0');};
 const tick=()=>{const s=Math.floor((OPEN_AT-Date.now())/1000);if(s<=0)return close();set('#cdD',Math.floor(s/86400));set('#cdH',Math.floor(s%86400/3600));set('#cdM',Math.floor(s%3600/60));set('#cdS',s%60);};
 tick();iv=setInterval(tick,1000);})();
