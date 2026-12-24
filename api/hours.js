// GET /api/hours?name=..&lat=..&lng=.. → { open: true|false|null, opensAt: "11:30", closesAt: "21:00", status }
// 카카오 로컬 API에는 영업시간이 없어서 Google Places API(New)로 같은 가게를 찾아 영업 여부를 확인한다.
// 키는 Vercel 환경변수 GOOGLE_PLACES_API_KEY (없으면 503, 앱은 영업 표시 없이 동작).
const hhmm = iso => iso ? new Date(iso).toLocaleTimeString("ko-KR", { timeZone: "Asia/Seoul", hour: "2-digit", minute: "2-digit", hour12: false }) : null;
const meters = (a, b) => {
  const R = 6371000, r = x => x * Math.PI / 180;
  const dLat = r(b.lat - a.lat), dLng = r(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
};
module.exports = async (req, res) => {
  const key = (process.env.GOOGLE_PLACES_API_KEY || "").trim();
  if (!key) return res.status(503).json({ error: "no_key" });
  const name = String(req.query.name || "").trim().slice(0, 60);
  const lat = Number(req.query.lat), lng = Number(req.query.lng);
  if (!name || !isFinite(lat) || !isFinite(lng)) return res.status(400).json({ error: "bad_request" });
  try {
    const r = await fetch("https://places.googleapis.com/v1/places:searchText", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Goog-Api-Key": key,
        "X-Goog-FieldMask": "places.displayName,places.location,places.businessStatus,places.currentOpeningHours.openNow,places.currentOpeningHours.nextOpenTime,places.currentOpeningHours.nextCloseTime"
      },
      body: JSON.stringify({
        textQuery: name, languageCode: "ko", regionCode: "KR", maxResultCount: 1,
        locationBias: { circle: { center: { latitude: lat, longitude: lng }, radius: 150 } }
      })
    });
    if (!r.ok) {
      let detail = ""; try { detail = ((await r.json()).error || {}).message || ""; } catch (_) {}
      console.error("[places]", r.status, detail);
      return res.status(502).json({ error: `places_${r.status}`, detail: String(detail).slice(0, 200) });
    }
    const p = ((await r.json()).places || [])[0];
    // 150m 넘게 떨어진 결과는 다른 가게로 보고 무시
    if (!p || !p.location || meters({ lat, lng }, { lat: p.location.latitude, lng: p.location.longitude }) > 150) {
      res.setHeader("Cache-Control", "s-maxage=600");
      return res.json({ open: null, status: "unknown" });
    }
    if (p.businessStatus && p.businessStatus !== "OPERATIONAL") return res.json({ open: false, status: "closed_business" });
    const h = p.currentOpeningHours || {};
    res.setHeader("Cache-Control", "s-maxage=300");
    res.json({
      open: typeof h.openNow === "boolean" ? h.openNow : null,
      opensAt: hhmm(h.nextOpenTime),
      closesAt: hhmm(h.nextCloseTime),
      opensToday: h.nextOpenTime ? new Date(h.nextOpenTime).toLocaleDateString("en-CA", { timeZone: "Asia/Seoul" }) === new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Seoul" }) : null,
      status: "ok"
    });
  } catch (e) { res.status(500).json({ error: "error" }); }
};
