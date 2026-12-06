// 카카오 로컬 API 호출 공통 함수 (키는 Vercel 환경변수 KAKAO_REST_API_KEY)
async function kakao(path, params) {
  const key = process.env.KAKAO_REST_API_KEY;
  if (!key) { const e = new Error("no_key"); e.status = 503; throw e; }
  const url = `https://dapi.kakao.com${path}?${new URLSearchParams(params)}`;
  const r = await fetch(url, { headers: { Authorization: `KakaoAK ${key}` } });
  if (!r.ok) { const e = new Error(`kakao_${r.status}`); e.status = 502; throw e; }
  return r.json();
}
function fail(res, e) {
  res.status(e.status || 500).json({ error: e.message || "error" });
}
module.exports = { kakao, fail };
