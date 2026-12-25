'use strict';
// 01 checkout calculator. Data and undo history are isolated from the stats database.
const arrange = (() => {
 const key='darts-lab-arrange-v12';
 const fresh=()=>({start:501,remaining:501,rule:'open',bull:'fat',darts:3,turnStart:501,turn:[],history:[],input:'dart',mult:'S',status:'',done:false});
 let state=fresh(),undo=[];
 try{const saved=JSON.parse(localStorage.getItem(key));if(saved?.state&&Number.isInteger(saved.state.remaining)&&['open','master','double'].includes(saved.state.rule)){state={...fresh(),...saved.state};undo=Array.isArray(saved.undo)?saved.undo.slice(-100):[]}}catch{}
 const save=()=>{try{localStorage.setItem(key,JSON.stringify({state,undo}))}catch{}};
 const snapshot=()=>{undo.push(JSON.parse(JSON.stringify(state)));if(undo.length>100)undo.shift()};
 const set=fn=>{snapshot();fn();save()};
 const targetList=(bull)=>[...Array.from({length:20},(_,i)=>i+1).flatMap(n=>['S','D','T'].map(m=>({label:m+n,m,v:n*({S:1,D:2,T:3}[m]),n}))),{label:'SB',m:'SB',v:bull==='fat'?50:25,n:25},{label:'DB',m:'DB',v:50,n:25}];
 const canOut=(t,rule)=>rule==='open'||t.m==='D'||t.m==='DB'||(rule==='master'&&(t.m==='T'||(t.m==='SB'&&t.v===50)));
 const isBust=(r,t,rule)=>r<0||(rule!=='open'&&r===1)||(r===0&&!canOut(t,rule));
 const weight=(t,bull)=>t.m==='S'?0:t.m==='SB'?(bull==='fat'?.2:.8):t.m==='DB'?(bull==='fat'?.9:1.4):t.m==='D'?1.6:2.1;
 const lastWeight=(t,rule,bull)=>rule==='open'?weight(t,bull):t.m==='D'&&[20,16,18,12,10,8].includes(t.n)?-.3:t.m==='DB'?.2:weight(t,bull);
 function routes(rem,count,rule,bull){
  if(rem<=0||count<1||rem>count*60)return [];
  const list=targetList(bull),by=new Map(),result=[];
  list.forEach(t=>{if(canOut(t,rule)){if(!by.has(t.v))by.set(t.v,[]);by.get(t.v).push(t)}});
  function walk(r,depth,prefix){
   for(const t of by.get(r)||[]) {
    const seq=[...prefix,t];const cost=seq.length*10+prefix.reduce((a,x)=>a+weight(x,bull),0)+lastWeight(t,rule,bull)+prefix.reduce((a,x,i)=>a+(i&&x.label!==prefix[i-1].label?.03:0),0);
    result.push({seq,cost});
   }
   if(depth>1)for(const t of list)if(t.v<r&&r-t.v<=(depth-1)*60&&!(rule!=='open'&&r-t.v===1))walk(r-t.v,depth-1,[...prefix,t]);
  }
  walk(rem,count,[]);
  return result.sort((a,b)=>a.cost-b.cost||b.seq[0].v-a.seq[0].v||a.seq.map(x=>x.label).join().localeCompare(b.seq.map(x=>x.label).join()));
 }
 function roundPossible(total,n,bull){
  const vals=[0,...new Set(targetList(bull).map(t=>t.v))];let sums=new Set([0]);
  for(let i=0;i<n;i++){const next=new Set();for(const a of sums)for(const b of vals)if(a+b<=total)next.add(a+b);sums=next}
  return sums.has(total);
 }
 function closeTurn(bust=false,checkout=false){
  const score=bust?0:state.turnStart-state.remaining;
  if(bust)state.remaining=state.turnStart;
  state.history.push({round:state.history.length+1,score,remaining:state.remaining,shots:state.turn.join(' · '),bust,checkout});
  state.turn=[];state.turnStart=state.remaining;state.darts=3;state.done=checkout;
 }
 function hit(label){
  if(state.done)return;
  const t=label==='MISS'?{label,m:'MISS',v:0}:targetList(state.bull).find(x=>x.label===label);
  if(!t)return;
  set(()=>{const r=state.remaining-t.v;state.turn.push(t.label);state.darts--;if(isBust(r,t,state.rule)){state.status='BUST：ラウンド開始時の点数に戻りました';closeTurn(true);return}
   state.remaining=r;state.status='';if(r===0){state.status='CHECKOUT！';closeTurn(false,true)}else if(state.darts===0)closeTurn();
  });
 }
 function total(n,finishConfirmed=false){
  if(state.done)return 'ゲーム終了済みです。';
  if(state.turn.length)return '1投ずつの入力中は、ラウンドを終了してから合計点を入力してください。';
  if(!Number.isInteger(n)||n<0||n>180||!roundPossible(n,3,state.bull))return '3投で取れる合計点を入力してください。';
  const r=state.remaining-n,possible=r===0&&routes(state.remaining,3,state.rule,state.bull).length>0;
  if(r===0&&possible&&state.rule!=='open'&&!finishConfirmed)return 'finish';
  set(()=>{state.turn=[n+'点（合計）'];const bust=r<0||(state.rule!=='open'&&r===1)||(r===0&&(!possible||(!finishConfirmed&&state.rule!=='open')));
   if(bust){state.status='BUST：ラウンド開始時の点数に戻りました';closeTurn(true)}
   else{state.remaining=r;state.status=r===0?'CHECKOUT！':'';closeTurn(false,r===0)}
  });return '';
 }
 const start=(n,rule,bull)=>{if(!Number.isInteger(n)||n<2||n>1501||!['open','master','double'].includes(rule)||!['fat','split'].includes(bull))return false;set(()=>{state={...fresh(),start:n,remaining:n,turnStart:n,rule,bull,input:state.input}});return true};
 const end=()=>{if(state.done||!state.turn.length)return;set(()=>{state.status='';closeTurn()})};
 const bust=()=>{if(state.done)return;set(()=>{state.status='BUST：ラウンド開始時の点数に戻りました';closeTurn(true)})};
 const back=()=>{if(undo.length){state=undo.pop();save()}};
 function setupSuggestion(rem,darts,rule,bull){
  if(rem>350||rem<=1)return [];
  const list=targetList(bull),out=[];
  for(const t of list){const r=rem-t.v;if(r<=0||r>180||(rule!=='open'&&r===1))continue;const rr=routes(r,3,rule,bull);if(rr.length)out.push({t,r,len:rr[0].seq.length,cost:rr[0].cost})}
  return out.sort((a,b)=>a.len-b.len||a.cost-b.cost||weight(a.t,bull)-weight(b.t,bull)||b.t.v-a.t.v).slice(0,4)
 }
 return {get state(){return state},get undo(){return undo.length},routes,roundPossible,hit,total,start,end,bust,back,setupSuggestion,mode(m){state.input=m;save()},mult(m){state.mult=m;save()},targetList,canOut};
})();
function arrangePage(){
 const s=arrange.state, rr=s.done?[]:arrange.routes(s.remaining,s.darts,s.rule,s.bull);
 const option=(value,label,selected)=>'<option value="'+value+'" '+(selected?'selected':'')+'>'+label+'</option>';
 const ab=(label,act,extra='',cls='btn')=>'<button type="button" class="'+cls+'" data-ar="'+act+'" '+extra+'>'+label+'</button>';
 const shot=t=>'<span class="ar-shot ar-'+t.m.toLowerCase()+'">'+t.label+'<small>'+t.v+'</small></span>';
 let advice='';
 if(rr.length){guide.engine({rule:s.rule,bull:s.bull,style:'balanced'});const labels=guide.seq(guide.choice(s.remaining,s.darts)).map(t=>t.label).join();const i=rr.findIndex(r=>r.seq.map(t=>t.label).join()===labels);if(i>0)rr.unshift(rr.splice(i,1)[0]);}
 if(s.done)advice='<div class="ar-win">CHECKOUT!<small>'+s.history.length+' ラウンドでクリア</small></div>';
 else if(rr.length){
  advice='<div class="ar-top-route"><div class="ar-route-label"><b>おすすめ</b><span>'+rr[0].seq.length+'投で上がり</span></div><div class="ar-shots">'+rr[0].seq.map(shot).join('<span class="ar-arrow">›</span>')+'</div></div><div class="ar-alts">'+rr.slice(1,7).map(x=>'<div class="ar-alt"><div class="ar-shots">'+x.seq.map(shot).join('<span class="ar-arrow">›</span>')+'</div><small>'+x.seq.length+'投</small></div>').join('')+'</div><details class="ar-more"><summary>他の候補を表示（全'+rr.length+'通り）</summary><div class="ar-alts">'+rr.slice(7,60).map(x=>'<div class="ar-alt"><div class="ar-shots">'+x.seq.map(shot).join('<span class="ar-arrow">›</span>')+'</div><small>'+x.seq.length+'投</small></div>').join('')+'</div>'+(rr.length>60?'<small>上位60通りを表示しています。</small>':'')+'</details>';
 }else{
  advice=s.remaining>360?'<div class="ar-noout">残り点数を減らして、次のラウンドにつなげよう。</div>':guide.live(s);
 }
 return '<div class="g-bar"><button class="btn" data-route="guide">01 アレンジ早見表</button></div><div class="ar-settings panel section"><div class="ar-config"><label>開始点数<select id="ar-start">'+[301,501,701,901,1101,1501].map(x=>option(x,x,s.start===x)).join('')+option('custom','自由入力',![301,501,701,901,1101,1501].includes(s.start))+'</select></label><label id="ar-custom-wrap" '+([301,501,701,901,1101,1501].includes(s.start)?'hidden':'')+'>自由入力<input id="ar-custom" type="number" inputmode="numeric" min="2" max="1501" value="'+s.start+'"></label><label>アウト条件<select id="ar-rule">'+option('open','OPEN OUT',s.rule==='open')+option('master','MASTER OUT',s.rule==='master')+option('double','DOUBLE OUT',s.rule==='double')+'</select></label><label>ブル設定<select id="ar-bull">'+option('fat','ファット（両方50）',s.bull==='fat')+option('split','セパレート（25/50）',s.bull==='split')+'</select></label>'+ab('新規ゲーム','start','','btn primary')+'</div></div><div class="ar-layout"><section class="panel section ar-play"><div class="ar-score"><div class="ar-score-label"><span>ROUND '+(s.done?s.history.length:s.history.length+1)+'</span><span>'+s.start+' GAME</span></div><div class="ar-number">'+s.remaining+'</div><small>残り点数</small><div class="ar-darts">'+[0,1,2].map(i=>'<span class="'+(i<s.darts&&!s.done?'ready':'')+'">●</span>').join('')+'<b>'+(s.done?0:s.darts)+'投</b></div>'+(rr.length?'<div class="ar-live-route"><small>おすすめ</small><div class="ar-shots">'+rr[0].seq.map(shot).join('<span class="ar-arrow">›</span>')+'</div></div>':'')+'</div>'+(s.status?'<div class="ar-status">'+s.status+'</div>':'')+'<div class="ar-tools">'+ab('1投ずつ','mode','data-value="dart"','btn '+(s.input==='dart'?'primary':''))+ab('合計点','mode','data-value="total"','btn '+(s.input==='total'?'primary':''))+'</div>'+(s.done?'<p class="muted ar-note">新規ゲームで次のレグを開始できます。</p>':s.input==='dart'?'<div class="ar-tools">'+['S','D','T'].map(m=>ab(({S:'シングル',D:'ダブル',T:'トリプル'})[m],'mult','data-value="'+m+'"','btn '+(s.mult===m?'primary':''))).join('')+'</div><div class="ar-nums">'+Array.from({length:20},(_,i)=>ab(i+1,'hit','data-value="'+s.mult+(i+1)+'"','ar-key')).join('')+'</div><div class="ar-tools ar-special">'+ab('SB '+(s.bull==='fat'?50:25),'hit','data-value="SB"','btn')+ab('DB 50','hit','data-value="DB"','btn')+ab('MISS','hit','data-value="MISS"','btn')+'</div>':'<form id="ar-total-form" class="ar-total"><label>3投の合計点<input id="ar-total" type="number" inputmode="numeric" min="0" max="180" step="1" required placeholder="例：60" '+(s.turn.length?'disabled':'')+'></label><button class="btn primary" type="submit" '+(s.turn.length?'disabled':'')+'>入力</button></form>'+(s.turn.length?'<small>途中のラウンドを終了してから入力できます。</small>':'')+'<div class="ar-tools ar-quick">'+[0,26,45,60,80,100,150,180].map(n=>ab(n,'total','data-value="'+n+'" '+(s.turn.length?'disabled':''))).join('')+'</div>')+'<div class="ar-tools ar-bottom">'+ab('1つ戻す','undo',arrange.undo?'':'disabled')+ab('ラウンド終了','end',s.turn.length&&!s.done?'':'disabled')+ab('BUST','bust',s.done?'disabled':'','btn danger')+'</div><p class="ar-note muted">入力は端末内に保存。記録データには自動追加しません。</p></section><section class="panel section ar-advice"><div class="ar-heading"><h2>アレンジ候補</h2><small>'+(s.done?'終了':s.darts+'投以内')+'</small></div>'+(rr.length?'<button class="btn" data-guide-live>この残りを早見表で見る</button>':'')+advice+'<p class="ar-note muted">S＝シングル、D＝ダブル、T＝トリプル、SB/DB＝ブル。候補は投数と狙いやすさの目安順。DOUBLE OUTはD・DB、MASTER OUTはD・T・DB（ファット時SBも可）で終了。</p></section></div><section class="panel section ar-history"><div class="ar-heading"><h2>ラウンド履歴</h2><small>'+s.history.length+' R</small></div>'+(s.turn.length?'<div class="ar-alt"><b>進行中</b><span>'+s.turn.join(' · ')+'</span><b>'+s.remaining+'</b></div>':'')+(s.history.length?'<div class="ar-history-scroll"><table><thead><tr><th>R</th><th>入力</th><th>得点</th><th>残り</th></tr></thead><tbody>'+[...s.history].reverse().map(h=>'<tr><td>'+h.round+'</td><td>'+h.shots+(h.bust?' · BUST':h.checkout?' · OUT':'')+'</td><td>'+h.score+'</td><td>'+h.remaining+'</td></tr>').join('')+'</tbody></table></div>':'<p class="muted">まだラウンドはありません。</p>')+'</section>';
}
function arrangeTotal(n){
 let msg=arrange.total(n);
 if(msg==='finish'){if(confirm('最後のダーツは設定されたアウト条件を満たしましたか？'))msg=arrange.total(n,true);else{arrange.bust();msg=''}}
 if(msg)toast(msg);else render();
}
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-ar]');if(!el)return;
 const a=el.dataset.ar,v=el.dataset.value;
 if(a==='mode')arrange.mode(v);else if(a==='mult')arrange.mult(v);else if(a==='hit')arrange.hit(v);else if(a==='undo')arrange.back();else if(a==='end')arrange.end();else if(a==='bust')arrange.bust();else if(a==='total'){arrangeTotal(Number(v));return}else if(a==='start'){
  const n=$('#ar-start').value==='custom'?Number($('#ar-custom').value):Number($('#ar-start').value);
  if((arrange.state.history.length||arrange.state.turn.length)&&!arrange.state.done&&!confirm('進行中のゲームを終了して新規ゲームを開始しますか？'))return;
  if(!arrange.start(n,$('#ar-rule').value,$('#ar-bull').value)){toast('開始点数は2〜1501の整数を指定してください。');return}
 }
 render();
});
document.addEventListener('change',e=>{if(e.target.id==='ar-start')$('#ar-custom-wrap').hidden=e.target.value!=='custom'});
document.addEventListener('submit',e=>{if(e.target.id==='ar-total-form'){e.preventDefault();arrangeTotal(Number($('#ar-total').value))}});

