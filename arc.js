/* Figures for the ARC article. All measurements come from the pinned CSV. */
function mountArc(article,en) {
  const tr=(zh,english)=>en?english:zh;
  const repo='https://github.com/ShPhoebus/arc-5kb';
  const rev='ea81d3ac33070881cb7cbb58ffe30d1c99b5165b';
  const src=repo+'/blob/'+rev;
  const scores=[["007bbfb7",4991],["017c7c7b",5000],["0520fde7",5000],["08ed6ac7",5000],["0b148d64",4997],["0ca9ddb6",5000],["0d3d703e",5000],["178fcbfb",5000],["1b2d62fb",5000],["1cf80156",5000],["1e0a9b12",4999],["1e32b0e9",5000],["1fad071e",5000],["2013d3e2",4999],["2204b7a8",5000],["22168020",5000],["2281f1f4",5000],["22eb0ac0",5000],["23581191",5000],["28bf18c6",5000],["29c11459",5000],["29ec7d0e",5000],["2bee17df",5000],["2dee498d",4999],["32597951",5000],["3428a4f5",5000],["3618c87e",5000],["3906de3d",5000],["3aa6fb7a",5000],["3ac3eb23",5000],["3af2c5a8",4999],["3bd67248",5000],["3bdb4ada",4984],["3f7978a0",5000],["46f33fce",4998],["48d8fb45",5000],["496994bd",4995],["4be741c5",5000],["4c4377d9",4997],["543a7ed5",5000],["5bd6f4ac",5000],["6430c8c4",5000],["662c240a",5000],["6773b310",5000],["67a3c6ac",4998],["68b16354",4999],["6cdd2623",4999],["6d0aefbc",5000],["6e02f1e3",5000],["6f8cd79b",5000],["7447852a",5000],["7468f01a",4998],["75b8110e",5000],["760b3cac",5000],["82819916",5000],["8d5021e8",5000],["8e5a5113",5000],["90c28cc7",5000],["94f9d214",5000],["963e52fc",5000],["995c5fa3",5000],["99b1bc43",5000],["9dfd6313",5000],["9ecd008a",5000],["a3df8b1e",5000],["a68b268e",5000],["a699fb00",5000],["aabf363d",5000],["ac0a08a4",5000],["ae3edfdc",5000],["b0c4d837",5000],["ba26e723",5000],["bb43febb",5000],["bbc9ae5d",5000],["bc1d5164",5000],["bd4472b8",5000],["bda2d7a6",5000],["bdad9b1f",5000],["beb8660c",5000],["c1d99e64",4999],["c3f564a4",5000],["c9f8e694",4997],["caa06a1f",5000],["cdecee7f",5000],["ce22a75a",5000],["ce9e57f2",5000],["cf98881b",5000],["d406998b",5000],["dae9d2b5",5000],["dc0a314f",5000],["e3497940",5000],["e48d4e1a",5000],["e98196ab",5000],["eb281b96",5000],["eb5a1d5d",5000],["f25fbde4",5000],["f25ffba3",5000],["f2829549",5000],["f8b3ba0a",5000],["f8ff0b80",5000],["fafffa47",5000],["feca6190",5000],["ff805c23",5000],["00576224",5000],["0c9aba6e",5000],["17cae0c1",5000],["1c0d0a4b",5000],["1d398264",5000],["21f83797",5000],["31d5ba1a",5000],["34b99a2b",5000],["3979b1a8",5000],["46c35fc7",4999],["506d28a5",5000],["50c07299",5000],["5207a7b5",5000],["59341089",4999],["5ad8a7c0",5000],["5b6cbef5",4999],["66e6c45b",5000],["66f2d22f",5000],["68b67ca3",5000],["72207abc",5000],["73182012",5000],["759f3fd3",5000],["833966f4",5000],["9f27f097",5000],["a406ac07",5000],["a8610ef7",5000],["aaef0977",5000],["b4a43f3b",5000],["be03b35f",5000],["ca8de6ea",5000],["d19f7514",5000],["e133d23d",5000],["e345f17b",4999],["e45ef808",5000],["e633a9e5",4993],["ed74f2f2",5000],["f45f5ca7",5000]];
  const by=(sel)=>article.querySelector(sel);
  article.classList.add('arc-entry');
  by('.article-head .meta').insertAdjacentHTML('beforeend',
    '<span>·</span>Tianyi Li<span>·</span><a href="'+repo+'">GitHub ↗</a>');
  const field=by('.arc-input');
  const initial=[1,1,0,0,0,1,0,1,0];
  let mask=initial.slice(),touched=false;
  field.innerHTML=Array.from({length:9},(_,i)=>{
    const r=1+Math.floor(i/3),c=i%3+1;
    return '<button type="button" aria-label="'+tr('第 '+r+' 行第 '+c+' 列','Row '+r+', column '+c)+'" aria-pressed="false"></button>';
  }).join('');
  const buttons=[...field.children];
  function draw(){
    buttons.forEach((btn,i)=>{
      btn.setAttribute('aria-pressed',mask[i]?'true':'false');
      btn.classList.toggle('arc-hint',!touched && i===4);
    });
    const n=mask.reduce((a,b)=>a+b,0);
    const sq=[];
    for(let y=0;y<9;y++)for(let x=0;x<9;x++){
      const outside=3*Math.floor(y/3)+Math.floor(x/3);
      const inside=3*(y%3)+x%3;
      const ink=mask[outside]&&mask[inside]?'hot':'cell';
      sq.push('<rect x="'+(x*24+.65)+'" y="'+(y*24+.65)+'" width="22.7" height="22.7" fill="var(--'+ink+')"/>');
    }
    const o=by('.arc-answer');
    o.setAttribute('aria-label',tr('输出有 '+n*n+' 个红格',n*n+' red cells in the output'));
    o.innerHTML='<rect width="216" height="216" fill="#455267"/>'+sq.join('')+
    '<path stroke="#a1aec0" stroke-width="1.55" d="M72 0V216M144 0V216M0 72H216M0 144H216"/>';
    by('.arc-result output').textContent=n+' × '+n+' = '+n*n+tr(' 个红格',' red '+(n===1?'cell':'cells'));
    by('.arc-result span').textContent=!touched?tr('点一下左图正中间的方格。','Try the center square on the left.'):
      tr('点任意方格，看看两边怎么变。','Toggle any square to try another pattern.');
  }
  buttons.forEach((b,i)=>b.onclick=()=>{mask[i]=1-mask[i];touched=true;draw()});
  by('.arc-reset').onclick=()=>{mask=initial.slice();touched=false;draw()};
  draw();
  const grid=by('.arc-score-grid');
  const fmt=v=>v.toLocaleString('en-US');
  let active=0;
  const description=([id,h])=>id+' · '+fmt(h)+' / 5,000 · '+(h/50).toFixed(2)+'%';
  const cells=scores.map(([id,h],i)=>{
    const cell=document.createElement('button');
    cell.type='button';
    cell.className='arc-band'+(h===5000?0:h===4999?1:2);
    cell.tabIndex=i===0?0:-1;
    cell.setAttribute('aria-label',description([id,h]));
    cell.setAttribute('aria-pressed','false');
    cell.title=description([id,h]);
    grid.appendChild(cell);
    return cell;
  });
  function choose(i){
    cells[active].tabIndex=-1;
    cells[active].setAttribute('aria-pressed','false');
    active=i;
    cells[i].tabIndex=0;
    cells[i].setAttribute('aria-pressed','true');
    const [id,h]=scores[i];
    const foot=by('.arc-score-foot');
    foot.querySelector('a').href=src+'/scores.csv#L'+(i+2);
    foot.querySelector('a').textContent=id;
    foot.querySelector('span').textContent=fmt(h)+' / 5,000';
    foot.querySelector('b').textContent=(h/50).toFixed(2)+'%';
  }
  cells.forEach((b,i)=>{
    b.onclick=b.onfocus=()=>choose(i);
    b.onkeydown=e=>{
      const cols=getComputedStyle(grid).gridTemplateColumns.trim().split(/\s+/).length;
      const next={ArrowLeft:i-1,ArrowRight:i+1,ArrowUp:i-cols,ArrowDown:i+cols,Home:0,End:scores.length-1}[e.key];
      if(next===undefined)return;
      e.preventDefault();
      cells[Math.max(0,Math.min(scores.length-1,next))].focus();
    };
  });
  choose(0);
}
