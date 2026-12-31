/* 예시 데이터 불러오기: data 폴더의 JSON을 읽습니다. 실패하면 null을 돌려줍니다.
   화면마다 폴더 깊이가 달라서, 이 파일의 위치를 기준으로 경로를 잡습니다. */
const DATA_URL = new URL('../data/', document.currentScript.src).href;

const DATA_ERROR = `
  <div class="load-error" role="alert">
    <b>데이터를 불러오지 못했어요</b>
    <p>${location.protocol === 'file:'
      ? '파일을 바로 열면 브라우저가 데이터를 막아요. GitHub Pages 주소나 VS Code의 Live Server로 열어주세요.'
      : '잠시 뒤에 새로고침해 주세요.'}</p>
  </div>`;

async function loadData(name) {
  try {
    const response = await fetch(`${DATA_URL}${name}.json`);
    if (!response.ok) throw new Error(`${name}.json ${response.status}`);
    return await response.json();
  } catch (error) {
    console.error(error);
    return null;
  }
}
