/* ===================================================================
   ★ アプリを更新するときは、まずこの2つを書き換える ★
   ・SW_VER   : 新しいバージョン番号(index.html の APPV と同じ値にする)
   ・SW_NOTES : 画面の「更新前の確認」に出す更新内容(1項目=1行の箇条書き)
   キャッシュ名(C)も SW_VER から自動で決まるので、ほかは触らなくてよい。
   =================================================================== */
const SW_VER='1.77.1m';
const SW_NOTES=[
'スマホ版の右上の三本線(メニュー)を押しても開かない不具合を直しました(カレンダーの「表示」メニューも同じ原因でした)',
'端末間の統合(無線・ファイル)で、日記のテンプレート・ToDoのテンプレート・タグの「候補に出さない」設定・保存した検索条件も、確認画面で選んで取り込めるようになりました(この端末の内容を消すことはありません)',
'設定から「アイコンの表示」と「動き」を削除しました(OSの「視差効果を減らす」には、これまで通り自動で従います)',
'「使い方・仕様」に「PC版とスマホ版で引き継がれる設定／端末ごとの設定」を追加しました',
'新しいバージョンは、内容を確認してから、好きなタイミングで更新できるようになりました。［あとで］を選んでも、三本線メニューの「設定」や、設定 › このアプリ から、いつでも更新できます',
'データの形・暗号化・リッチモードは変えていません'
];
const P='looma:'+self.registration.scope+':',C=P+SW_VER,F=['./','index.html','manifest.json','icon-180.png','icon-192.png','icon-512.png','icon-maskable-192.png','icon-maskable-512.png'];
/* v1.76m: インストール直後に勝手に切り替えない。画面の「更新」を押したときだけ(SKIP_WAITING)切り替わる */
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F)))});
/* 画面からのメッセージ
   ・GET_UPDATE_INFO: この版の番号と更新内容を返す(待機中のままでも答える)。返信は e.ports[0]、なければ送信元のclientへ
   ・SKIP_WAITING   : 画面で「今すぐ更新」を押したときだけ、切り替える */
self.addEventListener('message',e=>{const d=e.data;if(!d)return;if(d.type==='SKIP_WAITING'){self.skipWaiting();return}if(d.type==='GET_UPDATE_INFO'){const r={ver:SW_VER,notes:SW_NOTES};if(e.ports&&e.ports[0])e.ports[0].postMessage(r);else if(e.source&&e.source.postMessage)e.source.postMessage({type:'UPDATE_INFO',ver:r.ver,notes:r.notes})}});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>(n.startsWith(P)||n.startsWith('looma-1.'))&&n!==C).map(n=>caches.delete(n)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method==='GET'&&new URL(e.request.url).origin===self.location.origin)e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok){const x=r.clone();caches.open(C).then(c=>c.put(e.request,x))}return r}).catch(()=>caches.open(C).then(c=>c.match(e.request,{ignoreSearch:true}))))});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.matchAll({type:'window'}).then(l=>l[0]?l[0].focus():clients.openWindow('./')))});
self.addEventListener('periodicsync',e=>{if(e.tag!=='looma-nt')return;e.waitUntil((async()=>{const c=await caches.open('looma-nt'),r=await c.match('nt.json');if(!r)return;const d=await r.json(),now=new Date(),f=x=>x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0');if(!d.on||!d.hr.includes(now.getHours()))return;const key=f(now)+(now.getHours()<12?'a':'p'),last=await c.match('last');if(last&&await last.text()===key)return;const l=new Date(now);l.setDate(l.getDate()+d.nd);const n=d.due.filter(x=>x<=f(l)).length;if(!n)return;await self.registration.showNotification('Looma',{body:'期限が近いToDoが'+n+'件あります',tag:'nippo-due'});await c.put('last',new Response(key))})())});
