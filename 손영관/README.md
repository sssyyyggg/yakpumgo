# 2주차 기획 주간 개인 활동 기록

### 26.01.12(월)

#### 1. AI 냉장고 사례 탐색
- **삼성 비스포크(Bespoke) AI 냉장고**
  - 관련 영상: https://youtu.be/NWS-uNghIO4

#### 2. AI 냉장고 웹 앱 대시보드 구현을 위한 PWA 라이브러리 탐색
- **Web App Manifest (`manifest.json`)**
  - 앱의 이름, 아이콘, 시작 URL, 테마 색상 등을 정의하는 JSON 파일.
  - 단순한 웹페이지가 아닌, **설치 가능한 앱**임을 브라우저에 알려주는 역할.

- **Service Worker (`service-worker.js`)**
  - 네트워크 요청을 가로채서 제어하는 스크립트.
  - **핵심 기능**: 인터넷 연결이 끊겨도 미리 저장해둔 **캐싱된 화면**을 보여주어 사용자 경험을 향상시킴.
  - **활용 전략**: 우리가 구현할 '재고 관리'처럼 데이터가 빈번하게 변하는 상황에서, 인터넷이 끊겨도 **'백그라운드 동기화'** 혹은 **'오프라인 큐'** 전략을 사용. 사용자 입장에서는 불편함 없이 반영된 화면을 보고, 추후 인터넷이 연결되었을 때 순간적으로 데이터를 보내 동기화함.

#### 3. 임베디드(HW) ↔ 웹(SW) 통신 프로토콜 탐색
- **MQTT**
  - IoT 기기에 최적화된 경량 프로토콜.
  - **통신 구조**: 임베디드 기기(라즈베리파이 등)가 MQTT로 메시지를 발행(Publish)하면, 서버(Spring 등)가 이를 구독(Subscribe)하여 DB에 저장하거나 프론트엔드로 데이터를 쏘아주는 구조.

#### 4. 기술 스택 탐색 및 선정 고민
- **언어 및 프레임워크**
  - 1학기에 수료한 **Java + Vue** 조합도 가능하지만, **Python, React, FastAPI**와 같은 스택을 이용하는 것이 조금 더 트렌디한 조합이라 판단됨.
- **추가 기술 도입**
  - 이전에 알아봤던 **PWA**를 적용해 앱 같은 사용성을 제공.
  - **Redis**를 이용하여 캐싱 등 성능 최적화를 통해 사용자 경험 상승을 노려보는 것도 고려 중.

### 26.01.13(화)
# 스마트 냉장고 도메인 선정 브레인스토밍 요약

### 1. 청년센터 복지/공유 냉장고
- **목표**: 취약계층 식품 나눔 및 운영 자동화 (CSR 연계)
- **기능**: QR 라벨링(유통기한/품목), 사용자 인증, 용기 회수(제로웨이스트) 포인트 연계
- **장점**: 사회적 가치 명확, 비전 인식 의존도 낮음(라벨/규칙 기반), 운영 리포트 제공 가능
- **한계**: 사용자 라벨링 참여 유도 어려움, 악용(되팔이) 가능성, 위생 및 책임 소재 불분명

### 2. 병원/약국 의약품 보관 냉장고 (내가 생각한 유력 후보)
- **목표**: 수기 기록(온도/재고/폐기) 자동화 및 **규정 준수(Compliance)** 강화
- **기능**:
  - **자동 기록**: 온도, 도어 자동 제어, 출납 로그 자동 저장
  - **안전 관리**: 향정신성 의약품 잠금, 유효기간/투여경로/금기사항 알림
  - **업무 보조**: 교대 근무 시 점검 플로우 강제, 감사용 리포트 생성
- **장점**: 문제 정의와 해결 허들이 명확함, 데이터셋 확보 용이, 실제 산업 수요 반영 가능
- **한계**: 정밀 온도 제어 시연의 어려움(시뮬레이터 대체 가능), 의료 데이터 민감성
- **데모 전략**: 실제 약품 대신 더미+바코드 사용, 센서값 시뮬레이션 활용
- **내가 생각한 전략**:
  1. 약품 입고 시 라벨링하여, 비전 인식으로 입고해둔 위치 감지
  2. 도어 오픈 전 약품 선택 후 오픈하여, 위치 기반 혹은 QCR 기반으로 선택한 약품과 다른 약품일 시 경고
  3. 데이터셋에 없는 약품은 로컬에서 직접 등록할 수 있도록 하기

### 3. 무인 편의점 냉장고 (행동 분석)
- **목표**: 도난 방지보다는 **분쟁 증거 확보** 및 **소비자 행동 패턴 분석**
- **기능**: QR 인증 출입, Vision(손/팔 추적) + 무게 센서 융합, 이상 행동 감지 시 알림
- **피드백**: 보안보다는 **마케팅(DP 최적화, 구매 패턴) 분석**으로 접근하는 것이 유리, 얼굴 인식 등 생체 정보 수집 리스크 존재

### 4. 업소용 선택적 재고관리 냉장고
- **목표**: 기존 업소용 냉장고에 카메라/센서를 부착(Retrofit)하여 필요한 층만 선별적 관리
- **기능**: 문 상단 카메라로 ROI(관심 영역) 동적 조절, 발주 명세 기반 재고 추론
- **장점**: 기존 기기 활용 가능, 매장 환경에 맞춘 유동적 설정
- **한계**: 패키지 변경 시 재학습 필요, 하단 층 시야 확보 어려움, 배선 및 설치 복잡성(Over-engineering 우려)

### 5. 기타 특정 사용자 타겟 (Niche)
- **발주 전용 냉장고**: 편의점 도시락 등 특정 칸에 지정된 물품만 보관, 선입선출(FIFO) 및 무게 감지 위주.
- **사내/학교 공용 탕비실**: 사원증/QR 인증 기반 접근 통제, 비교적 정형화된 간식/음료 관리 용이.
- **다이어트 식단 관리(1인 가구)**: 정형화된 식단(닭가슴살, 샐러드) 위주, 전용 용기 사용 유도하여 인식률 제고.

---

### 💡 종합 의견 및 방향성
- **기술적 현실성**: 의약품(규정 준수), 사내 탕비실(통제된 환경)이 구현 난이도와 설득력 면에서 유리함.
- **비전 인식의 한계**: 순수 비전 인식보다는 **바코드/라벨링 + 센서(무게, 문열림) 융합**이 현실적임.
- **데모 전략**: 하드웨어 제어(온도 등)가 어려운 부분은 **데이터 시뮬레이터**로 대체하고, **소프트웨어(로그, 알림, 리포트)**의 완성도를 높이는 방향 추천.

#### 개인적으로 생각한 최종 결정시 고려할 사항
1. 고객의 입장에서 이 서비스를 도입할 것인가.
2. 오버테크놀로지는 아닌가.
3. 보여줄 것이 많은가(프로젝트 결과물을 봤을 때)

### 26.01.14(수)
### 1. 스마트 의약품 냉장고 세부 기능 브레인스토밍(6가지 메인 기능)
- **약품 재고관리**
- **온도 센서 기반 실시간 수집**
- **의약품 보안 관리**
- **약품 위치 인식 기능**
- **LLM 분석 기반 통계 or 문서 작성**
- **리스트에 없는 약품 등록 기능**

### 2. 공공데이터 api 사용법법
공공데이터 포털(data.go.kr)이나 일반적인 외부 API를 Spring Boot에서 호출할 때,
과거에는 RestTemplate을 많이 썼지만 최근에는 WebClient (Spring WebFlux) 사용을 권장.

### 3. LLM으로 공공데이터 api 테스트 HTML 만들어보기기
```HTML
<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8" />
  <title>의약품 허가정보 API JSON 테스트</title>
  <style>
    body {
      font-family: system-ui, -apple-system, "Noto Sans KR", Arial;
      margin: 20px;
      line-height: 1.6;
      color: #333;
    }
    h1 { font-size: 18px; }
    h2 { font-size: 16px; margin-top: 24px; border-left: 4px solid #007bff; padding-left: 8px; }
    h3 { font-size: 14px; margin-top: 10px; color: #555; }
    
    /* 입력 폼 스타일 */
    label { display: block; margin-top: 10px; font-size: 13px; font-weight: bold; }
    input { width: 100%; padding: 8px; margin-top: 4px; border: 1px solid #ccc; border-radius: 4px; box-sizing: border-box; }
    button { margin-top: 12px; padding: 8px 16px; border: 1px solid #aaa; border-radius: 4px; background: #007bff; color: white; cursor: pointer; font-weight: bold; }
    button:hover { background-color: #0056b3; }
    
    /* JSON 원본 박스 */
    pre {
      margin-top: 12px; padding: 12px; background: #f1f3f5;
      border: 1px solid #ddd; border-radius: 6px;
      max-height: 150px; overflow: auto; font-size: 12px;
    }
    
    .box { border: 1px solid #ddd; border-radius: 8px; padding: 20px; margin-top: 20px; box-shadow: 0 2px 4px rgba(0,0,0,0.05); }

    /* --- [데이터 시각화 스타일] --- */
    .parsed-box { margin-top: 10px; overflow-x: auto; }
    
    /* 기본 테이블 스타일 */
    .data-table { width: 100%; border-collapse: collapse; font-size: 13px; margin-top: 10px; }
    .data-table th, .data-table td { border: 1px solid #ddd; padding: 10px; text-align: left; vertical-align: top; }
    .data-table th { background-color: #f8f9fa; font-weight: bold; white-space: nowrap; width: 120px; }
    
    /* DOC 데이터 파싱 결과 스타일 */
    .doc-content { max-height: 300px; overflow-y: auto; padding-right: 5px; }
    .doc-section { margin-bottom: 12px; }
    .doc-section-title { font-weight: bold; color: #007bff; margin-bottom: 4px; display: block; }
    .doc-article { margin-left: 10px; margin-bottom: 8px; }
    .doc-article-title { font-weight: bold; color: #333; display: block; margin-bottom: 2px; }
    .doc-paragraph { margin-left: 10px; color: #555; font-size: 13px; list-style-type: disc; display: list-item; margin-bottom: 2px; }
    .doc-paragraph.no-list { list-style-type: none; margin-left: 0; }
  </style>
</head>
<body>

<h1>💊 의약품 허가정보 API (JSON 요청 테스트)</h1>
<p>
  - <b>type=json</b> 요청 및 <b>XML 데이터 파싱</b> 적용<br/>
</p>

<label>serviceKey</label>
<input id="serviceKey" value="fec073b6712e497f54fb5cd0c0fc5588a0d1267d971a4842854dc36266b1e407" />

<div class="box">
  <h2>1️⃣ 목록 조회</h2>
  <label>품목명 (item_name)</label>
  <input id="inq_item_name" value="백신" />
  <button onclick="callInq()">목록 조회</button>

  <div id="inqParsed" class="parsed-box"></div>
  <details>
      <summary style="cursor:pointer; margin-top:10px; font-size:12px; color:#888;">JSON 원본 보기</summary>
      <pre id="inqResult">조회 전</pre>
  </details>
</div>

<div class="box">
  <h2>2️⃣ 상세 조회 (세부 내용 파싱)</h2>
  <label>품목기준코드 (item_seq)</label>
  <span style="font-size:12px; color:#666;">예시: 199504265 (인슐린), 200906232 (타이레놀)</span>
  <input id="dtl_item_seq" value="199504265" />
  <button onclick="callDtl()">상세 조회</button>

  <div id="dtlParsed" class="parsed-box"></div>
  <details>
      <summary style="cursor:pointer; margin-top:10px; font-size:12px; color:#888;">JSON 원본 보기</summary>
      <pre id="dtlResult">조회 전</pre>
  </details>
</div>

<script>
  const BASE = "https://apis.data.go.kr/1471000/DrugPrdtPrmsnInfoService07";

  // --- 1. 목록 조회 ---
  async function callInq() {
    const key = document.getElementById("serviceKey").value;
    const itemName = document.getElementById("inq_item_name").value;
    
    document.getElementById("inqParsed").innerHTML = "Loading...";

    try {
        const url = new URL(BASE + "/getDrugPrdtPrmsnInq07");
        url.searchParams.set("serviceKey", key);
        url.searchParams.set("pageNo", "1");
        url.searchParams.set("numOfRows", "10");
        url.searchParams.set("item_name", itemName);
        url.searchParams.set("type", "json");

        const res = await fetch(url);
        const data = await res.json();

        document.getElementById("inqResult").textContent = JSON.stringify(data, null, 2);
        renderInqTable(data);
    } catch (e) {
        alert("통신 에러: " + e);
    }
  }

  // --- 2. 상세 조회 ---
  async function callDtl() {
    const key = document.getElementById("serviceKey").value;
    const itemSeq = document.getElementById("dtl_item_seq").value;

    document.getElementById("dtlParsed").innerHTML = "Loading...";

    try {
        const url = new URL(BASE + "/getDrugPrdtPrmsnDtlInq06");
        url.searchParams.set("serviceKey", key);
        url.searchParams.set("pageNo", "1");
        url.searchParams.set("numOfRows", "1");
        url.searchParams.set("item_seq", itemSeq);
        url.searchParams.set("type", "json");

        const res = await fetch(url);
        const data = await res.json();

        document.getElementById("dtlResult").textContent = JSON.stringify(data, null, 2);
        renderDtlTable(data);
    } catch (e) {
        alert("통신 에러: " + e);
    }
  }

  // [렌더링] 목록 테이블
  function renderInqTable(data) {
    const box = document.getElementById("inqParsed");
    const items = data?.body?.items;

    if (!items || items.length === 0) {
      box.innerHTML = "<p>검색 결과가 없습니다.</p>";
      return;
    }

    let html = `
      <table class="data-table">
        <thead>
          <tr>
            <th>업체명</th>
            <th>제품명</th>
            <th>품목기준코드</th>
            <th>분류</th>
          </tr>
        </thead>
        <tbody>
    `;
    items.forEach(item => {
      html += `
        <tr>
          <td>${item.ENTP_NAME || '-'}</td>
          <td><b>${item.ITEM_NAME || '-'}</b></td>
          <td>${item.ITEM_SEQ || '-'}</td>
          <td>${item.CLASS_NO || '-'}</td>
        </tr>`;
    });
    html += `</tbody></table>`;
    box.innerHTML = html;
  }

  // [렌더링] 상세 테이블 (핵심 파싱 로직 적용)
  function renderDtlTable(data) {
    const box = document.getElementById("dtlParsed");
    const items = data?.body?.items;

    if (!items || items.length === 0) {
      box.innerHTML = "<p>상세 정보가 없습니다.</p>";
      return;
    }
    const item = items[0];

    // 여기서 XML 파싱 함수(parseDocXml)를 호출합니다.
    let html = `
      <table class="data-table">
        <tbody>
          <tr><th>제품명</th><td><b>${item.ITEM_NAME}</b></td></tr>
          <tr><th>업체명</th><td>${item.ENTP_NAME}</td></tr>
          <tr><th>성상</th><td>${item.CHART || '-'}</td></tr>
          
          <tr>
            <th>효능효과</th>
            <td><div class="doc-content">${parseDocXml(item.EE_DOC_DATA)}</div></td>
          </tr>
          <tr>
            <th>용법용량</th>
            <td><div class="doc-content">${parseDocXml(item.UD_DOC_DATA)}</div></td>
          </tr>
          <tr>
            <th>사용상주의사항</th>
            <td><div class="doc-content">${parseDocXml(item.NB_DOC_DATA)}</div></td>
          </tr>
        </tbody>
      </table>
    `;
    box.innerHTML = html;
  }

  /**
   * [핵심] 식약처 XML 문자열 파싱 함수
   * API가 주는 데이터 예시: <DOC><SECTION title="..."><ARTICLE title="...">...</ARTICLE></SECTION></DOC>
   */
  function parseDocXml(xmlStr) {
    if (!xmlStr) return "내용 없음";

    try {
      // 1. XML 파서 생성
      const parser = new DOMParser();
      // 가끔 엔티티 코드가 섞여있을 수 있어 1차 방어 (선택사항)
      const doc = parser.parseFromString(xmlStr, "text/xml");

      // 파싱 에러 체크
      if (doc.getElementsByTagName("parsererror").length > 0) {
        return xmlStr; // 파싱 실패시 원본 텍스트 리턴
      }

      let resultHtml = "";

      // SECTION 태그 순회
      const sections = doc.getElementsByTagName("SECTION");
      if (sections.length === 0) {
        // SECTION이 없는 단순 구조일 경우 본문만 추출 시도
        return doc.documentElement.textContent || xmlStr;
      }

      for (let s = 0; s < sections.length; s++) {
        const section = sections[s];
        const sTitle = section.getAttribute("title"); // 섹션 제목

        resultHtml += `<div class="doc-section">`;
        if (sTitle) resultHtml += `<span class="doc-section-title">■ ${sTitle}</span>`;

        // ARTICLE 태그 순회
        const articles = section.getElementsByTagName("ARTICLE");
        for (let a = 0; a < articles.length; a++) {
          const article = articles[a];
          const aTitle = article.getAttribute("title"); // 아티클 제목

          resultHtml += `<div class="doc-article">`;
          if (aTitle) resultHtml += `<span class="doc-article-title">${aTitle}</span>`;

          // PARAGRAPH 태그 순회 (실제 내용)
          const paragraphs = article.getElementsByTagName("PARAGRAPH");
          for (let p = 0; p < paragraphs.length; p++) {
            const pText = paragraphs[p].textContent?.trim(); // 태그 안의 텍스트
            // CDATA 등 불필요한 공백 제거
            if (pText) {
                // 맨 앞이 번호나 기호로 시작하지 않으면 불릿 기호 추가 등 스타일링 가능
                resultHtml += `<li class="doc-paragraph">${pText}</li>`;
            }
          }
          resultHtml += `</div>`; // end article
        }
        resultHtml += `</div>`; // end section
      }

      return resultHtml;

    } catch (e) {
      console.error("XML Parsing Error", e);
      return xmlStr; // 에러나면 원본 그대로
    }
  }
</script>

</body>
</html>
```

### 26.01.15(목)
추가 예정

### 26.01.16(금)
추가 예정