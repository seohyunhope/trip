const API_BASE = "https://apis.data.go.kr/B551011/KorService2/";
const $ = (id) => document.getElementById(id);
// 심사위원이 별도 입력 없이 데이터를 조회할 수 있도록 기본 인증키를 설정합니다.
 // 아래 따옴표 안에 발급받은 TourAPI 일반 인증키(Decoding)를 입력하세요.
const DEFAULT_API_KEY = "6a3ca087b1e55705c4aeeee5205e9e4a19f77f1b918e1d14384d0f55cf7b3fa9";
const state = { key: localStorage.getItem("tripick_api_key") || DEFAULT_API_KEY, page: 1, total: 0, type: "", items: [] };
const TYPE_NAMES = {"12":"관광지","14":"문화시설","15":"축제·행사","25":"여행코스","28":"레포츠","32":"숙박","38":"쇼핑","39":"음식점"};

function getSaved(){ try{return JSON.parse(localStorage.getItem("tripick_saved")||"[]")}catch{return[]} }
function setSaved(list){localStorage.setItem("tripick_saved",JSON.stringify(list));renderSaved()}
function esc(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function imageUrl(item){return item.firstimage2||item.firstimage||""}
function isSaved(id){return getSaved().some(x=>String(x.contentid)===String(id))}
function setStatus(message,error=false){$("status").textContent=message;$("status").classList.toggle("error",error)}
function makeUrl(endpoint,params){
  const q=new URLSearchParams({serviceKey:state.key,MobileOS:"ETC",MobileApp:"TRIPICK",_type:"json",numOfRows:"9",pageNo:String(state.page),...params});
  return API_BASE+endpoint+"?"+q.toString();
}
async function request(endpoint,params){
  if(!state.key) throw new Error("API 인증키를 먼저 설정해 주세요. 오른쪽 위 ‘API KEY 설정’을 눌러주세요.");
  const response=await fetch(makeUrl(endpoint,params));
  if(!response.ok) throw new Error("API 서버 응답 오류 ("+response.status+")");
  const data=await response.json();
  const header=data?.response?.header;
  if(header?.resultCode && header.resultCode!=="0000") throw new Error(header.resultMsg||"TourAPI 요청에 실패했습니다.");
  return data?.response?.body;
}
async function loadPlaces(){
  state.page=Math.max(1,state.page);
  $("places").innerHTML="";
  $("resultTitle").textContent=$("keyword").value.trim()?"검색 결과":"추천 여행지";
  setStatus("관광 정보를 불러오고 있어요...");
  try{
    const keyword=$("keyword").value.trim(), area=$("areaSelect").value;
    let body;
    if(keyword){
      const params={keyword,arrange:"Q"};
      if(area)params.areaCode=area;
      if(state.type)params.contentTypeId=state.type;
      body=await request("searchKeyword2",params);
    }else{
      if(!area){ // 지역 미선택 시 전국 대표 지역을 순환하지 않고 서울을 기본 추천 지역으로 사용
        body=await request("areaBasedList2",{areaCode:"1",arrange:"Q",...(state.type?{contentTypeId:state.type}:{})});
        $("resultTitle").textContent="서울 추천 여행지";
      }else body=await request("areaBasedList2",{areaCode:area,arrange:"Q",...(state.type?{contentTypeId:state.type}:{})});
    }
    state.items=body?.items?.item||[];
    state.total=Number(body?.totalCount||0);
    renderPlaces(state.items,$("places"));
    $("resultCount").textContent=`총 ${state.total.toLocaleString()}곳`;
    $("pageLabel").textContent=`${state.page} / ${Math.max(1,Math.ceil(state.total/9))}`;
    $("prevPage").disabled=state.page<=1;
    $("nextPage").disabled=state.page*9>=state.total;
    setStatus(state.items.length?`${state.items.length}개의 여행지를 찾았어요. 카드를 눌러 상세 정보를 확인해 보세요.`:"검색 결과가 없습니다. 다른 키워드나 지역을 선택해 보세요.");
  }catch(err){
    setStatus(err.message+(err.message.includes("Failed to fetch")?" 네트워크 또는 브라우저의 API 접근(CORS) 설정을 확인해 주세요.":"") ,true);
    $("resultCount").textContent="데이터 조회 실패";
    $("places").innerHTML='<div class="empty">TourAPI 데이터를 불러오지 못했습니다.<br>인증키와 네트워크 연결을 확인해 주세요.</div>';
  }
}
function renderPlaces(items,target){
  if(!items.length){target.innerHTML='<div class="empty">아직 표시할 여행지가 없어요.</div>';return}
  target.innerHTML=items.map(item=>{
    const id=esc(item.contentid||"");
    const img=imageUrl(item), title=esc(item.title||"이름 없는 여행지");
    const type=TYPE_NAMES[item.contenttypeid]||"여행 명소";
    return `<article class="place-card" data-id="${id}">
      <div class="place-image">${img?`<img src="${esc(img)}" alt="${title}" loading="lazy" onerror="this.style.display='none'">`:'<div class="image-fallback">✦</div>'}
      <span class="place-tag">${type}</span><button class="heart ${isSaved(id)?"saved":""}" data-heart="${id}" aria-label="찜하기">${isSaved(id)?"♥":"♡"}</button></div>
      <div class="place-info"><h4 class="place-title">${title}</h4><p class="place-address">${esc(item.addr1||"주소 정보 없음")}</p><div class="place-meta"><span>${esc(item.addr2||"대한민국")}</span><b>자세히 보기 ↗</b></div></div></article>`;
  }).join("");
}
function renderSaved(){
  const saved=getSaved();$("savedCount").textContent=`저장한 여행지 ${saved.length}곳`;
  if(!saved.length){$("savedPlaces").innerHTML='<div class="empty">아직 저장한 여행지가 없어요.<br>마음에 드는 여행지의 하트를 눌러보세요 ♡</div>';return}
  renderPlaces(saved,$("savedPlaces"));
}
function toggleSaved(item){
  const list=getSaved(),id=String(item.contentid);
  const index=list.findIndex(x=>String(x.contentid)===id);
  if(index>=0)list.splice(index,1);else list.unshift(item);
  setSaved(list);renderPlaces(state.items,$("places"));
}
async function showDetail(item){
  const dialog=$("detailDialog"),content=$("detailContent");
  const img=imageUrl(item);
  content.innerHTML=`<div class="detail-hero">${img?`<img src="${esc(img)}" alt="">`:""}</div><div class="detail-body"><p class="eyebrow dark">TRIPICK PLACE</p><h2>${esc(item.title||"여행지")}</h2><p>${esc(item.addr1||"주소 정보 없음")}</p><p>상세 정보를 불러오고 있습니다...</p></div>`;
  dialog.showModal();
  try{
    const body=await request("detailCommon2",{contentId:item.contentid,defaultYN:"Y",firstImageYN:"Y",addrinfoYN:"Y",overviewYN:"Y"});
    const detail=body?.items?.item?.[0]||{};
    const description=detail.overview||"등록된 상세 소개가 없습니다.";
    const map=`https://map.kakao.com/link/search/${encodeURIComponent(item.title||"")}`;
    content.querySelector(".detail-body").innerHTML=`<p class="eyebrow dark">TRIPICK PLACE</p><h2>${esc(detail.title||item.title||"여행지")}</h2><p>📍 ${esc(detail.addr1||item.addr1||"주소 정보 없음")}</p><p>${esc(description)}</p><div class="detail-actions"><a href="${map}" target="_blank" rel="noopener">카카오맵에서 보기 ↗</a><button id="detailSave">${isSaved(item.contentid)?"♥ 저장됨":"♡ 여행지 저장"}</button></div>`;
    $("detailSave").onclick=()=>{toggleSaved(item);$("detailSave").textContent=isSaved(item.contentid)?"♥ 저장됨":"♡ 여행지 저장"};
  }catch(e){content.querySelector(".detail-body").insertAdjacentHTML("beforeend",`<p class="status error">${esc(e.message)}</p>`)}
}
$("places").addEventListener("click",e=>{
  const heart=e.target.closest("[data-heart]"),card=e.target.closest(".place-card");
  if(!card)return;
  const item=state.items.find(x=>String(x.contentid)===card.dataset.id);
  if(heart){e.stopPropagation();if(item)toggleSaved(item);return}
  if(item)showDetail(item);
});
$("savedPlaces").addEventListener("click",e=>{
  const heart=e.target.closest("[data-heart]"),card=e.target.closest(".place-card");if(!card)return;
  const item=getSaved().find(x=>String(x.contentid)===card.dataset.id);
  if(heart){if(item)toggleSaved(item);return}if(item)showDetail(item);
});
$("searchBtn").onclick=()=>{state.page=1;loadPlaces()};
$("keyword").addEventListener("keydown",e=>{if(e.key==="Enter"){state.page=1;loadPlaces()}});
$("areaSelect").onchange=()=>{state.page=1;loadPlaces()};
$("typeChips").addEventListener("click",e=>{const b=e.target.closest("[data-type]");if(!b)return;document.querySelectorAll(".chip").forEach(x=>x.classList.toggle("active",x===b));state.type=b.dataset.type;state.page=1;loadPlaces()});
$("prevPage").onclick=()=>{if(state.page>1){state.page--;loadPlaces()}};
$("nextPage").onclick=()=>{if(state.page*9<state.total){state.page++;loadPlaces()}};
$("clearSaved").onclick=()=>{if(getSaved().length&&confirm("저장한 여행지를 모두 삭제할까요?"))setSaved([])};
$("openKey").onclick=()=>{$("apiKey").value=state.key;$("keyDialog").showModal()};
$("cancelKey").onclick=()=>$("keyDialog").close();
$("saveKey").onclick=()=>{const key=$("apiKey").value.trim();if(!key){alert("인증키를 입력해 주세요.");return}state.key=key;localStorage.setItem("tripick_api_key",key);$("keyDialog").close();state.page=1;loadPlaces()};
$("closeDetail").onclick=()=>$("detailDialog").close();
renderSaved();
if(state.key)loadPlaces();else setStatus("먼저 공공데이터포털 인증키를 설정하면 실제 관광 정보가 표시됩니다.");


// -------------------- TRIPICK Travel MBTI --------------------
const quizQuestions = [
  {q:"여행지에 도착했는데 예상보다 시간이 많이 남았다. 무엇을 할까?",a:[
    ["주변 산책로와 숨은 명소를 탐험한다","N"],["분위기 좋은 카페와 거리를 찾아간다","S"],["새로운 체험이나 액티비티를 찾아본다","A"],["현지 맛집과 디저트를 찾아다닌다","F"]]},
  {q:"여행 사진첩에 가장 많이 남아 있을 사진은?",a:[
    ["웅장한 자연과 탁 트인 풍경","N"],["감성적인 카페와 예쁜 거리","S"],["친구들과 즐기는 활동적인 순간","A"],["먹음직스러운 음식과 디저트","F"]]},
  {q:"여행 계획을 세울 때 가장 먼저 하는 일은?",a:[
    ["가보고 싶은 자연 명소를 지도에 표시한다","N"],["사진 찍기 좋은 장소를 검색한다","S"],["꼭 해보고 싶은 체험을 예약한다","A"],["맛집과 카페 리스트부터 정리한다","F"]]},
  {q:"여행 중 갑자기 비가 내리기 시작했다!",a:[
    ["비 오는 숲길이나 바다 풍경을 즐긴다","N"],["창밖이 예쁜 카페에서 쉰다","S"],["실내 전시나 새로운 체험을 찾는다","A"],["비 오는 날 어울리는 따뜻한 음식을 먹는다","F"]]},
  {q:"여행을 마치고 돌아오는 길, 가장 뿌듯한 것은?",a:[
    ["아름다운 자연을 실컷 보고 왔다는 것","N"],["예쁜 장소에서 추억을 많이 남겼다는 것","S"],["새로운 경험과 도전을 해냈다는 것","A"],["그 지역의 맛있는 음식을 발견했다는 것","F"]]}
];
const quizTypes = {
  N:{name:"자연 탐험가",title:"초록빛 풍경을 찾아 떠나는 여행자",desc:"탁 트인 바다와 숲, 산책길처럼 자연이 주는 여유를 좋아하는 타입이에요. 유명 관광지뿐 아니라 조용한 숨은 명소도 잘 어울려요.",contentType:"12",tag:"자연·관광 명소",tip:"추천 테마: 자연 관광지와 아름다운 경관"},
  S:{name:"감성 수집가",title:"일상의 장면을 특별하게 만드는 여행자",desc:"분위기 좋은 공간과 예쁜 거리, 전시와 문화 공간에서 여행의 즐거움을 발견해요. 사진으로 남기고 싶은 장소를 찾아보세요.",contentType:"14",tag:"문화·감성 공간",tip:"추천 테마: 문화시설과 전시 공간"},
  A:{name:"액티비티 탐험가",title:"새로운 경험에 망설임이 없는 여행자",desc:"몸으로 직접 경험하고 도전하는 순간을 좋아해요. 레포츠와 체험형 관광지를 중심으로 여행을 계획해 보세요.",contentType:"28",tag:"레포츠·체험",tip:"추천 테마: 레포츠와 활동형 관광"},
  F:{name:"미식 여행가",title:"한 끼의 행복을 찾아 떠나는 여행자",desc:"지역마다 다른 음식과 시장, 개성 있는 카페를 즐기는 타입이에요. 맛있는 발견이 여행의 가장 큰 즐거움이죠.",contentType:"39",tag:"음식·맛집",tip:"추천 테마: 지역 음식점과 미식 여행"}
};
let quizIndex=0, quizAnswers=[], quizResultCode=null;
function openTravelQuiz(){
  quizIndex=0;quizAnswers=[];quizResultCode=null;
  $("quizDialog").showModal();renderQuizQuestion();
}
function renderQuizQuestion(){
  const q=quizQuestions[quizIndex];
  $("quizProgress").firstElementChild.style.width=((quizIndex)/quizQuestions.length*100)+"%";
  $("quizBody").innerHTML=`<p class="quiz-step">TRIPICK TRAVEL MBTI · QUESTION ${quizIndex+1} / ${quizQuestions.length}</p>
    <h2 class="quiz-question">${q.q}</h2>
    <div class="quiz-options">${q.a.map((a,i)=>`<button class="quiz-option" data-answer="${a[1]}"><span class="option-index">OPTION 0${i+1}</span>${a[0]}</button>`).join("")}</div>`;
  $("quizBody").querySelectorAll("[data-answer]").forEach(btn=>btn.onclick=()=>{
    quizAnswers[quizIndex]=btn.dataset.answer;
    quizIndex++;
    if(quizIndex<quizQuestions.length)renderQuizQuestion();else showQuizResult();
  });
}
function showQuizResult(){
  const counts={N:0,S:0,A:0,F:0};quizAnswers.forEach(x=>counts[x]++);
  // 동점이면 선택한 순서에서 먼저 등장한 유형을 우선하여 결과를 결정
  quizResultCode=Object.keys(counts).sort((a,b)=>counts[b]-counts[a]||quizAnswers.indexOf(a)-quizAnswers.indexOf(b))[0];
  const result=quizTypes[quizResultCode];
  $("quizProgress").firstElementChild.style.width="100%";
  $("quizBody").innerHTML=`<div class="quiz-result"><p class="quiz-step">YOUR TRAVEL TYPE</p>
    <div class="quiz-result-badge">${quizResultCode}</div><h2>${result.name}</h2>
    <p><b>${result.title}</b><br>${result.desc}</p>
    <div class="quiz-result-note">${result.tip}</div>
    <div class="quiz-result-actions"><button class="quiz-recommend" id="showQuizPlaces">내 취향 여행지 보기 →</button><button class="quiz-again" id="retryQuiz">다시 테스트하기</button></div></div>`;
  $("showQuizPlaces").onclick=()=>{
    $("quizDialog").close();
    $("keyword").value="";
    $("areaSelect").value="";
    state.type=result.contentType;state.page=1;
    document.querySelectorAll(".chip").forEach(x=>x.classList.toggle("active",x.dataset.type===state.type));
    $("discover").scrollIntoView({behavior:"smooth"});
    loadPlaces();
    $("resultTitle").textContent=result.tag+" 추천";
  };
  $("retryQuiz").onclick=()=>{quizIndex=0;quizAnswers=[];renderQuizQuestion()};
}
$("startQuiz").addEventListener("click",openTravelQuiz);
$("closeQuiz").addEventListener("click",()=>$("quizDialog").close());
