'use strict';
const guide=(()=>{
 const ring=[20,1,18,4,13,6,10,15,2,17,3,19,7,16,8,11,14,9,12,5];
 const prefs={rule:'open',bull:'fat',style:'balanced',n:90,k:3};
 let key='',finish,setup,targets,lookup;
 const lookupKey=p=>[p.rule,p.bull,p.style].join('/');
 function engine(p){
  if(key===lookupKey(p))return;
  key=lookupKey(p);
  const soft=p.bull==='fat',bullFav=p.style==='bull',doubleFav=p.style==='double';
  targets=arrange.targetList(p.bull);
  lookup=Object.fromEntries(targets.map(t=>[t.label,t]));
  for(const t of targets){
   const i=ring.indexOf(t.n),m=t.m;
   t.miss=m==='DB'?[lookup.SB]:m==='SB'?[lookup.S20,lookup.S5]:m==='S'?[lookup['S'+ring[(i+19)%20]],lookup['S'+ring[(i+1)%20]]]:[lookup['S'+t.n]];
   t.ease=m==='S'?.93:m==='T'?.34:m==='D'?.38:m==='SB'?(soft?(bullFav?.83:doubleFav?.42:.65):.48):(soft&&p.rule!=='double'?.27:.22);
   t.end=m==='D'?(doubleFav?1.4:1)*([16,20].includes(t.n)?1.22:[8,12,18,10,4].includes(t.n)?1.09:.98):m==='SB'&&soft&&bullFav?1.2:1;
  }
  const zero=()=>Array(361).fill(null);
  finish=[zero()];setup=[];
  function layer(prev,isSetup,d){
   const row=zero(),max=(isSetup?180:0)+60*d;
   for(let r=1;r<=max;r++){
    if(r===1&&p.rule!=='open')continue;
    const options=[];
    for(const t of targets){
     const left=r-t.v,win=!isSetup&&left===0&&arrange.canOut(t,p.rule);
     if(!win&&!(left>0&&prev[left]))continue;
     if(isSetup&&finish[d][r])continue;
     if(soft&&t.m==='DB'&&(!win||p.rule!=='double'))continue;
     const next=prev[left];
     const good=win?t.end:next.value;
     let rescue=0;
     for(const u of t.miss){
      const x=r-u.v;
      rescue+=x===0&&arrange.canOut(u,p.rule)?1:prev[x]?.value||0;
     }
     rescue/=t.miss.length;
     let value=(t.ease*good+(1-t.ease)*.69*Math.min(good,rescue))*(win?1:.86);
     if(isSetup&&t.m==='DB')value*=.54;
     if(!isSetup&&p.rule==='open'&&p.style!=='double'&&t.m==='S'&&r>20&&r<=40&&next?.len===1&&next?.t?.m==='S')value*=1.4;
     if(!isSetup&&soft&&p.style!=='double'&&r>=71&&r<=90&&d===3&&t.m==='S'&&left<=70&&left>50)value*=1.45;
     if(!win&&t.m==='D')value*=.70;
     if(win&&t.m==='SB'&&soft)value*=1.22;
     if(!isSetup&&p.rule==='double'&&p.style==='balanced'){
      const preferred={41:9,42:10,43:11,44:12,45:13,46:14,47:15,48:16,49:17,50:18,51:19,52:20,53:13,54:14,55:15,56:16,57:17,58:18,59:19,60:20};
      if(preferred[r]===t.n&&t.m==='S')value*=1.08;
      const trebles={61:15,62:10,63:13,64:16,65:11,66:10,67:17,68:20,69:19,70:18,71:13,72:16,73:19,74:14,75:17,76:20,77:19,78:18,79:13,80:20,81:19,82:14,83:17,84:20,85:15,86:18,87:17,88:16,89:19,90:18,91:17,92:20,93:19,94:18,95:19,96:20,97:19,98:20,99:19,100:20,101:17,104:18,107:19,110:20,121:20,122:18,123:19,124:20,125:18,126:19,127:20,130:20,132:20,135:20,140:20,141:20,144:20,150:20,156:20,160:20,161:20,164:20,167:20,170:20};
      if(trebles[r]===t.n&&t.m==='T')value*=r<=70&&d===3?1.12:1.22;
     }
     options.push({t,next,value,leave:isSetup?next.leave:0,len:1+(win?0:next.len)});
    }
    options.sort((a,b)=>b.value-a.value||a.len-b.len||b.t.v-a.t.v);
    if(options.length)row[r]={...options[0],options};
   }
   return row;
  }
  for(let d=1;d<=3;d++)finish.push(layer(finish[d-1],false,d));
  setup[0]=finish[3].map((f,r)=>f?{value:f.value*(r===32||r===40?1.03:1),leave:r,len:0}:null);
  for(let d=1;d<=3;d++){
   setup[d]=layer(setup[d-1],true,d);
   for(let r=1;r<=180;r++)if(finish[d][r])setup[d][r]=finish[d][r];
  }
 }
 function seq(x){let a=[];while(x?.t){a.push(x.t);x=x.next}return a}
 const path=x=>seq(x).map(t=>'<b class="g-'+t.m+'">'+t.label+'</b>').join(' <i>→</i> ');
 const choice=(n,k)=>finish[k][n]||setup[k][n];
 function leave(x){return x.leave?'残り <strong>'+x.leave+'</strong>　'+path(finish[3][x.leave]):'今ラウンドで終了'}
 function fallback(x,n,k,p){
  return x.t.miss.map(t=>{
   let r=n-t.v,first=t.label+'なら';
   if(r<0||r===1&&p.rule!=='open'||r===0&&!arrange.canOut(t,p.rule))return first+' BUST';
   if(!r)return first+' 上がり';
   const v=choice(r,k-1);
   return first+' 残り'+r+'　'+(k===1?(finish[3][r]?'次に '+path(finish[3][r]):'次も削りが必要'):v?path(v)+(v.leave?' → '+v.leave+'残し':''):'次の3投にも届かない');
  }).join('<br>');
 }
 function why(x,p){
  const end=seq(x.leave?finish[3][x.leave]:x).at(-1);
  if(end.label==='D16')return 'D16の内側に入っても16点。次はD8、さらにD4と半分ずつ狙える。';
  if(end.label==='D20')return 'D20の内側なら20点が残る。D10へ切り替えやすい。';
  if(end.m==='SB'&&p.bull==='fat')return '最後は広いブル全体が有効。'+(seq(x).slice(0,-1).every(t=>t.m==='S')&&!x.leave&&x.len>1?'そこまでシングルだけで合わせられる。':'');
  if(end.m==='S')return '最後は広いシングルで上がれる。';
  if(end.m==='DB'&&p.bull==='fat')return '最後はインブル限定。外ブルでも50点になるため、外ブルならバースト。';
  if(end.m==='DB')return '最後はインブルが必要。SBに入った場合の残りにも注意。';
  return '最後は'+end.label+'（'+end.v+'点）を狙う。';
 }
 function details(n,k,p){
  let x=choice(n,k);
  if(!x)return '<p class="g-msg">'+(n===1&&p.rule!=='open'?'1点残りはバースト。ラウンド開始点に戻ります。':'残り'+k+'投と次の3投では上がれません。さらに削る必要があります。')+'</p>';
  const alt=x.options.slice(1,6);
  const before=n-seq(x).slice(0,-1).reduce((a,t)=>a+t.v,0);
  const traps=x.leave?targets.filter(t=>['T20','T19','T18','T17','SB','S20','S19','S18'].includes(t.label)&&before-t.v>1&&before-t.v<=(p.rule==='double'?170:180)&&!finish[3][before-t.v]).slice(0,3):[];
  const warning=traps.length?'<p class="g-warn">最後の1投で残り'+before+'点なら、'+traps.map(t=>t.label+'は'+(before-t.v)+'残り').join('、')+'。次の3投では上がれません。</p>':'';
  return '<div class="g-best"><div><small>'+ (x.leave?'今ラウンドの削り':'フィニッシュ')+'</small><div class="g-path">'+path(x)+'</div></div>'+(x.leave?'<div><small>次ラウンド・'+x.leave+'点</small><div class="g-path">'+path(finish[3][x.leave])+'</div></div>':'')+'</div><p>'+why(x,p)+'</p>'+warning+'<div class="g-miss"><small>初手を外した例</small><div>'+fallback(x,n,k,p)+'</div></div>'+(alt.length?'<details><summary>別の初手から狙う（'+alt.length+'案）</summary>'+alt.map(a=>'<div class="g-alt">'+path(a)+'　'+(a.leave?leave(a):'')+'<div>'+fallback(a,n,k,p)+'</div></div>').join('')+'</details>':'');
 }
 const sel=(field,label,arr)=>'<label>'+label+'<select data-g="'+field+'">'+arr.map(([v,l])=>'<option value="'+v+'" '+(prefs[field]==v?'selected':'')+'>'+l+'</option>').join('')+'</select></label>';
 function page(){
  const p=prefs,{n,k}=p;engine(p);
  const hi=Math.min(360,Math.ceil(n/30)*30),lo=hi-29;
  let rows='';
  for(let i=hi;i>=lo;i--){
   let x=choice(i,k);
   rows+='<tr data-point="'+i+'" class="'+(i===n?'g-active':'')+'"><td><button data-point="'+i+'">'+i+'</button></td><td>'+(x?path(x):'—')+'</td><td>'+(x?x.leave?'<strong>'+x.leave+'</strong>　'+path(finish[3][x.leave]):'上がり':'圏外')+'</td></tr>';
  }
  return '<div id="guide"><div class="panel section"><div class="g-filters">'+sel('rule','アウト条件',[['open','OPEN'],['master','MASTER'],['double','DOUBLE']])+sel('bull','ブル配点',[['fat','50 / 50'],['split','25 / 50']])+sel('style','得意な狙い',[['balanced','標準'],['bull','ブル'],['double','ダブル']])+sel('k','残り投数',[[3,'3投'],[2,'2投'],[1,'1投']])+'</div><form id="g-find">残り<input aria-label="残り点数" type="number" inputmode="numeric" required min="1" max="360" value="'+n+'">点<button class="btn primary">検索</button><button type="button" class="btn" data-route="arrange">スコア入力</button></form>'+details(n,k,p)+'</div><section class="panel section"><div class="g-title"><button class="btn" data-point="'+(lo-1)+'" '+(lo===1?'disabled':'')+'>‹</button><h2>'+lo+'〜'+hi+'点</h2><button class="btn" data-point="'+(hi+1)+'" '+(hi===360?'disabled':'')+'>›</button></div><div class="g-ranges">'+Array.from({length:12},(_,i)=>'<button class="'+(hi===30*(i+1)?'primary':'')+'" data-point="'+(30*i+30)+'">'+(30*i+1)+'–'+(30*i+30)+'</button>').join('')+'</div><table><thead><tr><th>残り</th><th>今回の狙い</th><th>次の残りと狙い</th></tr></thead><tbody>'+rows+'</tbody></table></section><details class="panel section"><summary>読み方・計算方法・参考資料</summary><p>S＝シングル、D＝ダブル、T＝トリプル、SB＝外ブル、DB＝内ブル。OPENは全て、MASTERはD・T・DBと50点設定のSB、DOUBLEはD・DBで上がれます。</p><p>今の投数で上がれるルートを優先。届かない時は次の3投から逆算し、上がれない残りを除外します。シングルの広さ、得意な狙い、D16・D20の残しやすさ、初手が外れた場合の継続性を独自の重みで評価。実測の成功率や唯一の正解ではありません。ミス例は代表例のみ。圏外は今回＋次の3投で上がれない点数です。</p><p><a href="https://fredchic.com/darts-01-arrange-table/1477/">ふれっどダーツの逆算例</a> ・ <a href="https://www.dartschool.be/en/counting-to-170-quick-tips/">Dartschoolの残し方</a> ・ <a href="https://dartsync.com/en/darts-checkout-chart/121">DartSyncの121点例</a></p></details></div>';
 }
 function live(s){
  if(s.done||s.remaining>360)return '';
  const p={...prefs,rule:s.rule,bull:s.bull};engine(p);
  const x=choice(s.remaining,s.darts);
  return '<div class="g-live">'+(x?'<small>'+(x.leave?'次のラウンドへ':'実戦候補')+'</small><div>'+path(x)+'</div>'+(x.leave?leave(x):''):'')+'<button class="btn" data-guide-live>早見表で詳しく見る</button></div>';
 }
 document.addEventListener('click',e=>{
  if(e.target.closest('[data-guide-live]')){
   const s=arrange.state;Object.assign(prefs,{n:s.remaining,k:s.darts,rule:s.rule,bull:s.bull});goto('guide');return;
  }
  const t=e.target.closest('[data-point]');if(t&&!t.disabled){prefs.n=+t.dataset.point;render();document.querySelector('#g-find').scrollIntoView({block:'start'})}
 });
 document.addEventListener('change',e=>{const f=e.target.dataset.g;if(f){prefs[f]=f==='k'?+e.target.value:e.target.value;render()}});
 document.addEventListener('submit',e=>{if(e.target.id==='g-find'){e.preventDefault();prefs.n=+e.target.querySelector('input').value;render()}});
 return {page,live,engine,choice,seq};
})();
