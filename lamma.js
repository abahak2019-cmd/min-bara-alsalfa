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
 if(/(game|witness|who-am-i|mafia)(\.html)?$/.test(location.pathname)){
  let touched=Date.now();addEventListener('pointerdown',()=>touched=Date.now());
  setInterval(()=>{if(document.hidden||Date.now()-touched>300000)return;const p=fresh();p.played+=15;p.mins+=15;if(p.mins>=600){p.mins=0;add(p,1)}save(p)},15000);
 }
})();
