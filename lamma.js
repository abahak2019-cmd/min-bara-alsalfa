// نجوم وستريك ووقت لعب — كلها محفوظة على الجهاز
(function(){
 const K='lamma-profile',day=(d=new Date())=>`${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`;
 const load=()=>{let p={};try{p=JSON.parse(localStorage.getItem(K))||{}}catch(e){}return Object.assign({stars:0,streak:0,last:'',day:'',today:0,games:[],played:0,mins:0,lastRound:0,asked:false},p)};
 const save=p=>{try{localStorage.setItem(K,JSON.stringify(p))}catch(e){}};
 function fresh(){const p=load(),t=day();if(p.day!==t){p.day=t;p.today=0;p.games=[]}
  if(p.last!==t){const y=new Date();y.setDate(y.getDate()-1);p.streak=p.last===day(y)?p.streak+1:1;p.last=t}save(p);return p}
 const CAP=20;
 function add(p,n){n=Math.max(0,Math.min(n,CAP-p.today));p.today+=n;p.stars+=n;return n}
 function toast(t){const d=document.createElement('div');d.textContent=t;d.style.cssText='position:fixed;top:calc(12px + env(safe-area-inset-top,0px));left:50%;transform:translateX(-50%);z-index:99;background:#2b2150;color:#ffe08a;border:1px solid #8057ff;border-radius:99px;padding:10px 18px;font:bold 14px Tahoma;white-space:nowrap';document.body.appendChild(d);setTimeout(()=>d.remove(),2500)}
 // تنادى في نهاية كل جولة
 function round(game){const p=fresh();if(Date.now()-p.lastRound<90000)return;p.lastRound=Date.now();
  let n=game==='mafia'?3:2;
  if(!p.games.length)n+=3;
  if(!p.games.includes(game)){p.games.push(game);n+=1}
  if(p.streak>=3)n+=1;
  n=add(p,n);save(p);if(n)toast('+'+n+' ⭐')}
 window.Lamma={profile:fresh,round,save};
 fresh();
 // وقت اللعب داخل الألعاب فقط، ويوقف إذا ما فيه لمس 5 دقايق
 if(/(game|witness|who-am-i|mafia|qaddha|maqloub)(\.html)?$/.test(location.pathname)){
  let touched=Date.now();addEventListener('pointerdown',()=>touched=Date.now());
  setInterval(()=>{if(document.hidden||Date.now()-touched>300000)return;const p=fresh();p.played+=15;p.mins+=15;if(p.mins>=600){p.mins=0;add(p,1)}save(p)},15000);
 }
})();

// الخطوط وثيم كل لعبة
(function(){
 const T={mafia:['#0c0708','#1d0f12','#a3202c','#7d2a30'],game:['#100d20','#1f1938','#7c55e0','#4a3a7a'],witness:['#07121a','#0f2230','#1f7a8c','#24485a'],'who-am-i':['#170f16','#2a1b26','#b4603c','#5c3a45']};
 let css=`@font-face{font-family:Najwa;src:url(assets/najwa.woff2) format('woff2');font-display:swap}@font-face{font-family:Thmanyah;src:url(assets/thmanyah.otf) format('opentype');font-display:swap}
 h1,h2,h3{font-family:Thmanyah,Tahoma,serif!important}.pname,#revealPlayer,#turnName,.flip-player{font-weight:900!important;font-size:1.45em!important;color:#ffd978!important}.flip-player{font-size:21px!important}`;
 const k=(location.pathname.match(/(mafia|witness|who-am-i|game)(\.html)?$/)||[])[1];
 if(k){const[bg,card,ac,line]=T[k];css+=`:root{--bg:${bg}!important;--card:${card}!important;--card2:${card}!important;--soft:${card}!important;--accent:${ac}!important;--accent2:${ac}!important;--line:${line}!important}
 body{background:radial-gradient(ellipse at 50% 0,${ac}33,transparent 45%),${bg}!important}.panel{background:linear-gradient(160deg,${card},${bg})!important}`}
 const add=()=>{const s=document.createElement('style');s.textContent=css;document.head.appendChild(s)};
 document.readyState==='loading'?addEventListener('DOMContentLoaded',add):add();
})();
