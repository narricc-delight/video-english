/* 看影片學英文 — 共用程式（lesson-engine.js）
   每一課的網頁只放 window.LESSON 資料，這個檔負責畫面與所有功能。 */
(function(){
const L=window.LESSON;
if(!L){document.body.textContent='找不到課程資料（window.LESSON）';return}
document.body.insertAdjacentHTML('afterbegin',"<div class=\"app\" id=\"app\">\n\n<header class=\"top\">\n  <h1>@@TITLE@@</h1>\n  <div class=\"zoom\"><button id=\"fsBtn\" title=\"全螢幕\">⛶ 全螢幕</button><button id=\"pickBtn\">🎲 抽人</button><button id=\"wsPrint\" title=\"開啟學習單（學生版）PDF，可直接列印\">🖨 學習單</button><button data-z=\"-1\" aria-label=\"字變小\">A−</button><button data-z=\"1\" aria-label=\"字變大\">A+</button></div>\n  <nav class=\"tabs\" role=\"tablist\">\n    <button class=\"tab\" role=\"tab\" data-p=\"vocab\" aria-selected=\"true\">重點單字</button>\n    <button class=\"tab\" role=\"tab\" data-p=\"ws\" aria-selected=\"false\">Word Search</button>\n    <button class=\"tab\" role=\"tab\" data-p=\"video\" aria-selected=\"false\">🎬 影片</button>\n    <button class=\"tab\" role=\"tab\" data-p=\"dict\" aria-selected=\"false\">聽寫</button>\n    <button class=\"tab\" role=\"tab\" data-p=\"quiz\" aria-selected=\"false\">理解測驗</button>\n    <button class=\"tab\" role=\"tab\" data-p=\"show\" aria-selected=\"false\">🎭 配音秀</button>\n    <button class=\"tab\" role=\"tab\" data-p=\"useful\" aria-selected=\"false\">實用句</button>\n  </nav>\n</header>\n\n<div class=\"ov\" id=\"predOv\" role=\"dialog\" aria-modal=\"true\"><div class=\"ovc\" id=\"predBox\"></div></div>\n<div class=\"ov\" id=\"doneOv\" role=\"dialog\" aria-modal=\"true\"><div class=\"ovc pk\" id=\"doneBox\"></div></div>\n<div class=\"ov\" id=\"scoreOv\" role=\"dialog\" aria-modal=\"true\"><div class=\"ovc pk\" id=\"scoreBox\"></div></div>\n<div class=\"ov\" id=\"pickOv\" role=\"dialog\" aria-modal=\"true\"><div class=\"ovc pk\">\n  <h3>🎲 抽人 ＆ 🏆 積分榜</h3>\n  <div class=\"pkset\"><label>座號 1 到 <input type=\"number\" id=\"pkMax\" min=\"2\" max=\"60\" value=\"30\"></label>\n   <label>缺席座號 <input type=\"text\" id=\"pkAbs\" placeholder=\"例：3, 15, 22\" style=\"width:9em\"></label></div>\n  <div class=\"pkset\" style=\"margin-top:8px\"><span>一次抽</span><span class=\"pkcnt\"><button data-cnt=\"1\" aria-pressed=\"true\">1 人</button><button data-cnt=\"2\" aria-pressed=\"false\">2 人</button><button data-cnt=\"3\" aria-pressed=\"false\">3 人</button><button data-cnt=\"4\" aria-pressed=\"false\">4 人</button></span><label><input type=\"checkbox\" id=\"pkNo\" checked> 不重複</label></div>\n  <div class=\"pkn\" id=\"pkNum\">?</div>\n  <div class=\"pkaw\" id=\"pkAward\"></div>\n  <div class=\"ovb\" style=\"justify-content:center\"><button class=\"pri\" id=\"pkSeat\">🎲 抽！</button><button id=\"pkReset\">重新開始</button><button id=\"pkClose\">關閉</button></div>\n  <div class=\"pkhist\" id=\"pkHist\"></div>\n  <div class=\"pkbd\"><div class=\"pkbt\"><b>🏆 積分榜</b><span class=\"pkadd\"><input type=\"number\" id=\"pkAddN\" min=\"1\" max=\"60\" placeholder=\"座號\"><button id=\"pkAddB\">+1 分</button></span><button id=\"pkUndo\">↶ 復原</button><button id=\"pkClr\">清除積分</button></div>\n  <div class=\"pkbl\" id=\"pkBoard\"></div><div class=\"pkbn\">分數自動存在這台電腦的瀏覽器，下次打開還在；換新班級記得按「清除積分」。</div></div>\n</div></div>\n\n<main>\n  <div class=\"left\">\n    <div class=\"player\"><div id=\"yt\"></div>\n      <div class=\"fallback\">\n        <b>這裡無法直接播放影片</b>\n        <p>每個 ▶ 按鈕會在 YouTube 新分頁、從對應時間點開始播放。</p>\n        <p class=\"long\">把這個網頁放到 Google 協作平台、學校網站或 GitHub Pages，影片就會直接在這裡播放。</p>\n      </div>\n    </div>\n    <div class=\"ctrl apiOnly\">\n      <button class=\"chip\" data-rate=\"0.5\">0.5×</button>\n      <button class=\"chip\" data-rate=\"0.75\">0.75×</button>\n      <button class=\"chip\" data-rate=\"1\" aria-pressed=\"true\">1×</button>\n      <button class=\"chip\" id=\"loopBtn\" aria-pressed=\"false\">🔁 重複</button>\n      <button class=\"chip\" id=\"backBtn\">⏪ 5 秒</button>\n      <button class=\"chip\" id=\"predBtn\" aria-pressed=\"true\">🔮 預測暫停</button>\n    </div>\n    <p class=\"note apiOnly\">英文字幕預設開啟，可用播放器的 CC 鈕關掉，只用聽的練習。</p>\n    <div class=\"nowp\" id=\"nowp\"></div>\n  </div>\n\n  <div class=\"right\">\n    <section class=\"pane on\" id=\"video\"><div class=\"menu\" id=\"scenes\"></div></section>\n\n    <section class=\"pane\" id=\"useful\"><div class=\"ushead\"><h2>20 個實用句</h2><button class=\"chip\" id=\"zhBtn\" aria-pressed=\"true\">中文 顯示中</button></div><div class=\"uslist\" id=\"uslist\"></div></section>\n    <section class=\"pane\" id=\"dict\"></section>\n    <section class=\"pane\" id=\"vocab\"></section>\n    <section class=\"pane\" id=\"quiz\"></section>\n    <section class=\"pane\" id=\"show\"></section>\n    <section class=\"pane\" id=\"ws\"><div class=\"deck\"><div class=\"dhead\"><h2>Word Search 找單字</h2><span class=\"count\" id=\"wsCount\"></span></div>\n      <p class=\"hint\" style=\"margin:0\">用滑鼠或手指從第一個字母拖到最後一個字母。方向有四種：→ 往右、↓ 往下、↘ 往右下、↗ 往右上。</p>\n      <div class=\"wswrap\"><div class=\"wsbox\"><div class=\"wsgrid\" id=\"wsGrid\"></div></div><div class=\"wslist\" id=\"wsList\"></div></div>\n      <div class=\"wsbar\"><button class=\"chip\" id=\"wsShow\" aria-pressed=\"false\">顯示答案</button><button class=\"chip\" id=\"wsReset\">重來</button><span class=\"wsmsg\" id=\"wsMsg\"></span></div></div></section>\n  </div>\n</main>\n</div>".replace('@@TITLE@@',String(L.title).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]))));
document.head.insertAdjacentHTML('beforeend','<style>'+Object.entries(L.roles||{}).map(([c,r])=>'.c-'+c+'{color:'+r.color+'}').join('')+'</style>');
const pb=document.getElementById('wsPrint');
if(L.pdf){pb.addEventListener('click',()=>{window.open(L.pdf,'_blank')})}else pb.style.display='none';
})();
{
const L=window.LESSON;
const VID=L.vid,scenes=L.scenes,phrases=L.phrases,vocab=L.vocab,quiz=L.quiz,useful=L.useful,preds=L.preds,dubs=[],showData=L.show,wsGridData=L.ws.grid,wsPlace=L.ws.place,vdefs=L.vdefs||{},roleCls={};
const ROLES=L.roles||{},LANG=L.lang||'en-US';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const mmss=t=>{t=Math.floor(t);return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')};
const yurl=t=>'https://www.youtube.com/watch?v='+VID+'&t='+Math.floor(t)+'s';
const playA=(s,e,label)=>`<a class="play" href="${yurl(s)}" target="_blank" rel="noopener" data-s="${s}" data-e="${e}">▶ ${label}</a>`;

document.getElementById('scenes').innerHTML=scenes.map(c=>`<a class="sc" href="${yurl(c[0])}" target="_blank" rel="noopener" data-s="${c[0]}" data-e="${c[1]}"><span class="t">${mmss(c[0])}${preds.some(p=>p.t>=c[0]&&p.t<c[1])?' 🔮':''}</span><span class="en">${esc(c[2])}</span><span class="zh">${esc(c[3])}</span></a>`).join('');

// per-deck state
const recs={},scores={};
const st={dict:{i:0,done:{},typed:{},zh:false,tries:{}},vocab:{i:0,def:false},quiz:{i:0,picked:{},listen:true,shown:{}},show:{i:0,zh:{}},dub:{i:0}};
const decks={
 dict:{title:'聽一聽，填空格',items:phrases,hint:'按 ▶ 播放，把聽到的字填進空格，有兩個字以上就用空白隔開。★ 易　★★ 中　★★★ 難',
  card:(p,i)=>{const [a,b]=p[3].split('___'),s=st.dict;
   return `<p class="lvl">${'★'.repeat(p[2])}<span>${['','易','中','難'][p[2]]}</span></p><p class="ph en">${esc(a)}<input id="inp" style="width:${(p[4].length*0.62+1.6).toFixed(1)}em" value="${esc(s.typed[i]||'')}" class="${s.done[i]===true?'ok':s.done[i]===false?'no':''}" aria-label="填空" autocomplete="off" autocapitalize="off" spellcheck="false">${esc(b)}</p>${s.zh?`<p class="zh">${esc(p[5])}</p>`:''}
   <div class="row">${playA(p[0],p[1],'播放 '+mmss(p[0]))}<button class="say" data-slow-play>🐢 慢速再聽</button><button class="say" data-chk>檢查</button><button class="say" data-ans>看答案</button><button class="say" data-dzh>${s.zh?'收起中文':'💡 中文提示'}</button></div><div class="msg" id="msg"></div>`},
  dot:i=>st.dict.done[i]===true},
 vocab:{title:'重點單字',items:vocab,hint:'🔊 電腦語音　▶ 影片原音（最自然）　<label class="vpick">聲音 <select id="voice" aria-label="選擇語音"></select></label>',
  card:v=>`<p class="word">${esc(v[0])}</p><div><span class="pos">${esc(v[1])}</span><span class="mean">${esc(v[2])}</span></div>
   ${st.vocab.def?`<div class="vdef"><b>📖</b> <span class="en">${esc(vdefs[v[0]]||'')}</span></div>`:''}
   <div class="ex"><div class="en">${esc(v[3])}</div><div class="zh">${esc(v[4])}</div></div>
   <div class="row"><button class="say" data-def>${st.vocab.def?'收起英文解釋':'📖 英文解釋'}</button><button class="say" data-speak="${esc(v[0])}">🔊 單字</button><button class="say" data-speak="${esc(v[3])}" data-slow="1">🔊 例句</button>${playA(v[5],v[5]+8,'看片段')}</div>`,
  dot:()=>false},
 quiz:{title:'看懂了嗎？',items:quiz,hint:'',
  card:(q,i)=>{const p=st.quiz.picked;
   const L=st.quiz.listen,hide=L&&!st.quiz.shown[i]&&!(i in p);
   return `<div class="qmode"><button data-qmode="l" aria-pressed="${L}">👂 聽力版</button><button data-qmode="r" aria-pressed="${!L}">📖 閱讀版</button></div>
   ${hide?`<p class="q qhide">🎧 聽題目，選出正確答案</p>`:`<p class="q en">${esc(q[0])}</p>`}
   <div class="row qbtns"><button class="say" data-qsay>🔊 聽題目</button>${hide?`<button class="say" data-qshow>👀 顯示題目</button>`:''}</div><div class="opts">${q[1].map((o,j)=>{let c='';if(i in p){if(j===q[2])c='right';else if(j===p[i])c='wrong'}
    return `<button class="opt ${c}" data-o="${j}" ${i in p?'disabled':''}>${'ABCD'[j]}. ${esc(o)}</button>`}).join('')}</div><div class="row">${playA(q[3],q[3]+10,'回去看這段')}</div>`},
  dot:i=>i in st.quiz.picked,
  count:()=>{const p=st.quiz.picked,n=Object.keys(p).length,ok=Object.entries(p).filter(([i,o])=>quiz[i][2]===o).length;return n?`答對 ${ok} / ${n}`:''}},
 show:{title:'🎭 配音秀',items:showData,hint:'💡 玩法：請被抽到的同學分角色，用最誇張的演技大聲唸出對話！按 🔴 錄音開始演，演完按 ⏹ 停止，電腦會聽你們唸得對不對並給分。',
  card:(sc,i)=>`<div class="show"><div class="stitle">${esc(sc.t)}</div>${sc.l.map(([c,r,x,z])=>`<div class="sline"><span class="who c-${c}">${(ROLES[c]||{}).emoji||'🎭'} ${esc(r)}:</span><span class="en">“${x}”</span>${st.show.zh[i]?`<div class="slz">${esc(z)}</div>`:''}</div>`).join('')}
   <button class="smask ${st.show.zh[i]?'on':''}" data-zh>${st.show.zh[i]?'🙈 隱藏中文翻譯':'👉 點擊解鎖中文翻譯'}</button>
   <div class="row" style="margin-top:4px">${playA(sc.s,sc.e,'看原片段')}<button class="say" data-demo>🔊 電腦示範</button><button class="say" data-pick>🎲 抽人上台</button>${scores[i]?`<button class="play" data-score style="background:#e69138">🏅 看分數</button><span class="lastscore">上次得分 ${scores[i].n} 分 ${'⭐'.repeat(scores[i].st)}</span>`:''}</div>
   <div class="rec"><button class="play" data-rec="go">🔴 錄音</button><button class="say" data-rec="stop">⏹ 停止</button><button class="say" data-rec="play">▶ 播放錄音</button><span class="recmsg" id="recMsg">${recs[i]?'已有一段錄音，可以播放或重錄':''}</span></div></div>`,
  dot:i=>!!recs[i]}
};
const draw=k=>{
 const d=decks[k],s=st[k],n=d.items.length,el=document.getElementById(k);
 el.innerHTML=`<div class="deck"><div class="dhead"><h2>${d.title}</h2><span class="count">${d.count?esc(d.count()):''}　第 ${s.i+1} / ${n} ${k==='vocab'?'個':'題'}</span></div>
  ${d.hint?`<p class="hint" style="margin:0">${d.hint}</p>`:''}
  <div class="card">${d.card(d.items[s.i],s.i)}</div>
  <div class="dots">${d.items.map((_,j)=>`<i class="${j===s.i?'on':d.dot(j)?'done':''}"></i>`).join('')}</div>
  <div class="nav"><button data-prev ${s.i===0?'disabled':''}>← 上一${k==='vocab'?'個':'題'}</button><button data-next ${s.i===n-1?'disabled':''}>下一${k==='vocab'?'個':'題'} →</button>${k==='quiz'?'<button data-reset style="flex:0 0 auto;padding:0 14px">重來</button>':''}</div></div>`;
 const vs=el.querySelector('#voice');if(vs&&window.__fill)window.__fill(vs);
 try{if(k===cur)nowPanel()}catch(x){}
};
Object.keys(decks).forEach(draw);
{let n=0;document.getElementById('uslist').innerHTML=useful.map(([g,items])=>`<section class="usg"><h3>${g}</h3>${items.map(it=>{n++;return `<div class="us" id="us${n}"><span class="usn">${n}</span><div><div class="uss en">${esc(it[2])}</div><div class="usz">${esc(it[3])}</div><div class="ust">${esc(it[4])}</div></div>
 <div class="usb"><a class="play" href="${yurl(it[0])}" target="_blank" rel="noopener" data-s="${it[0]}" data-e="${it[1]}" data-us="${n}">▶ 原音 ${mmss(it[0])}</a><button class="say" data-speak="${esc(it[2])}" data-us="${n}">🔊</button></div></div>`}).join('')}</section>`).join('')}
document.getElementById('uslist').addEventListener('click',e=>{const b=e.target.closest('[data-us]');if(b)document.querySelectorAll('.us').forEach(el=>el.classList.toggle('on',el.id==='us'+b.dataset.us))},true);
const zhBtn=document.getElementById('zhBtn');
zhBtn.addEventListener('click',()=>{const on=zhBtn.getAttribute('aria-pressed')!=='true';zhBtn.setAttribute('aria-pressed',on);zhBtn.textContent=on?'中文 顯示中':'中文 已隱藏';document.getElementById('useful').classList.toggle('hidezh',!on)});

let cur='vocab';
const show=p=>{cur=p;
 document.querySelectorAll('.tab').forEach(t=>t.setAttribute('aria-selected',t.dataset.p===p));
 document.querySelectorAll('.pane').forEach(x=>x.classList.toggle('on',x.id===p));
 document.getElementById('app').classList.toggle('practice',p!=='video');
 try{nowPanel()}catch(x){}
};
document.querySelectorAll('.tab').forEach(t=>t.addEventListener('click',()=>show(t.dataset.p)));
show('vocab');

let k=1;try{k=+localStorage.getItem('burrito-k')||1}catch(e){}
const setK=v=>{k=Math.min(1.8,Math.max(0.8,Math.round(v*10)/10));document.documentElement.style.setProperty('--k',k);try{localStorage.setItem('burrito-k',k)}catch(e){}};setK(k);
document.querySelectorAll('[data-z]').forEach(b=>b.addEventListener('click',()=>setK(k+0.1*b.dataset.z)));
let voices=[],voiceName='';try{voiceName=localStorage.getItem('burrito-voice')||''}catch(e){}
const vScore=v=>{let n=v.name,sc=0;if(/^en[-_]US/i.test(v.lang))sc+=3;else if(/^en/i.test(v.lang))sc+=1;else return -99;
 if(/premium|高音質|進階|優質/i.test(n))sc+=8;else if(/enhanced|增強|natural|neural|online/i.test(n))sc+=6;if(/google/i.test(n))sc+=4;if(/samantha|ava|allison|aria|jenny|guy|zoe|evan|nathan|joelle|serena/i.test(n))sc+=3;
 if(/albert|bad news|bahh|bells|boing|bubbles|cellos|deranged|good news|hysterical|jester|organ|superstar|trinoids|whisper|wobble|zarvox|fred|junior|ralph|kathy|grandma|grandpa|eddy|flo|reed|rocko|sandy|shelley/i.test(n))sc-=20;return sc};
const loadVoices=()=>{try{voices=speechSynthesis.getVoices().filter(v=>vScore(v)>-10).sort((a,b)=>vScore(b)-vScore(a));
 if(!voices.find(v=>v.name===voiceName))voiceName=voices[0]?.name||'';const sel=document.getElementById('voice');if(sel)fillVoice(sel)}catch(e){}};
const fillVoice=sel=>{sel.innerHTML=voices.map(v=>`<option value="${esc(v.name)}" ${v.name===voiceName?'selected':''}>${esc(v.name)}${/premium|enhanced|natural|neural|高音質|增強|進階|優質/i.test(v.name)?' ★':''}</option>`).join('')||'<option>預設語音</option>'};
window.__fill=fillVoice;
try{loadVoices();speechSynthesis.onvoiceschanged=loadVoices}catch(e){}
const speak=(txt,slow)=>{try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(txt);const v=voices.find(v=>v.name===voiceName);if(v){u.voice=v;u.lang=v.lang}else u.lang=LANG;u.rate=slow?0.85:0.95;speechSynthesis.speak(u)}catch(e){}};
document.addEventListener('change',e=>{if(e.target.id==='voice'){voiceName=e.target.value;try{localStorage.setItem('burrito-voice',voiceName)}catch(x){}speak('Hello! This is my voice.')}});

// player
let player=null,ready=false,seg=null,loop=false;
const goFallback=()=>{if(!ready)document.body.classList.add('fb')};
const timer=setTimeout(goFallback,6000);
window.onYouTubeIframeAPIReady=()=>{
 player=new YT.Player('yt',{host:'https://www.youtube-nocookie.com',videoId:VID,playerVars:{cc_load_policy:1,cc_lang_pref:'en',hl:'en',rel:0,playsinline:1,start:0},
  events:{onReady:()=>{ready=true;clearTimeout(timer);try{player.unMute();player.setVolume(100)}catch(x){}},onError:()=>{ready=false;goFallback()}}});
};
const sc=document.createElement('script');sc.src='https://www.youtube.com/iframe_api';sc.onerror=goFallback;document.head.appendChild(sc);
setInterval(()=>{
 if(!ready||!player.getCurrentTime)return;
 const t=player.getCurrentTime();
 document.querySelectorAll('.sc').forEach(el=>el.classList.toggle('on',t>=+el.dataset.s&&t<+el.dataset.e));
 if(seg&&t>=seg[1]){if(loop&&!dubMuted)player.seekTo(seg[0],true);else{player.pauseVideo();seg=null;if(slowOn){slowOn=false;try{player.setPlaybackRate(+(document.querySelector('[data-rate][aria-pressed=true]')?.dataset.rate||1))}catch(x){}}if(dubMuted){dubMuted=false;player.unMute();const m=document.getElementById('dubMsg');if(m)m.textContent='👏 配得好！'}}}
 if(predOn&&!seg&&!predOv.classList.contains('on')&&player.getPlayerState&&player.getPlayerState()===1&&t-lastT>0&&t-lastT<1.5){const q=preds.find(q=>lastT<q.t&&t>=q.t);if(q)predOpen(q)}
 lastT=t;
},200);

// ===== random picker =====
const pickOv=document.getElementById('pickOv'),pkNum=document.getElementById('pkNum'),pkHist=document.getElementById('pkHist'),pkMax=document.getElementById('pkMax'),pkAbs=document.getElementById('pkAbs');
let picked=[],pkCount=1;
try{pkMax.value=localStorage.getItem('burrito-seats')||30;pkAbs.value=localStorage.getItem('burrito-absent')||''}catch(e){}
const absList=()=>(pkAbs.value.match(/\d+/g)||[]).map(Number);
const pkInfo=()=>{const a=absList();pkHist.textContent=(a.length?'缺席：'+a.join('、')+' 號　':'')+(picked.length?'已抽：'+picked.join('、')+' 號':'')};
document.getElementById('pickBtn').addEventListener('click',()=>{pickOv.classList.add('on');pkInfo()});
document.getElementById('pkClose').addEventListener('click',()=>pickOv.classList.remove('on'));
pickOv.addEventListener('click',e=>{if(e.target===pickOv)pickOv.classList.remove('on');
 const c=e.target.closest('[data-cnt]');if(c){pkCount=+c.dataset.cnt;document.querySelectorAll('[data-cnt]').forEach(b=>b.setAttribute('aria-pressed',b===c))}});
pkMax.addEventListener('change',()=>{try{localStorage.setItem('burrito-seats',pkMax.value)}catch(e){}});
pkAbs.addEventListener('input',()=>{try{localStorage.setItem('burrito-absent',pkAbs.value)}catch(e){}pkInfo()});
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const showNums=ns=>{pkNum.className='pkn m'+ns.length;pkNum.innerHTML=ns.map(n=>`<span>${n}</span>`).join('')};
document.getElementById('pkSeat').addEventListener('click',()=>{const mx=Math.max(2,Math.min(60,+pkMax.value||30)),abs=absList();
 let pool=[...Array(mx)].map((_,i)=>i+1).filter(x=>!abs.includes(x));
 if(document.getElementById('pkNo').checked)pool=pool.filter(x=>!picked.includes(x));
 if(!pool.length){pkNum.className='pkn';pkNum.textContent='全部抽完';pkAward.innerHTML='';return}
 pkAward.innerHTML='';
 const n=Math.min(pkCount,pool.length);let k=0;
 const iv=setInterval(()=>{showNums(shuffle(pool).slice(0,n));if(++k>18){clearInterval(iv);const res=shuffle(pool).slice(0,n).sort((a,b)=>a-b);showNums(res);picked.push(...res);pkInfo();awardBtns(res)}},60)});
document.getElementById('pkReset').addEventListener('click',()=>{picked=[];pkNum.className='pkn';pkNum.textContent='?';pkAward.innerHTML='';pkInfo()});
// ===== points board =====
const pkAward=document.getElementById('pkAward'),pkBoard=document.getElementById('pkBoard'),PKEY=(L.id||'lesson')+'-scores';
let pts={},pLog=[],gotNow={};
try{pts=JSON.parse(localStorage.getItem(PKEY)||'{}')||{}}catch(e){pts={}}
const savePts=()=>{try{localStorage.setItem(PKEY,JSON.stringify(pts))}catch(e){}};
const boardDraw=()=>{const en=Object.entries(pts).filter(([,v])=>v>0).sort((a,b)=>b[1]-a[1]||a[0]-b[0]);const top=en.length?en[0][1]:0;
 pkBoard.innerHTML=en.length?en.map(([n,v])=>`<span class="pchip${v===top?' lead':''}" data-pt="${n}" title="按一下 +1 分">${v===top?'👑 ':''}${n} 號 <b>${v}</b> 分</span>`).join(''):'尚無得分紀錄';
 pkAward.querySelectorAll('[data-aw]').forEach(b=>{const n=b.dataset.aw;b.innerHTML=`⭐ ${n} 號 +1 分${gotNow[n]?` <small>（這輪 +${gotNow[n]}）</small>`:''}`})};
const addPt=(n,d)=>{n=String(n);pts[n]=(pts[n]||0)+d;if(pts[n]<=0)delete pts[n];savePts();boardDraw()};
const awardBtns=ns=>{gotNow={};pkAward.innerHTML=ns.map(n=>`<button data-aw="${n}"></button>`).join('');boardDraw()};
pkAward.addEventListener('click',e=>{const b=e.target.closest('[data-aw]');if(!b)return;const n=b.dataset.aw;addPt(n,1);pLog.push(n);gotNow[n]=(gotNow[n]||0)+1;boardDraw();try{celebrate(false)}catch(x){}});
document.getElementById('pkAddB').addEventListener('click',()=>{const i=document.getElementById('pkAddN'),n=Math.round(+i.value);if(!(n>=1&&n<=60)){i.focus();return}addPt(n,1);pLog.push(String(n));try{celebrate(false)}catch(x){}});
document.getElementById('pkAddN').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();document.getElementById('pkAddB').click()}});
document.getElementById('pkUndo').addEventListener('click',()=>{const n=pLog.pop();if(!n)return;addPt(n,-1);if(gotNow[n])gotNow[n]--;boardDraw()});
let clrT=null;const clrB=document.getElementById('pkClr');
clrB.addEventListener('click',()=>{if(!clrB.classList.contains('warn')){clrB.classList.add('warn');clrB.textContent='再按一次確定清除';clrT=setTimeout(()=>{clrB.classList.remove('warn');clrB.textContent='清除積分'},3000);return}
 clearTimeout(clrT);pts={};pLog=[];gotNow={};savePts();boardDraw();clrB.classList.remove('warn');clrB.textContent='清除積分'});
boardDraw();
pkBoard.addEventListener('click',e=>{const c=e.target.closest('[data-pt]');if(!c)return;const n=c.dataset.pt;addPt(n,1);pLog.push(n);try{celebrate(false)}catch(x){}});

// ===== now panel / completion / slow play / fullscreen =====
const nowp=document.getElementById('nowp');
const nowPanel=()=>{if(!nowp)return;let h='';
 const bar=(a,b)=>`<div class="bar"><i style="width:${Math.round(a/b*100)}%"></i></div>`;
 if(cur==='vocab'){const v=vocab[st.vocab.i];h=`<div class="lab">重點單字 ${st.vocab.i+1} / ${vocab.length}</div><div class="big en">${esc(v[0])}</div><div class="mid">${esc(v[1])}　${esc(v[2])}</div>${bar(st.vocab.i+1,vocab.length)}<div class="keys">← → 換單字　空白鍵 播放片段</div>`}
 else if(cur==='dict'){const p=phrases[st.dict.i],ok=Object.values(st.dict.done).filter(x=>x===true).length,dn=Object.keys(st.dict.done).length;h=`<div class="lab">聽寫 第 ${st.dict.i+1} / ${phrases.length} 題</div><div class="big">${'★'.repeat(p[2])} ${['','易','中','難'][p[2]]}</div><div class="mid">片段 ${mmss(p[0])}　·　已答對 ${ok} 題</div>${bar(dn,phrases.length)}<div class="keys">空白鍵 播放　Enter 檢查　← → 換題</div>`}
 else if(cur==='quiz'){const pk=st.quiz.picked,n=Object.keys(pk).length,ok=Object.entries(pk).filter(([i,o])=>quiz[i][2]===o).length;h=`<div class="lab">理解測驗 第 ${st.quiz.i+1} / ${quiz.length} 題</div><div class="big">答對 ${ok} / ${n}</div>${bar(n,quiz.length)}<div class="keys">空白鍵 回去看這段　← → 換題</div>`}
 else if(cur==='show'){const sc=showData[st.show.i];h=`<div class="lab">配音秀 場景 ${st.show.i+1} / ${showData.length}</div><div class="big">${esc(sc.t.replace(/^🎬\s*/,''))}</div><div class="mid">角色：${[...new Set(sc.l.map(x=>x[1]))].map(esc).join('、')}</div>${scores[st.show.i]?`<div class="mid">上次得分 ${scores[st.show.i].n} 分</div>`:''}<div class="keys">空白鍵 看原片段　← → 換場景</div>`}
 else if(cur==='useful'){h=`<div class="lab">實用句</div><div class="big">20 句</div><div class="mid">點 ▶ 原音聽影片裡的說法，再全班跟讀。</div>`}
 else if(cur==='ws'){h=`<div class="lab">Word Search</div><div class="big" id="nowWs">${document.getElementById('wsCount')?.textContent||''}</div><div class="mid">從第一個字母拖到最後一個字母。</div>`}
 nowp.innerHTML=h};
const doneShown={dict:false,quiz:false};
const doneOv=document.getElementById('doneOv'),doneBox=document.getElementById('doneBox');
const checkDone=k=>{if(doneShown[k])return;let n,ok,tot;
 if(k==='dict'){tot=phrases.length;n=Object.keys(st.dict.done).length;ok=Object.values(st.dict.done).filter(x=>x===true).length}
 else{tot=quiz.length;n=Object.keys(st.quiz.picked).length;ok=Object.entries(st.quiz.picked).filter(([i,o])=>quiz[i][2]===o).length}
 if(n<tot)return;doneShown[k]=true;
 setTimeout(()=>{doneBox.innerHTML=`<h3>${k==='dict'?'🎧 聽寫完成！':'📝 測驗完成！'}</h3><div class="pkn" style="font-size:calc(var(--k)*clamp(60px,10vw,150px))">${ok} / ${tot}</div><p class="ovz">${ok===tot?'全部答對，太厲害了！🎉':ok>=tot*0.7?'表現很棒！👏':'再回去聽一次答錯的題目吧！💪'}</p><div class="ovb" style="justify-content:center"><button class="pri" id="doneClose">繼續</button></div>`;doneOv.classList.add('on');celebrate(true)},600)};
doneOv.addEventListener('click',e=>{if(e.target===doneOv||e.target.id==='doneClose')doneOv.classList.remove('on')});
// ===== voice-acting auto scoring (speech recognition) =====
const scoreOv=document.getElementById('scoreOv'),scoreBox=document.getElementById('scoreBox');
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
const CONTR={"i'm":"i am","it's":"it is","you're":"you are","we're":"we are","they're":"they are","that's":"that is","what's":"what is","where's":"where is","there's":"there is","here's":"here is","he's":"he is","she's":"she is","can't":"can not","cannot":"can not","don't":"do not","doesn't":"does not","didn't":"did not","isn't":"is not","aren't":"are not","wasn't":"was not","weren't":"were not","won't":"will not","couldn't":"could not","wouldn't":"would not","shouldn't":"should not","i'll":"i will","you'll":"you will","we'll":"we will","they'll":"they will","let's":"let us","i've":"i have","we've":"we have","you've":"you have","i'd":"i would","gonna":"going to","wanna":"want to","ok":"okay"};
const NUM={zero:'0',one:'1',two:'2',three:'3',four:'4',five:'5',six:'6',seven:'7',eight:'8',nine:'9',ten:'10'};
const plain=x=>x.replace(/<[^>]+>/g,'').replace(/[’‘]/g,"'");
const toks=x=>plain(x).toLowerCase().replace(/[^a-z0-9' ]+/g,' ').split(/\s+/).flatMap(w=>{w=w.replace(/^'+|'+$/g,'');if(!w)return[];if(CONTR[w])return CONTR[w].split(' ');return[NUM[w]||w]});
const stem=w=>w.replace(/(ing|ed|es|s)$/,'');
const lev=(a,b)=>{const d=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){let p=d[0];d[0]=i;for(let j=1;j<=b.length;j++){const t=d[j];d[j]=Math.min(d[j]+1,d[j-1]+1,p+(a[i-1]===b[j-1]?0:1));p=t}}return d[b.length]};
const same=(a,b)=>a===b||(a.length>3&&stem(a)===stem(b))||(a.length>=5&&lev(a,b)<=1);
const gradeScene=(sc,heardText)=>{
 const H=toks(heardText);
 const lines=sc.l.map(l=>plain(l[2]).split(/\s+/).filter(Boolean).map(w=>({w,t:toks(w)})));
 const T=[];lines.forEach((ws,li)=>ws.forEach((o,wi)=>o.t.forEach(t=>T.push({t,li,wi}))));
 const n=T.length,m=H.length,L=Array.from({length:n+1},()=>new Array(m+1).fill(0));
 for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)L[i][j]=same(T[i].t,H[j])?L[i+1][j+1]+1:Math.max(L[i+1][j],L[i][j+1]);
 const ok=new Array(n).fill(false);let i=0,j=0;
 while(i<n&&j<m){if(same(T[i].t,H[j])){ok[i]=true;i++;j++}else if(L[i+1][j]>=L[i][j+1])i++;else j++}
 T.forEach((x,k)=>{if(!ok[k]&&H.some(h=>same(x.t,h)))ok[k]=true});
 const good=ok.filter(Boolean).length,score=n?Math.round(100*good/n):0;
 const wordOk=lines.map(ws=>ws.map(()=>true));T.forEach((x,k)=>{if(!ok[k])wordOk[x.li][x.wi]=false});
 return {n:score,st:score>=90?3:score>=70?2:score>=40?1:0,lines,wordOk,heard:heardText.trim()}};
const comment=n=>n>=90?'🏆 太厲害了！電腦幾乎每個字都聽懂了！':n>=70?'🌟 很棒！紅色的字再唸清楚一點就更完美！':n>=40?'👍 不錯喔！大聲、慢慢唸，再挑戰一次！':'💪 電腦聽不太懂，靠近麥克風、大聲一點再錄一次！';
const scoreShow=i=>{const r=scores[i];if(!r)return;const sc=showData[i];
 scoreBox.innerHTML=`<h3>🏅 電腦評分　場景 ${i+1}</h3><div class="stot">${r.n} 分</div><div class="sstars">${[1,2,3].map(k=>`<span class="${k<=r.st?'on':''}">⭐</span>`).join('')}</div><div class="scom">${comment(r.n)}</div>
 <div class="sres">${r.lines.map((ws,li)=>`<div><b class="c-${sc.l[li][0]}">${esc(sc.l[li][1])}:</b> <span class="en">${ws.map((o,wi)=>`<span class="${r.wordOk[li][wi]?'wok':'wmiss'}">${esc(o.w)}</span>`).join(' ')}</span></div>`).join('')}</div>
 <p class="sheard">電腦聽到：<span class="en">${r.heard?esc(r.heard):'（沒有聽到英文）'}</span></p>
 <p class="snote">綠色＝電腦聽懂的字　紅色＝沒聽到或不清楚　（電腦辨識僅供參考）</p>
 <div class="ovb" style="justify-content:center"><button id="scAgain">🔴 再錄一次</button><button class="pri" id="scDone">完成</button></div>`;
 scoreOv.classList.add('on');if(r.n>=80)celebrate(true)};
const scoreOpen=()=>scoreShow(st.show.i);
scoreBox.addEventListener('click',e=>{
 if(e.target.id==='scDone'){scoreOv.classList.remove('on');return}
 if(e.target.id==='scAgain'){scoreOv.classList.remove('on');recAct('go');return}});
scoreOv.addEventListener('click',e=>{if(e.target===scoreOv)scoreOv.classList.remove('on')});
let srec=null,srOn=false,heard=[],srDone=null;
const srStart=()=>{heard=[];if(!SR)return;try{srec=new SR();srec.lang=LANG;srec.continuous=true;srec.interimResults=false;srec.maxAlternatives=1;
 srec.onresult=e=>{for(let k=e.resultIndex;k<e.results.length;k++)if(e.results[k].isFinal)heard.push(e.results[k][0].transcript)};
 srec.onerror=e=>{if(e.error==='not-allowed'||e.error==='service-not-allowed')srOn=false};
 srec.onend=()=>{if(srOn){try{srec.start()}catch(x){}}else if(srDone){const f=srDone;srDone=null;f()}};
 srOn=true;srec.start()}catch(x){srOn=false;srec=null}};
const srStop=i=>{if(!SR||!srec){return}srOn=false;let fired=false;const fin=()=>{if(fired)return;fired=true;scores[i]=gradeScene(showData[i],heard.join(' '));if(st.show.i===i)draw('show');try{nowPanel()}catch(x){}scoreShow(i)};srDone=fin;try{srec.stop()}catch(x){fin()}setTimeout(fin,2500)};
const celebrate=big=>{const n=big?60:24;for(let i=0;i<n;i++){const d=document.createElement('i');d.className='conf';d.style.left=(big?Math.random()*100:40+Math.random()*30)+'vw';d.style.background=['#c8371f','#4f7a28','#e69138','#3d85c6','#f1c232'][i%5];d.style.animationDelay=(Math.random()*.3)+'s';document.body.appendChild(d);setTimeout(()=>d.remove(),1800)}};
let slowOn=false;
const slowPlay=()=>{const p=phrases[st.dict.i];if(!ready){window.open(yurl(p[0]),'_blank');return}slowOn=true;player.setPlaybackRate(0.75);seg=[p[0],p[1]];player.seekTo(p[0],true);player.playVideo()};
const fsBtn=document.getElementById('fsBtn');
if(!document.documentElement.requestFullscreen)fsBtn.style.display='none';
fsBtn.addEventListener('click',()=>{try{if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen().catch(()=>{})}catch(e){}});
document.addEventListener('fullscreenchange',()=>{fsBtn.textContent=document.fullscreenElement?'⛶ 離開全螢幕':'⛶ 全螢幕'});
nowPanel();

// ===== voice-acting demo (TTS) =====
const pitchOf=L.pitch||{};
const demoShow=()=>{try{speechSynthesis.cancel();const sc=showData[st.show.i];
 sc.l.forEach(([c,r,x],j)=>{const u=new SpeechSynthesisUtterance(x.replace(/<[^>]+>/g,''));const rl=[...new Set(sc.l.map(x=>x[1]))],v=voices[rl.indexOf(r)%Math.max(1,Math.min(voices.length,3))]||voices[0];if(v){u.voice=v;u.lang=v.lang}else u.lang='en-US';u.pitch=pitchOf[r]||1;u.rate=0.95;speechSynthesis.speak(u)})}catch(e){}};

// ===== recording =====
let mrec=null,chunks=[],recT0=0,recTick=null,recStream=null;
const recMsg=t=>{const m=document.getElementById('recMsg');if(m)m.textContent=t};
const recAct=async a=>{const i=st.show.i;
 if(a==='go'){
  if(!navigator.mediaDevices||!window.MediaRecorder){recMsg('這裡無法錄音：請用 GitHub Pages 上的網址開啟，並使用 Chrome 或 Safari。');return}
  try{recStream=await navigator.mediaDevices.getUserMedia({audio:true})}catch(err){recMsg('無法使用麥克風：請在瀏覽器網址列旁允許麥克風，並確認是在 GitHub Pages 上開啟（嵌入協作平台時通常會被擋住）。');return}
  chunks=[];mrec=new MediaRecorder(recStream);mrec.ondataavailable=ev=>{if(ev.data.size)chunks.push(ev.data)};
  mrec.onstop=()=>{const blob=new Blob(chunks,{type:mrec.mimeType||'audio/webm'});if(recs[i])URL.revokeObjectURL(recs[i].url);recs[i]={url:URL.createObjectURL(blob),type:blob.type};recStream.getTracks().forEach(t=>t.stop());clearInterval(recTick);draw('show');recMsg(SR?'錄好了！電腦正在評分…　也可以按 ▶ 播放錄音。':'錄好了！按 ▶ 播放錄音。（這個瀏覽器不能電腦評分，請改用 Chrome、Edge 或 Safari）')};
  mrec.start();srStart();recT0=Date.now();const b=document.querySelector('[data-rec=go]');if(b)b.classList.add('recing');
  recMsg('● 錄音中 0 秒');clearInterval(recTick);recTick=setInterval(()=>recMsg('● 錄音中 '+Math.round((Date.now()-recT0)/1000)+' 秒'),500);return}
 if(a==='stop'){if(mrec&&mrec.state==='recording'){mrec.stop();srStop(i)}else recMsg('還沒有開始錄音');return}
 if(a==='play'){if(!recs[i]){recMsg('還沒有錄音，先按 🔴 錄音');return}try{if(ready)player.pauseVideo()}catch(x){}const au=new Audio(recs[i].url);au.play().catch(()=>recMsg('無法播放，請再按一次'));return}
};

// ===== word search =====
{
const N=wsGridData.length,gEl=document.getElementById('wsGrid'),lEl=document.getElementById('wsList');
const cols=['#e07a5f','#3d85c6','#6aa84f','#a64d79','#e69138','#45818e','#8e7cc3','#c27ba0','#76a5af','#93c47d','#f1c232','#674ea7','#cc4125'];
gEl.innerHTML=wsGridData.map((row,r)=>[...row].map((ch,c)=>`<span data-r="${r}" data-c="${c}">${ch}</span>`).join('')).join('');
const cell=(r,c)=>gEl.children[r*N+c];
let found={},showAll=false,start=null,path=[];
const words=wsPlace.map(p=>p[0]);
const paint=()=>{[...gEl.children].forEach(el=>{el.style.background='';el.classList.remove('f')});
 wsPlace.forEach((p,k)=>{if(!found[p[0]]&&!showAll)return;const [w,r0,c0,r1,c1]=p,dr=Math.sign(r1-r0),dc=Math.sign(c1-c0);for(let t=0;t<w.length;t++){const el=cell(r0+dr*t,c0+dc*t);el.style.background=cols[k%cols.length];el.classList.add('f')}});
 lEl.innerHTML=vocab.map(v=>{const w=v[0].toUpperCase(),ok=found[w];return `<div class="${ok?'ok':''}"><i>${ok?'✓':'☐'}</i><span class="en">${esc(v[0])}</span></div>`}).join('');
 document.getElementById('wsCount').textContent=`找到 ${Object.keys(found).length} / ${words.length}`;const nw=document.getElementById('nowWs');if(nw)nw.textContent=document.getElementById('wsCount').textContent};
const line=(a,b)=>{const dr=b.r-a.r,dc=b.c-a.c;if(!(dr===0||dc===0||Math.abs(dr)===Math.abs(dc)))return null;const n=Math.max(Math.abs(dr),Math.abs(dc)),sr=Math.sign(dr),sc=Math.sign(dc);const out=[];for(let t=0;t<=n;t++)out.push({r:a.r+sr*t,c:a.c+sc*t});return out};
const at=e=>{const el=document.elementFromPoint(e.clientX,e.clientY);return el&&el.parentNode===gEl?{r:+el.dataset.r,c:+el.dataset.c}:null};
const spell=()=>{const m=document.getElementById('wsMsg');if(m)m.innerHTML='<span class="spell">'+path.map(p=>wsGridData[p.r][p.c]).join(' - ')+'</span>'};
const mark=()=>{[...gEl.children].forEach(el=>el.classList.remove('sel'));path.forEach(p=>cell(p.r,p.c).classList.add('sel'))};
gEl.addEventListener('pointerdown',e=>{const p=at(e);if(!p)return;start=p;path=[p];mark();spell();gEl.setPointerCapture(e.pointerId);e.preventDefault()});
gEl.addEventListener('pointermove',e=>{if(!start)return;const p=at(e);if(!p)return;const l=line(start,p);if(l){path=l;mark();spell()}});
const finish=()=>{if(!start)return;const str=path.map(p=>wsGridData[p.r][p.c]).join(''),rev=[...str].reverse().join('');
 const w=words.find(w=>w===str||w===rev);const msg=document.getElementById('wsMsg');
 if(w&&!found[w]){found[w]=1;msg.textContent='🎉 找到 '+w+'！';try{speak(w.toLowerCase())}catch(x){}}else if(path.length>1&&!w)msg.textContent='再找找看！';
 start=null;path=[];mark();paint();if(Object.keys(found).length===words.length)msg.textContent='👏 全部找到了！'};
gEl.addEventListener('pointerup',finish);gEl.addEventListener('pointercancel',finish);
document.getElementById('wsShow').addEventListener('click',e=>{showAll=!showAll;e.currentTarget.setAttribute('aria-pressed',showAll);e.currentTarget.textContent=showAll?'隱藏答案':'顯示答案';paint()});
document.getElementById('wsReset').addEventListener('click',()=>{found={};showAll=false;const b=document.getElementById('wsShow');b.setAttribute('aria-pressed',false);b.textContent='顯示答案';document.getElementById('wsMsg').textContent='';paint()});
paint();
}

// ===== prediction pauses =====
const predOv=document.getElementById('predOv'),predBox=document.getElementById('predBox');
let predOn=true,lastT=0,curPred=null;
const predDraw=(shown)=>{const q=curPred;predBox.innerHTML=`<h3>🔮 猜猜看！</h3><p class="ovq">${esc(q.q)}</p><p class="ovz">${esc(q.zh)}</p><div class="povs">${q.o.map((x,j)=>`<div class="pov ${shown&&j===q.c?'right':''}">${'ABC'[j]}. ${esc(x)}</div>`).join('')}</div>
 <div class="ovb"><button id="predReveal">揭曉答案</button><button class="pri" id="predGo">▶ 繼續看影片</button></div>`};
const predOpen=q=>{curPred=q;player.pauseVideo();predDraw(false);predOv.classList.add('on')};
predBox.addEventListener('click',e=>{if(e.target.id==='predReveal')predDraw(true);if(e.target.id==='predGo'){predOv.classList.remove('on');player.playVideo()}});
document.getElementById('predBtn').addEventListener('click',e=>{predOn=!predOn;e.currentTarget.setAttribute('aria-pressed',predOn)});

// ===== dubbing =====
let dubMuted=false,dubTimer=null;
const dubPlay=mute=>{if(!ready){const m=document.getElementById('dubMsg');if(m)m.textContent='配音要在網站上（GitHub Pages）才能使用';return}const d=dubs[st.dub.i],m=document.getElementById('dubMsg');clearInterval(dubTimer);
 if(!mute){player.unMute();dubMuted=false;seg=[d.s,d.e];player.seekTo(d.s,true);player.playVideo();m.textContent='';return}
 player.pauseVideo();player.seekTo(d.s,true);let c=3;m.textContent=c+'…';
 dubTimer=setInterval(()=>{c--;if(c>0){m.textContent=c+'…'}else{clearInterval(dubTimer);m.textContent='🎙 開始配音！';player.mute();dubMuted=true;seg=[d.s,d.e];player.seekTo(d.s,true);player.playVideo()}},900)};

document.addEventListener('input',e=>{if(e.target.id==='inp')st.dict.typed[st.dict.i]=e.target.value});
document.addEventListener('click',e=>{
 const a=e.target.closest('[data-s]');
 if(a&&ready){e.preventDefault();seg=[+a.dataset.s,+a.dataset.e];player.seekTo(seg[0],true);player.playVideo();return}
 const r=e.target.closest('[data-rate]');
 if(r&&ready){player.setPlaybackRate(+r.dataset.rate);document.querySelectorAll('[data-rate]').forEach(x=>x.setAttribute('aria-pressed',x===r));return}
 const lb=e.target.closest('#loopBtn');
 if(lb){loop=!loop;lb.setAttribute('aria-pressed',loop);if(loop&&ready&&!seg){const t=player.getCurrentTime(),c=scenes.find(c=>t>=c[0]&&t<c[1]);if(c)seg=[c[0],c[1]]}return}
 if(e.target.closest('#backBtn')&&ready){player.seekTo(Math.max(0,player.getCurrentTime()-5),true);return}
 const qm=e.target.closest('[data-qmode]');if(qm){st.quiz.listen=qm.dataset.qmode==='l';draw('quiz');return}
 if(e.target.closest('[data-qsay]')){speak(quiz[st.quiz.i][0]);return}
 if(e.target.closest('[data-qshow]')){st.quiz.shown[st.quiz.i]=true;draw('quiz');return}
 if(e.target.closest('[data-def]')){st.vocab.def=!st.vocab.def;draw('vocab');return}
 if(e.target.closest('[data-dzh]')){st.dict.zh=!st.dict.zh;draw('dict');return}
 if(e.target.closest('[data-zh]')){st.show.zh[st.show.i]=!st.show.zh[st.show.i];draw('show');return}
 if(e.target.closest('[data-score]')){scoreOpen();return}
 if(e.target.closest('[data-pick]')){pickOv.classList.add('on');pkInfo();return}
 if(e.target.closest('[data-demo]')){demoShow();return}
 const rc=e.target.closest('[data-rec]');if(rc){recAct(rc.dataset.rec);return}
 const db=e.target.closest('[data-dub]');if(db){dubPlay(db.dataset.dub==='mute');return}
 const sp=e.target.closest('[data-speak]');if(sp){speak(sp.dataset.speak,sp.dataset.slow);return}
 if(cur==='video'||cur==='useful'||cur==='ws')return;
 const s=st[cur],n=decks[cur].items.length;
 if(e.target.closest('[data-prev]')&&s.i>0){s.i--;draw(cur);return}
 if(e.target.closest('[data-next]')&&s.i<n-1){s.i++;draw(cur);return}
 if(e.target.closest('[data-reset]')){st.quiz.picked={};st.quiz.i=0;doneShown.quiz=false;draw('quiz');return}
 if(e.target.closest('[data-chk]')){const norm=x=>x.toLowerCase().replace(/[’‘]/g,"'").replace(/\s+/g,' ').trim();const inp=document.getElementById('inp'),v=norm(inp.value),ans=norm(phrases[s.i][4]);
  if(!v){document.getElementById('msg').textContent='先填入你聽到的字喔！';return}
  const okk=v===ans;s.done[s.i]=okk;if(!okk)s.tries[s.i]=(s.tries[s.i]||0)+1;draw('dict');const raw=phrases[s.i][4];
  document.getElementById('msg').textContent=okk?'答對了！👍':s.tries[s.i]===1?'再聽一次！提示：'+raw.split(' ').map(w=>w[0]+' '+'_ '.repeat(w.length-1).trim()).join('　'):'答案是：'+raw;
  if(okk)celebrate();checkDone('dict');return}
 if(e.target.closest('[data-ans]')){s.typed[s.i]=phrases[s.i][4];s.done[s.i]='ans';draw('dict');document.getElementById('msg').textContent='答案：'+phrases[s.i][4];checkDone('dict');return}
 if(e.target.closest('[data-slow-play]')){slowPlay();return}
 const o=e.target.closest('.opt');
 if(o){st.quiz.picked[s.i]=+o.dataset.o;draw('quiz');if(+o.dataset.o===quiz[s.i][2])celebrate();checkDone('quiz')}
});
document.addEventListener('keydown',e=>{
 if(e.target.id==='inp'&&e.key==='Enter'){document.querySelector('[data-chk]').click();return}
 if(cur==='video'||cur==='useful'||cur==='ws'||e.target.matches('input,select,textarea'))return;
 if(e.key===' '){const a=document.querySelector(`#${cur} .card a.play[data-s]`);if(a){e.preventDefault();a.click()}return}
 if(e.key==='ArrowRight')document.querySelector(`#${cur} [data-next]`)?.click();
 if(e.key==='ArrowLeft')document.querySelector(`#${cur} [data-prev]`)?.click();
});
}
