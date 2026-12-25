'use strict';
const KEY='darts-lab-v1-data', THEME='darts-lab-theme';
const $=(s)=>document.querySelector(s);
const esc=(v)=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const attr=esc;
const day=()=>new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10);
const uid=()=>globalThis.crypto?.randomUUID?.()??Date.now().toString(36)+Math.random().toString(36).slice(2);
const num=(x)=>x===null||x===undefined||String(x).trim()===''?null:Number.isFinite(Number(x))?Number(x):null;
const fmt=(n,d=0)=>n===null||n===undefined||!Number.isFinite(n)?'—':Number(n).toFixed(d);
const validDate=(d)=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&!Number.isNaN(Date.parse(d))&&new Date(d+'T00:00:00Z').toISOString().slice(0,10)===d;
const kinds={'CU':'カウントアップ','01':'01 GAME','CRI':'クリケット','RT':'Rt・スタッツ'};
const cats=['バレル','シャフト','フライト','チップ','ケース','アクセサリー','その他'];
const statuses=['所持中','使用中','購入予定','手放した'];
const pages=[['home','ホーム','home'],['log','記録','clipboard'],['stats','分析','chart'],['archive','図鑑','box'],['items','所持品','box'],['setup','セッティング','sliders'],['arrange','アレンジ','target'],['guide','早見表','clipboard'],['settings','設定','settings']];
const iconPaths={home:'M3 10 12 3l9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z',clipboard:'M8 4H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-2 M8 2h8v5H8z M8 12h8M8 16h5',chart:'M3 3v18h18M7 14l4-4 4 2 6-6',box:'M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10',sliders:'M4 6h16M4 12h16M4 18h16M8 3v6M16 9v6M10 15v6',settings:'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM10 2h4l1 3 3 1 3 1 1 3-2 2 1 3-1 3-3 1-2 3h-5l-1-3-3-1-3-1-1-3 2-2-1-3 1-3 3-1z',target:'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM12 12l7-7m0 0V2m0 3h3',plus:'M12 5v14M5 12h14',sun:'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M19 5l-1.5 1.5M6.5 17.5 5 19',moon:'M20 15a8 8 0 0 1-11-11 9 9 0 1 0 11 11z',award:'M12 14a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM8 13l-2 9 6-3 6 3-2-9',calendar:'M3 5h18v16H3zM7 2v6M17 2v6M3 10h18',edit:'M12 5 19 12M4 20l5-1L21 7l-5-5L4 14z',trash:'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7M14 10v7',close:'M6 6l12 12M6 18 18 6',download:'M12 3v12M7 10l5 5 5-5M4 16v5h16v-5',upload:'M12 16V4M7 9l5-5 5 5M4 16v5h16v-5',image:'M3 3h18v18H3zM3 17l5-5 4 4 4-6 5 7M9 8h.01',check:'M4 12l5 5L20 6',spark:'M12 2l2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5z'};
const icon=(name)=>'<svg aria-hidden="true" class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+(iconPaths[name]||iconPaths.target)+'"/></svg>';
function fresh(){return {version:1,records:[],items:[],setups:[],favorites:[],goal:8}}
function bounded(v,lo,hi){let n=num(v);return n!==null&&n>=lo&&n<=hi?n:null}
function s(v,max=300){return String(v??'').slice(0,max)}
function cleanRecord(r){
 if(!r||!Object.hasOwn(kinds,r.kind)||!validDate(r.date))return null;
 let score=bounded(r.score,0,r.kind==='CU'?1440:r.kind==='CRI'?9:180),rating=bounded(r.rating,1,18),s01=bounded(r.stats01,0,180),cri=bounded(r.statsCri,0,9),cu=bounded(r.cuAverage,0,1440);
 if(r.kind!=='RT'&&score===null)return null;
 if(r.kind==='RT'&&[rating,s01,cri,cu].every(x=>x===null))return null;
 return {id:s(r.id,100)||uid(),kind:r.kind,date:r.date,score:r.kind==='RT'?null:score,rating:r.kind==='RT'?rating:null,stats01:r.kind==='RT'?s01:null,statsCri:r.kind==='RT'?cri:null,cuAverage:r.kind==='RT'?cu:null,store:s(r.store),opponent:s(r.opponent),result:['勝利','敗北','引き分け'].includes(r.result)?r.result:'',setupId:s(r.setupId,100),note:s(r.note,1500),created:Number(r.created)||Date.now()};
}
function cleanItem(r){
 if(!r||!s(r.name).trim()||!cats.includes(r.category))return null;
 let photo=typeof r.photo==='string'&&/^data:image\/(jpeg|png|webp);base64,[a-zA-Z0-9+/=]+$/.test(r.photo)&&r.photo.length<1100000?r.photo:'';
 return {id:s(r.id,100)||uid(),name:s(r.name,150),category:r.category,brand:s(r.brand,100),spec:s(r.spec,350),qty:bounded(r.qty,0,9999)??1,status:statuses.includes(r.status)?r.status:'所持中',price:bounded(r.price,0,10000000),date:validDate(r.date)?r.date:'',photo,catalogId:s(r.catalogId,100),note:s(r.note,1000)};
}
function cleanSetup(r){if(!r||!s(r.name).trim())return null;return {id:s(r.id,100)||uid(),name:s(r.name,150),barrel:s(r.barrel,100),shaft:s(r.shaft,100),flight:s(r.flight,100),tip:s(r.tip,100),note:s(r.note,1200),active:!!r.active}}
function normalize(x){
 if(!x||typeof x!=='object'||!Array.isArray(x.records))throw Error('records 配列を含むDARTS LAB形式のJSONが必要です。');
 const records=x.records.map(cleanRecord),items=Array.isArray(x.items)?x.items.map(cleanItem):[],setups=Array.isArray(x.setups)?x.setups.map(cleanSetup):[];
 if([...records,...items,...setups].some(r=>!r))throw Error('記録に不正な日付または数値があります。ファイルを確認してください。');
 const dedup=a=>Array.from(new Map(a.map(r=>[r.id,r])).values());
 const final={version:1,records:dedup(records),items:dedup(items),setups:dedup(setups),favorites:[...new Set(Array.isArray(x.favorites)?x.favorites.filter(id=>typeof id==='string'&&id.length<=100):[])],goal:bounded(x.goal,1,18)??8};let found=false;final.setups.forEach(p=>{if(p.active){if(found)p.active=false;found=true}});return final;
}
let data=fresh(),storageError='';
try{const raw=localStorage.getItem(KEY);if(raw)data=normalize(JSON.parse(raw))}catch(e){storageError='保存データを読み込めませんでした。既存データは上書きしないよう、バックアップ復元をご利用ください。'}
let theme='dark';try{theme=localStorage.getItem(THEME)==='light'?'light':'dark'}catch{}
document.documentElement.dataset.theme=theme;
const demoData=normalize({version:1,goal:8,records:[
 ...[460,518,505,587,556,612,645,588].map((n,i)=>({id:'demo-cu-'+i,date:'2026-12-'+String(10+i).padStart(2,'0'),kind:'CU',score:n,note:'サンプル'})),
 ...[6.15,6.28,6.35,6.42].map((n,i)=>({id:'demo-rt-'+i,date:'2026-12-'+String(14+i).padStart(2,'0'),kind:'RT',rating:n,stats01:[59.8,60.4,62.1,64.2][i],statsCri:[2.12,2.18,2.21,2.27][i],cuAverage:[510,524,541,558][i]})),
 {id:'demo-01',date:'2026-12-17',kind:'01',score:65.4,result:'勝利',opponent:'フレンド'},
 {id:'demo-cri',date:'2026-12-16',kind:'CRI',score:2.3,result:'敗北'}
],items:[],setups:[]});
let route='home',filter='all',query='',range='all',metric='CU',demo=false,modal=null,returnFocus=null,itemFilter='all';
const current=()=>demo?demoData:data;
function save(next){if(storageError)throw Error('保存が停止しています。バックアップの復元操作を行ってください。');localStorage.setItem(KEY,JSON.stringify(next));data=next}
function mutate(fn){if(demo)throw Error('サンプル表示中です。サンプル表示を終了してください。');const next=structuredClone(data);fn(next);save(next)}
const sorted=(a)=>[...a].sort((x,y)=>y.date.localeCompare(x.date)||(y.created||0)-(x.created||0));
const latest=(key)=>sorted(current().records.filter(x=>x.kind==='RT'&&x[key]!==null))[0]?.[key]??null;
const values=(kind)=>current().records.filter(r=>r.kind===kind&&r.score!==null).map(r=>r.score);
const avg=(a)=>a.length?a.reduce((s,v)=>s+v,0)/a.length:null;
const max=(a)=>a.length?Math.max(...a):null;
const count=(kind)=>current().records.filter(r=>r.kind===kind).length;
const activeSetup=()=>current().setups.find(x=>x.active);
function toast(msg){document.querySelector('.toast')?.remove();const e=document.createElement('div');e.className='toast';e.role='status';e.textContent=msg;document.body.append(e);setTimeout(()=>e.remove(),2800)}
function err(e){toast(e?.name==='QuotaExceededError'?'保存容量が不足しています。写真を減らすかバックアップしてください。':e.message||'エラーが発生しました。')}
function button(text,action,ic='',cls='btn',more=''){return '<button type="button" class="'+cls+'" data-action="'+action+'" '+more+'>'+ (ic?icon(ic):'')+'<span class="label">'+text+'</span></button>'}
function tiny(name,action,label,id=''){return '<button type="button" data-action="'+action+'" data-id="'+attr(id)+'" aria-label="'+label+'" title="'+label+'">'+icon(name)+'</button>'}
function heading(title,sub='',extra=''){return '<div class="sectionhead"><div><h2>'+title+'</h2>'+(sub?'<p class="muted">'+sub+'</p>':'')+'</div>'+extra+'</div>'}
function empty(ic,title,desc,action=''){return '<div class="empty"><span class="emptyicon">'+icon(ic)+'</span><strong>'+title+'</strong><p>'+desc+'</p>'+action+'</div>'}
function kpi(label,value,unit,more,ic){return '<div class="panel kpi"><div class="metric-label">'+label+icon(ic)+'</div><div class="metric">'+value+(unit?'<span style="font-size:15px;font-weight:650;letter-spacing:0;margin-left:5px">'+unit+'</span>':'')+'</div><small>'+more+'</small></div>'}
function nav(mobile=false){const list=mobile?pages.filter(x=>x[0]!=='setup'&&x[0]!=='guide'):pages;return list.map(([p,t,ic])=>'<button data-route="'+p+'" class="'+(p===route?'active':'')+'" '+(p===route?'aria-current="page"':'')+'>'+icon(ic)+(mobile?t:'<span>'+t+'</span>')+'</button>').join('')}
function shell(body){
 const pageTitles={guide:['01 アレンジ早見表','残り点数から、今と次のラウンドの狙いを確認'],home:['ダッシュボード','自分のペースで、昨日の自分を超えていこう。'],log:['プレイ記録','ゲームごとの記録やダーツライブの成績を管理'],stats:['成績分析','記録から調子の変化をチェック'],archive:['選手モデル図鑑','プロ選手のバレルを探す・比較する'],items:['所持品図鑑','マイダーツと道具のコレクション'],setup:['セッティング','パーツの組み合わせを保存・比較'],arrange:['アレンジ LAB','01の残り点数と上がり方をリアルタイムで確認'],settings:['設定','データ管理と表示設定']};
 const [title,sub]=pageTitles[route];
 const pageAction=route==='items'?button('アイテム追加','add-item','plus','btn primary'):route==='setup'?button('セット追加','add-setup','plus','btn primary'):(route==='guide'||route==='settings'||route==='archive'||route==='arrange')?'':button('記録を追加','add','plus','btn primary');
 return '<div class="shell"><aside class="sidebar"><div class="brand"><span class="brandmark">'+icon('target')+'</span><div><div class="wordmark">DARTS LAB</div><small>PERSONAL STATS</small></div></div><div class="navlabel">MY LAB</div><nav class="nav">'+nav()+'</nav><div class="sidebar-foot"><div class="version"><span>Ver. 1.3</span><span>個人用</span></div>'+button(theme==='dark'?'ライトモード':'ダークモード','theme',theme==='dark'?'sun':'moon')+'</div></aside><main class="main"><div class="mobilebrand"><span class="brandmark">'+icon('target')+'</span><b>DARTS LAB</b><small>Ver. 1.3</small></div><header class="topbar"><div><h1>'+title+'</h1><p class="subtitle">'+sub+'</p></div><div class="top-actions">'+button('テーマ','theme',theme==='dark'?'sun':'moon','btn iconbtn','aria-label="テーマ切替"')+pageAction+'</div></header>'+(storageError?'<div class="banner">'+esc(storageError)+'</div>':'')+(demo?'<div class="banner">'+icon('spark')+'<span><b>サンプル表示中</b> 実際の記録とは別データです。</span>'+button('終了','demo','','btn ghost')+'</div>':'')+body+'</main><nav class="bottomnav" aria-label="メインナビゲーション">'+nav(true)+'</nav></div>';
}
function segments(types,active,action){return '<div class="seg">'+types.map(([k,label])=>'<button type="button" data-action="'+action+'" data-value="'+k+'" class="'+(active===k?'active':'')+'" aria-pressed="'+(active===k)+'">'+label+'</button>').join('')+'</div>'}
function trend(){let pointData=getPoints(metric);return '<div class="chart" id="chart">'+(pointData.length?'<canvas id="trendCanvas" aria-label="成績の推移グラフ" role="img"></canvas>':empty('chart','まだグラフはありません','記録を追加すると推移が表示されます。'))+'</div>'}
function goalPanel(){
 const c=latest('rating'),g=current().goal,p=c===null?0:Math.min(100,100*c/g);
 return '<section class="panel section">'+heading('レーティング目標','現在のRtと目標を比較',button('編集','goal','edit','btn ghost'))+'<div class="goal-wrap"><div class="goal-values"><div class="current"><small>現在のRt</small><b>'+fmt(c,2)+'</b></div><div style="text-align:right"><small>目標Rt</small><b>'+fmt(g,2)+'</b></div></div><div class="progress"><div style="width:'+p+'%"></div></div><p class="goal-remaining">'+(c===null?'Rt・スタッツを記録して開始':c>=g?'目標達成！':'あと '+fmt(g-c,2)+' Rt')+'</p></div><div class="minilist"><div><span>01 STATS</span><b>'+fmt(latest('stats01')??avg(values('01')),2)+'</b></div><div><span>CRICKET STATS</span><b>'+fmt(latest('statsCri')??avg(values('CRI')),2)+'</b></div><div><span>プレイ日数</span><b>'+new Set(current().records.filter(r=>r.kind!=='RT').map(r=>r.date)).size+' 日</b></div></div></section>';
}
function recordRow(r,editable=false){
 const setup=current().setups.find(x=>x.id===r.setupId);
 const met=[r.date,r.store,r.opponent?'VS '+r.opponent:'',r.result,setup?.name].filter(Boolean).map(esc).join(' · ');
 const val=r.kind==='RT'?fmt(r.rating,2):fmt(r.score,r.kind==='CU'?0:2);
 const detail=r.kind==='RT'?[r.stats01!==null?'01 '+fmt(r.stats01,2):'',r.statsCri!==null?'CRI '+fmt(r.statsCri,2):'',r.cuAverage!==null?'CU平均 '+fmt(r.cuAverage,1):''].filter(Boolean).join(' / '):'';
 return '<div class="record"><span class="recordicon">'+icon(r.kind==='RT'?'chart':r.kind==='CU'?'target':'award')+'</span><div class="record-main"><h3>'+kinds[r.kind]+'</h3><div class="record-meta">'+met+'</div>'+(detail?'<div class="record-note">'+detail+'</div>':'')+(editable&&r.note?'<div class="record-note">'+esc(r.note)+'</div>':'')+'</div><div class="record-score">'+val+'<small>'+(r.kind==='RT'?'Rt':r.kind==='CU'?'POINTS':'STATS')+'</small></div>'+(editable?'<div class="row-actions">'+tiny('edit','edit-record','記録を編集',r.id)+tiny('trash','delete-record','記録を削除',r.id)+'</div>':'')+'</div>';
}
function home(){
 const c=values('CU'),rec=current().records,n=rec.filter(x=>x.kind!=='RT').length;
 return '<section class="hero"><div class="dartboard" aria-hidden="true"></div><div class="hero-content"><span class="upper">DARTS LIVE TRACKER</span><h2>狙え、自己ベスト。</h2><p>今日の1投を記録し、成長につなげよう。</p>'+button('プレイを記録','add','plus','btn primary')+' <button type="button" class="btn" data-route="arrange">'+icon('target')+'アレンジ LAB</button> <button type="button" class="btn" data-route="guide">早見表</button>'+'</div></section><div class="kpis">'+kpi('現在のレーティング',fmt(latest('rating'),2),'Rt','ダーツライブ記録','chart')+kpi('CU 平均スコア',fmt(avg(c)??latest('cuAverage'),1),'','カウントアップ','target')+kpi('CU 自己ベスト',fmt(max(c)),'','個別プレイ記録から集計','award')+kpi('記録ゲーム数',String(n),'回','01 / CRICKET / CU','clipboard')+'</div><div class="sectiongrid"><section class="panel section">'+heading('成長の推移','ゲーム別のスコア推移',segments([['CU','CU'],['01','01'],['CRI','CRI'],['RT','Rt']],metric,'metric'))+trend()+'</section>'+goalPanel()+'</div><section class="panel section recent">'+heading('最近のプレイ','最新の記録・スタッツ',button('すべて表示','go-log','','btn ghost'))+(rec.length?'<div class="record-list">'+sorted(rec).slice(0,5).map(r=>recordRow(r)).join('')+'</div>':empty('clipboard','最初のプレイを記録しよう','カウントアップ、01、クリケットやRtを登録できます。',button('記録を追加','add','plus','btn primary')))+'</section>'+(rec.length||demo?'':'<section class="panel section recent"><div class="sectionhead" style="margin:0"><div><h2>使い方を試す</h2><p class="muted">サンプルデータでグラフや分析画面を確認できます。</p></div>'+button('サンプル表示','demo','spark')+'</div></section>')+archiveHome();
}
function logPage(){
 let list=sorted(current().records).filter(r=>(filter==='all'||r.kind===filter)&&(!query||[r.date,r.store,r.note,r.opponent,kinds[r.kind],r.result].join(' ').toLowerCase().includes(query.toLowerCase())));
 return '<section class="panel section"><div class="toolbar"><input type="search" id="search" value="'+attr(query)+'" placeholder="日付・店舗・メモで検索" aria-label="記録検索"><select id="record-filter" aria-label="ゲーム種別">'+[['all','すべてのゲーム'],...Object.entries(kinds)].map(([k,v])=>'<option value="'+k+'" '+(filter===k?'selected':'')+'>'+v+'</option>').join('')+'</select><p id="log-count">'+list.length+' 件</p></div><div id="log-list" class="record-list">'+(list.length?list.map(r=>recordRow(r,true)).join(''):empty('clipboard','記録が見つかりません','ゲームや日付を確認するか、新しい記録を追加してください。',button('記録を追加','add','plus','btn primary')))+'</div></section>';
}
function getPoints(type){
 let list=sorted(current().records).reverse(),cut=range==='7'?7:range==='30'?30:null;
 if(cut){const base=demo?'2026-12-17':day(),date=new Date(base+'T00:00:00Z');date.setUTCDate(date.getUTCDate()-(cut-1));const limit=date.toISOString().slice(0,10);list=list.filter(r=>r.date>=limit&&r.date<=base)}
 const groups=new Map();
 list.forEach(r=>{
  let value=null, snap=false;
  if(type==='RT'&&r.kind==='RT')value=r.rating;
  else if(r.kind===type&&type!=='RT')value=r.score;
  else if(r.kind==='RT'&&type!=='RT'){value=r[type==='CU'?'cuAverage':type==='01'?'stats01':'statsCri'];snap=true}
  if(value===null||value===undefined)return;
  const obj=groups.get(r.date)||{games:[],snapshot:null};
  if(type==='RT'||snap)obj.snapshot=value;else obj.games.push(value);
  groups.set(r.date,obj);
 });
 return [...groups].map(([date,{games,snapshot}])=>({date,value:games.length?avg(games):snapshot})).filter(x=>x.value!==null);
}
function statsPage(){
 let rec=current().records;const gameTypes=[['CU','カウントアップ',0],['01','01 GAME',2],['CRI','クリケット',2]];
 return '<section class="panel section">'+heading('スコア推移','日ごとの個別ゲーム平均（なければ記録されたスタッツ）',segments([['CU','CU'],['01','01'],['CRI','CRI'],['RT','Rt']],metric,'metric'))+'<div style="display:flex;justify-content:flex-end;margin-bottom:8px">'+segments([['7','7日'],['30','30日'],['all','全期間']],range,'range')+'</div>'+trend()+'</section><div class="grid2" style="margin-top:16px">'+gameTypes.map(([kind,label,d])=>{let v=values(kind),recent=v.length?sorted(rec.filter(r=>r.kind===kind)).slice(0,5).map(r=>r.score):[];return '<section class="panel section">'+heading(label,'個別ゲーム記録から集計')+'<div class="stat-rows"><div class="stat-row"><span>プレイ数</span><strong>'+v.length+' 回</strong></div><div class="stat-row"><span>平均</span><strong>'+fmt(avg(v),d)+'</strong></div><div class="stat-row"><span>自己ベスト</span><strong>'+fmt(max(v),d)+'</strong></div><div class="stat-row"><span>直近5ゲーム平均</span><strong>'+fmt(avg(recent),d)+'</strong></div><div class="stat-row"><span>ばらつき（標準偏差）</span><strong>'+fmt(v.length?Math.sqrt(avg(v.map(x=>(x-avg(v))**2))):null,d+1)+'</strong></div></div></section>'}).join('')+goalPanel()+'</div>';
}
function itemPage(){
 let list=current().items.filter(x=>itemFilter==='all'||x.category===itemFilter);
 return '<section class="panel section"><div class="toolbar"><select id="item-filter" aria-label="種類で絞り込み">'+[['all','すべての種類'],...cats.map(x=>[x,x])].map(([k,v])=>'<option value="'+k+'" '+(itemFilter===k?'selected':'')+'>'+v+'</option>').join('')+'</select>'+button('セッティング','go-setup','sliders')+'<p>'+list.length+' 点</p></div>'+(list.length?'<div class="itemgrid">'+list.map(x=>'<article class="panel itemcard"><div class="item-photo">'+(x.photo?'<img src="'+attr(x.photo)+'" alt="'+attr(x.name)+'">':barrelById(x.catalogId)?.image?'<img src="'+attr(barrelById(x.catalogId).image)+'" loading="lazy" referrerpolicy="no-referrer" alt="'+attr(x.name)+'" onerror="this.remove()">':icon('box'))+'</div><div class="item-body"><span class="pill">'+esc(x.category)+'</span><h3 style="margin-top:8px">'+esc(x.name)+'</h3><small>'+esc([x.brand,x.spec].filter(Boolean).join(' · ')||'詳細未登録')+'</small><small>数量 '+x.qty+(x.price!==null?' ・ ¥'+x.price.toLocaleString('ja-JP'):'')+'</small>'+(x.note?'<div class="record-note">'+esc(x.note)+'</div>':'')+'<div class="item-actions"><span class="pill '+(x.status==='使用中'?'on':'')+'">'+x.status+'</span><div class="row-actions">'+tiny('edit','edit-item','アイテム編集',x.id)+tiny('trash','delete-item','アイテム削除',x.id)+'</div></div></div></article>').join('')+'</div>':empty('box','まだアイテムがありません','バレルやフライトなど、持っている物を写真付きで登録できます。',button('アイテム追加','add-item','plus','btn primary')))+'</section>';
}
function setupPage(){
 const d=current(),parts=[['barrel','バレル'],['shaft','シャフト'],['flight','フライト'],['tip','チップ']];
 return '<section class="panel section">'+heading('マイダーツ','記録時に使用したセッティングを選択できます。')+(d.setups.length?'<div class="grid2">'+d.setups.map(x=>{
 let linked=d.records.filter(r=>r.setupId===x.id&&r.kind!=='RT');const v=linked.filter(r=>r.kind==='CU').map(r=>r.score);return '<article class="panel setup-card"><div class="sectionhead"><h3>'+esc(x.name)+'</h3><span class="pill '+(x.active?'on':'')+'">'+(x.active?'使用中':'保存済')+'</span></div><div class="setup-parts">'+parts.map(([id,n])=>'<div class="setup-part"><small>'+n+'</small><b>'+esc(d.items.find(i=>i.id===x[id])?.name||'未登録')+'</b></div>').join('')+'</div>'+(x.note?'<p class="record-note">'+esc(x.note)+'</p>':'')+'<div class="stat-row"><span>平均CU</span><strong>'+fmt(avg(v),1)+'</strong></div><div class="stat-row"><span>記録ゲーム数</span><strong>'+linked.length+'</strong></div><div class="item-actions">'+button(x.active?'使用中':'このセットを使う','activate-setup','check','btn '+(x.active?'ghost':'primary'),'data-id="'+attr(x.id)+'" '+(x.active?'disabled':''))+'<div class="row-actions">'+tiny('edit','edit-setup','セット編集',x.id)+tiny('trash','delete-setup','セット削除',x.id)+'</div></div></article>'}).join('')+'</div>':empty('sliders','セッティングを追加しよう','所持品図鑑に登録したパーツの組み合わせを保存できます。',button('セット追加','add-setup','plus','btn primary')))+'</section>';
}
function settingsPage(){return '<div class="grid2"><section class="panel section wide">'+heading('データ管理','この端末のブラウザ内に保存しています。')+'<div class="settings-actions"><div><div><h3>バックアップを書き出す</h3><p>記録、所持品、セッティング、お気に入りをJSONファイルとして保存。</p></div>'+button('書き出し','export','download')+'</div><div><div><h3>記録を取り込む</h3><p>バックアップやChatGPTで作成したDARTS LAB形式のJSONを追加。</p></div>'+button('取り込み','import','upload')+'</div><div><div><h3>セッティング管理</h3><p>登録済みのパーツを組み合わせて保存。</p></div>'+button('セッティング','go-setup','sliders')+'</div><div><div><h3>サンプルデータ</h3><p>実際のデータを変更せず、表示だけを切り替えます。</p></div>'+button(demo?'サンプル終了':'サンプル表示','demo','spark')+'</div><div><div><h3>全データを削除</h3><p>バックアップしてから削除してください。</p></div>'+button('削除','clear','trash','btn ghost danger')+'</div></div><div class="subcard" style="margin-top:18px"><h3>保存について</h3><p>端末間の自動同期はありません。ブラウザのデータ削除で記録が消えることがあるので、定期的なJSON書き出しをおすすめします。</p><p>スクリーンショットや動画はChatGPTで読み取り、JSONに変換して取り込めます。公式アプリへの接続や自動読み取りは行いません。</p></div></section><section class="panel section wide">'+heading('表示設定')+'<div class="settings-actions"><div><div><h3>テーマ</h3><p>現在：'+(theme==='dark'?'ダーク':'ライト')+'</p></div>'+button('切り替え','theme',theme==='dark'?'sun':'moon')+'</div></div></section></div>'}
function render(){
 const body=route==='guide'?guide.page():route==='home'?home():route==='log'?logPage():route==='stats'?statsPage():route==='archive'?archivePage():route==='items'?itemPage():route==='setup'?setupPage():route==='arrange'?arrangePage():settingsPage();
 $('#app').innerHTML=shell(body);
 requestAnimationFrame(drawChart);
}
function goto(p){if(!pages.some(x=>x[0]===p))return;route=p;if(p==='archive'){arcSelected='';arcComparing=false}if(p==='home')range='all';render();window.scrollTo({top:0,behavior:'instant'})}
function drawChart(){
 const canvas=$('#trendCanvas');if(!canvas)return;
 let points=getPoints(metric);if(!points.length)return;
 const rect=canvas.getBoundingClientRect(),w=rect.width,h=rect.height;if(!w||!h)return;
 const dpr=window.devicePixelRatio||1;canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);const c=canvas.getContext('2d');c.scale(dpr,dpr);
 const style=getComputedStyle(document.documentElement),muted=style.getPropertyValue('--muted').trim(),line=style.getPropertyValue('--accent').trim(),border=style.getPropertyValue('--border').trim();
 const pad={l:48,r:16,t:20,b:32},plotW=w-pad.l-pad.r,plotH=h-pad.t-pad.b;
 const vals=points.map(p=>p.value),step=metric==='CU'?50:metric==='01'?5:0.5;
 let lo=Math.max(0,Math.floor((Math.min(...vals)-step*.6)/step)*step),hi=Math.ceil((Math.max(...vals)+step*.6)/step)*step;
 if(hi<=lo)hi=lo+step;
 const x=i=>pad.l+(points.length===1?0.5:i/(points.length-1))*plotW,y=v=>pad.t+(hi-v)/(hi-lo)*plotH;
 c.font='11px system-ui';c.textAlign='right';c.textBaseline='middle';for(let i=0;i<=4;i++){let v=hi-(hi-lo)*i/4,yy=y(v);c.strokeStyle=border;c.lineWidth=1;c.beginPath();c.moveTo(pad.l,yy);c.lineTo(w-pad.r,yy);c.stroke();c.fillStyle=muted;c.fillText(metric==='CU'?Math.round(v):v.toFixed(metric==='01'?1:2),pad.l-7,yy)}
 if(points.length>1){const grad=c.createLinearGradient(0,pad.t,0,h-pad.b);grad.addColorStop(0,line+'33');grad.addColorStop(1,line+'00');c.beginPath();c.moveTo(x(0),h-pad.b);points.forEach((p,i)=>c.lineTo(x(i),y(p.value)));c.lineTo(x(points.length-1),h-pad.b);c.closePath();c.fillStyle=grad;c.fill();c.beginPath();points.forEach((p,i)=>i?c.lineTo(x(i),y(p.value)):c.moveTo(x(i),y(p.value)));c.strokeStyle=line;c.lineWidth=2.5;c.lineJoin='round';c.stroke()}
 points.forEach((p,i)=>{if(points.length<=25||i===points.length-1){c.beginPath();c.arc(x(i),y(p.value),4,0,Math.PI*2);c.fillStyle=line;c.fill();c.strokeStyle=style.getPropertyValue('--panel').trim();c.lineWidth=1.4;c.stroke()}});
 const ticks=Math.min(points.length,w<420?4:6);c.textAlign='center';c.textBaseline='top';c.fillStyle=muted;for(let j=0;j<ticks;j++){let i=ticks===1?0:Math.round(j*(points.length-1)/(ticks-1));c.fillText(points[i].date.slice(5).replace('-','/'),x(i),h-pad.b+10)}
 canvas.setAttribute('aria-label','推移：'+points.map(p=>p.date+' '+fmt(p.value,metric==='CU'?1:2)).join('、'));
}
window.addEventListener('resize',()=>requestAnimationFrame(drawChart));
function field(label,name,value='',type='text',more='',hint=''){return '<label class="field">'+label+(hint?' <span>'+hint+'</span>':'')+'<input name="'+name+'" type="'+type+'" value="'+attr(value??'')+'" '+more+'></label>'}
function select(label,name,options,value='',more=''){return '<label class="field">'+label+'<select name="'+name+'" '+more+'>'+options.map(([k,v])=>'<option value="'+attr(k)+'" '+(k===value?'selected':'')+'>'+esc(v)+'</option>').join('')+'</select></label>'}
function textarea(label,name,value=''){return '<label class="field full">'+label+'<textarea name="'+name+'" rows="3" maxlength="1500">'+esc(value)+'</textarea></label>'}
function openDialog(title,inner,submit='保存する'){
 closeDialog(false);returnFocus=document.activeElement;
 const wrap=document.createElement('div');wrap.className='dialog-back';wrap.id='modal';wrap.innerHTML='<section class="dialog" role="dialog" aria-modal="true" aria-label="'+attr(title)+'"><header class="dialog-head"><h2>'+title+'</h2><button type="button" class="btn iconbtn" data-action="close" aria-label="閉じる">'+icon('close')+'</button></header><form id="dialogform"><div class="formgrid">'+inner+'</div><footer class="dialog-foot">'+button('キャンセル','close','','btn ghost')+'<button class="btn primary" type="submit">'+submit+'</button></footer></form></section>';document.body.append(wrap);
 document.body.style.overflow='hidden';wrap.querySelector('input,select,textarea')?.focus({preventScroll:true});
}
function closeDialog(restore=true){$('#modal')?.remove();document.body.style.overflow='';modal=null;if(restore&&returnFocus?.isConnected)returnFocus.focus();returnFocus=null}
function demoGuard(){if(demo){toast('サンプル表示を終了してから編集してください。');return false}return true}
function recordDialog(id){
 if(!demoGuard())return;let r=data.records.find(r=>r.id===id)||{kind:'CU',date:day(),score:'',setupId:activeSetup()?.id||'',result:''};
 openDialog(id?'記録を編集':'プレイ記録を追加',select('記録タイプ','kind',Object.entries(kinds),r.kind)+field('日付','date',r.date,'date','required')+'<div id="score-fields" class="full formgrid"></div>'+field('店舗・場所','store',r.store,'text','maxlength="300" placeholder="任意"')+field('対戦相手','opponent',r.opponent,'text','maxlength="300" placeholder="任意"')+select('対戦結果','result',[['','未選択'],['勝利','勝利'],['敗北','敗北'],['引き分け','引き分け']],r.result)+select('使用セッティング','setupId',[['','未選択'],...data.setups.map(x=>[x.id,x.name]),...(r.setupId&&!data.setups.some(x=>x.id===r.setupId)?[[r.setupId,'削除済みセット']]:[])],r.setupId)+textarea('メモ','note',r.note));
 modal={type:'record',id,r};showScoreFields(r.kind,r);$('#dialogform [name=kind]').addEventListener('change',e=>showScoreFields(e.target.value,{}));
}
function showScoreFields(kind,r){
 const content=kind==='RT'?field('レーティング（Rt）','rating',r.rating,'number','min="1" max="18" step="0.01" placeholder="例：6.42"')+field('01 STATS','stats01',r.stats01,'number','min="0" max="180" step="0.01"')+field('CRICKET STATS','statsCri',r.statsCri,'number','min="0" max="9" step="0.01"')+field('CU 平均（公式表示）','cuAverage',r.cuAverage,'number','min="0" max="1440" step="0.01"')+'<p class="hint full">ダーツライブの表示値を入力してください。いずれか1項目以上で保存できます。</p>':field(kind==='CU'?'スコア':kind==='01'?'01 STATS':'CRICKET STATS','score',r.score,'number','required min="0" max="'+(kind==='CU'?1440:kind==='01'?180:9)+'" step="'+(kind==='CU'?1:.01)+'" placeholder="'+(kind==='CU'?'例：550':kind==='01'?'例：63.4':'例：2.35')+'"')+'<p class="hint">1ゲームの'+(kind==='CU'?'最終得点を入力':'DARTSLIVE標準スタッツを入力')+'。</p>';
 $('#score-fields').innerHTML=content;
}
function itemDialog(id,preset=null){
 if(!demoGuard())return;const r=data.items.find(r=>r.id===id)||preset||{category:'バレル',status:'所持中',qty:1};
 openDialog(id?'アイテムを編集':'所持品を追加',field('商品名','name',r.name,'text','required maxlength="150"')+select('種類','category',cats.map(x=>[x,x]),r.category)+field('メーカー','brand',r.brand,'text','maxlength="100"')+select('状態','status',statuses.map(x=>[x,x]),r.status)+field('数量','qty',r.qty,'number','required min="0" max="9999" step="1"')+field('購入価格（円）','price',r.price,'number','min="0" max="10000000" step="1"')+field('購入日','date',r.date,'date')+field('スペック','spec',r.spec,'text','maxlength="350" placeholder="例：18g / 全長45mm"')+'<label class="field full">写真<input type="file" name="photo" accept="image/png,image/jpeg,image/webp"><span>端末に保存し、容量を抑えるため縮小します。</span></label>'+(r.photo?'<label class="full" style="display:flex;align-items:center;gap:10px"><input type="checkbox" name="removePhoto" style="width:20px;min-height:20px"> 登録済み写真を削除</label>':'')+textarea('使用感・メモ','note',r.note));
 modal={type:'item',id,r};
}
function setupDialog(id){
 if(!demoGuard())return;let r=data.setups.find(r=>r.id===id)||{};
 let forms=field('セット名','name',r.name,'text','required maxlength="150" placeholder="メインセット"')+'<div></div>';
 [['barrel','バレル'],['shaft','シャフト'],['flight','フライト'],['tip','チップ']].forEach(([key,cat])=>{
 let opts=[['','未登録'],...data.items.filter(x=>x.category===cat&&x.status!=='手放した'&&x.status!=='購入予定').map(x=>[x.id,x.name]),...(r[key]&&!data.items.some(x=>x.id===r[key]&&x.category===cat&&x.status!=='手放した'&&x.status!=='購入予定')?[[r[key],data.items.find(x=>x.id===r[key])?.name||'削除済みアイテム']]:[])];forms+=select(cat,key,opts,r[key]||'');
 });
 openDialog(id?'セッティングを編集':'セッティングを追加',forms+textarea('メモ','note',r.note)+'<label class="full" style="display:flex;gap:10px;align-items:center"><input type="checkbox" name="active" style="width:20px;min-height:20px" '+(r.active||(!id&&!data.setups.some(x=>x.active))?'checked':'')+'> 現在使っているセットにする</label><p class="hint full">パーツは所持品図鑑から選択できます。</p>');
 modal={type:'setup',id,r};
}
async function photoToData(file){
 if(!file||!file.size)return '';
 if(!['image/jpeg','image/png','image/webp'].includes(file.type))throw Error('JPEG、PNG、WebP形式の写真を選択してください。');
 const url=URL.createObjectURL(file);
 try{const img=new Image();img.src=url;await img.decode();const ratio=Math.min(1,720/Math.max(img.naturalWidth,img.naturalHeight)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(img.naturalWidth*ratio));c.height=Math.max(1,Math.round(img.naturalHeight*ratio));const ctx=c.getContext('2d');ctx.fillStyle='#ffffff';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(img,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.78)}finally{URL.revokeObjectURL(url)}
}
function backup(){
 const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='darts-lab-'+day()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);toast('バックアップを作成しました。')
}
function importDialog(){
 if(!demoGuard())return;
 openDialog('JSONを取り込む','<label class="field full">DARTS LAB形式のJSON<input type="file" name="json" accept=".json,application/json" required></label>'+select('取り込み方法','mode',[['merge','現在のデータに追加・更新'],['replace','すべて置き換える（バックアップ復元）']],'merge')+'<div></div><p class="hint full">同じIDの記録・アイテムは更新されます。日付や値の不足・形式違いがあるファイルは反映されません。</p>','取り込む');modal={type:'import'}
}
const actions={
 'add':()=>recordDialog(),'edit-record':el=>recordDialog(el.dataset.id),'delete-record':el=>remove('records',el.dataset.id,'この記録を削除しますか？'),
 'add-item':()=>itemDialog(),'edit-item':el=>itemDialog(el.dataset.id),'delete-item':el=>remove('items',el.dataset.id,'このアイテムを削除しますか？'),
 'add-setup':()=>setupDialog(),'edit-setup':el=>setupDialog(el.dataset.id),'delete-setup':el=>remove('setups',el.dataset.id,'このセッティングを削除しますか？'),
 'activate-setup':el=>{if(demoGuard()){mutate(d=>d.setups.forEach(x=>x.active=x.id===el.dataset.id));render();toast('使用中のセットを変更しました。')}},
 'go-log':()=>goto('log'),'go-setup':()=>goto('setup'),'close':()=>closeDialog(),'theme':()=>{theme=theme==='dark'?'light':'dark';document.documentElement.dataset.theme=theme;try{localStorage.setItem(THEME,theme)}catch{}render()},
 'demo':()=>{demo=!demo;render();toast(demo?'サンプル表示を開始しました。':'実際のデータに戻りました。')},
 'metric':el=>{metric=el.dataset.value;render()},'range':el=>{range=el.dataset.value;render()},
 'goal':()=>{if(!demoGuard())return;openDialog('目標レーティング',field('目標Rt','goal',data.goal,'number','required min="1" max="18" step="0.01"')+'<p class="hint">1.00〜18.00</p>');modal={type:'goal'}},
 'export':backup,'import':importDialog,
 'clear':()=>{if(!demoGuard())return;if(confirm('全記録・所持品・セット・お気に入りを削除します。先にバックアップを作成してください。削除しますか？')){localStorage.removeItem(KEY);storageError='';data=fresh();render();toast('データを削除しました。')}}
};
Object.assign(actions,archiveActions);
function remove(group,id,message){if(!demoGuard())return;if(confirm(message)){mutate(d=>{d[group]=d[group].filter(r=>r.id!==id)});render();toast('削除しました。')}}
document.addEventListener('click',e=>{let el=e.target.closest('[data-action],[data-route]');if(el){try{if(el.dataset.route)goto(el.dataset.route);else actions[el.dataset.action]?.(el)}catch(errObj){err(errObj)}}else if(e.target.classList.contains('dialog-back'))closeDialog()});
document.addEventListener('input',e=>{if(e.target.id==='search'){query=e.target.value;let list=sorted(current().records).filter(r=>(filter==='all'||r.kind===filter)&&(!query||[r.date,r.store,r.note,r.opponent,kinds[r.kind],r.result].join(' ').toLowerCase().includes(query.toLowerCase())));$('#log-count').textContent=list.length+' 件';$('#log-list').innerHTML=list.length?list.map(r=>recordRow(r,true)).join(''):empty('clipboard','記録が見つかりません','検索条件を変更してください。')}});
document.addEventListener('change',e=>{if(e.target.id==='record-filter'){filter=e.target.value;render()}if(e.target.id==='item-filter'){itemFilter=e.target.value;render()}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&modal)closeDialog();if(e.key==='Tab'&&modal){const nodes=[...$('#modal').querySelectorAll('button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled])')],first=nodes[0],last=nodes[nodes.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}});
document.addEventListener('submit',async e=>{
 if(e.target.id!=='dialogform'||!modal)return;e.preventDefault();const m=modal,form=e.target,f=new FormData(form),o=Object.fromEntries(f.entries()),submit=form.querySelector('[type=submit]');submit.disabled=true;
 try{
  if(m.type==='record'){const r=cleanRecord({...o,id:m.id||uid(),created:m.r.created||Date.now()});if(!r)throw Error('有効な成績と日付を入力してください。');mutate(d=>{d.records=d.records.filter(x=>x.id!==r.id).concat(r)})}
  if(m.type==='goal'){const v=bounded(o.goal,1,18);if(v===null)throw Error('1〜18の値を指定してください。');mutate(d=>d.goal=v)}
  if(m.type==='item'){let photo=o.removePhoto?'':m.r.photo||'';if(o.photo?.size)photo=await photoToData(o.photo);if(modal!==m)return;const r=cleanItem({...o,photo,catalogId:m.r.catalogId,id:m.id||uid()});if(!r)throw Error('商品名を入力してください。');mutate(d=>d.items=d.items.filter(x=>x.id!==r.id).concat(r))}
  if(m.type==='setup'){const r=cleanSetup({...o,id:m.id||uid(),active:!!o.active});if(!r)throw Error('セット名を入力してください。');mutate(d=>{d.setups=d.setups.filter(x=>x.id!==r.id);if(r.active)d.setups.forEach(x=>x.active=false);d.setups.push(r)})}
  if(m.type==='import'){
    if(!o.json?.size)throw Error('JSONファイルを選択してください。');
    const raw=JSON.parse(await o.json.text());if(modal!==m)return;const imported=normalize(raw);let next;
    if(o.mode==='replace'){if(!confirm('現在のデータをすべて置き換えますか？')){submit.disabled=false;return}next=imported}
    else{if(storageError)throw Error('読み込みエラーのため、バックアップから全置き換えを選択してください。');next=normalize({...data,records:[...data.records,...imported.records],items:[...data.items,...imported.items],setups:[...data.setups,...imported.setups],favorites:[...data.favorites,...imported.favorites]})}
    localStorage.setItem(KEY,JSON.stringify(next));data=next;storageError='';
  }
  closeDialog();render();toast(m.type==='import'?'データを取り込みました。':'保存しました。');
 }catch(ex){err(ex);submit.disabled=false}
});
render();

