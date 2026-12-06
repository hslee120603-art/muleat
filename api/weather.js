// GET /api/weather?lat=..&lng=.. → { kind: normal|cold|hot|rain, temp, feels }
// Open-Meteo(키 없음)의 현재 날씨로 점심 이동에 영향을 주는 날씨인지 판단한다.
module.exports = async (req, res) => {
  const lat = Number(req.query.lat), lng = Number(req.query.lng);
  if (!isFinite(lat) || !isFinite(lng)) return res.status(400).json({ error: "bad_request" });
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m,apparent_temperature,precipitation,weather_code&timezone=Asia%2FSeoul`;
    const r = await fetch(url);
    if (!r.ok) return res.status(502).json({ error: "weather_upstream" });
    const c = (await r.json()).current;
    const code = c.weather_code;
    const wet = c.precipitation > 0 || (code >= 51 && code <= 67) || (code >= 71 && code <= 86) || code >= 95;
    const feels = c.apparent_temperature;
    const kind = wet ? "rain" : feels <= -3 ? "cold" : feels >= 30 ? "hot" : "normal";
    res.setHeader("Cache-Control", "s-maxage=900");
    res.json({ kind, temp: c.temperature_2m, feels, code });
  } catch (e) { res.status(500).json({ error: "error" }); }
};
