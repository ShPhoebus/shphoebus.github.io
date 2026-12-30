'use strict';
const $=selector=>document.querySelector(selector);
const paths={
 search:'<circle cx="10.5" cy="10.5" r="7.35"/><path d="m16 16 5 5"/>',
 moon:'<path d="M21 13A9.25 9.25 0 1 1 11 3a7.6 7.6 0 0 0 10 10Z"/>',
 sun:'<circle cx="12" cy="12" r="4.3"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
 arrow:'<path d="M3 12h17m-6-6 6 6-6 6"/>',
 back:'<path d="M20 12H4m6-6-6 6 6 6"/>',
 menu:'<path d="M3 7h18M3 17h18"/>',
 close:'<path d="M5 5l14 14M5 19 19 5"/>',
 up:'<path d="M12 20V4m-6 6 6-6 6 6"/>'
};
const icon=(name,n=18)=>'<svg width="'+n+'" height="'+n+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+paths[name]+'</svg>';
const read=k=>{try{return localStorage.getItem('tianyi.notes.'+k)}catch{return null}};
function save(k,v){try{localStorage.setItem('tianyi.notes.'+k,v)}catch{}}
let en=read('lang')!=='zh',dark=read('theme')==='night';
const L=(z,e)=>en?e:z;
const sections={
 home:['首页','Posts'],research:['研究','Research'],blog:['博客','Blog'],lab:['实验记录','Lab notes'],til:['学习笔记','TIL'],about:['关于','About'],all:['归档','Archive']
};
const title=k=>L(...sections[k]);
const escapeHTML=s=>String(s).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const longDate=date=>{
 if(!date.includes('-'))return date;
 const [y,m,d]=date.split('-').map(Number);
 return en?['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][m-1]+' '+d+', '+y:y+' 年 '+m+' 月 '+d+' 日';
};
const posts=Array.from(document.querySelectorAll('#entries .entry')).map(el=>({
 id:el.id,kind:el.dataset.kind,art:el.dataset.art,
 date:el.dataset.date.includes('.')?'2026-'+el.dataset.date.replace('.','-'):el.dataset.date,
 get node(){return el.querySelector(en?'.en':'.zh')||el.querySelector('.zh')||el.querySelector('.en')},
 get rawTitle(){return this.node.querySelector('h2').textContent.trim()},
 get name(){return escapeHTML(this.rawTitle)},
 get text(){return el.textContent},
 get description(){return escapeHTML(el.dataset[en?'briefEn':'briefZh']||this.node.querySelector('p')?.textContent||'')},
 get stamp(){return longDate(this.date)}
})).filter(p=>['research','blog','til','lab'].includes(p.kind));
let page;
const by=k=>posts.filter(p=>k===p.kind||k==='all'&&['blog','lab'].includes(p.kind)).sort((a,b)=>b.date.localeCompare(a.date));
function header(){
 const current=posts.find(p=>p.id===page)?.kind||page;
 const active=['blog','lab'].includes(current)?'all':current;
 $('#top').innerHTML=`<div class="wrap bar">
 <a href="#home" class="logo" aria-label="Tianyi’s Notes · ${title('home')}" title="${title('home')}">Tianyi’s Notes</a>
 <nav id="site-nav" aria-label="${L('主导航','Main navigation')}">${['research','all','til','about'].map(k=>`<a href="#${k}" ${active===k?'aria-current="page"':''} ${k==='til'?'title="Today I learned"':''}>${title(k)}</a>`).join('')}</nav>
 <div class="tools">
 <button id="find" aria-label="${L('搜索','Search')}" title="${L('搜索','Search')} (/)">${icon('search',19)}</button>
 <button id="mode" aria-label="${dark?L('切换到日间模式','Use light theme'):L('切换到夜间模式','Use dark theme')}" title="${dark?L('日间模式','Light theme'):L('夜间模式','Dark theme')}">${icon(dark?'sun':'moon',18)}</button>
 <button id="lang" lang="${en?'zh-CN':'en'}" title="${L('English','中文')}">${L('EN','中文')}</button>
 <button id="menu" aria-controls="site-nav" aria-label="${L('菜单','Menu')}" aria-expanded="false">${icon('menu',21)}</button></div></div>`;
 $('#menu').onclick=()=>{let v=$('nav').classList.toggle('open');$('#menu').setAttribute('aria-expanded',v);$('#menu').innerHTML=icon(v?'close':'menu',21)};
 $('#find').onclick=search;
 $('#lang').onclick=()=>{en=!en;save('lang',en?'en':'zh');render(false);$('#lang').focus({preventScroll:true})};
 $('#mode').onclick=()=>{dark=!dark;save('theme',dark?'night':'day');theme();header();$('#mode').focus({preventScroll:true})};
}
function theme(){document.documentElement.dataset.theme=dark?'dark':'light'}
function hero(){
 return `<section class="intro">
 <div>
 <h1>${L('👋 欢迎来读 Tianyi 的笔记','👋 Welcome to Tianyi’s Notes')}</h1>
 <p>${L('这里分享我读 AI 和机器人领域论文时的笔记、做过的实验，还有一些没想明白的问题。','Here you’ll find my notes on AI and robotics, experiments I’ve tried, and questions I’m still thinking about.')}</p>
 </div>
 <figure><img src="horizon.png" alt="${L('一位行者站在山脊上，遥望群山后升起的行星。','A lone figure looks across the mountains at a rising planet.')}" width="1920" height="1140"></figure>
 </section>`
}
const date=p=>`<time datetime="${p.date}">${p.stamp}</time>`;
const art=p=>`<div class="drawing" aria-hidden="true">${plate.diagram(p.art)}</div>`;
function story(p){
 return `<a href="#${p.id}" class="story"><h2>${p.name}</h2><p>${p.description}</p>
 <div class="meta">${date(p)}<span aria-hidden="true">·</span>${title(p.kind)}</div></a>`
}
function row(p){
 return `<a href="#${p.id}" class="row"><span>${p.name}</span>${date(p)}</a>`
}
function home(){
 const recent=by('all').slice(0,5),notes=by('til').slice(0,4);
 return hero()+(recent.length?`<section class="posts" aria-label="${L('近期文章','Recent posts')}">${recent.map(story).join('')}</section>`:'')+
 (notes.length?`<section class="latest"><div class="heading"><h2>${L('学习笔记','Today I learned')}</h2><a href="#til">${L('全部笔记','All notes')} ${icon('arrow',15)}</a></div>${notes.map(row).join('')}</section>`:'')
}
function empty(k){
 if(k==='research')return L('我关注世界模型、视频生成和机器人如何从交互中学习。','I study world models, video generation, and how robots learn from interaction.');
 if(k==='til')return L('这里还没有笔记。','No notes yet.');
 return L('这里还没有文章。','No posts yet.')
}
function archive(k){
 const types=['all','blog','lab'];
 const index=types.includes(k);
 return `<section class="archive"><h1>${k==='til'?L('学习笔记','Today I learned'):title(k)}</h1>
 ${index?`<div class="filters">${types.map(key=>`<a href="#${key}" ${k===key?'aria-current="page"':''}>${key==='all'?L('全部','All'):title(key)}</a>`).join('')}</div>`:
 k==='research'?`<p class="byline">Tianyi Li · CWRU</p>`:`<p class="lead">${L('每次记下一个刚刚弄懂的问题。','Short notes on things I’ve just figured out.')}</p>`}
 ${by(k).map(k==='research'?story:row).join('')||`<p class="lead">${empty(k)}</p>`}</section>`
}
function article(p){
 const related=posts.filter(a=>a!==p&&a.art===p.art).slice(0,2);
 const copy=p.node.cloneNode(true);copy.querySelector('h2').remove();
 return `<article><a class="back" href="#${p.kind}">${icon('back',16)}${title(p.kind)}</a>
 <header class="article-head"><div><h1>${p.name}</h1>
 <div class="meta">${date(p)}${p.kind==='research'?'<span>·</span>Tianyi Li':''}</div></div>
 ${p.kind==='til'?'':art(p)}</header>
 <div class="prose">${copy.innerHTML}</div>
 ${related.length?`<aside>${L('相关阅读','Related reading')}</aside>${related.map(row).join('')}`:''}</article>`
}
function about(){
 return `<article class="about"><h1>${L('关于我','About me')}</h1>
 <div class="prose"><p>${L('我是 Tianyi Li，在 CWRU 攻读计算机科学博士，硕士专业是机器学习。','I’m Tianyi Li, a computer science PhD student at CWRU. I have a master’s degree in machine learning.')}</p>
 <p><a href="#research">${L('我的研究','My research')}</a> · <a href="#all">${L('文章归档','Post archive')}</a></p></div></article>`
}
const dlg=$('#search');
function search(){
 if(dlg.open)return;
 dlg.setAttribute('aria-label',L('站内搜索','Search the site'));
 dlg.innerHTML=`<div class="query">${icon('search')}<input type="search" aria-label="${L('搜索','Search')}" placeholder="${L('搜索文章、研究和笔记…','Search writing, research and notes…')}"><button aria-label="${L('关闭','Close')}">${icon('close')}</button></div><div id="hits" aria-live="polite"></div>`;
 const input=dlg.querySelector('input');
 function match(){
  let q=input.value.toLowerCase().trim();
  let results=posts.filter(p=>(p.text+' '+p.description+' '+sections[p.kind].join(' ')).toLowerCase().includes(q));
  const pages=['research','all','til','about'].filter(k=>sections[k].join(' ').toLowerCase().includes(q));
  $('#hits').innerHTML=pages.map(k=>`<a href="#${k}">${title(k)}</a>`).join('')+results.map(p=>`<a href="#${p.id}"><small>${title(p.kind)}</small>${p.name}</a>`).join('')||`<p>${L('没有找到相关内容','No matches found')}</p>`;
 }
 input.oninput=match;
 input.onkeydown=e=>{if(!e.isComposing&&e.key==='Enter')$('#hits a')?.click()};
 dlg.querySelector('button').onclick=()=>dlg.close();match();dlg.showModal();input.focus()
}
function render(reset=true){
 page=location.hash.slice(1)||'home';
 const p=posts.find(a=>a.id===page);
 if(!p&&!Object.hasOwn(sections,page))page='home';
 theme();header();
 document.documentElement.lang=en?'en':'zh-CN';
 document.title=page==='home'?'Tianyi’s Notes':(p?p.rawTitle:title(page))+' · Tianyi’s Notes';
 $('#main').className='wrap';
 $('#main').innerHTML=p?article(p):page==='home'?home():page==='about'?about():archive(page);
 if(p?.id==='arc-5kb') mountArc($('#main article'),en);
 $('footer').innerHTML=`<div class="wrap"><a href="#home">Tianyi’s Notes</a> <a href="#all">${title('all')}</a><button aria-label="${L('回到顶部','Back to top')}">${icon('up',17)}</button></div>`;
 $('footer button').onclick=()=>window.scrollTo(0,0);
 if(reset)window.scrollTo(0,0);
}
document.addEventListener('click',e=>{
 const a=e.target.closest('a');
 if(dlg.open&&(a||e.target===dlg))dlg.close();
 if(!e.target.closest('#menu')&&$('nav.open')){ $('nav').classList.remove('open');$('#menu').innerHTML=icon('menu');$('#menu').setAttribute('aria-expanded',false) }
 if(a&&a.hash&&a.hash===location.hash)window.scrollTo(0,0)
});
window.addEventListener('keydown',e=>{
 if((e.key==='/'||((e.metaKey||e.ctrlKey)&&e.key==='k'))&&!dlg.open){e.preventDefault();search()}
 if(e.key==='Escape'&&$('nav.open'))$('#menu').click()
});
window.addEventListener('hashchange',()=>render());
render();
