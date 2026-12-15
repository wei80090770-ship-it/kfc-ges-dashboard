const APP_VERSION='v8.36';
const SUPABASE_URL='https://piccgvophhtnmggwwobn.supabase.co';
const SUPABASE_KEY='sb_publishable_2SPa8TbrgAhbglUKdk3VGg_9DvRriFP';
const GES_TABLE='ges_responses';
const state={months:{},month:'',chart:null,globalCenter:'',restaurantRank:'low',missingRank:'count',complaints:[],thirdParty:[],complaintSource:'all',complaintIssue:'',gesIssueDimension:'',gesIssueDetail:'',complaintCenter:'',complaintRestaurantCode:'',availableMonths:[],monthsLoaded:false,auxByMonth:{},complaintSummary:null,tcRows:null,complaintTrendChart:null,trendMetric:'rate',trendIssue:'all',centerCompareSource:'all',gesDateStart:'',gesDateEnd:'',gesDateMode:'month',gesRangeLoading:false};
const RESTAURANT_MAPPING = window.RESTAURANT_MAPPING || {};
const CLASSIFICATION_OVERRIDES = window.CLASSIFICATION_OVERRIDES || {};
function applyMapping(row){const m=RESTAURANT_MAPPING[norm(row.restaurant)];if(m){row.restaurant_code=row.restaurant_code||m.code||'';row.center=m.center||row.center||'';row.group=m.group||row.group||'';}else{row.center=row.center||'未對應';}return row;}
const DIMENSION_ORDER=['速度','品質','正確性','外送異常','其他'];
const ISSUE_ORDER=['遲到/配送時效','過早送達','餐點品質','包裝/外觀','食安/異物','漏餐/缺品','錯餐/品項錯誤','外送交付','服務態度/處理','系統/訂購/優惠','價格/份量','多重問題/主因不明','其他/無法判斷'];
const ISSUE_DIMENSION={
 '遲到/配送時效':'速度','過早送達':'速度',
 '餐點品質':'品質','食安/異物':'品質',
 '包裝/外觀':'外送異常',
 '漏餐/缺品':'正確性','錯餐/品項錯誤':'正確性',
 '外送交付':'外送異常','服務態度/處理':'外送異常',
 '系統/訂購/優惠':'系統/訂購','價格/份量':'價格/份量',
 '多重問題/主因不明':'其他','其他/無法判斷':'其他','無評論':'其他'
};
const rules={
 '遲到/配送時效':['遲到','晚了一小時','晚了','一延再延','一直延後','延後','未按時','沒有按時','備餐久','取餐久','等外送','延遲','延誤','超時','太慢','很慢','慢了','慢到','久等','等很久','等太久','等待太久','等了一個','等了快','等了將近','等超過','一個多小時','一個小時','1小時','半個多小時','50分鐘','40分鐘','30分鐘','送太久','送很久','時間太久','時間過長','晚到','才送到','追餐','超過預定','超過時間','預估外送時間與實際不符','預計送達時間跟實際','未準時','沒有準時','配送速度','外送速度有待改善'],
 '過早送達':['提早送達','提早送到','提前送達','提前送到','過早送達','過早送到','太早送到','太早送達','提早了','提前了','預定時間前'],
 '漏餐/缺品':['餐點缺漏','餐點遺漏','東西送的不齊','送的不齊','少餐點','少東西','少餐','漏東西','沒醬','沒有醬','未附醬','沒餐具','沒有餐具','沒吸管','沒有吸管','沒手套','沒有手套','贈品未收到','贈品沒收到','缺餐','漏餐','漏送','少送','少給','少了','少一','少兩','缺少','缺了','漏掉','沒附','未附','沒有附','沒給','未給','沒有給','忘了給','沒拿到','沒有拿到','沒收到','未收到','沒提供','未提供','沒有提供','欠東西','漏放','少放','贈品沒給','餐具都沒有','一包都沒有','都沒提供'],
 '錯餐/品項錯誤':['送錯餐','點錯送錯','去冰.*正常冰','無糖.*有糖','有糖.*無糖','點.{0,10}收到','點.{0,10}來的是','送錯單','送錯品','餐點送錯','餐點有誤','餐點錯','拿錯','錯餐','給錯','品項錯','品項有誤','口味錯','數量錯','數量不對','內容錯','做錯','不是我點','點A送B','錯誤餐點','來的是','全辣','全不辣'],
 '餐點品質':['沒氣','偏乾','偏軟','不酥','不酥脆','酸腐味','酸味','腥','炸雞軟','皮軟','餐點不夠熱','不夠熱','沒有氣','無氣','氣泡不足','像糖水','白開水','油耗味','冷掉','冷的','冷了','都冷','不熱','溫的','難吃','不好吃','很乾','太乾','乾柴','柴','太油','油味','不脆','軟掉','軟趴趴','濕軟','焦掉','焦黑','炸太久','炸過頭','生的','沒熟','臭','異味','不新鮮','口感','品質','味道','太鹹','太淡','太辣','變質','不好咬','很硬','肉很硬','雞腥味','不入味','美味程度不足','不好吃'],
 '包裝/外觀':['飲料封裝不當','盒子凹陷','盒子壓扁','被壓在一起','壓在一起','雞汁漏','湯漏','醬汁漏','包裝破損','包裝','灑出','灑了','撒出','撒了','打翻','倒翻','飲料倒','飲料漏','飲料破','流出來','外漏','漏出','破掉','破損','壓壞','擠壓','變形','散掉','湯汁','盒子開','袋子破','封膜裂開','浸泡','濕掉','紙袋濕'],
 '食安/異物':['異物','頭髮','毛髮','蟲','蟑螂','蒼蠅','塑膠','鐵絲','發霉','酸掉','水瀉','食安','食品安全'],
 '外送交付':['送錯地方','送錯地址','放錯地方','找不到地址','找不到位置','沒有打電話','沒打電話','未聯絡','沒聯絡','放門口','丟在門口','送到別人','送錯地點','外送員找不到','沒有送到具體','不看備註','地址錯','地址不完整'],
 '服務態度/處理':['態度差','態度極差','沒禮貌','不耐煩','口氣不好','電話沒人接','無人接聽','不處理','沒有處理','沒處理','處理方式','客服沒回','客服未回','沒有回覆','沒回覆','未回覆','無法聯絡客服','客服忙線','沒通知','未通知','沒有通知','沒告知','未告知','沒有告知','客訴沒處理','服務差'],
 '系統/訂購/優惠':['app問題','APP問題','系統問題','系統顯示','系統未更新','進度未更新','時間未更新','外送地圖','地圖','無法下單','不能下單','無法點餐','不能點餐','優惠券','優惠','折扣','付款問題','刷卡問題','發票問題','網站問題','網頁問題','會員問題','點數','兌換','訂單消失','被取消','取消訂單'],
 '價格/份量':['太貴','很貴','價格','價錢','份量','太少','縮水','CP值','不划算','份量不足','少得離譜','變小']
};
const itemRules={飲料:['飲料','可樂','雪碧','紅茶','奶茶','咖啡','汽水'],蛋撻:['蛋撻','蛋塔'],薯條點心:['薯條','雞塊','點心','脆薯','薯餅','雞米花'],炸雞主餐:['炸雞','雞腿','雞翅','漢堡','堡','捲','主餐'],醬料:['醬','番茄醬','辣醬','胡椒'],餐具用品:['吸管','餐具','紙巾','湯匙','叉子','手套']};
function norm(s){return String(s??'').trim()}
function num(v){if(v===null||v===undefined||norm(v)==='')return null;let n=Number(v);return Number.isFinite(n)?n:null}
function hasAny(t,arr){return arr.some(k=>t.includes(k))}
function findCol(headers,terms){const h=headers.map(x=>norm(x));for(const t of terms){let i=h.findIndex(x=>x===t);if(i>=0)return i}for(const t of terms){let i=h.findIndex(x=>x.includes(t));if(i>=0)return i}return -1}
function dimensionOf(main){const d=ISSUE_DIMENSION[main]||'其他';return ({'服務/處理':'外送異常','系統/訂購':'其他','價格/份量':'品質'})[d]||d}
function keywordHits(text,arr){let score=0;for(const k of arr){if(text.includes(k))score+=Math.max(1,Math.min(6,k.length/2));}return score}
// v8.19: 審核例外儲存在此瀏覽器，可匯出備份並匯入其他裝置。
const REVIEW_KEY='ges-classification-review-v819';
let reviewOverrides={};
try{reviewOverrides=JSON.parse(localStorage.getItem(REVIEW_KEY)||'{}')||{}}catch(e){reviewOverrides={}}
function saveReview(){localStorage.setItem(REVIEW_KEY,JSON.stringify(reviewOverrides))}
async function loadCloudReviews(){
 const rows=await api('ges_classification_reviews?select=comment_key,main');
 reviewOverrides=Object.fromEntries((rows||[]).map(r=>[r.comment_key,{main:r.main}]));
 saveReview();refreshReviewedData();window.refreshDiagnosis?.();
}
async function persistCloudReviews(entries){
 if(!entries.length)return;
 const rows=entries.map(([comment_key,v])=>({comment_key,main:v.main,updated_by:authSession.user.id,updated_at:new Date().toISOString()}));
 await api('ges_classification_reviews?on_conflict=comment_key',{method:'POST',headers:{Prefer:'resolution=merge-duplicates,return=minimal'},body:JSON.stringify(rows)});
 Object.assign(reviewOverrides,Object.fromEntries(entries));saveReview();refreshReviewedData();window.refreshDiagnosis?.();if(state.month){try{await rebuildComplaintSummary(state.month);await loadComplaintTrendData(true);renderComplaintTrend()}catch(e){console.warn('客訴歷史摘要更新失敗',e)}}
}
function reviewedClassify(text){
 const result=classify(text),override=reviewOverrides[norm(text)];
 if(!override)return result;
 return {...result,main:override.main,dimension:override.main==='正向意見'?'正向意見':dimensionOf(override.main),confidence:'人工確認',positiveOnly:override.main==='正向意見'};
}
function complaintText(r){return ['comment','顧客回饋內容','顧客意見','回饋內容','客訴內容','抱怨內容','內容','description','text'].map(k=>norm(r?.[k])).find(Boolean)||''}
function reviewComplaintRows(){return (state.auxByMonth[state.month]?.complaints||state.complaints||[]).filter(x=>x.report_month===state.month).map(x=>({...x.payload,comment:complaintText(x.payload),source:x.source_type})).filter(isValid080).map(r=>({...r,comment:complaintText(r)}))}
function reviewAllRows(){
 const ges=(state.months[state.month]?.rows||[]).filter(r=>norm(r.comment)).map(r=>({source:'GES',comment:r.comment,restaurant:r.restaurant,row:r}));
 return [...ges,...reviewComplaintRows()].filter(x=>norm(x.comment)).map(x=>({...x,result:x.row?classifyPreservingKnown(x.row):reviewedClassify(x.comment)}));
}
function reviewComplete(x){
 const d=typeof detailRecord==='function'&&detailReady?detailRecord(x.source,x.comment):null;
 return !!(d?.status==='confirmed'&&d?.version===DETAIL_VERSION&&d?.qualityReviewed===true);
}
function reviewCandidates(){return reviewAllRows().filter(x=>!reviewComplete(x))}
function downloadReviewJson(data,filename){const blob=new Blob([JSON.stringify(data,null,2)],{type:"application/json"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
function renderReview(){
 const root=document.querySelector('#reviewContent');if(!root)return;
 const missing=reviewComplaintRows().filter(r=>!r.comment);const total=reviewAllRows(),all=total.filter(x=>!reviewComplete(x)),bySource={GES:0,'080':0,'4128':0};all.forEach(x=>bySource[x.source]=(bySource[x.source]||0)+1);
 root.innerHTML=`<div class="card"><h3>AI 分類品質管理｜${esc(state.month||'尚未選擇月份')}</h3><p>所有有原文的留言均需 AI 複核，不受系統信心限制。完成主分類及細項複核後才結案；舊確認紀錄不自動視為完整複核。</p><p>${typeof detailReady!=='undefined'&&detailReady?'':'細項確認資料尚未載入；以下暫列待檢查。'} 待 AI 複核：GES ${bySource.GES||0} 筆｜080 ${bySource['080']||0} 筆｜4128 ${bySource['4128']||0} 筆</p><p>已完整複核 ${total.length-all.length} / ${total.length} 筆｜完成率 ${total.length?((total.length-all.length)/total.length*100).toFixed(1):'0.0'}%</p><p>缺少原始評論（不可交 AI）：080 ${missing.filter(r=>r.source==='080').length} 筆｜4128 ${missing.filter(r=>r.source==='4128').length} 筆。請核對原始檔，勿直接重複匯入。</p><label>匯出來源 <select id="reviewSource"><option value="">全部</option><option>GES</option><option>080</option><option>4128</option></select></label> <button id="reviewAiExport">匯出全部待 AI 分類 JSON</button> <button id="reviewExport">匯出已確認備份 JSON</button> <button id="reviewImport">匯入 AI／人工修正 JSON</button><p id="reviewImportStatus" role="status"></p><input id="reviewFile" type="file" accept=".json" hidden><div class="scroll" style="margin-top:12px">${table(['來源','餐廳','評論摘要','目前主因','信心','修正'],all.map((x,i)=>[x.source,x.restaurant,esc(x.comment.slice(0,85)),esc(x.result.main),x.result.confidence,'確認／修改']))}</div></div>`;
 root.querySelectorAll('tbody tr').forEach((tr,i)=>{const cell=tr.lastElementChild;if(!cell||!all[i])return;cell.textContent='';const btn=document.createElement('button');btn.type='button';btn.dataset.review=String(i);btn.textContent='確認／修改';cell.appendChild(btn)});
 root.querySelectorAll('[data-review]').forEach(b=>b.onclick=async()=>{
  if(!authSession?.user||authSession.user.id!=='f75f1b3d-39d5-4f4b-b211-7f423ffa8357')return alert('只有 OP 可以修改分類');const x=all[Number(b.dataset.review)];if(!x)return;
  const choices=[...ISSUE_ORDER,'正向意見','無評論'];
  const msg='請輸入主要問題編號（每筆只計一次）：\n'+choices.map((k,i)=>`${i+1}. ${k}（${dimensionOf(k)}）`).join('\n')+'\n\n'+x.comment.slice(0,180);
  const n=Number(prompt(msg,String(Math.max(0,choices.indexOf(x.result.main))+1)));
  if(!Number.isInteger(n)||n<1||n>choices.length)return;
  try{await persistCloudReviews([[norm(x.comment),{main:choices[n-1]}]]);alert('分類已同步至 Supabase')}catch(err){alert('雲端儲存失敗：'+err.message)}
 });
 root.querySelector('#reviewAiExport').onclick=()=>{
  const src=root.querySelector('#reviewSource').value,chosen=all.filter(x=>!src||x.source===src);if(!chosen.length)return alert('沒有可匯出的評論');if(!confirm('請先確認評論不含不必要的顧客個資。'))return;const payload={format:'ges-review-ai-v1',month:state.month,total:chosen.length,counts:Object.fromEntries(['GES','080','4128'].map(k=>[k,chosen.filter(x=>x.source===k).length])),items:chosen.map((x,i)=>({id:i+1,source:x.source,restaurant:x.restaurant,comment:x.comment,current_main:x.result.main,current_dimension:x.result.dimension,confidence:x.result.confidence,main:''})),allowed_main:[...ISSUE_ORDER,'正向意見','無評論']};
  downloadReviewJson(payload,`GES_待AI分類_${state.month||'全部'}_${chosen.length}筆.json`);
 };
 root.querySelector('#reviewExport').onclick=()=>{downloadReviewJson(reviewOverrides,'GES_分類人工修正.json')};
 root.querySelector('#reviewImport').onclick=()=>root.querySelector('#reviewFile').click();
 root.querySelector('#reviewFile').onchange=async e=>{
  const input=e.target,f=input.files[0];if(!f)return;
  const status=root.querySelector('#reviewImportStatus');status.textContent='正在驗證匯入檔案…';
  try{
   if(authSession?.user?.id!=='f75f1b3d-39d5-4f4b-b211-7f423ffa8357')throw Error('只有 OP 可以匯入分類');
   const data=JSON.parse(await f.text());let entries=[];
   if(data?.format==='ges-review-ai-v1'&&Array.isArray(data.items)){
    for(const item of data.items){if(!item.main)continue;if(![...ISSUE_ORDER,'正向意見','無評論'].includes(item.main))throw Error(`第 ${item.id||'?'} 筆分類無效：${item.main}`);if(!norm(item.comment))throw Error('存在缺少評論的案件');entries.push([norm(item.comment),{main:item.main}]);}
    if(entries.length===0)throw Error('AI 分類檔案尚未填入 main，請先完成分類再匯入');
   }else if(data&&typeof data==='object'&&!Array.isArray(data)){
    for(const [k,v] of Object.entries(data)){if(!norm(k)||!v||![...ISSUE_ORDER,'正向意見','無評論'].includes(v.main))throw Error('包含無效分類：'+k.slice(0,35));entries.push([norm(k),{main:v.main}]);}
   }else throw Error('JSON 格式錯誤');
   const unique=new Map();let conflicts=0;
   for(const [key,v] of entries){if(unique.has(key)&&unique.get(key).main!==v.main)conflicts++;unique.set(key,v)}
   if(conflicts)throw Error(`同一評論出現 ${conflicts} 組不同分類，請先修正 JSON`);
   const existing=Object.fromEntries(Object.entries(reviewOverrides));
   const changed=[...unique].filter(([k,v])=>existing[k]?.main!==v.main);
   status.textContent=`驗證完成：${entries.length} 筆、不同評論 ${unique.size} 筆，正在同步 ${changed.length} 筆…`;
   for(let i=0;i<changed.length;i+=100)await persistCloudReviews(changed.slice(i,i+100));
   const msg=`匯入完成：讀取 ${entries.length} 筆｜不同評論 ${unique.size} 筆｜新增或更新 ${changed.length} 筆｜相同分類 ${unique.size-changed.length} 筆｜剩餘待確認 ${reviewCandidates().length} 筆`;
   const latest=document.querySelector('#reviewImportStatus');if(latest)latest.textContent=msg;alert(msg);
  }catch(err){const msg='匯入失敗：'+err.message;const latest=document.querySelector('#reviewImportStatus');if(latest)latest.textContent=msg;alert(msg)}finally{input.value=''}
 };
}
function refreshReviewedData(){
 for(const month of Object.values(state.months)){for(const r of month.rows||[]){const c=classifyPreservingKnown(r);Object.assign(r,{main:c.main,dimension:c.dimension,tags:c.tags,items:c.items,confidence:c.confidence,positiveOnly:!!c.positiveOnly})}}
 renderReview();if(typeof render==='function')render();
}
function classify(text){
 text=norm(text);
 const reviewed=(window.GES_REVIEWED_CLASSIFICATIONS||{})[text];
 if(reviewed){
   const mainMap={'速度':'遲到/配送時效','品質':'餐點品質','正確性':'漏餐/缺品','外送異常':'外送交付','其他':'其他/無法判斷'};
   const main=reviewed.main==='配送延遲/時效'?'遲到/配送時效':reviewed.main==='漏餐/錯餐'?'漏餐/缺品':reviewed.main==='外送交付/服務'?'外送交付':reviewed.main==='其他'?'其他/無法判斷':reviewed.main;
   const issue=ISSUE_DIMENSION[main]?main:mainMap[reviewed.dimension];
   const secondary=(reviewed.secondary||'').split('、').filter(Boolean);
   return {main:issue,dimension:reviewed.dimension,tags:secondary,items:[],confidence:'高',positiveOnly:false};
 }
if(!text)return {main:'無評論',dimension:'其他',tags:[],items:[],confidence:'低',positiveOnly:false};
 // 先辨識「純正向」評論。低分問卷仍保留在問卷母數，但不列入問題分析。
 const positiveRe=/(很滿意|非常滿意|滿意|很好|很棒|很讚|很親切|很有禮貌|態度佳|態度很好|服務很好|服務很棒|效率很棒|送餐很快|外送快速|準時送達|準時到達|準時抵達|提早且準時|餐點好吃|很好吃|美味|優質|nice|great|good|good service|thank|thanks|感謝|謝謝|送時間很準時|送餐時間很準時|still hot)/i;
 const negativeRe=/(不滿|失望|不好|很差|太差|爛|遲到|延遲|延誤|超時|晚到|太慢|很慢|等很久|等太久|冷掉|不熱|難吃|油耗|沒氣|乾柴|很乾|太乾|不脆|軟掉|漏餐|漏送|少送|少給|缺少|缺餐|沒附|未附|沒有附|沒給|未給|送錯|品項錯|口味錯|數量錯|灑|撒|漏出|外漏|打翻|破損|壓壞|擠壓|態度差|不耐煩|沒通知|未通知|沒告知|未告知|找不到|送錯地址|系統問題|無法下單|優惠.*問題|太貴|份量.*少|縮水|變小|很小|異物|毛髮|沒熟|水瀉|晚了|延後|一延再延|未按時|餐點遺漏|送的不齊|偏乾|偏軟|不酥|酸腐|腥味|盒子凹|壓在一起)/i;
 const positiveOnly=positiveRe.test(text)&&!negativeRe.test(text);
 if(positiveOnly)return {main:'正向意見',dimension:'正向意見',tags:[],items:[],confidence:'高',positiveOnly:true};
 let override=CLASSIFICATION_OVERRIDES[text];
 let scores={},tags=[];
 for(const [k,ks] of Object.entries(rules)){let sc=keywordHits(text,ks);if(sc>0){scores[k]=sc;tags.push(k)}}
 // 高辨識度語意：先用完整語句判斷，避免「訂購、外送、服務」等一般字眼誤判。
 const strong=[];
 const addStrong=(k,n=12)=>{scores[k]=(scores[k]||0)+n;if(!tags.includes(k))tags.push(k);strong.push(k)};
 if(/(餐點缺漏|漏餐|漏送|少送|少給|缺少|缺餐|漏放|沒附|未附|沒有附|沒給|未給|沒有給|沒提供|未提供|沒有提供|欠東西)/i.test(text))addStrong('漏餐/缺品');
 if(/(送錯餐|送錯單|餐點有誤|餐點錯|品項有誤|品項錯|口味錯|數量(錯|不對)|給錯|拿錯|送錯品|全辣|全不辣)/i.test(text))addStrong('錯餐/品項錯誤',14);
 if(/(飲料.*(灑|撒|漏|倒|破)|封裝不當|湯汁.*(灑|漏)|包裝.*(破|損)|擠壓.*(爛|變形)|紙袋.*(濕|爛))/i.test(text))addStrong('包裝/外觀',15);
 if(/(提早|提前|過早|太早).{0,10}(送達|送到|到了|抵達)/i.test(text)||/(預定|預約).{0,12}(結果|卻).{0,8}(提早|提前)/i.test(text))addStrong('過早送達',15);
 if(/(遲到|延遲|延誤|超時|晚到|等很久|等太久|送太久|超過.{0,8}(預定|預計|時間)|晚.{0,6}(分鐘|小時).{0,8}(送達|送到|到))/i.test(text))addStrong('遲到/配送時效',14);
 if(/(預估|預計|系統).{0,12}(時間|送達).{0,12}(實際|不符|差|延後|未更新)/i.test(text))addStrong('遲到/配送時效',8);
 if(/(外送地圖|地圖.*(怪|錯|特別)|APP.*(錯|問題|無法)|系統.*(錯|問題|未更新|沒更新)|進度.*(未更新|沒更新)|訂單.*(消失|取消))/i.test(text))addStrong('系統/訂購/優惠',13);
 if(/(外送員|客服|店員|人員).{0,16}(態度|沒禮貌|不耐煩|口氣|不處理|沒回|未回|沒通知|未通知)/i.test(text))addStrong('服務態度/處理',12);
 if(/(找不到地址|找不到位置|送錯地址|送錯地方|放錯地方|丟在.*門口|沒打電話|沒有打電話|不看備註)/i.test(text))addStrong('外送交付',13);
 if(/(冷掉|不熱|難吃|油耗味|沒氣|沒有氣|不脆|軟掉|乾柴|太乾|焦黑|異味|雞腥味|不入味|口感.*(差|不好)|美味程度不足)/i.test(text))addStrong('餐點品質',11);
 if(/(份量.*(少|不足)|縮水|少得離譜|太貴|價格.*(高|貴)|變小|雞塊.{0,4}(很小|太小)|餐點.{0,4}(很小|太小))/i.test(text))addStrong('價格/份量',12);
 // v8.9：以事件語意補強短句與常見自然語句，避免明確案件掉入『其他』。
 if(/(晚了|延後|一延再延|一直延|未按時|沒有按時|備餐.{0,4}(久|慢)|取餐.{0,4}(久|慢)|等外送|送餐.{0,6}(久|慢))/i.test(text))addStrong('遲到/配送時效',13);
 if(/(餐點遺漏|東西.{0,4}(不齊|沒齊)|少餐點|少餐|少東西|漏東西|沒.{0,4}(醬|餐具|吸管|手套)|沒有.{0,4}(醬|餐具|吸管|手套)|贈品.{0,6}(沒收到|未收到|沒給))/i.test(text))addStrong('漏餐/缺品',14);
 if(/(去冰.{0,10}(正常冰|有冰)|無糖.{0,10}(有糖|正常糖)|點.{0,12}(收到|來的|送來).{0,12}(不是|卻是|變成)|主餐.{0,8}(漢堡).{0,16}(紙包雞))/i.test(text))addStrong('錯餐/品項錯誤',15);
 if(/(偏乾|偏軟|不酥|不酥脆|酸腐味|腥味|很腥|皮.{0,4}(軟|不脆)|餐點.{0,6}不夠熱|炸雞.{0,6}(軟|乾))/i.test(text))addStrong('餐點品質',13);
 if(/(盒子.{0,6}(凹|壓|變形)|蛋塔.{0,8}(壓|擠)|雞汁.{0,6}(漏|流)|湯汁?.{0,6}(漏|流)|醬汁.{0,6}(漏|流))/i.test(text))addStrong('包裝/外觀',15);
 if(/((第三方|外送員).{0,18}(不知道送到哪|沒送到|未送到)|顯示.{0,8}送達.{0,12}(沒收到|未收到)|餐點.{0,8}(不見|消失))/i.test(text))addStrong('外送交付',15);
 // v8.10：依 2026-09 實際「其他/無法判斷」案例校準，僅補高明確度事件，不用廣泛單字硬猜。
 if(/(預定|預約|指定).{0,12}(六點半|[0-2]?\d[:：][0-5]\d).{0,14}(六點就到|提早|提前|早到)|預定六點半.{0,8}六點就到/i.test(text))addStrong('過早送達',18);
 if(/(外送逾時|外送超級慢|晚送到|比預計送達時間晚|超過預約.{0,8}(半小時|[0-9]+分鐘)|訂.{0,8}(快)?七點才來|等餐點等了.{0,8}(分鐘|小時)|實際送達.{0,12}(晚|才)|配送時間未依指定時間|外送時間不如預設|預定.{0,16}實際.{0,16}才到)/i.test(text))addStrong('遲到/配送時效',18);
 if(/(炸雞不夠好|炸雞覺得沒那麼好吃|放很久的炸雞|口味偏[咸鹹]|酥脆感較遜|穌脆感較遜|無肉汁|沒肉汁|油.{0,8}沒.{0,4}換|炸雞.{0,12}(黑|軟|不酥脆)|死鹹|乾巴巴)/i.test(text))addStrong('餐點品質',17);
 if(/(主餐變.{0,8}(紙包雞|漢堡)|一杯飲料.{0,12}一杯冰塊|少冰.{0,12}(正常|一樣多)|四盒.{0,12}(沒有做任何|沒有記號)|飲料.{0,8}(沒有記號|沒記號))/i.test(text))addStrong('錯餐/品項錯誤',18);
 if(/(薯條.{0,8}(沒看到|沒有|沒收到)|刀叉.{0,8}(手套)?.{0,12}(沒有|都沒有)|沒有紙巾|沒紙巾|800FREE.{0,16}(沒有收到|沒收到).{0,8}(蛋塔|蛋撻))/i.test(text))addStrong('漏餐/缺品',18);
 if(/(缺貨|找不到線上訂單.{0,12}(備註|註記)|無法.{0,8}(備註|註記))/i.test(text))addStrong('系統/訂購/優惠',14);
 if(/(外送員.{0,18}(不送上樓|不送到|要加錢|加200|沒備百鈔|沒零錢|沒有零錢|坐在機車上)|放在.{0,12}(路口|防撞柱)|不願.{0,8}(等|送))/i.test(text))addStrong('服務態度/處理',17);
 if(/(漢堡.{0,8}(異常迷你|太小|很小))/i.test(text))addStrong('價格/份量',16);
 let main='其他/無法判斷',confidence='低';
 // v8.6 以新版語意規則優先；舊 override 只在新版完全沒有辨識結果時補位，避免舊分類鎖死錯誤。
 if(tags.length){
   for(const k of tags){for(const w of (rules[k]||[])){if(text.includes('因為'+w)||text.includes('主要是'+w)||text.includes('最不能接受'+w)||text.startsWith(w))scores[k]=(scores[k]||0)+5}}
   for(const cue of ['結果','竟然','就算了','重點是','最不能接受']){let pos=text.lastIndexOf(cue);if(pos>=0){let tail=text.slice(pos);for(const k of tags)if(hasAny(tail,rules[k]||[]))scores[k]=(scores[k]||0)+3}}
   let ranked=Object.entries(scores).sort((a,b)=>b[1]-a[1]);main=ranked[0][0];confidence=strong.includes(main)||ranked.length===1||ranked[0][1]>=ranked[1][1]+4?'高':'中';
   if(ranked.length>1&&ranked[0][1]===ranked[1][1]&&!strong.length&&text.length<18){main='多重問題/主因不明';confidence='低'}
 } else if(override && override!=='其他/無法判斷'){main=override;confidence='中';if(rules[main])tags.push(main)}
 // 正向文字本身不應成為負面主因；只有正向詞且沒有具體問題時保留無法判斷。
 if(/(準時送達|送餐很快|外送快速|態度非常好|服務很好|很滿意)/i.test(text)&&tags.length===1&&['遲到/配送時效','服務態度/處理'].includes(main)){main='其他/無法判斷';confidence='低'}
 let items=[];if(tags.includes('漏餐/缺品')||tags.includes('錯餐/品項錯誤')||['漏餐/缺品','錯餐/品項錯誤'].includes(main))for(const [k,ks] of Object.entries(itemRules))if(hasAny(text,ks))items.push(k);if((tags.includes('漏餐/缺品')||tags.includes('錯餐/品項錯誤')||['漏餐/缺品','錯餐/品項錯誤'].includes(main))&&!items.length)items=['未說明品項'];
 return {main,dimension:dimensionOf(main),tags:tags.filter(t=>t!==main),items,confidence,positiveOnly:false};
}

function classifyPreservingKnown(row){
 const override=reviewOverrides[norm(row?.comment||'')];
 if(!override && row?.classificationReviewed===true && row.main){
   return {main:row.main,dimension:row.main==='正向意見'?'正向意見':dimensionOf(row.main),tags:Array.isArray(row.tags)?row.tags:[],items:Array.isArray(row.items)?row.items:[],confidence:'人工確認',positiveOnly:row.main==='正向意見'};
 }
 const fresh=reviewedClassify(row?.comment||'');
 if(fresh.positiveOnly)return fresh;
 const oldMain=norm(row?.main||row?.primary_issue||row?.issue||'');
 const unusable=new Set(['','其他/無法判斷','多重問題/主因不明','無評論','正向意見']);
 // 新規則能明確辨識時採新結果；新規則無法辨識時保留歷史已知分類，避免把既有正確分類洗成「其他」。
 if(!unusable.has(fresh.main))return fresh;
 if(oldMain && !unusable.has(oldMain)){
   const oldTags=Array.isArray(row?.tags)?row.tags.filter(Boolean):[];
   return {main:oldMain,dimension:dimensionOf(oldMain),tags:[...new Set([oldMain,...oldTags])],items:Array.isArray(row?.items)?row.items:[],confidence:'中',positiveOnly:false};
 }
 return fresh;
}
function stableDate(v){if(v instanceof Date&&!isNaN(v))return dateParts(v).date;let s=norm(v);return s.replace(/\.000Z$/,'').replace(/Z$/,'')}
function detectMonth(rows,dateIdx){for(const r of rows){let v=r[dateIdx];if(v instanceof Date&&!isNaN(v))return `${v.getFullYear()}-${String(v.getMonth()+1).padStart(2,'0')}`;if(typeof v==='number'&&window.XLSX){let d=XLSX.SSF.parse_date_code(v);if(d)return `${d.y}-${String(d.m).padStart(2,'0')}`;}let s=norm(v);let m=s.match(/(20\d{2})[\/\-.年](\d{1,2})/);if(m)return `${m[1]}-${m[2].padStart(2,'0')}`;}return prompt('無法從日期欄辨識月份，請輸入報告月份，例如 2026-09：','2026-09')||''}
const AUTH_KEY='kfc_ges_auth_v817',CACHE_DB='kfc_ges_cache_v840';
let authSession=null,versionMemo={};
function savedSession(){try{return JSON.parse(localStorage.getItem(AUTH_KEY)||'null')}catch(_){return null}}
function saveSession(x){authSession=x||null;if(x)localStorage.setItem(AUTH_KEY,JSON.stringify(x));else localStorage.removeItem(AUTH_KEY)}
async function authRequest(path,body){const res=await fetch(`${SUPABASE_URL}/auth/v1/${path}`,{method:'POST',headers:{apikey:SUPABASE_KEY,'Content-Type':'application/json'},body:JSON.stringify(body)});const txt=await res.text();let data={};try{data=txt?JSON.parse(txt):{}}catch(_){data={message:txt}}if(!res.ok)throw new Error(data.error_description||data.msg||data.message||`登入失敗 (${res.status})`);return data}
async function refreshSession(){if(!authSession?.refresh_token)throw new Error('登入已逾期');const x=await authRequest('token?grant_type=refresh_token',{refresh_token:authSession.refresh_token});saveSession(x);return x}
async function ensureAccessToken(){if(!authSession)authSession=savedSession();if(!authSession?.access_token)throw new Error('AUTH_REQUIRED');const exp=authSession.expires_at||0;if(exp&&Date.now()/1000>exp-60)await refreshSession();return authSession.access_token}
async function login(email,password){const x=await authRequest('token?grant_type=password',{email,password});saveSession(x);return x}
async function logout(){try{if(authSession?.access_token)await fetch(`${SUPABASE_URL}/auth/v1/logout`,{method:'POST',headers:{apikey:SUPABASE_KEY,Authorization:`Bearer ${authSession.access_token}`}})}catch(_){}saveSession(null);await cacheClear();location.reload()}
function cacheDb(){return new Promise((ok,no)=>{const q=indexedDB.open(CACHE_DB,1);q.onupgradeneeded=()=>q.result.createObjectStore('kv');q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)})}
async function cacheGet(k){try{const db=await cacheDb();return await new Promise((ok,no)=>{const t=db.transaction('kv','readonly').objectStore('kv').get(k);t.onsuccess=()=>ok(t.result);t.onerror=()=>no(t.error)})}catch(_){return null}}
async function cacheSet(k,v){try{const db=await cacheDb();await new Promise((ok,no)=>{const t=db.transaction('kv','readwrite').objectStore('kv').put(v,k);t.onsuccess=()=>ok();t.onerror=()=>no(t.error)})}catch(_){}}
async function cacheClear(){try{const db=await cacheDb();await new Promise((ok,no)=>{const t=db.transaction('kv','readwrite').objectStore('kv').clear();t.onsuccess=()=>ok();t.onerror=()=>no(t.error)})}catch(_){}}
async function api(path,options={}){
 const method=(options.method||'GET').toUpperCase();
 if(!['GET','HEAD'].includes(method)&&authSession?.user?.id!=='f75f1b3d-39d5-4f4b-b211-7f423ffa8357')throw new Error('只有 OP 帳號可修改雲端資料');
 const token=await ensureAccessToken();
 const headers={apikey:SUPABASE_KEY,Authorization:`Bearer ${token}`,'Content-Type':'application/json',...(options.headers||{})};
 const res=await fetch(`${SUPABASE_URL}/rest/v1/${path}`,{...options,headers});
 if(res.status===401){await refreshSession();return api(path,options)}
 if(!res.ok){let msg=await res.text();throw new Error(`Supabase ${res.status}: ${msg}`)}
 if(res.status===204)return null; const txt=await res.text(); return txt?JSON.parse(txt):null;
}
async function tableVersion(table){const now=Date.now(),m=versionMemo[table];if(m&&now-m.at<60000)return m.v;let rows=await api(`app_data_versions?select=version&table_name=eq.${encodeURIComponent(table)}&limit=1`);let v=Number(rows?.[0]?.version||0);versionMemo[table]={v,at:now};return v}
async function invalidateTableCache(table){delete versionMemo[table];await cacheSet(`dirty:${table}`,Date.now())}
async function cachedQuery(key,path,tables){const versions={};for(const t of tables)versions[t]=await tableVersion(t);const c=await cacheGet(`q:${key}`);if(c&&JSON.stringify(c.versions)===JSON.stringify(versions))return c.data;const data=await api(path)||[];await cacheSet(`q:${key}`,{versions,data});return data}

async function sha256(text){const buf=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text));return [...new Uint8Array(buf)].map(b=>b.toString(16).padStart(2,'0')).join('')}
async function loadCloud(preferredMonth='',force=false){
 try{
   if(force)await invalidateTableCache(GES_TABLE);
   let month=preferredMonth||state.month;
   // v8.13：月份清單每次開啟網站只讀一次；切頁/重繪不再重抓 Supabase。
   if(!state.monthsLoaded){
     document.querySelector('#dataStatus').textContent='正在讀取月份清單…';
     try{const ms=await api('dashboard_ges_months?select=report_month,row_count&order=report_month.desc');state.availableMonths=(ms||[]).map(x=>x.report_month)}
     catch(_){const latest=await api(`${GES_TABLE}?select=report_month&order=report_month.desc&limit=1`);state.availableMonths=(latest||[]).map(x=>x.report_month)}
     state.monthsLoaded=true;
   }
   if(!month)month=state.availableMonths?.[0]||'';
   // 同月份已在記憶體就直接使用，除非剛匯入資料要求 force refresh。
   if(month && (!state.months[month]||force)){
     document.querySelector('#dataStatus').textContent=`正在讀取 ${month}…`;
     const data=await fetchAllWhere(GES_TABLE,'id,report_month,payload',`report_month=eq.${encodeURIComponent(month)}`);
     const rows=[];
     for(const x of (data||[])){
       if(!x.payload)continue;
       const r=x.payload,c=classifyPreservingKnown(r);Object.assign(r,{main:c.main,dimension:c.dimension,tags:c.tags,items:c.items,confidence:c.confidence,positiveOnly:!!c.positiveOnly,date:stableDate(r.date)});applyMapping(r);rows.push(r);
     }
     const seen=new Set();
     state.months[month]={file:'Supabase',rows:rows.filter(r=>{const k=rowKey(r);if(seen.has(k))return false;seen.add(k);return r.score!==0&&r.score!==null&&r.score!==undefined}),version:APP_VERSION};
   }
   state.month=month;refreshMonthSelect();render();await loadAuxCloud(month,force);window.refreshDiagnosis?.();window.refreshCoverage?.();window.refreshMarketKpi?.();
 }catch(err){console.error(err);document.querySelector('#dataStatus').textContent='Supabase 連線失敗';alert('Supabase 讀取失敗。\n\n'+err.message)}
}
// 匯入共用去重：先核對雲端唯一鍵；若同時有其他人匯入，409 時再重新核對。
async function insertUniqueRows(tableName,items,source=''){
 let added=0,duplicateCount=0;
 const grouped=new Map();
 for(const item of items){
  const key=`${item.report_month}|${tableName==='complaint_records'?item.source_type:''}`;
  if(!grouped.has(key))grouped.set(key,[]);
  grouped.get(key).push(item);
 }
 for(const group of grouped.values()){
  const sample=group[0];
  const filter=`report_month=eq.${encodeURIComponent(sample.report_month)}`+(tableName==='complaint_records'?`&source_type=eq.${encodeURIComponent(sample.source_type)}`:'');
  const existing=new Set((await fetchAllWhere(tableName,'id,row_hash',filter)).map(r=>r.row_hash));
  const fresh=group.filter(r=>{if(existing.has(r.row_hash)){duplicateCount++;return false}existing.add(r.row_hash);return true});
  for(let i=0;i<fresh.length;i+=100){
   const part=fresh.slice(i,i+100);
   try{
    const inserted=await api(`${tableName}?select=row_hash`,{method:'POST',headers:{Prefer:'return=representation,resolution=ignore-duplicates'},body:JSON.stringify(part)})||[];
    added+=inserted.length;duplicateCount+=part.length-inserted.length;
   }catch(err){
    if(!/Supabase 409:|23505|duplicate key/i.test(err.message))throw err;
    // 若批次發生唯一鍵衝突，逐筆核對，避免一筆重複阻斷其他新資料。
    for(const row of part){
     const match=await api(`${tableName}?select=id&${filter}&row_hash=eq.${encodeURIComponent(row.row_hash)}&limit=1`);
     if(match?.length){duplicateCount++;continue}
     try{
      const inserted=await api(`${tableName}?select=row_hash`,{method:'POST',headers:{Prefer:'return=representation,resolution=ignore-duplicates'},body:JSON.stringify([row])})||[];
      added+=inserted.length;duplicateCount+=1-inserted.length;
     }catch(singleErr){
      if(!/Supabase 409:|23505|duplicate key/i.test(singleErr.message))throw singleErr;
      const recheck=await api(`${tableName}?select=id&${filter}&row_hash=eq.${encodeURIComponent(row.row_hash)}&limit=1`);
      if(recheck?.length)duplicateCount++;
      else throw singleErr; // 不是同一筆資料時，不可把真正的 DB 問題當重複略過。
     }
    }
   }
  }
 }
 await invalidateTableCache(tableName);
 return {added,duplicateCount};
}
async function saveRowsToCloud(month,file,rows){
 const batch=[],localSeen=new Set();let duplicateCount=0;
 for(const r of rows){const h=await sha256(rowKey(r));if(localSeen.has(h)){duplicateCount++;continue}localSeen.add(h);batch.push({report_month:month,row_hash:h,source_file:file,payload:{...r,month}})}
 const result=await insertUniqueRows(GES_TABLE,batch);
 return {added:result.added,duplicateCount:duplicateCount+result.duplicateCount};
}
function refreshMonthSelect(){const s=document.querySelector('#monthSelect');let ks=(state.availableMonths?.length?state.availableMonths:Object.keys(state.months)).slice().sort().reverse();if(state.month&&!ks.includes(state.month))ks.unshift(state.month);s.innerHTML=ks.length?ks.map(m=>`<option ${m===state.month?'selected':''}>${m}</option>`).join(''):'<option value="">尚未匯入月份</option>'}
async function repairPowerBIWorkbook(arrayBuffer){
 // Power BI 有些匯出檔把 worksheet dimension 寫成 A1，SheetJS 會因此只解析第一格。
 // 必須在 XLSX.read 之前直接修正 worksheet XML，讀完後再修已經太晚。
 if(!window.JSZip) return arrayBuffer;
 const zip=await JSZip.loadAsync(arrayBuffer);
 const names=Object.keys(zip.files).filter(n=>/^xl\/worksheets\/sheet\d+\.xml$/.test(n));
 let changed=false;
 for(const name of names){
   let xml=await zip.file(name).async('string');
   const refs=[...xml.matchAll(/<c\s+[^>]*r="([A-Z]+)(\d+)"/g)];
   if(!refs.length) continue;
   let maxRow=1,maxCol=1;
   for(const m of refs){
     maxRow=Math.max(maxRow,Number(m[2]));
     let col=0; for(const ch of m[1]) col=col*26+(ch.charCodeAt(0)-64);
     maxCol=Math.max(maxCol,col);
   }
   let colName=''; let n=maxCol; while(n){n--;colName=String.fromCharCode(65+(n%26))+colName;n=Math.floor(n/26)}
   const ref=`A1:${colName}${maxRow}`;
   if(/<dimension\s+ref="A1"\s*\/>/.test(xml)){xml=xml.replace(/<dimension\s+ref="A1"\s*\/>/,`<dimension ref="${ref}"/>`);changed=true}
   else if(/<dimension\s+ref="[^"]+"\s*\/>/.test(xml)){
     const old=(xml.match(/<dimension\s+ref="([^"]+)"/)||[])[1]||'';
     if(old!==ref){xml=xml.replace(/<dimension\s+ref="[^"]+"\s*\/>/,`<dimension ref="${ref}"/>`);changed=true}
   }
   zip.file(name,xml);
 }
 return changed ? await zip.generateAsync({type:'arraybuffer',compression:'DEFLATE'}) : arrayBuffer;
}
function rowKey(r){return [stableDate(r.date),norm(r.restaurant),r.score===null?'':String(r.score),norm(r.comment)].join('¦')}
async function importFile(file){const original=await file.arrayBuffer();const data=await repairPowerBIWorkbook(original);const wb=XLSX.read(data,{type:'array',cellDates:true});let best=null;for(const sn of wb.SheetNames){const ws=wb.Sheets[sn];let a=XLSX.utils.sheet_to_json(ws,{header:1,defval:'',raw:true});if(!a.length)continue;let hi=a.findIndex(r=>r.some(c=>norm(c).includes('OSAT')));if(hi<0)hi=0;let headers=a[hi].map(norm);let score=findCol(headers,['綜合評級（OSAT、Google、外送平台）','綜合評級','OSAT整體滿意度','整體滿意度']);let comment=findCol(headers,['OSAT整體滿意度評論','整體滿意度評論','OSAT評論']);let rest=findCol(headers,['餐廳_名稱','餐廳名稱','餐廳','Restaurant']);if(score>=0&&comment>=0&&rest>=0){best={a,hi,headers,score,comment,rest};break}}
 if(!best)throw new Error('找不到必要欄位：餐廳、OSAT分數、OSAT整體滿意度評論。');
 const {a,hi,headers,score,comment,rest}=best;const date=findCol(headers,['日期','填寫時間','Survey Date','Date']);const center=findCol(headers,['中心','外送中心']);const group=findCol(headers,['Group','group']);const code=findCol(headers,['餐廳代碼','餐廳編號','Restaurant Code']);let month=detectMonth(a.slice(hi+1),date);if(!month)return;
 let rows=a.slice(hi+1).filter(r=>norm(r[rest])||num(r[score])!==null).map((r,i)=>{let sc=num(r[score]);let txt=norm(r[comment]);let c=reviewedClassify(txt);return applyMapping({id:i+1,restaurant:norm(r[rest]),restaurant_code:code>=0?norm(r[code]):'',center:center>=0?norm(r[center]):'',group:group>=0?norm(r[group]):'',score:sc,comment:txt,isLow:sc!==null&&sc>=1&&sc<=3,hasComment:!!txt,main:c.main,dimension:c.dimension,tags:c.tags,items:c.items,confidence:c.confidence,positiveOnly:!!c.positiveOnly,date:date>=0?stableDate(r[date]):''})});
 // 同月份採逐筆去重：日期＋餐廳＋評分＋評論完全相同視為同一筆。
 const saved=await saveRowsToCloud(month,file.name,rows); const added=saved.added, duplicateCount=saved.duplicateCount;
 delete state.months[month];if(!state.availableMonths.includes(month))state.availableMonths.unshift(month);await loadCloud(month,true);
 const valid=rows.filter(r=>r.score!==null).length, lowN=rows.filter(r=>r.isLow).length, oneN=rows.filter(r=>r.score===1).length;
 const mapped=rows.filter(r=>r.center&&r.center!=='未對應').length, unmapped=rows.length-mapped;
 showImportCheck({read:rows.length,valid,low:lowN,one:oneN,mapped,unmapped,added,duplicateCount,file:file.name});
 toast(`成功解析 ${rows.length.toLocaleString()} 筆｜新增 ${added.toLocaleString()}｜重複排除 ${duplicateCount.toLocaleString()}`)}
function showImportCheck(x){const e=document.querySelector('#importCheck');if(!e)return;e.style.display='block';e.innerHTML=`<h3>匯入檢查｜${esc(x.file)}</h3><div class="kpi-grid">${kpi('成功解析',x.read.toLocaleString(),'Excel資料列')}${kpi('有效評分',x.valid.toLocaleString(),'應與問卷筆數一致')}${kpi('1～3分',x.low.toLocaleString(),'低分資料')}${kpi('1分',x.one.toLocaleString(),'嚴重低分')}${kpi('Mapping成功',x.mapped.toLocaleString(),`未對應 ${x.unmapped.toLocaleString()} 筆`)}${kpi('重複排除',x.duplicateCount.toLocaleString(),`新增 ${x.added.toLocaleString()} 筆`)}</div>`}
function gesDay(r){const v=stableDate(r.date||'');const m=String(v).match(/(\d{4})[-\/](\d{1,2})[-\/](\d{1,2})/);return m?`${m[1]}-${m[2].padStart(2,'0')}-${m[3].padStart(2,'0')}`:''}
function current(){
 if(state.gesDateMode!=='range')return state.months[state.month]?.rows||[];
 if(!state.gesDateStart||!state.gesDateEnd)return [];
 const months=monthsBetween(state.gesDateStart,state.gesDateEnd);
 return months.flatMap(m=>state.months[m]?.rows||[]).filter(r=>{const d=gesDay(r);return d&&d>=state.gesDateStart&&d<=state.gesDateEnd});
}
function monthsBetween(a,b){if(!/^\d{4}-\d{2}-\d{2}$/.test(a)||!/^\d{4}-\d{2}-\d{2}$/.test(b)||a>b)return [];const out=[];let [y,m]=a.slice(0,7).split('-').map(Number),last=b.slice(0,7);while(`${y}-${String(m).padStart(2,'0')}`<=last&&out.length<36){out.push(`${y}-${String(m).padStart(2,'0')}`);m++;if(m>12){y++;m=1}}return out}
async function ensureGesRange(){if(state.gesDateMode!=='range'||!state.gesDateStart||!state.gesDateEnd)return;const months=monthsBetween(state.gesDateStart,state.gesDateEnd);if(!months.length){alert('日期區間不正確，或超過 36 個月上限');return}state.gesRangeLoading=true;render();try{for(const m of months){if(state.months[m])continue;const data=await fetchAllWhere(GES_TABLE,'id,report_month,payload',`report_month=eq.${encodeURIComponent(m)}`);const seen=new Set(),rows=[];for(const x of data||[]){if(!x.payload)continue;const r=x.payload,c=classifyPreservingKnown(r);Object.assign(r,{main:c.main,dimension:c.dimension,tags:c.tags,items:c.items,confidence:c.confidence,positiveOnly:!!c.positiveOnly,date:stableDate(r.date)});applyMapping(r);const k=rowKey(r);if(!seen.has(k)&&r.score!==0&&r.score!==null&&r.score!==undefined){seen.add(k);rows.push(r)}}state.months[m]={file:'Supabase',rows,version:APP_VERSION}}}catch(e){alert('讀取跨月資料失敗：'+e.message)}finally{state.gesRangeLoading=false;render()}}
function syncGesDateInputs(){const a=document.querySelector('#gesDateStart'),b=document.querySelector('#gesDateEnd'),mode=document.querySelector('#gesDateMode'),controls=document.querySelector('#gesDateControls'),reset=document.querySelector('#gesDateReset');if(!a||!b)return;if(mode)mode.value=state.gesDateMode;if(controls)controls.hidden=state.gesDateMode!=='range';if(reset)reset.hidden=state.gesDateMode!=='range';a.value=state.gesDateStart;b.value=state.gesDateEnd}
function low(){return current().filter(r=>r.isLow)}function comments(){return low().filter(r=>r.hasComment&&!r.positiveOnly)}
function centerFiltered(rows){return state.globalCenter?rows.filter(r=>(r.center||'未對應')===state.globalCenter):rows}
function availableCenters(){return [...new Set(current().map(r=>r.center||'未對應'))].filter(Boolean).sort()}
function syncGlobalCenterFilters(){const opts='<option value="">全市場</option>'+availableCenters().map(c=>`<option value="${esc(c)}">${esc(c)}</option>`).join('');document.querySelectorAll('.global-center-filter').forEach(s=>{s.innerHTML=opts;s.value=state.globalCenter;s.onchange=e=>{state.globalCenter=e.target.value;render();}})}
function pct(a,b){return b?100*a/b:0}function fmtp(v){return `${v.toFixed(1)}%`}function esc(s){return norm(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]))}
function groupBy(arr,key){let m={};for(const r of arr){let k=typeof key==='function'?key(r):r[key];(m[k||'未對應']??=[]).push(r)}return m}
function kpi(label,value,note=''){return `<div class="kpi"><div class="label">${label}</div><div class="value">${value}</div><div class="note">${note}</div></div>`}
function render(){syncGesDateInputs();syncGlobalCenterFilters();const all=current(),selected=centerFiltered(all),lo=selected.filter(r=>r.isLow),co=selected.filter(r=>r.isLow&&r.hasComment&&!r.positiveOnly);document.querySelector('#dataStatus').textContent=state.gesRangeLoading?'正在讀取跨月資料…':(state.gesDateMode==='range'?`${state.gesDateStart||'請選開始日期'}～${state.gesDateEnd||'請選結束日期'}｜${selected.length.toLocaleString()} 筆`:(all.length?`${state.month}｜${selected.length.toLocaleString()} 筆`:'尚未匯入資料'));const valid=selected.filter(r=>r.score!==null).length;const dc=Object.fromEntries(DIMENSION_ORDER.map(d=>[d,co.filter(r=>(r.dimension||dimensionOf(r.main))===d).length]));document.querySelector('#kpis').innerHTML=[kpi('有效問卷',valid.toLocaleString(),state.globalCenter||'當月匯入'),kpi('1～3分',lo.length.toLocaleString(),`低分率 ${fmtp(pct(lo.length,valid))}`),kpi('速度為主因',dc['速度'].toLocaleString(),fmtp(pct(dc['速度'],co.length))),kpi('品質為主因',dc['品質'].toLocaleString(),fmtp(pct(dc['品質'],co.length))),kpi('正確性為主因',dc['正確性'].toLocaleString(),fmtp(pct(dc['正確性'],co.length))),kpi('1分件數',lo.filter(r=>r.score===1).length.toLocaleString(),'嚴重低分')].join('');renderIssues(comments());renderCenters(all);renderRestaurants(all);renderMissing(comments());renderComments();renderTrend();renderFinding(selected,co);renderGesTime();renderComplaints();renderReview();if(typeof detailAdmin==='function')detailAdmin()}
function renderIssues(co){let marketCnt=Object.fromEntries(DIMENSION_ORDER.map(d=>[d,0]));for(const r of centerFiltered(co))marketCnt[r.dimension||dimensionOf(r.main)]++;let marketData=DIMENSION_ORDER.map(d=>[d,marketCnt[d]]).filter(x=>x[1]);if(state.chart)state.chart.destroy();state.chart=new Chart(document.querySelector('#issueChart'),{type:'bar',data:{labels:marketData.map(x=>x[0]),datasets:[{label:'主因筆數',data:marketData.map(x=>x[1])}]},options:{responsive:true,plugins:{legend:{display:false},tooltip:{callbacks:{label:ctx=>`主因 ${ctx.parsed.y} 筆（${fmtp(pct(ctx.parsed.y,centerFiltered(co).length))}）`}}},scales:{y:{beginAtZero:true,ticks:{precision:0}}}}});let fco=centerFiltered(co).filter(r=>(!state.gesIssueDimension||(r.dimension||dimensionOf(r.main))===state.gesIssueDimension)&&(!state.gesIssueDetail||r.main===state.gesIssueDetail)),dimCnt=Object.fromEntries(DIMENSION_ORDER.map(d=>[d,0]));for(const r of fco)dimCnt[r.dimension||dimensionOf(r.main)]++;let dimData=DIMENSION_ORDER.map(d=>[d,dimCnt[d]]).filter(x=>x[1]);let cnt={};for(const k of ISSUE_ORDER)cnt[k]=0;for(const r of fco)cnt[r.main]=(cnt[r.main]||0)+1;let detail=Object.entries(cnt).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]);const byDay={},byHour={};for(const r of fco){const raw=String(r.date||'').trim(),day=raw.match(/\d{4}[-/]\d{1,2}[-/]\d{1,2}/)?.[0]?.replace(/\//g,'-');if(day)byDay[day]=(byDay[day]||0)+1;const time=String(r.time||r.created_at||r.createdAt||'').match(/(?:T|\s)(\d{1,2}):\d{2}/)||raw.match(/(?:T|\s)(\d{1,2}):\d{2}/);if(time){const h=String(Number(time[1])).padStart(2,'0')+':00–'+String((Number(time[1])+1)%24).padStart(2,'0')+':00';byHour[h]=(byHour[h]||0)+1}}const sortedDays=Object.entries(byDay).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])),sortedHours=Object.entries(byHour).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]));document.querySelector('#issueTable').innerHTML=`<div class="card" style="margin-bottom:12px"><b>符合篩選：${fco.length} 筆有文字低分評論</b><p style="margin:6px 0 0;color:#667085;font-size:13px">先看問題歸類、問卷日期，再往下檢視個別評論。</p></div><div class="grid2"><div class="card"><h3>${state.globalCenter||'全市場'}－外送核心構面</h3>${table(['構面','主因筆數','占有文字低分'],dimData.map(([d,v])=>[d,v,fmtp(pct(v,fco.length))]))}</div><div class="card"><h3>細項原因</h3>${table(['構面','主要不滿','主因筆數','占有文字低分','有提及筆數'],detail.map(([k,v])=>[dimensionOf(k),k,v,fmtp(pct(v,fco.length)),fco.filter(r=>r.tags.includes(k)).length]))}</div></div><div class="grid2" style="margin-top:12px"><div class="card"><h3>問卷日期統計</h3>${table(['日期','筆數','占比'],sortedDays.map(([d,v])=>[d,v,fmtp(pct(v,fco.length))]))}${!sortedDays.length?'<p class="empty">來源資料未提供可辨識日期</p>':''}</div></div><div class="card" style="margin-top:12px"><h3>問題明細</h3><div class="scroll">${table(['日期','中心','餐廳','主要問題','評論內容'],fco.map(r=>[r.date||'—',r.center||'未對應',r.restaurant||'—',r.main,r.comment||r.text||'—']))}</div></div>`}

function centerStats(all){return Object.entries(groupBy(all,'center')).map(([c,rs])=>{let valid=rs.filter(r=>r.score!==null),lo=valid.filter(r=>r.isLow),co=lo.filter(r=>r.hasComment),main=topMain(co);return{c,survey:valid.length,low:lo.length,rate:pct(lo.length,valid.length),share:0,main,dimension:dimensionOf(main)}}).map(x=>({...x,share:pct(x.low,all.filter(r=>r.isLow).length)})).sort((a,b)=>b.low-a.low)}
function renderCenters(all){let s=centerStats(all);if(state.globalCenter)s=s.filter(x=>x.c===state.globalCenter);let rows=s.map(x=>[x.c,x.survey,x.low,fmtp(x.rate),fmtp(x.share),x.dimension,x.main]);document.querySelector('#centerTable').innerHTML=table(['中心','問卷數','1～3分','低分率','占市場低分','主要構面','主要問題'],rows);document.querySelector('#centerDetail').innerHTML=`<div class="card">${table(['中心','問卷數','低分件數','低分率','市場低分貢獻','主要構面','主要問題'],rows)}</div>`}
function topMain(co){let m={};for(const r of co)m[r.main]=(m[r.main]||0)+1;return Object.entries(m).sort((a,b)=>b[1]-a[1])[0]?.[0]||'-'}
function restaurantStats(all){return Object.entries(groupBy(all,'restaurant')).map(([name,rs])=>{let valid=rs.filter(r=>r.score!==null),lo=valid.filter(r=>r.isLow),co=lo.filter(r=>r.hasComment&&!r.positiveOnly);let dim={速度:0,品質:0,正確性:0,外送異常:0,其他:0};for(const r of co){let d=r.dimension||dimensionOf(r.main);if(d==='速度')dim.速度++;else if(d==='品質')dim.品質++;else if(d==='正確性')dim.正確性++;else if(d==='外送異常')dim.外送異常++;else dim.其他++;}let main=topMain(co);return{name,center:rs.find(r=>r.center)?.center||'未對應',group:rs.find(r=>r.group)?.group||'',survey:valid.length,low:lo.length,problem:co.length,rate:pct(lo.length,valid.length),one:lo.filter(r=>r.score===1).length,speed:dim.速度,quality:dim.品質,accuracy:dim.正確性,delivery:dim.外送異常,other:dim.其他,main,dimension:dimensionOf(main)}}).filter(x=>x.low).sort((a,b)=>(b.low-a.low)||(b.rate-a.rate))}
function renderRestaurants(all){let rs=restaurantStats(centerFiltered(all));if(state.restaurantRank==='rate')rs.sort((a,b)=>(b.rate-a.rate)||(b.low-a.low));else if(state.restaurantRank==='one')rs.sort((a,b)=>(b.one-a.one)||(b.low-a.low));else if(state.restaurantRank==='missing'){const miss=comments().filter(r=>(r.main==='漏餐/缺品'||r.tags.includes('漏餐/缺品'))&&( !state.globalCenter||r.center===state.globalCenter));const mc={};miss.forEach(r=>mc[r.restaurant]=(mc[r.restaurant]||0)+1);rs.sort((a,b)=>(mc[b.name]||0)-(mc[a.name]||0)||(b.low-a.low));}else rs.sort((a,b)=>(b.low-a.low)||(b.rate-a.rate));document.querySelector('#restaurantTable').innerHTML=`<div class="card"><div class="scroll">${table(['排名','中心','Group','餐廳','問卷數','低分件數','問題件數','低分率','1分','速度','品質','正確性','外送異常','其他','主要問題'],rs.map((x,i)=>[i+1,x.center,x.group,x.name,x.survey,x.low,x.problem,fmtp(x.rate),x.one,x.speed,x.quality,x.accuracy,x.delivery,x.other,x.main]))}</div></div>`}
function renderMissing(co){
 const all=current();
 let miss=co.filter(r=>r.main==='漏餐/缺品'||r.tags.includes('漏餐/缺品'));
 if(state.globalCenter)miss=miss.filter(r=>(r.center||'未對應')===state.globalCenter);
 let base=centerFiltered(all);
 let items={};for(const r of miss)for(const i of (r.items||[]))items[i]=(items[i]||0)+1;
 let grouped=Object.entries(groupBy(miss,'restaurant')).map(([name,v])=>{
   const sample=base.filter(r=>r.restaurant===name&&r.score!==null).length;
   const count=v.length,rate=pct(count,sample);
   const itemCount={};for(const r of v)for(const i of (r.items||[]))itemCount[i]=(itemCount[i]||0)+1;
   const topItems=Object.entries(itemCount).sort((a,b)=>b[1]-a[1]).slice(0,3).map(x=>x[0]).join('、')||'未說明品項';
   return {center:v[0]?.center||'未對應',group:v[0]?.group||'',name,count,sample,rate,topItems,comments:v.map(x=>x.comment)};
 });
 grouped.sort((a,b)=>state.missingRank==='rate'?(b.rate-a.rate)||(b.count-a.count):(b.count-a.count)||(b.rate-a.rate));
 const totalSurvey=base.filter(r=>r.score!==null).length;
 const restaurantCount=new Set(miss.map(r=>r.restaurant)).size;
 const topItem=Object.entries(items).sort((a,b)=>b[1]-a[1])[0]?.[0]||'-';
 const filterHtml=`<div class="filters"><select id="missingRank"><option value="count" ${state.missingRank==='count'?'selected':''}>依漏餐筆數排名</option><option value="rate" ${state.missingRank==='rate'?'selected':''}>依漏餐率排名</option></select></div>`;
 const kpis=`<div class="kpi-grid">${kpi('漏餐評論',miss.length.toLocaleString(),state.globalCenter||'全市場')}${kpi('涉及餐廳',restaurantCount.toLocaleString(),'有漏餐反映')}${kpi('最常漏品項',topItem,Object.entries(items).sort((a,b)=>b[1]-a[1])[0]?.[1]?`${Object.entries(items).sort((a,b)=>b[1]-a[1])[0][1]} 次提及`:'尚無資料')}${kpi('漏餐率',fmtp(pct(miss.length,totalSurvey)),'漏餐評論 ÷ 有效問卷')}</div>`;
 const rankRows=grouped.map((x,i)=>[i+1,x.center,x.group,x.name,x.count,x.sample,fmtp(x.rate),x.topItems]);
 const commentRows=grouped.flatMap(x=>x.comments.map(c=>[x.center,x.group,x.name,c]));
 document.querySelector('#missingContent').innerHTML=`${filterHtml}${kpis}<div class="grid2"><div class="card"><h3>漏餐品項排名</h3>${table(['排名','品項','提及次數'],Object.entries(items).sort((a,b)=>b[1]-a[1]).map((x,i)=>[i+1,x[0],x[1]]))}</div><div class="card"><h3>漏餐餐廳排名</h3><div class="scroll">${table(['排名','中心','Group','餐廳','漏餐筆數','有效問卷','漏餐率','主要漏品'],rankRows)}</div></div></div><div class="card" style="margin-top:16px"><h3>漏餐原始評論</h3><div class="scroll">${table(['中心','Group','餐廳','顧客評論'],commentRows)}</div></div>`;
 document.querySelector('#missingRank').onchange=e=>{state.missingRank=e.target.value;renderMissing(comments())};
}
function renderComments(){let co=centerFiltered(comments()),fi=document.querySelector('#filterIssue')?.value||'',ft=(document.querySelector('#filterText')?.value||'').trim();let issues=[...new Set(co.map(r=>r.main))].sort(),sel=document.querySelector('#filterIssue'),old=sel.value;sel.innerHTML='<option value="">全部主因</option>'+issues.map(x=>`<option>${esc(x)}</option>`).join('');sel.value=old;co=co.filter(r=>(!fi||r.main===fi)&&detailMatch('GES',r.comment,document.querySelector('#gesTag').value)&&(!ft||(r.restaurant+r.comment).includes(ft)));document.querySelector('#commentsTable').innerHTML=`<div class="card"><div class="scroll">${table(['中心','Group','餐廳','分數','主要構面','主要不滿','其他標籤','漏餐品項','獨立細項','顧客評論'],co.map(r=>[r.center||'未對應',r.group,r.restaurant,r.score,r.dimension||dimensionOf(r.main),r.main,r.tags.join('、'),r.items.join('、'),detailTags('GES',r.comment).join('、'),r.comment]))}</div></div>`}
function renderFinding(all,co){if(!all.length){document.querySelector('#finding').innerHTML='目前篩選沒有資料。';return}let dims=Object.fromEntries(DIMENSION_ORDER.map(d=>[d,co.filter(r=>(r.dimension||dimensionOf(r.main))===d).length]));let isCenter=!!state.globalCenter;let totalLow=all.filter(r=>r.isLow).length;let t=`<b>${state.month} ${esc(state.globalCenter||'市場')}方向</b><br>1～3分共 <b>${totalLow}</b> 筆，其中有文字評論 <b>${co.length}</b> 筆。<br><br>外送核心構面：<b>速度</b> ${dims['速度']}筆 (${fmtp(pct(dims['速度'],co.length))})、<b>品質</b> ${dims['品質']}筆 (${fmtp(pct(dims['品質'],co.length))})、<b>正確性</b> ${dims['正確性']}筆 (${fmtp(pct(dims['正確性'],co.length))})、<b>外送異常</b> ${dims['外送異常']}筆 (${fmtp(pct(dims['外送異常'],co.length))})。`;if(isCenter){let restaurants=restaurantStats(all).slice(0,2);if(restaurants.length)t+=`<br><br>低分件數較集中的餐廳為 ${restaurants.map(x=>`<b>${esc(x.name)}</b> ${x.low}筆`).join('、')}。`;}else{let centers=centerStats(all).filter(x=>x.c!=='未對應').slice(0,2);if(centers.length)t+=`<br><br>低分件數較集中的中心為 ${centers.map(x=>`<b>${esc(x.c)}</b> ${x.low}筆`).join('、')}。`;}t+=`<br><br><span class="empty">※ 各構面占比以所選範圍內有文字的低分評論為分母；主因代表顧客文字中的主要不滿；速度、品質、正確性為外送三大核心構面；傾倒／外漏／包裝破損獨立列為外送異常，不等同 DMS 可驗證的營運根因。</span>`;document.querySelector('#finding').innerHTML=t}

async function ensurePreviousMonthForTrend(){let ks=(state.availableMonths||[]).slice().sort(),idx=ks.indexOf(state.month);if(idx<=0)return;let prev=ks[idx-1];if(state.months[prev])return;try{let data=await fetchAllWhere(GES_TABLE,'id,report_month,payload',`report_month=eq.${encodeURIComponent(prev)}`),rows=[];for(const x of data||[]){if(!x.payload)continue;let r=x.payload,c=classifyPreservingKnown(r);Object.assign(r,{main:c.main,dimension:c.dimension,tags:c.tags,items:c.items,confidence:c.confidence,positiveOnly:!!c.positiveOnly,date:stableDate(r.date)});applyMapping(r);rows.push(r)}let seen=new Set();rows=rows.filter(r=>{let k=rowKey(r);if(seen.has(k))return false;seen.add(k);return r.score!==0&&r.score!==null&&r.score!==undefined});state.months[prev]={file:'Supabase',rows,version:APP_VERSION}}catch(e){console.warn('上月改善追蹤資料讀取失敗',e)}}
function renderTrend(){let ks=Object.keys(state.months).sort(),idx=ks.indexOf(state.month);if(idx<=0){document.querySelector('#trendContent').innerHTML='至少匯入兩個月份後，即可比較改善、持續異常與惡化餐廳。';return}let prev=ks[idx-1],curStats=restaurantStats(state.months[state.month].rows),preStats=restaurantStats(state.months[prev].rows),pm=Object.fromEntries(preStats.map(x=>[x.name,x]));let out=curStats.filter(x=>pm[x.name]&&(!state.globalCenter||x.center===state.globalCenter)).map(x=>{let p=pm[x.name],d=x.rate-p.rate;let st=d<=-3?'改善':d>=3?'惡化':'持續關注';return[x.center,x.name,fmtp(p.rate),fmtp(x.rate),`${d>=0?'+':''}${d.toFixed(1)} pp`,st,x.main]}).sort((a,b)=>parseFloat(b[4])-parseFloat(a[4]));document.querySelector('#trendContent').innerHTML=`<h3>${prev} → ${state.month}</h3>${table(['中心','餐廳','上月低分率','本月低分率','變化','狀態','本月主要問題'],out)}`}
function table(headers,rows){return `<table><thead><tr>${headers.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.length?rows.map(r=>`<tr>${r.map((c,i)=>`<td>${esc(c)}</td>`).join('')}</tr>`).join(''):`<tr><td colspan="${headers.length}" class="empty">目前沒有資料</td></tr>`}</tbody></table>`}
function exportAnalysis(){let rs=restaurantStats(current()),co=comments();let wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(rs),'餐廳分析');XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(co.map(r=>({中心:r.center,Group:r.group,餐廳:r.restaurant,分數:r.score,主要構面:r.dimension||dimensionOf(r.main),主要不滿:r.main,問題標籤:r.tags.join('、'),漏餐品項:r.items.join('、'),評論:r.comment}))),'評論明細');XLSX.writeFile(wb,`GES分析_${state.month||'未指定'}.xlsx`)}
// AI 管理報告資料包：僅匯出，不呼叫任何 AI 服務；保留完整問卷及原始分類資訊。
async function exportAiManagementData(){
 const btn=document.querySelector('#exportAiReportBtn');const month=state.month;
 if(!month){alert('請先選擇報告月份');return}
 const old=btn.textContent;btn.disabled=true;btn.textContent='正在整理報告資料…';
 try{
  const allMonths=(state.availableMonths||[]).slice().sort();
  const idx=allMonths.indexOf(month);const prev=idx>0?allMonths[idx-1]:'';
  async function getGes(m){
   if(!m)return [];
   if(state.months[m]?.rows)return state.months[m].rows;
   const cloud=await fetchAllWhere(GES_TABLE,'id,report_month,payload',`report_month=eq.${encodeURIComponent(m)}`);
   const seen=new Set(),out=[];
   for(const item of cloud){if(!item.payload)continue;const r={...item.payload};const c=classifyPreservingKnown(r);Object.assign(r,{main:c.main,dimension:c.dimension,tags:c.tags,items:c.items,confidence:c.confidence,positiveOnly:!!c.positiveOnly,date:stableDate(r.date)});applyMapping(r);const k=rowKey(r);if(!seen.has(k)&&r.score!==0&&r.score!=null){seen.add(k);out.push(r)}}
   return out;
  }
  const [thisGes,lastGes,complaints,tc]=await Promise.all([
   getGes(month),getGes(prev),fetchAllWhere('complaint_records','id,report_month,source_type,payload',`report_month=eq.${encodeURIComponent(month)}`),
   fetchAllWhere('delivery_tc_monthly','*',`report_month=eq.${encodeURIComponent(month)}`).catch(()=>[])
  ]);
  if(!thisGes.length)throw new Error('所選月份沒有可匯出的 GES 資料');
  const wb=XLSX.utils.book_new();
  const sheet=(name,rows)=>XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(rows.length?rows:[{'說明':'無資料'}]),name);
  const detailed=(rows,m)=>rows.map((r,i)=>{const day=gesDay(r);const time=norm(r.date||'');const d=day?new Date(day+'T12:00:00'):null;const weekday=d&&!isNaN(d)?['週日','週一','週二','週三','週四','週五','週六'][d.getDay()]:'';const match=time.match(/(?:\s|T)(\d{1,2}):(\d{2})/);const hour=match?Number(match[1]):null;const meal=hour===null?'時間未知':hour<11?'早餐':hour<14?'午餐':hour<17?'下午茶':hour<20?'晚餐':'宵夜';return {月份:m,序號:i+1,日期:day,星期:weekday,時間來源:'GES問卷日期（非訂單時間）',中心:r.center||'',Group:r.group||'',餐廳代碼:r.restaurant_code||'',餐廳:r.restaurant||'',評分:r.score,是否低分:r.isLow?'是':'否',是否有評論:r.hasComment?'是':'否',是否正向:r.positiveOnly?'是':'否',主要構面:r.dimension||dimensionOf(r.main),主要問題:r.main||'',其他標籤:Array.isArray(r.tags)?r.tags.join('、'):'',漏餐品項:Array.isArray(r.items)?r.items.join('、'):'',分類信心:r.confidence||'',原始顧客留言:r.comment||''}});
  const full=detailed(thisGes,month),previous=detailed(lastGes,prev);
  sheet('使用說明',[{項目:'報告月份',內容:month},{項目:'前期比較月份',內容:prev||'無'},{項目:'當月有效問卷',內容:full.length},{項目:'前期有效問卷',內容:previous.length},{項目:'統計口徑',內容:'低分=1至3分；問題分類以主要問題計數，每筆只計一次；完整問卷包含高分與無留言資料。'},{項目:'時間限制',內容:'GES日期為問卷日期，不代表實際訂單或配送發生時段。不進行時段分析。'},{項目:'TC限制',內容:'TC為中心月總量，不能推算餐期/星期客訴率；GES低分問卷率亦不可直接當成每千單客訴率。'},{項目:'080/4128',內容:'另外保留來源及原始payload；需依網站既有通路、抱怨條件進行篩選，不可直接把所有原始資料當有效客訴。'},{項目:'個資提醒',內容:'本資料包可能含原始顧客留言；分享前請確認是否有姓名、電話或地址。'}]);
  sheet('GES完整問卷',full);sheet('上期GES完整問卷',previous);
  sheet('低分評論',full.filter(x=>x.是否低分==='是'&&x.是否有評論==='是'));
  const summary=(rows)=>{const centers=['全市場',...SIX_CENTERS,'未對應'];return centers.map(center=>{const arr=center==='全市場'?rows:rows.filter(r=>r.中心===center);const lows=arr.filter(r=>r.是否低分==='是');return {中心:center,有效問卷:arr.length,低分問卷:lows.length,低分率:arr.length?lows.length/arr.length:null,一分問卷:arr.filter(r=>r.評分===1).length,低分有留言:lows.filter(r=>r.是否有評論==='是').length}})};
  sheet('六中心統計',summary(full));sheet('上期六中心統計',summary(previous));
  const countBy=(rows,fields)=>{const map=new Map();for(const r of rows){const key=fields.map(k=>r[k]||'未分類').join('\u0001');map.set(key,(map.get(key)||0)+1)}return [...map].map(([k,v])=>Object.fromEntries([...fields.map((f,i)=>[f,k.split('\u0001')[i]]),['件數',v]]))};
  const lows=full.filter(r=>r.是否低分==='是'&&r.是否有評論==='是'&&r.是否正向!=='是');
  sheet('問題分類統計',countBy(lows,['中心','主要構面','主要問題']));
  sheet('餐廳問題統計',countBy(lows,['中心','Group','餐廳','主要問題']));
  sheet('日期星期分布',countBy(lows,['中心','日期','星期']));
  sheet('080_4128原始資料',complaints.map(x=>({月份:x.report_month,來源:x.source_type,記錄ID:x.id,...(x.payload||{})})));
  sheet('中心TC',tc.map(x=>({...x})));
  XLSX.writeFile(wb,`GES_AI管理報告資料_${month}_含上期.xlsx`);
  toast(`報告資料已匯出：${full.length} 筆問卷`);
 }catch(e){console.error(e);alert('管理報告匯出失敗：'+e.message)}finally{btn.disabled=false;btn.textContent=old}
}
function toast(t){let e=document.querySelector('#toast');e.textContent=t;e.style.display='block';setTimeout(()=>e.style.display='none',2600)}

async function readWorkbook(file){
  const data=await file.arrayBuffer();
  const wb=XLSX.read(data,{type:'array',cellDates:true});
  let best=[];
  for(const sn of wb.SheetNames){
    const ws=wb.Sheets[sn];
    const rows=XLSX.utils.sheet_to_json(ws,{header:1,defval:'',raw:true});
    if(rows.length>best.length)best=rows;
    // 客訴/第三方報表可能在第一列前有報表標題；找到像資料表的工作表就優先使用。
    const hasHeader=rows.some(r=>{const h=r.map(norm);return findCol(h,['日期','進線時間','建立時間','發生時間','落單時間'])>=0 && (findCol(h,['顧客回饋內容','顧客意見','回饋內容','客訴內容','抱怨內容','內容'])>=0 || findCol(h,['訂購號碼','訂單編號'])>=0)});
    if(hasHeader)return rows;
  }
  if(!best.length)throw new Error('Excel 內沒有可讀取的資料');
  return best;
}
function dateParts(v){let d=v instanceof Date?v:null;if(!d&&typeof v==='number'&&window.XLSX){let x=XLSX.SSF.parse_date_code(v);if(x)d=new Date(x.y,x.m-1,x.d,x.H||0,x.M||0,x.S||0)}if(!d){let z=norm(v).replace(/年|月/g,'/').replace(/日/g,'');let q=new Date(z);if(!isNaN(q))d=q}if(!d)return {date:norm(v),day:'',hour:null,month:''};return {date:`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')} ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`,day:`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`,hour:d.getHours(),month:`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`}}
function mealPeriod(h){if(h===null||h===undefined)return '無時間';if(h<11)return '11:00前';if(h<14)return '午餐';if(h<17)return '下午';if(h<21)return '晚餐';return '消夜'}
function renderGesTime(){document.querySelector('#gesTimeAnalysis')?.remove()}
async function fetchAllWhere(table,select,filter=''){const v=await tableVersion(table),key=`all:${table}:${select}:${filter}`,c=await cacheGet(key);if(c&&c.version===v)return c.data;let out=[];const pageSize=1000;for(let from=0;;from+=pageSize){let qs=`${table}?select=${select}${filter?'&'+filter:''}&order=id.asc&offset=${from}&limit=${pageSize}`;let part=await api(qs)||[];out.push(...part);if(part.length<pageSize)break;}await cacheSet(key,{version:v,data:out});return out}
async function fetchAll(table,select){return fetchAllWhere(table,select,'')}
async function loadAuxCloud(month=state.month,force=false){
 try{
   if(force){await invalidateTableCache('complaint_records');await invalidateTableCache('third_party_orders')}
   if(!month){state.complaints=[];state.thirdParty=[];renderComplaints();return}
   // 同月份的 080/4128/第三方資料只讀一次，切頁不重抓。
   if(!force&&state.auxByMonth[month]){
     state.complaints=state.auxByMonth[month].complaints;
     state.thirdParty=state.auxByMonth[month].thirdParty;
     buildThirdPartyIndex();renderComplaints();renderReview();return;
   }
   const mf=`report_month=eq.${encodeURIComponent(month)}`;
   const [complaints,thirdParty]=await Promise.all([
     fetchAllWhere('complaint_records','id,report_month,source_type,payload',mf),
     fetchAllWhere('third_party_orders','id,report_month,payload',mf)
   ]);
   state.complaints=complaintRowsUnique(complaints);state.thirdParty=thirdParty;state.auxByMonth[month]={complaints:state.complaints,thirdParty};
   buildThirdPartyIndex();renderComplaints();renderReview();window.refreshCoverage?.();window.refreshDiagnosis?.();
 }catch(e){console.warn('080/4128/第三方資料讀取失敗',e)}
}
function buildThirdPartyIndex(){state.thirdPartyIndex=new Set();for(const x of state.thirdParty){let p=x.payload||{},day=dateParts(p.date).day,order=canonicalOrder(p.orderNo||'');if(day&&order)state.thirdPartyIndex.add(`${x.report_month}|${day}|${order}`)}}
function normalizeCenterName(v){let s=norm(v).replace(/\s/g,'');if(!s)return '';if(s.includes('外送共享中心'))return '新北';for(const c of ['台北','新北','桃園','台中','台南','高雄'])if(s.includes(c))return c;return ''}
function complaintCenterOf(r){
 const name=norm(r.restaurant).replace(/臺/g,'台');
 const mapped=RESTAURANT_MAPPING[name]?.center;
 if(mapped)return mapped;
 if(/外送.*中心/.test(name))return normalizeCenterName(name)||'未對應';
 return normalizeCenterName(r.center)||'未對應';
}
function isValid080(r){
 const region=norm(r.region||r['區域']).replace(/\s/g,'').replace(/臺/g,'台');
 const center=/^(?:(?:台北|新北|桃園|台中|台南|高雄))?外送(?:共享)?中心$/.test(region);
 const feedback=norm(r.feedbackType||r['建議種類']||r['建議總類']);
 const type=norm(r.complaintType||r['被抱怨型態']||r['被抱怨類型']);
 return r.source==='080'?center&&feedback==='抱怨':r.source==='4128'?center||type==='投訴外送人員':true;
}
function complaintClass(text){let t=norm(text);if(!t)return '缺少原始評論';let c=reviewedClassify(t);if(reviewOverrides[t])return c.main;return c.main==='其他/無法判斷'&&hasAny(t,['遲到','晚到','太慢','延遲'])?'遲到/配送時效':c.main}
function normalizeOrder(s){return norm(s).replace(/\s/g,'').toUpperCase()}
function restaurantCodeOf(r){let s=normalizeOrder(r.orderNo||'');let m=s.match(/^(\d{3})-/);return m?m[1]:''}
function canonicalOrder(s){s=normalizeOrder(s);if(!s)return '';let m=s.match(/^(?:[^-]+-)?(\d{3})(\d{4})$/);if(m)return `${m[1]}-${m[2]}`;m=s.match(/^(\d{3})-(\d{4})$/);if(m)return `${m[1]}-${m[2]}`;let digits=s.replace(/\D/g,'');if(digits.length>=7)return `${digits.slice(-7,-4)}-${digits.slice(-4)}`;return s}
function isThirdPartyMatched(r){if(r.source!=='4128')return false;let order=canonicalOrder(r.orderNo),day=dateParts(r.date).day;if(!order||!day)return false;return state.thirdPartyIndex?.has(`${r.month}|${day}|${order}`)||false}
function isThirdPartyComplaint(r){if(r.source!=='4128'||complaintClass(r.comment)!=='遲到/配送時效')return null;return isThirdPartyMatched(r)}
function isEffectiveThirdPartyComplaint(r){if(!isThirdPartyMatched(r))return false;const k=complaintClass(r.comment);return !['漏餐/缺品','錯餐/品項錯誤','價格/份量','系統/訂購/優惠'].includes(k)}
function findAnyCol(h,terms){return findCol(h,terms)}
function complaintIdentity(r){return JSON.stringify([norm(r.date),norm(r.restaurant),norm(r.orderNo),norm(r.comment)]);}
function complaintRowsUnique(rows){const m=new Map();for(const x of rows){const p=x.payload||{},k=JSON.stringify([x.report_month,x.source_type,complaintIdentity(p)]);const old=m.get(k);if(!old||(!old.payload?.feedbackType&&p.feedbackType))m.set(k,x);}return [...m.values()];}
async function saveGeneric(tableName,month,file,source,rows){
 const batch=[],localSeen=new Set();let duplicateCount=0;
 for(const r of rows){const h=await sha256(JSON.stringify(r));if(localSeen.has(h)){duplicateCount++;continue}localSeen.add(h);batch.push(tableName==='complaint_records'?{report_month:month,source_type:source,row_hash:h,source_file:file,payload:r}:{report_month:month,row_hash:h,source_file:file,payload:r})}
 const result=await insertUniqueRows(tableName,batch,source);
 return {read:rows.length,added:result.added,duplicateCount:duplicateCount+result.duplicateCount};
}
async function importComplaint(file,source){
 let a=await readWorkbook(file);
 // v8.11：報表上方可能有標題/空白列；逐列找真正 Header，不再假設第 1 列。
 let hi=a.findIndex(r=>{const hh=r.map(norm);return findCol(hh,['日期','進線時間','建立時間','發生時間'])>=0&&findCol(hh,['顧客回饋內容','顧客意見','回饋內容','客訴內容','抱怨內容','內容'])>=0&&findCol(hh,['餐廳','餐廳名稱'])>=0});
 if(hi<0)throw new Error('找不到客訴欄位：請確認檔案內有「日期、餐廳、顧客回饋內容」欄位');
 let h=a[hi].map(norm),date=findCol(h,['日期','進線時間','建立時間','發生時間']),comment=findCol(h,['顧客回饋內容','顧客意見','回饋內容','客訴內容','抱怨內容','內容']),restaurant=findCol(h,['餐廳','餐廳名稱']),region=findCol(h,['區域']),type=findCol(h,['被抱怨型態','被抱怨類型']),order=findCol(h,['訂單編號','訂單號碼']);
 // 080 新規則在讀取時套用：區域為外送中心 AND 建議種類=抱怨。
 // 舊格式才使用其他通路欄位作 fallback；絕不把「來源」誤當成通路。
 let feedback=findAnyCol(h,['建議種類','建議總類','意見類型','意見分類','案件類型','案件分類','回饋類型','反映類型','反應類型','類別']);
 let channel=source==='080'&&type>=0?type:findAnyCol(h,['消費型態','消費方式','訂購方式','訂購型態','訂餐方式','通路','服務類型','訂單類型']);
 let base=a.slice(hi+1).filter(r=>norm(r[comment])||norm(r[restaurant]));
 if(region<0||(source==='080'&&feedback<0)||(source==='4128'&&type<0))throw Error('缺少區域、建議種類或被抱怨型態欄位，停止匯入。');
 // Store all rows; eligibility is applied at read time, including historical data.
 let rows=base.map(r=>{let p=dateParts(r[date]);return{month:p.month,date:p.date,restaurant:restaurant>=0?norm(r[restaurant]):'',region:region>=0?norm(r[region]):'',center:'',complaintType:type>=0?norm(r[type]):'',orderNo:order>=0?norm(r[order]):'',restaurantCode:order>=0?(normalizeOrder(r[order]).match(/^(\d{3})-/)?.[1]||''):'',comment:comment>=0?norm(r[comment]):'',channel:channel>=0?norm(r[channel]):'',feedbackType:feedback>=0?norm(r[feedback]):''}});
 if(!rows.some(r=>r.comment))throw Error('所有評論皆空白，請檢查內容欄位');let month=rows.find(r=>r.month)?.month||prompt('請輸入月份，例如 2026-08','2026-08');if(!month)return;rows.forEach(r=>r.month=month);let result=await saveGeneric('complaint_records',month,file.name,source,rows);delete state.auxByMonth[month];await loadAuxCloud(month,true);try{await rebuildComplaintSummary(month);await loadComplaintTrendData(true)}catch(e){console.warn('客訴趨勢摘要更新失敗',e)}toast(`${source}：原始讀取 ${result.read} 筆｜新增 ${result.added} 筆｜重複排除 ${result.duplicateCount} 筆`)
}
async function importThird(file){let a=await readWorkbook(file);let hi=a.findIndex(r=>r.some(c=>['訂購號碼','third_party','餐廳(ID)'].some(k=>norm(c).includes(k))));if(hi<0)throw new Error('找不到第三方訂單欄位');let h=a[hi].map(norm),date=findCol(h,['落單時間','日期','訂單時間']),order=findCol(h,['訂購號碼','訂單編號']),party=findCol(h,['third_party','第三方']),restaurant=findCol(h,['餐廳(ID)','餐廳']);let rows=a.slice(hi+1).filter(r=>norm(r[order])).map(r=>{let p=dateParts(r[date]);return{month:p.month,date:p.date,orderNo:norm(r[order]),thirdParty:party>=0?norm(r[party]):'第三方',restaurant:restaurant>=0?norm(r[restaurant]):''}});let month=rows.find(r=>r.month)?.month||prompt('請輸入月份，例如 2026-08','2026-08');if(!month)return;rows.forEach(r=>r.month=month);let result=await saveGeneric('third_party_orders',month,file.name,'',rows);delete state.auxByMonth[month];await loadAuxCloud(month,true);toast(`第三方訂單：讀取 ${result.read} 筆｜新增 ${result.added} 筆｜重複排除 ${result.duplicateCount} 筆`)}
// 4128 訂單前三碼對照 TWI/TWB 尾三碼；000/001 使用客訴原始餐廳。
// 如有同碼對應多店，不猜測，改讀客訴原始餐廳。
const COMPLAINT_4128_CODES=window.COMPLAINT_4128_CODE_MAPPING||{};
const COMPLAINT_CODE_INDEX=(()=>{
 const index={};
 for(const [name,meta] of Object.entries(RESTAURANT_MAPPING)){
  const full=String(meta?.code||'').toUpperCase();
  const match=full.match(/^TW[IB](\d{3})$/);
  if(!match)continue;
  const code=match[1];
  if(!index[code])index[code]=[];
  if(!index[code].some(x=>x.name===name))index[code].push({name,center:meta.center});
 }
 return index;
})();
function complaintRestaurantInfo(r){
 const code=restaurantCodeOf(r)||norm(r.restaurantCode)||'';
 const raw=norm(r.restaurant);
 const invalidRaw=!raw||/^(\d+|無代碼|未對應|未對應餐廳|訂餐中心|客服中心|CSC)$/i.test(raw)||/外送(共享)?中心/.test(raw);
 let name='',mappedCenter='',matchedBy='待對照';
 if(code&&code!=='000'&&code!=='001'){
  const override=COMPLAINT_4128_CODES[code];
  if(override){
   name=typeof override==='string'?norm(override):norm(override.name||override.restaurant);
   mappedCenter=typeof override==='object'?norm(override.center):'';
  }else if(COMPLAINT_CODE_INDEX[code]?.length===1){
   name=COMPLAINT_CODE_INDEX[code][0].name;
   mappedCenter=COMPLAINT_CODE_INDEX[code][0].center;
  }
  if(name)matchedBy='訂單前三碼';
 }
 if(!name&&!invalidRaw){name=raw;matchedBy='客訴所屬餐廳'}
 const mapping=RESTAURANT_MAPPING[name];
 const center=complaintCenterOf(r);
 return {name:name||'未對應餐廳',code:code||'無代碼',center,
  key:name?`name:${name}`:`unmatched:${code||'none'}`,matchedBy,matched:!!name};
}
function complaintRestaurantName(r){return complaintRestaurantInfo(r).name}
function complaintRankStats(records){
 const groups=groupBy(records,r=>complaintRestaurantInfo(r).key);
 return Object.entries(groups).map(([key,rs])=>{
  const info=complaintRestaurantInfo(rs[0]);const codes=[...new Set(rs.map(r=>complaintRestaurantInfo(r).code).filter(c=>c!=='無代碼'))];
  const days=groupBy(rs,r=>dateParts(r.date).day);
  const topDay=Object.entries(days).filter(x=>x[0]).sort((a,b)=>b[1].length-a[1].length)[0];
  return {key,code:codes.join('、')||'無代碼',name:info.name,center:info.center,count:rs.length,
   days:Object.keys(days).filter(Boolean).length,topDay:topDay?.[0]||'-',topDayN:topDay?.[1].length||0,
   third:rs.filter(r=>isThirdPartyComplaint(r)===true).length,rows:rs};
 }).sort((a,b)=>b.count-a.count)
}
function lateCodeStats(late){return complaintRankStats(late)}

const COMPLAINT_SUMMARY_TABLE='complaint_monthly_summary';
const DELIVERY_TC_TABLE='delivery_tc_monthly';
const SIX_CENTERS=['台北','新北','桃園','台中','台南','高雄'];
function complaintIssueGroup(main){const d=dimensionOf(main);return ['速度','品質','正確性','外送異常','服務/處理','系統/訂購','價格/份量'].includes(d)?d:'其他'}
async function rebuildComplaintSummary(month=state.month){
  if(!month)return;
  let raw=complaintRowsUnique(state.auxByMonth[month]?.complaints||state.complaints||[]).filter(x=>x.report_month===month).map(x=>({...x.payload,comment:complaintText(x.payload),source:x.source_type,month:x.report_month})).filter(isValid080);
  const counts=new Map();
  for(const r of raw){const center=r.source==='4128'?complaintRestaurantInfo(r).center:complaintCenterOf(r);if(!SIX_CENTERS.includes(center)){console.warn('客訴中心未對應');continue;}const issue=complaintIssueGroup(complaintClass(r.comment));const key=[month,center,r.source,issue].join('|');counts.set(key,(counts.get(key)||0)+1)}
  const rows=[...counts].map(([key,count])=>{const [report_month,center,source_type,issue_group]=key.split('|');return{report_month,center,source_type,issue_group,complaint_count:count,updated_at:new Date().toISOString()}});
  // 先清掉該月摘要再重建；只處理小型摘要，不重讀原始明細。
  await api(`${COMPLAINT_SUMMARY_TABLE}?report_month=eq.${encodeURIComponent(month)}`,{method:'DELETE',headers:{Prefer:'return=minimal'}});
  if(rows.length)await api(`${COMPLAINT_SUMMARY_TABLE}?on_conflict=report_month,center,source_type,issue_group`,{method:'POST',headers:{Prefer:'resolution=merge-duplicates,return=minimal'},body:JSON.stringify(rows)});
  state.complaintSummary=null;
}
async function loadComplaintTrendData(force=false){
  if(!force&&state.complaintSummary&&state.tcRows)return;
  if(force){await invalidateTableCache(COMPLAINT_SUMMARY_TABLE);await invalidateTableCache(DELIVERY_TC_TABLE)}
  const [sum,tc]=await Promise.all([
    cachedQuery('complaint-summary',`${COMPLAINT_SUMMARY_TABLE}?select=report_month,center,source_type,issue_group,complaint_count&order=report_month.asc`,[COMPLAINT_SUMMARY_TABLE]),
    cachedQuery('delivery-tc',`${DELIVERY_TC_TABLE}?select=report_month,center,delivery_tc&order=report_month.asc`,[DELIVERY_TC_TABLE])
  ]);
  state.complaintSummary=sum||[];state.tcRows=tc||[];
}
function trendSourceMatch(r){return state.complaintSource==='all'||r.source_type===state.complaintSource}
function trendIssueMatch(r){return state.trendIssue==='all'||r.issue_group===state.trendIssue}
function trendCenterMatch(r){return !state.complaintCenter||r.center===state.complaintCenter}
function aggregateComplaintTrend(){
  const sum=(state.complaintSummary||[]).filter(r=>trendSourceMatch(r)&&trendIssueMatch(r)&&trendCenterMatch(r));
  const months=[...new Set(sum.map(r=>r.report_month))].sort();
  return months.map(month=>{
    const count=sum.filter(r=>r.report_month===month).reduce((a,r)=>a+Number(r.complaint_count||0),0);
    const tc=(state.tcRows||[]).filter(r=>r.report_month===month&&(!state.complaintCenter||r.center===state.complaintCenter)).reduce((a,r)=>a+Number(r.delivery_tc||0),0);
    return{month,count,tc,rate:tc?count/tc*10000:null};
  });
}
function complaintCountFor(month,center,source='all',issue='all'){
  return (state.complaintSummary||[]).filter(r=>r.report_month===month&&(!center||r.center===center)&&(source==='all'||r.source_type===source)&&(issue==='all'||r.issue_group===issue)).reduce((a,r)=>a+Number(r.complaint_count||0),0);
}
function tcFor(month,center=''){
  return (state.tcRows||[]).filter(r=>r.report_month===month&&(!center||r.center===center)).reduce((a,r)=>a+Number(r.delivery_tc||0),0);
}
function centerRateRows(month){
  if(!month)return[];
  const prev=[...new Set((state.complaintSummary||[]).map(r=>r.report_month).concat((state.tcRows||[]).map(r=>r.report_month)))].filter(m=>m<month).sort().at(-1)||'';
  return SIX_CENTERS.map(center=>{
    const tc=tcFor(month,center),n080=complaintCountFor(month,center,'080','all'),n4128=complaintCountFor(month,center,'4128','all'),total=n080+n4128;
    const r080=tc?n080/tc*10000:null,r4128=tc?n4128/tc*10000:null,rate=tc?total/tc*10000:null;
    const ptc=prev?tcFor(prev,center):0,ptotal=prev?complaintCountFor(prev,center,'all','all'):0,prevRate=ptc?ptotal/ptc*10000:null;
    const change=(rate!=null&&prevRate!=null)?rate-prevRate:null;
    return{center,tc,n080,n4128,total,r080,r4128,rate,prev,prevRate,change};
  });
}
function centerComparisonData(source='all'){
  const months=[...new Set((state.complaintSummary||[]).map(r=>r.report_month).concat((state.tcRows||[]).map(r=>r.report_month)))].sort();
  return months.map(month=>{
    const row={month};
    for(const center of SIX_CENTERS){
      const tc=tcFor(month,center),count=complaintCountFor(month,center,source,state.trendIssue);
      row[center]=tc?count/tc*10000:null;
    }
    return row;
  });
}
function centerCompareLabel(source){return source==='080'?'080萬單抱怨率':source==='4128'?'4128萬單抱怨率':'080＋4128合計萬單抱怨率'}
function renderCenterComparison(){
  const wrap=document.querySelector('#centerCompareWrap');if(!wrap)return;
  const source=state.centerCompareSource||'all',data=centerComparisonData(source),label=centerCompareLabel(source);
  wrap.innerHTML=`<div class="filters page-filters"><label>六中心比較指標 <select id="centerCompareSource"><option value="080">080萬單率</option><option value="4128">4128萬單率</option><option value="all">080＋4128合計萬單率</option></select></label></div><div style="height:360px"><canvas id="centerCompareChart"></canvas></div><div style="margin-top:12px">${table(['月份',...SIX_CENTERS],data.map(r=>[r.month,...SIX_CENTERS.map(c=>r[c]==null?'—':r[c].toFixed(2))]))}</div>`;
  document.querySelector('#centerCompareSource').value=source;
  document.querySelector('#centerCompareSource').onchange=e=>{state.centerCompareSource=e.target.value;renderCenterComparison()};
  if(state.centerCompareChart)state.centerCompareChart.destroy();
  const cv=document.querySelector('#centerCompareChart');
  if(cv&&data.length){state.centerCompareChart=new Chart(cv,{type:'line',data:{labels:data.map(x=>x.month),datasets:SIX_CENTERS.map(center=>({label:center,data:data.map(x=>x[center]),tension:.25,spanGaps:true}))},options:{responsive:true,maintainAspectRatio:false,interaction:{mode:'index',intersect:false},plugins:{legend:{display:true}},scales:{y:{beginAtZero:true,title:{display:true,text:'每萬單抱怨件數'}}}}})}
}
// 六中心月報：百分比與既有「萬單抱怨率」為不同指標。
function complaintMonthlyReport(month){
  const tcRows=(state.tcRows||[]).filter(x=>x.report_month===month);
  const known=new Set(tcRows.map(x=>x.center));
  const rows=SIX_CENTERS.map(center=>{
    const tc=known.has(center)?tcFor(month,center):null;
    const n080=complaintCountFor(month,center,'080');
    const n4128=complaintCountFor(month,center,'4128');
    return {center,tc,n080,n4128,p080:tc>0?n080/tc:null,p4128:tc>0?n4128/tc:null};
  });
  const totalTc=rows.every(x=>x.tc!==null&&x.tc>0)?rows.reduce((n,x)=>n+x.tc,0):null;
  const n080=rows.reduce((n,x)=>n+x.n080,0),n4128=rows.reduce((n,x)=>n+x.n4128,0);
  rows.push({center:'合計',tc:totalTc,n080,n4128,p080:totalTc?n080/totalTc:null,p4128:totalTc?n4128/totalTc:null});
  return rows;
}
function renderComplaintMonthlyReport(month){
  const rows=complaintMonthlyReport(month);
  const fmtPct=n=>n==null?'—':(n*100).toFixed(2)+'%';
  const fmtTc=n=>n==null?'未輸入':n.toLocaleString('zh-TW');
  const html=`<div class="ges-month-report"><div class="ges-month-title">${esc(month.slice(0,4))} M${Number(month.slice(5))}</div><table class="ges-month-table"><thead><tr>${['餐廳名稱','總TC','080通數','4128通數','080佔比','4128佔比'].map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr class="${r.center==='合計'?'ges-month-total':''}"><td>${esc(r.center==='合計'?'合計':r.center+'外送中心')}</td><td>${fmtTc(r.tc)}</td><td>${r.n080}</td><td>${r.n4128}</td><td>${fmtPct(r.p080)}</td><td>${fmtPct(r.p4128)}</td></tr>`).join('')}</tbody></table></div>`;
  return `<div class="card" style="margin-top:16px"><p>080 歷史資料若缺少建議種類或區域，須重新匯入原始報表並重建摘要；0 不代表原始報表沒有抱怨。</p><div class="ges-month-head"><h3>080／4128 各中心月報</h3><button id="exportComplaintMonth">匯出 Excel</button></div><p>080／4128 佔比＝各來源抱怨通數 ÷ 當月總 TC × 100%；不同於下方萬單抱怨率。缺少任一中心 TC 時，合計 TC／佔比顯示未輸入。</p>${html}</div>`;
}
async function exportComplaintMonthExcel(month){
  if(typeof ExcelJS==='undefined')return alert('Excel 元件尚未載入');
  const wb=new ExcelJS.Workbook(),ws=wb.addWorksheet('080_4128月報');
  ws.columns=[{width:22},{width:15},{width:14},{width:15},{width:15},{width:16}];
  ws.mergeCells('A1:F1');const title=ws.getCell('A1');title.value=`${month.slice(0,4)} M${Number(month.slice(5))}`;
  title.fill={type:'pattern',pattern:'solid',fgColor:{argb:'FFC8F0CD'}};title.alignment={horizontal:'center'};title.font={size:15};
  const headings=['餐廳名稱','總TC','080通數','4128通數','080佔比','4128佔比'];
  headings.forEach((v,i)=>{const c=ws.getCell(2,i+1);c.value=v;c.fill={type:'pattern',pattern:'solid',fgColor:{argb:'FFF2DEDC'}};c.alignment={horizontal:'center'}});
  const rows=complaintMonthlyReport(month);
  rows.forEach((r,i)=>{
    const row=ws.getRow(i+3);const vals=[r.center==='合計'?'合計':r.center+'外送中心',r.tc,r.n080,r.n4128,r.p080,r.p4128];
    vals.forEach((v,j)=>{const c=row.getCell(j+1);c.value=v;c.alignment={horizontal:j===0?'left':'center'};if(j===4||j===5)c.numFmt='0.00%';if(j===1)c.numFmt='#,##0';if(r.center==='合計'){c.fill={type:'pattern',pattern:'solid',fgColor:{argb:'FFFFFF00'}};c.font={bold:true}}});
  });
  for(let i=1;i<=rows.length+2;i++)for(let j=1;j<=6;j++)ws.getCell(i,j).border={top:{style:'thin'},bottom:{style:'thin'},left:{style:'thin'},right:{style:'thin'}};
  const buffer=await wb.xlsx.writeBuffer();const blob=new Blob([buffer],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
  const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=`GES_080_4128_${month}_月報.xlsx`;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
}
function renderComplaintTrend(){
  const box=document.querySelector('#complaintTrendArea');if(!box)return;
  const data=aggregateComplaintTrend(),metric=state.trendMetric;
  let latest=data.at(-1),prev=data.at(-2);
  const latestVal=latest?(metric==='rate'?latest.rate:latest.count):null,prevVal=prev?(metric==='rate'?prev.rate:prev.count):null;
  const deltaPct=latestVal!=null&&prevVal?((latestVal-prevVal)/prevVal*100):null;
  const fmt=v=>metric==='rate'?(v==null?'—':v.toFixed(2)):Number(v||0).toLocaleString();
  const compareMonth=state.month||latest?.month||'';
  const centerRows=centerRateRows(compareMonth);
  const centerTable=table(['中心','外送TC','080','4128','合計','080萬單率','4128萬單率','合計萬單率','上月合計率','較上月'],centerRows.map(x=>[
    x.center,x.tc?x.tc.toLocaleString():'未輸入',x.n080,x.n4128,x.total,
    x.r080==null?'—':x.r080.toFixed(2),x.r4128==null?'—':x.r4128.toFixed(2),x.rate==null?'—':x.rate.toFixed(2),
    x.prevRate==null?'—':x.prevRate.toFixed(2),x.change==null?'—':`${x.change>0?'+':''}${x.change.toFixed(2)} ${x.change<0?'↓':x.change>0?'↑':'—'}`
  ]));
  box.innerHTML=`${compareMonth?renderComplaintMonthlyReport(compareMonth):''}<div class="card"><h3>${esc(compareMonth||'')}｜各中心萬單抱怨率</h3><p>萬單抱怨率＝抱怨件數 ÷ 該中心外送TC × 10,000；全市場採總抱怨 ÷ 總TC，不使用六中心平均。</p>${complaintBars(centerRows.filter(x=>x.rate!=null).map(x=>[x.center,Number(x.rate.toFixed(2))]),'件/萬單')}${complaintDetails(centerTable)}</div><div class="card" style="margin-top:16px"><h3>六中心月趨勢比較</h3><p>同一張圖比較台北、新北、桃園、台中、台南、高雄；可切換 080、4128 或兩者合計的萬單抱怨率。</p><div id="centerCompareWrap"></div></div><div class="card" style="margin-top:16px"><h3>單一中心／全市場趨勢</h3><div class="filters page-filters"><label>趨勢指標 <select id="complaintTrendMetric"><option value="rate">萬單抱怨率</option><option value="count">抱怨件數</option></select></label><label>問題 <select id="complaintTrendIssue"><option value="all">全部問題</option>${['速度','品質','正確性','外送異常','服務/處理','系統/訂購','價格/份量','其他'].map(x=>`<option>${x}</option>`).join('')}</select></label>${authSession?.user?.id==='f75f1b3d-39d5-4f4b-b211-7f423ffa8357'?'':''}</div><div class="kpi-grid">${kpi(metric==='rate'?'本月萬單抱怨率':'本月抱怨件數',latest?fmt(latestVal):'—',latest?.month||'尚無趨勢資料')}${kpi('上月',prev?fmt(prevVal):'—',prev?.month||'')}${kpi('較上月',deltaPct==null?'—':`${deltaPct>0?'+':''}${deltaPct.toFixed(1)}%`,deltaPct==null?'資料不足':deltaPct<0?'下降＝改善':'上升＝需關注')}</div><div style="height:320px"><canvas id="complaintTrendChart"></canvas></div><div style="margin-top:12px">${table(['月份','抱怨件數','外送TC','萬單抱怨率'],data.map(x=>[x.month,x.count,x.tc||'未輸入',x.rate==null?'—':x.rate.toFixed(2)]))}</div></div>`;
  const exportMonthBtn=document.querySelector('#exportComplaintMonth');if(exportMonthBtn)exportMonthBtn.onclick=()=>exportComplaintMonthExcel(compareMonth).catch(e=>alert(e.message));
  renderCenterComparison();
  document.querySelector('#complaintTrendMetric').value=metric;document.querySelector('#complaintTrendIssue').value=state.trendIssue;
  document.querySelector('#complaintTrendMetric').onchange=e=>{state.trendMetric=e.target.value;renderComplaintTrend()};
  document.querySelector('#complaintTrendIssue').onchange=e=>{state.trendIssue=e.target.value;renderComplaintTrend()};
  if(document.querySelector('#manageTcBtn'))document.querySelector('#manageTcBtn').onclick=renderTcManager;
  if(document.querySelector('#backfillTrendBtn'))document.querySelector('#backfillTrendBtn').onclick=backfillComplaintSummaries;
  if(state.complaintTrendChart)state.complaintTrendChart.destroy();
  const cv=document.querySelector('#complaintTrendChart');if(cv&&data.length){state.complaintTrendChart=new Chart(cv,{type:'line',data:{labels:data.map(x=>x.month),datasets:[{label:metric==='rate'?'萬單抱怨率':'抱怨件數',data:data.map(x=>metric==='rate'?x.rate:x.count),tension:.25,spanGaps:true}]},options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{display:true}},scales:{y:{beginAtZero:true}}}})}
}
async function refreshComplaintTrend(){try{await loadComplaintTrendData();renderComplaintTrend()}catch(e){const box=document.querySelector('#complaintTrendArea');if(box)box.innerHTML=`<div class="card empty">趨勢資料尚未啟用：${esc(e.message)}<br>請先執行 v8.14 的 Supabase SQL。</div>`}}
function renderTcManager(){renderTcManagerMonth(state.month||new Date().toISOString().slice(0,7))}
function renderTcManagerMonth(month){
  const box=document.querySelector('#adminTcArea');if(!box)return;const map=Object.fromEntries((state.tcRows||[]).filter(x=>x.report_month===month).map(x=>[x.center,x.delivery_tc]));
  box.innerHTML=`<div class="card"><h3>TC資料管理｜${esc(month)}</h3><p>每個月份每中心只保存一筆；再次儲存會直接更新，不會新增重複資料。</p><div class="filters page-filters"><label>月份 <input id="tcMonth" type="month" value="${esc(month)}"></label><button id="importTcBtn">匯入 TC Excel</button><input id="fileTc" type="file" accept=".xlsx,.xls,.csv" hidden></div>${table(['中心','外送TC'],SIX_CENTERS.map(c=>[c,`__TC_${c}__`])).replace(/__TC_([^<]+)__/g,(_,c)=>`<input class="tc-input" data-center="${c}" type="number" min="0" step="1" value="${map[c]??''}" style="width:140px">`)}<div style="margin-top:14px"><button id="saveTcBtn" class="primary">儲存 TC</button> <button id="cancelTcBtn">返回趨勢</button></div></div>`;
  document.querySelector('#tcMonth').onchange=e=>renderTcManagerMonth(e.target.value);document.querySelector('#saveTcBtn').onclick=saveTcInputs;document.querySelector('#cancelTcBtn').onclick=()=>document.querySelector('#adminTcArea').innerHTML='' ;document.querySelector('#importTcBtn').onclick=()=>document.querySelector('#fileTc').click();document.querySelector('#fileTc').onchange=e=>e.target.files[0]&&importTcExcel(e.target.files[0]).catch(x=>alert(x.message));
}
async function saveTcInputs(){const month=document.querySelector('#tcMonth').value;if(!month)return alert('請選月份');const rows=[...document.querySelectorAll('.tc-input')].map(x=>({report_month:month,center:x.dataset.center,delivery_tc:Number(x.value||0),updated_at:new Date().toISOString()})).filter(x=>x.delivery_tc>0);if(!rows.length)return alert('請至少輸入一個中心 TC');await api(`${DELIVERY_TC_TABLE}?on_conflict=report_month,center`,{method:'POST',headers:{Prefer:'resolution=merge-duplicates,return=minimal'},body:JSON.stringify(rows)});state.tcRows=null;await loadComplaintTrendData(true);toast('TC 已儲存');renderTcManagerMonth(month);renderComplaintTrend();window.refreshCoverage?.()}
async function importTcExcel(file){const a=await readWorkbook(file);let hi=a.findIndex(r=>{let h=r.map(norm);return findCol(h,['月份','年月','month'])>=0&&findCol(h,['中心','外送中心'])>=0&&findCol(h,['TC','外送TC','訂單數'])>=0});if(hi<0)throw new Error('TC Excel 需包含：月份、中心、TC');let h=a[hi].map(norm),mi=findCol(h,['月份','年月','month']),ci=findCol(h,['中心','外送中心']),ti=findCol(h,['TC','外送TC','訂單數']);let rows=[];for(const r of a.slice(hi+1)){let center=normalizeCenterName(r[ci]),tc=Number(String(r[ti]??'').replace(/,/g,''));let m=norm(r[mi]).match(/(20\d{2})[-\/.年]?(\d{1,2})/);if(center&&m&&Number.isFinite(tc)&&tc>0)rows.push({report_month:`${m[1]}-${m[2].padStart(2,'0')}`,center,delivery_tc:tc,updated_at:new Date().toISOString()})}if(!rows.length)throw new Error('沒有可匯入的 TC 資料');await api(`${DELIVERY_TC_TABLE}?on_conflict=report_month,center`,{method:'POST',headers:{Prefer:'resolution=merge-duplicates,return=minimal'},body:JSON.stringify(rows)});state.tcRows=null;await loadComplaintTrendData(true);toast(`TC 匯入 ${rows.length} 筆`);renderTcManager();renderComplaintTrend();window.refreshCoverage?.()}
async function backfillComplaintSummaries(){
  if(!confirm('依新版規則重建所有已儲存月份摘要。舊版080未儲存的原始紀錄需重新匯入。是否繼續？'))return;
  try{toast('正在建立歷史趨勢摘要…');const all=await fetchAllWhere('complaint_records','id,report_month,source_type,payload','');const by={};for(const x of complaintRowsUnique(all))(by[x.report_month]??=[]).push(x);for(const [month,complaints] of Object.entries(by)){state.auxByMonth[month]=state.auxByMonth[month]||{complaints,thirdParty:[]};state.auxByMonth[month].complaints=complaints;await rebuildComplaintSummary(month)}state.complaintSummary=null;await loadComplaintTrendData(true);toast('歷史趨勢摘要建立完成');renderComplaintTrend()}catch(e){alert(e.message)}
}

// Complaint charts use the same filtered records as their findings and detail tables.
function complaintBars(rows,unit='筆',stack=false){
 if(!rows.length)return '<p class="empty">目前篩選範圍沒有資料</p>';
 const max=Math.max(1,...rows.map(r=>r[1]+(stack?r[2]:0)));
 return `<div class="complaint-bars">${rows.map(r=>{const total=r[1]+(stack?r[2]:0);return `<div class="cb-row"><span>${esc(r[0])}</span><div class="cb-track" title="${esc(stack?`080：${r[1]} 筆；4128：${r[2]} 筆`:total+' '+unit)}"><i style="width:${r[1]/max*100}%;background:${stack?'#7895ab':total===max?'#c8102e':'#858585'}"></i>${stack?`<i style="width:${r[2]/max*100}%;background:#c8102e"></i>`:''}</div><b>${stack?`${r[1]} / ${r[2]}（${total}）`:total+' '+unit}</b></div>`}).join('')}</div>`;
}
function complaintDetails(html){return `<details class="cb-details"><summary>展開完整數據</summary>${html}</details>`}
function complaintFinding(text){return `<p class="cb-finding"><b>Finding｜分析發現</b><br>${esc(text)}</p>`}
function complaintDaily(rows){
 if(!rows.length)return '<p class="empty">沒有可辨識日期</p>';
 const max=Math.max(1,...rows.map(r=>r[1])),w=Math.max(480,rows.length*32),step=(w-30)/rows.length;
 const threshold=[...rows].sort((a,b)=>b[1]-a[1])[2]?.[1]??max;
 return `<div style="overflow-x:auto"><svg role="img" aria-label="每日客訴件數" viewBox="0 0 ${w} 205" style="width:100%;min-width:${w}px"><line x1="20" x2="${w}" y1="165" y2="165" stroke="#ddd"/>${rows.map(([d,n],i)=>{const x=23+i*step,h=n/max*130;return `<g><title>${esc(d)}：${n} 筆</title><rect x="${x}" y="${165-h}" width="${step*.72}" height="${h}" fill="${n>=threshold?'#c8102e':'#858585'}"/><text x="${x+step*.36}" y="${159-h}" text-anchor="middle" font-size="11">${n}</text><text x="${x+step*.36}" y="181" text-anchor="middle" font-size="10">${esc(d.slice(5))}</text></g>`}).join('')}</svg></div>`;
}
function renderComplaints(){
 let month=state.month||'',raw=state.complaints.filter(x=>!month||x.report_month===month).map(x=>({...x.payload,comment:complaintText(x.payload),source:x.source_type,month:x.report_month})).filter(isValid080);
 const six=['台北','新北','桃園','台中','台南','高雄'],sel=document.querySelector('#complaintCenter');if(sel){sel.innerHTML='<option value="">全市場</option>'+six.map(c=>`<option>${c}</option>`).join('');sel.value=state.complaintCenter}
 let rs=raw.filter(r=>(state.complaintSource==='all'||r.source===state.complaintSource)&&(!state.complaintCenter||(r.source==='4128'?complaintRestaurantInfo(r).center:complaintCenterOf(r))===state.complaintCenter));const tag=document.querySelector('#complaintTag').value;raw=raw.filter(r=>detailMatch(r.source,r.comment,tag));rs=rs.filter(r=>detailMatch(r.source,r.comment,tag));if(state.complaintIssue)rs=rs.filter(r=>complaintClass(r.comment)===state.complaintIssue); let n080=rs.filter(r=>r.source==='080').length,n4128=rs.filter(r=>r.source==='4128').length,late=rs.filter(r=>r.source==='4128'&&complaintClass(r.comment)==='遲到/配送時效'),third=late.filter(r=>isThirdPartyComplaint(r)===true),thirdEffective=rs.filter(isEffectiveThirdPartyComplaint);
 if(state.complaintRestaurantCode){rs=rs.filter(r=>r.source==='4128'&&complaintRestaurantInfo(r).key===state.complaintRestaurantCode);n080=0;n4128=rs.length;late=rs.filter(r=>complaintClass(r.comment)==='遲到/配送時效');third=late.filter(r=>isThirdPartyComplaint(r)===true);thirdEffective=rs.filter(isEffectiveThirdPartyComplaint)}
 let days={};for(const r of rs){let d=dateParts(r.date).day;if(d)days[d]=(days[d]||0)+1}
 let issues={},issues080={},issues4128={};for(const r of rs){let k=complaintClass(r.comment);issues[k]=(issues[k]||0)+1;if(r.source==='080')issues080[k]=(issues080[k]||0)+1;if(r.source==='4128')issues4128[k]=(issues4128[k]||0)+1}
 let rankRows=rs.filter(r=>r.source==='4128'),unmatchedRows=rankRows.filter(r=>!complaintRestaurantInfo(r).matched),stats=complaintRankStats(rankRows.filter(r=>complaintRestaurantInfo(r).matched)),codeSel=document.querySelector('#complaintRestaurantCode');if(codeSel){let old=state.complaintRestaurantCode;const options=complaintRankStats(raw.filter(r=>r.source==='4128'&&state.complaintSource!=='080'&&(!state.complaintCenter||complaintRestaurantInfo(r).center===state.complaintCenter)&&(!state.complaintIssue||complaintClass(r.comment)===state.complaintIssue)&&complaintRestaurantInfo(r).matched));codeSel.innerHTML='<option value="">全部餐廳</option>'+options.map(x=>`<option value="${esc(x.key)}">${esc(x.name)}（${x.count}筆）</option>`).join('');if(options.some(x=>x.key===old)){codeSel.value=old}else{state.complaintRestaurantCode='';codeSel.value=''}}
 let chosen=state.complaintRestaurantCode?stats.find(x=>x.key===state.complaintRestaurantCode):null,detail='';
 if(chosen){let dd=Object.entries(groupBy(chosen.rows,r=>dateParts(r.date).day)).filter(x=>x[0]).map(([d,v])=>[d,v.length]).sort((a,b)=>a[0].localeCompare(b[0]));detail=`<div class="card" style="margin-top:16px"><h3>${esc(chosen.name)}（${esc(chosen.code)}）｜客訴發生分析</h3><div class="kpi-grid">${kpi('客訴件數',chosen.count,'筆')}${kpi('發生天數',chosen.days,'天')}${kpi('最高日期',chosen.topDay,`${chosen.topDayN} 筆`)}${kpi('第三方遲到',chosen.third,'筆')}</div><h3>日期分布</h3>${complaintDaily(dd)}${complaintDetails(table(['日期','客訴件數'],dd))}</div>`}
 let issueTable=state.complaintSource==='all'?table(['問題','080','4128','合計'],Object.keys(issues).sort((a,b)=>issues[b]-issues[a]).map(k=>[k,issues080[k]||0,issues4128[k]||0,issues[k]||0])):table(['問題','件數'],Object.entries(issues).sort((a,b)=>b[1]-a[1]));
 const issueRows=Object.entries(issues).sort((a,b)=>b[1]-a[1]),dayRows=Object.entries(days).sort((a,b)=>a[0].localeCompare(b[0])),dayRank=[...dayRows].sort((a,b)=>b[1]-a[1]),top=issueRows[0],peak=dayRank[0];
 const issueVisual=(state.complaintSource==='all'?'<p class="cb-legend">🔵 080　<span style="color:#c8102e">■ 4128</span>　右側：080 / 4128（合計）</p>':'')+complaintBars(issueRows.map(([k,n])=>state.complaintSource==='all'?[k,issues080[k]||0,issues4128[k]||0]:[k,n]),'筆',state.complaintSource==='all')+complaintFinding(top?`目前篩選共 ${rs.length} 筆；${top[0]}最多，${top[1]} 筆（${fmtp(pct(top[1],rs.length))}）。080：${n080} 筆；4128：${n4128} 筆。`:'目前沒有符合篩選的客訴。')+complaintDetails(issueTable);
 const dayVisual=complaintDaily(dayRows)+complaintFinding(peak?`最高日期 ${peak[0]}：${peak[1]} 筆；前三高日期合計 ${dayRank.slice(0,3).reduce((a,r)=>a+r[1],0)} 筆。缺少可辨識日期 ${rs.length-dayRows.reduce((a,r)=>a+r[1],0)} 筆。件數不等於客訴率。`:'沒有可辨識日期，無法判斷集中日期。')+complaintDetails(table(['日期','件數'],dayRank));
 let e=document.querySelector('#complaintContent');if(!e)return;e.className='';e.innerHTML=`${tag?`<p>細項僅統計已確認標籤；未分類不代表沒有此問題。${typeof detailReady!=='undefined'&&!detailReady?'細項資料尚未載入。':''}</p>`:''}<div class="kpi-grid">${kpi('080 外送中心抱怨',n080,'外送中心＋抱怨')}${kpi('4128 抱怨',n4128,'外送中心或投訴外送人員')}${kpi('4128 遲到',late.length,'與問題分類中的 4128 遲到一致')}${kpi('第三方有效抱怨',thirdEffective.length,'排除：漏餐/錯餐、價格、系統問題')}${kpi('其中第三方遲到',third.length,`日期＋訂單號配對｜第三方訂單 ${state.thirdParty.length.toLocaleString()} 筆`)}</div><div class="grid2"><div class="card"><h3>問題分類${state.complaintSource==='all'?'｜來源拆分':''}</h3>${issueVisual}</div><div class="card"><h3>抱怨日期｜每日件數</h3>${dayVisual}</div></div><div class="card" style="margin-top:16px"><h3>4128｜餐廳排名（依目前問題類型）</h3><p style="font-size:12px;color:#667085">未對應餐廳：${unmatchedRows.length} 筆（不列入餐廳排名，仍保留於客訴總數及明細）</p>${complaintBars(stats.slice(0,10).map(x=>[x.name,x.count]))}${complaintFinding(stats.length?`排名最高：${stats[0].name}，${stats[0].count} 筆；前十家依件數呈現，未以訂單量校正。`:'沒有已對應餐廳的客訴。')}${complaintDetails(table(['餐廳名稱','中心','客訴件數','發生天數','最高日期','第三方遲到'],stats.map(x=>[x.name,x.center,x.count,x.days,`${x.topDay} (${x.topDayN})`,x.third])))}</div>${detail}<div class="card" style="margin-top:16px"><h3>4128 客訴明細（依目前問題類型）</h3><div class="scroll">${table(['日期','餐廳名稱','中心','訂單編號','第三方遲到','內容'],rankRows.filter(r=>!state.complaintRestaurantCode||complaintRestaurantInfo(r).key===state.complaintRestaurantCode).map(r=>[dateParts(r.date).day,complaintRestaurantName(r),complaintRestaurantInfo(r).center,r.orderNo,isThirdPartyComplaint(r)===true?'是':'否',r.comment]))}</div></div><div id="complaintTrendArea" style="margin-top:16px"><div class="card empty">正在讀取改善趨勢…</div></div>`;if(tag){document.querySelector('#complaintTrendArea').innerHTML='<p>歷史趨勢維持原分類，未提供細項歷史比較。</p>';e.insertAdjacentHTML('beforeend',`<div class="card"><h3>細項原文（080／4128）</h3>${table(['來源','日期','餐廳','細項','原文'],rs.map(r=>[r.source,dateParts(r.date).day,complaintRestaurantName(r),detailTags(r.source,r.comment).join('、'),r.comment]))}</div>`)}else refreshComplaintTrend()
}
document.querySelector('#importBtn').onclick=()=>document.querySelector('#fileInput').click();document.querySelector('#fileInput').onchange=e=>e.target.files[0]&&importFile(e.target.files[0]).catch(err=>alert(err.message));document.querySelector('#monthSelect').onchange=e=>{state.gesDateMode='month';loadCloud(e.target.value)};document.querySelector('#gesDateMode').onchange=async e=>{state.gesDateMode=e.target.value;if(state.gesDateMode==='range'&&(!state.gesDateStart||!state.gesDateEnd)){const m=state.month||new Date().toISOString().slice(0,7);state.gesDateStart=m+'-01';state.gesDateEnd=m+'-'+String(new Date(Number(m.slice(0,4)),Number(m.slice(5,7)),0).getDate()).padStart(2,'0')}render();await ensureGesRange()};document.querySelector('#gesDateStart').onchange=async e=>{state.gesDateStart=e.target.value;if(state.gesDateEnd&&state.gesDateStart>state.gesDateEnd)state.gesDateEnd=state.gesDateStart;render();await ensureGesRange()};document.querySelector('#gesDateEnd').onchange=async e=>{state.gesDateEnd=e.target.value;if(state.gesDateStart&&state.gesDateEnd<state.gesDateStart)state.gesDateStart=state.gesDateEnd;render();await ensureGesRange()};document.querySelector('#gesDateReset').onclick=()=>{state.gesDateMode='month';render()};document.querySelectorAll('.tab:not(.disabled)').forEach(b=>b.onclick=async()=>{document.querySelectorAll('.tab').forEach(x=>x.classList.remove('active'));document.querySelectorAll('.page').forEach(x=>x.classList.remove('active'));b.classList.add('active');document.querySelector('#'+b.dataset.page).classList.add('active');if(b.dataset.page==='trend'){document.querySelector('#trendContent').innerHTML='正在讀取上月資料…';await ensurePreviousMonthForTrend();renderTrend()}});document.querySelector('#filterIssue').onchange=renderComments;document.querySelector('#restaurantRank').onchange=e=>{state.restaurantRank=e.target.value;renderRestaurants(current())};document.querySelector('#filterText').oninput=renderComments;document.querySelector('#exportBtn').onclick=exportAnalysis;document.querySelector('#exportAiReportBtn').onclick=exportAiManagementData;document.querySelector('#import080Btn').onclick=()=>document.querySelector('#file080').click();document.querySelector('#import4128Btn').onclick=()=>document.querySelector('#file4128').click();document.querySelector('#import3rdBtn').onclick=()=>document.querySelector('#file3rd').click();document.querySelector('#file080').onchange=e=>e.target.files[0]&&importComplaint(e.target.files[0],'080').catch(x=>alert(x.message));document.querySelector('#file4128').onchange=e=>e.target.files[0]&&importComplaint(e.target.files[0],'4128').catch(x=>alert(x.message));document.querySelector('#file3rd').onchange=e=>e.target.files[0]&&importThird(e.target.files[0]).catch(x=>alert(x.message));document.querySelector('#complaintSource').onchange=e=>{state.complaintSource=e.target.value;state.complaintRestaurantCode='';renderComplaints()};document.querySelector('#complaintCenter').onchange=e=>{state.complaintCenter=e.target.value;state.complaintRestaurantCode='';renderComplaints()};document.querySelector('#complaintRestaurantCode').onchange=e=>{state.complaintRestaurantCode=e.target.value;renderComplaints()};
function initIssueFilters(){
 const dim=document.querySelector('#gesIssueDimension'),detail=document.querySelector('#gesIssueDetail');
 function options(){const choices=ISSUE_ORDER.filter(x=>!state.gesIssueDimension||dimensionOf(x)===state.gesIssueDimension);detail.innerHTML='<option value="">全部細項</option>'+choices.map(x=>`<option value="${esc(x)}">${esc(x)}</option>`).join('');if(!choices.includes(state.gesIssueDetail))state.gesIssueDetail='';detail.value=state.gesIssueDetail}
 dim.onchange=()=>{state.gesIssueDimension=dim.value;state.gesIssueDetail='';options();renderIssues(comments())};detail.onchange=()=>{state.gesIssueDetail=detail.value;renderIssues(comments())};options();
 const complaint=document.querySelector('#complaintIssue');complaint.onchange=()=>{state.complaintIssue=complaint.value;state.complaintRestaurantCode='';renderComplaints()};
}
initIssueFilters();
async function boot(){authSession=savedSession();if(!authSession?.access_token){showLogin();return}try{await ensureAccessToken();showApp();await loadCloud();await loadCloudReviews();await loadDetailTags()}catch(e){console.warn(e);saveSession(null);showLogin()}}
function showLogin(msg=''){document.body.classList.add('locked');const el=document.querySelector('#loginGate');if(el)el.style.display='flex';const m=document.querySelector('#loginMsg');if(m)m.textContent=msg}
function showApp(){document.querySelector('[data-page="storage"]').hidden=authSession?.user?.id!=='f75f1b3d-39d5-4f4b-b211-7f423ffa8357';document.body.classList.remove('locked');const el=document.querySelector('#loginGate');if(el)el.style.display='none';const u=document.querySelector('#authUser');if(u)u.textContent=authSession?.user?.email||''}
document.querySelector('#loginForm')?.addEventListener('submit',async e=>{e.preventDefault();const email=document.querySelector('#loginEmail').value.trim(),pw=document.querySelector('#loginPassword').value;const btn=document.querySelector('#loginBtn');try{btn.disabled=true;document.querySelector('#loginMsg').textContent='登入中…';await login(email,pw);showApp();await loadCloud();await loadCloudReviews();await loadDetailTags()}catch(err){showLogin(err.message)}finally{btn.disabled=false}});
document.querySelector('#logoutBtn')?.addEventListener('click',logout);
boot();

// v8.19 分類審核頁隨切頁與資料載入更新（不發送額外網路請求）
document.addEventListener('click',e=>{if(e.target.closest('[data-page="review"]'))setTimeout(renderReview,0)});
document.querySelector('#monthSelect')?.addEventListener('change',()=>setTimeout(renderReview,500));

document.querySelector('#adminTc').onclick=async()=>{try{await loadComplaintTrendData(true);renderTcManager()}catch(e){alert(e.message)}};document.querySelector('#adminBackfill').onclick=backfillComplaintSummaries;
