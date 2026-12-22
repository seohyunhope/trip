# TRIPICK — 나에게 맞는 국내 여행

한국관광공사 국문 관광정보 서비스(TourAPI)를 활용해 국내 여행지를 검색하고, 마음에 드는 장소를 나만의 목록에 저장하는 정적 웹앱입니다.

## 프로젝트 소개
- 지역별 관광지 조회 및 키워드 검색
- 관광 테마 필터(관광지, 문화시설, 축제·행사, 레포츠, 숙박, 음식점)
- 관광지 상세 정보 모달 및 카카오맵 검색 연결
- **자율 기능 1: 나만의 여행지 북마크** — localStorage를 이용해 저장한 여행지를 브라우저에 보관합니다.
- **자율 기능 2: 여행 MBTI 테스트** — 5개 질문의 선택 결과를 집계해 자연 탐험가(N), 감성 수집가(S), 액티비티 탐험가(A), 미식 여행가(F) 중 하나를 보여주고, 결과에 맞는 TourAPI 관광 유형을 추천합니다.
- 반응형 화면으로 모바일과 PC에서 이용할 수 있습니다.

## 설치 및 실행 방법
1. 공공데이터포털에서 [한국관광공사_국문 관광정보 서비스_GW](https://www.data.go.kr/data/15101578/openapi.do)를 활용 신청하고 일반 인증키(Decoding)를 발급받습니다.
2. 이 저장소를 다운로드하거나 GitHub에 업로드합니다.
3. `index.html`을 브라우저에서 열거나 VS Code의 Live Server 등 정적 서버로 실행합니다.
4. 화면 우측 상단의 **API KEY 설정**을 눌러 인증키를 입력합니다.

> 인증키는 브라우저 localStorage에 저장됩니다. 공개 저장소에 인증키를 코드로 직접 넣지 마세요. 실제 운영 서비스에서는 서버 프록시를 통한 키 보호를 권장합니다.

## 사용법
1. API 인증키를 입력합니다.
2. 지역을 선택하거나 검색창에 여행지·키워드를 입력합니다.
3. 여행 테마를 선택해 결과를 좁힙니다.
4. 카드의 하트 버튼으로 관심 장소를 저장합니다.
5. 카드를 누르면 상세 소개를 확인하고 카카오맵으로 이동할 수 있습니다.
6. 하단 **마음에 든 곳, 모아보기**에서 저장한 여행지를 확인하거나 전체 삭제할 수 있습니다.

## 기술 스택
- HTML5
- CSS3 (반응형 미디어쿼리)
- Vanilla JavaScript (Fetch API, async/await)
- 한국관광공사 TourAPI 4.0 (KorService2)
- localStorage (북마크 및 브라우저 내 인증키 보관)
- GitHub Pages

## 사용 API
- `areaBasedList2`: 지역기반 관광정보 조회
- `searchKeyword2`: 키워드 검색
- `detailCommon2`: 공통 상세정보 조회

Base URL: `https://apis.data.go.kr/B551011/KorService2/`

## 배포 (GitHub Pages)
1. GitHub에서 새 Public Repository를 만듭니다.
2. `index.html`, `style.css`, `app.js`, `README.md`를 저장소 최상위(root)에 업로드합니다.
3. 저장소의 **Settings → Pages**로 이동합니다.
4. **Deploy from a branch**를 선택하고 `main` 브랜치의 `/ (root)`를 지정한 뒤 Save를 누릅니다.
5. 잠시 후 표시되는 `https://사용자명.github.io/저장소명/` 주소로 접속합니다.
6. 배포 주소에서 API 인증키를 입력하고 검색 결과가 실제 표시되는지 확인합니다.

## 문제 해결
- `SERVICE_KEY_IS_NOT_REGISTERED_ERROR`: 활용 신청 승인 여부와 인증키 종류(Decoding)를 확인하세요.
- `SERVICE_KEY_IS_NOT_REGISTERED_ERROR` 또는 인증 오류: 키에 공백이 포함되지 않았는지 확인하고, 인코딩 키/디코딩 키를 혼동하지 않았는지 확인하세요.
- `Failed to fetch`: 브라우저 네트워크, API 서버 상태 및 CORS 정책을 확인하세요. CORS 차단이 확인되면 GitHub Pages만으로는 우회할 수 없으므로 허용된 중계 서버가 필요합니다.
- 결과가 비어 있음: 지역·테마 필터를 바꾸거나 다른 검색어를 입력해 보세요.

## 해커톤 회고 예시
TourAPI의 지역기반·키워드검색·상세정보 API를 연결해 실제 관광 데이터를 화면에 출력했습니다.  
DB 없이 localStorage를 활용해 브라우저에 여행지 북마크를 저장하도록 구현했습니다.  
GitHub Pages 배포 후 인증키와 API 응답을 확인하고, 검색 및 저장 기능을 점검했습니다.
