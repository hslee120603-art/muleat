# 뭐 드실래요?

음식 MBTI 테스트로 내 입맛 유형을 알고, 유형별 메뉴 룰렛으로 점심을 정하는 웹앱입니다.
날씨와 회사 위치를 반영해 춥거나 더운 날에는 가까운 메뉴를, 반경 300m 안에 식당이 있는 메뉴만 룰렛에 올립니다.

## 구조

| 경로 | 내용 |
| --- | --- |
| `public/index.html` | 앱 전체 (HTML·CSS·JS 한 파일, 빌드 없음) |
| `api/weather.js` | 위도·경도로 현재 날씨 판단 (Open-Meteo, 키 필요 없음) |
| `api/geocode.js` | 주소·역 이름 → 좌표 (카카오 로컬) |
| `api/hours.js` | 가장 가까운 가게의 영업 여부와 오픈 시간 (Google Places, 선택) |
| `api/reverse.js` | 좌표 → 동네 이름 (카카오 로컬) |
| `api/nearby.js` | 메뉴마다 반경 안의 음식점 수와 가장 가까운 곳 (카카오 로컬) |

## Vercel 배포

1. Vercel에서 **Add New → Project → Import** 로 이 저장소를 고릅니다.
2. Framework Preset은 **Other**, Build Command와 Output Directory는 비워 둡니다.
3. **Settings → Environment Variables** 에 아래 값을 넣고 다시 배포합니다.

| 이름 | 값 |
| --- | --- |
| `GOOGLE_PLACES_API_KEY` | (선택) Google Cloud → Places API (New) 사용 설정 → API 키. 당첨된 가장 가까운 가게의 영업 중/영업 전 표시에 사용 |
| `KAKAO_REST_API_KEY` | [카카오 개발자](https://developers.kakao.com) → 내 애플리케이션 → 앱 키의 **REST API 키** |

키가 없어도 앱은 동작합니다. 그때는 근처 식당 자동 확인 대신 지도 검색 링크만 보입니다.
위치(GPS)는 HTTPS에서만 동작하므로 Vercel 주소에서 확인하세요.

## 데이터

지금은 유형, 점심 기록, 팀 목록이 각자 브라우저(localStorage)에 저장됩니다.
다음 단계에서 Supabase 로그인과 팀 공유로 옮길 예정입니다.
