/* 體育班模式：小組計分、倒數計時、站位預測、比手畫腳、出場券。載在 lesson-engine.js 之後。 */
(function(){
const L=window.LESSON||{};const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const KEY='pe-teams-'+(L.id||'x');
let S={n:4,pts:{},log:[]};try{Object.assign(S,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const css=`.app{grid-template-rows:auto auto minmax(0,1fr)!important}.app>main{grid-row:3!important}
#peBar{display:flex;flex-wrap:wrap;align-items:center;gap:6px;padding:6px max(2vw,10px);background:#2f5214;color:#fff;font-weight:700;font-size:calc(var(--k,1)*clamp(13px,1.05vw,19px))}
#peBar .lab{margin-right:4px}#peBar .sp{flex:1}
#peBar button,#peBar select{font:inherit;border:0;border-radius:10px;padding:4px 10px;background:#fff;color:#2f5214;cursor:pointer}
#peBar .tm{background:#ffd54a;color:#3a2414}
.pet{display:inline-flex;align-items:center;gap:6px;background:#e7f2da!important}.pet b{min-width:1.6em;text-align:center;font-size:1.25em;color:#c8371f}
.pet.lead{outline:3px solid #ffd54a}
#peTimer{position:fixed;top:14px;right:14px;z-index:80;display:none;align-items:center;gap:10px;background:#3a2414;color:#fff;border-radius:22px;padding:8px 18px;font:700 clamp(38px,6vw,96px)/1 Fredoka,sans-serif;box-shadow:0 8px 30px #0006}
#peTimer.on{display:flex}#peTimer.low{background:#c8371f}#peTimer.end{animation:peb .3s 6}#peTimer button{font:700 18px Fredoka,sans-serif;border:0;border-radius:10px;padding:4px 8px}
@keyframes peb{50%{transform:scale(1.15)}}
.peov{position:fixed;inset:0;background:#000b;display:none;align-items:center;justify-content:center;z-index:70;padding:3vw}.peov.on{display:flex}
.pebox{background:var(--card,#fffaf0);color:var(--ink,#3a2414);border-radius:24px;padding:26px 34px;max-width:min(1100px,94vw);width:100%;text-align:center;display:flex;flex-direction:column;gap:14px;align-items:center}
.pebox .big{font:700 clamp(54px,10vw,150px)/1.05 Fredoka,sans-serif;color:#c8371f}
.pebox .mid{font:700 clamp(26px,4vw,60px)/1.25 Fredoka,sans-serif}
.pebox .zh{font:700 clamp(20px,2.4vw,36px)/1.3 "Noto Sans TC",sans-serif;color:#7b6553}
.pebox .note{color:#7b6553;font-size:clamp(15px,1.4vw,22px)}
.pebox .row{display:flex;flex-wrap:wrap;gap:10px;justify-content:center}
.pebox button{font:700 clamp(16px,1.5vw,24px) Fredoka,"Noto Sans TC",sans-serif;border:0;border-radius:14px;padding:10px 18px;background:#f1e2c8;color:#3a2414;cursor:pointer}
.pebox button.pri{background:#c8371f;color:#fff}.pebox button.g{background:#4f7a28;color:#fff}
.pebox .hid{filter:blur(18px)}
#predBox .pov.pecorner{position:relative;padding-left:3.2em!important;font-size:calc(var(--k,1)*clamp(24px,3vw,46px))!important}
#predBox .pov.pecorner::before{content:"🚩 " attr(data-c);position:absolute;left:.4em;top:50%;transform:translateY(-50%);font-size:.55em;background:#3a2414;color:#fff;border-radius:8px;padding:.1em .4em}
.peaw{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;align-items:center;margin-top:10px;font-weight:700}
.peaw button{font:700 clamp(15px,1.4vw,22px) Fredoka,"Noto Sans TC",sans-serif;border:2px solid #4f7a28;background:#fff;color:#2f5214;border-radius:12px;padding:6px 12px;cursor:pointer}
.peaw button.got{background:#4f7a28;color:#fff}
.pecf{position:fixed;top:-20px;width:12px;height:18px;z-index:90;animation:pecf 1.6s linear forwards}@keyframes pecf{to{transform:translateY(110vh) rotate(720deg)}}
@media (prefers-reduced-motion:reduce){#peTimer.end,.pecf{animation:none}}`;
document.head.insertAdjacentHTML('beforeend','<style>'+css+'</style>');
// ---------- bar ----------
const bar=document.createElement('div');bar.id='peBar';$('#app header.top').after(bar);
const names=()=>Array.from({length:S.n},(_,i)=>'第'+(i+1)+'組');
const drawBar=()=>{const mx=Math.max(0,...names().map((_,i)=>S.pts[i]||0));
 bar.innerHTML=`<span class="lab">🏃 體育班</span>${names().map((g,i)=>`<button class="pet ${mx>0&&(S.pts[i]||0)===mx?'lead':''}" data-t="${i}" title="點一下 +1 分">${g} <b>${S.pts[i]||0}</b> ＋</button>`).join('')}
 <button data-u title="復原上一次加分">↶</button><span class="sp"></span>
 <button class="tm" data-tm="10">⏱10</button><button class="tm" data-tm="30">⏱30</button><button class="tm" data-tm="60">⏱60</button>
 <button data-ch>🎭 比手畫腳</button><button data-ex>🎟️ 出場券</button>
 <select data-n title="組數">${[2,3,4,5,6].map(n=>`<option ${n===S.n?'selected':''} value="${n}">${n} 組</option>`).join('')}</select><button data-clr>清除</button>`};
const add=(i,d=1)=>{S.pts[i]=(S.pts[i]||0)+d;S.log.push([i,d]);save();drawBar();if(d>0)burst()};
let clrT=0;
bar.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;
 if(t.dataset.t!=null){add(+t.dataset.t);return}
 if(t.hasAttribute('data-u')){const x=S.log.pop();if(x){S.pts[x[0]]=(S.pts[x[0]]||0)-x[1];save();drawBar()}return}
 if(t.dataset.tm){timer(+t.dataset.tm);return}
 if(t.hasAttribute('data-ch')){chOpen();return}if(t.hasAttribute('data-ex')){exOpen();return}
 if(t.hasAttribute('data-clr')){if(Date.now()-clrT<3000){S.pts={};S.log=[];save();drawBar()}else{clrT=Date.now();t.textContent='再按一次清除';setTimeout(drawBar,3000)}}});
bar.addEventListener('change',e=>{if(e.target.dataset.n!=null){S.n=+e.target.value;save();drawBar()}});
drawBar();
const burst=()=>{for(let i=0;i<14;i++){const d=document.createElement('i');d.className='pecf';d.style.left=Math.random()*100+'vw';d.style.background=['#c8371f','#ffd54a','#4f7a28','#2a6f97'][i%4];d.style.animationDelay=Math.random()*.3+'s';document.body.appendChild(d);setTimeout(()=>d.remove(),2200)}};
const awardRow=(label)=>`<div class="peaw"><span>${label}</span>${names().map((g,i)=>`<button data-aw="${i}">${g} ＋1</button>`).join('')}</div>`;
document.addEventListener('click',e=>{const b=e.target.closest('[data-aw]');if(!b)return;if(b.classList.contains('got')){b.classList.remove('got');add(+b.dataset.aw,-1)}else{b.classList.add('got');add(+b.dataset.aw)}});
// ---------- timer ----------
const tEl=document.createElement('div');tEl.id='peTimer';document.body.appendChild(tEl);
let tIv=null,tLeft=0;
const beep=(f,ms)=>{try{const c=beep.c||(beep.c=new (window.AudioContext||window.webkitAudioContext)());const o=c.createOscillator(),g=c.createGain();o.frequency.value=f;o.connect(g);g.connect(c.destination);g.gain.value=.15;o.start();o.stop(c.currentTime+ms/1000)}catch(e){}};
const tDraw=()=>{tEl.innerHTML=`⏱ ${tLeft}<button data-x title="關閉">✕</button>`;tEl.classList.toggle('low',tLeft<=3)};
const timer=sec=>{clearInterval(tIv);tLeft=sec;tEl.classList.remove('end');tEl.classList.add('on');tDraw();
 tIv=setInterval(()=>{tLeft--;tDraw();if(tLeft<=3&&tLeft>0)beep(660,120);if(tLeft<=0){clearInterval(tIv);beep(880,500);tEl.classList.add('end');setTimeout(()=>tEl.classList.remove('on'),4000)}},1000)};
tEl.addEventListener('click',e=>{if(e.target.closest('[data-x]')){clearInterval(tIv);tEl.classList.remove('on')}});
// ---------- prediction pause: corners + 10 s + award ----------
const predBox=$('#predBox');
if(predBox)new MutationObserver(()=>{const ps=predBox.querySelectorAll('.pov');if(!ps.length||predBox.dataset.pe===predBox.innerHTML.length+'')return;
 ps.forEach((p,j)=>{p.classList.add('pecorner');p.dataset.c='角落 '+'ABC'[j]});
 const shown=!!predBox.querySelector('.pov.right');
 if(!shown){const h=predBox.querySelector('h3');if(h&&!h.dataset.pe){h.dataset.pe=1;h.insertAdjacentHTML('beforeend','<div class="note" style="font-size:.6em;color:#7b6553">站到你選的角落！10 秒後揭曉</div>')}timer(10)}
 else{const ob=predBox.querySelector('.ovb');if(ob&&!predBox.querySelector('.peaw'))ob.insertAdjacentHTML('beforebegin',awardRow('站對角落的組：'))}
 predBox.dataset.pe=predBox.innerHTML.length+''}).observe(predBox,{childList:true,subtree:true});
// ---------- quiz: 10 s per question ----------
let lastQ='';
new MutationObserver(()=>{const qp=document.querySelector('[data-p="quiz"][aria-selected="true"]');if(!qp)return;
 const btn=document.querySelector('[data-qsay]');if(!btn)return;const card=btn.closest('.qbtns')?btn.closest('.qbtns').parentNode:null;if(!card)return;
 const key=card.textContent.replace(/\s+/g,' ').slice(0,160);const answered=card.querySelector('.opt.right');
 if(key!==lastQ){lastQ=key;if(!answered)timer(10)}}).observe(document.body,{childList:true,subtree:true});
// ---------- charades ----------
const V=(L.vocab||[]).map(v=>[v[0],v[2]]);
const ov=document.createElement('div');ov.className='peov';ov.innerHTML='<div class="pebox" id="peBox"></div>';document.body.appendChild(ov);
let chOrder=[],chI=0,chHide=false;
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const chDraw=()=>{const [w,z]=V[chOrder[chI]]||['',''];$('#peBox').innerHTML=`<div class="note">🎭 比手畫腳：每組派 1 人看單字做動作，其他人背對螢幕猜（不能說話、不能寫字）　${chI+1} / ${V.length}</div>
 <div class="big ${chHide?'hid':''}">${esc(w)}</div><div class="zh ${chHide?'hid':''}">${esc(z)}</div>
 <div class="row"><button data-c="hide">${chHide?'👀 顯示':'🙈 遮住'}</button><button class="pri" data-c="t30">⏱ 30 秒開始</button><button data-c="say">🔊 唸</button><button class="g" data-c="next">下一個 →</button><button data-c="close">關閉</button></div>${awardRow('猜對的組：')}`};
const chOpen=()=>{if(!V.length)return;chOrder=shuffle(V.map((_,i)=>i));chI=0;chHide=false;ov.dataset.m='ch';chDraw();ov.classList.add('on')};
// ---------- exit ticket ----------
const U=(L.useful||[]).flatMap(g=>g[1].map(x=>[x[2],x[3]]));
let exOrder=[],exI=0,exZh=false;
const exDraw=()=>{const [e,z]=U[exOrder[exI]]||['',''];$('#peBox').innerHTML=`<div class="note">🎟️ 出場券：抽到的人大聲說出這句，說對才能下課！</div>
 <div class="mid">${esc(e)}</div><div class="zh ${exZh?'':'hid'}">${esc(z)}</div>
 <div class="row"><button data-x="zh">${exZh?'藏中文':'看中文'}</button><button data-x="say">🔊 示範</button><button class="pri" data-x="pick">🎲 抽人</button><button class="g" data-x="next">換一句 →</button><button data-x="close">關閉</button></div>`};
const exOpen=()=>{if(!U.length)return;exOrder=shuffle(U.map((_,i)=>i));exI=0;exZh=false;ov.dataset.m='ex';exDraw();ov.classList.add('on')};
const say=t=>{try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='en-US';u.rate=.9;const sel=$('#voice');if(sel&&sel.value){const v=speechSynthesis.getVoices().find(v=>v.name===sel.value);if(v)u.voice=v}speechSynthesis.speak(u)}catch(e){}};
ov.addEventListener('click',e=>{if(e.target===ov){ov.classList.remove('on');return}const c=e.target.closest('[data-c]'),x=e.target.closest('[data-x]');
 if(c){const k=c.dataset.c;if(k==='hide'){chHide=!chHide;chDraw()}if(k==='t30')timer(30);if(k==='say')say(V[chOrder[chI]][0]);if(k==='next'){chI=(chI+1)%V.length;chDraw()}if(k==='close')ov.classList.remove('on')}
 if(x){const k=x.dataset.x;if(k==='zh'){exZh=!exZh;exDraw()}if(k==='say')say(U[exOrder[exI]][0]);if(k==='next'){exI=(exI+1)%U.length;exDraw()}if(k==='close')ov.classList.remove('on');if(k==='pick'){const b=$('#pickBtn');if(b)b.click()}}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&ov.classList.contains('on'))ov.classList.remove('on')});
})();
