# 경원교회 청년부 엔션워십 홈페이지

Cloudflare Pages로 배포합니다. 빌드 명령은 없고, 출력 디렉터리는 `public`입니다.
저장 공간은 **Cloudflare KV 하나**만 씁니다. D1은 쓰지 않습니다.

## 폴더 구조
```
public/
├── index.html          홈: 예배당 사진 배경 · 바로가기 타일 · 이번 주 안내 · 예배 시간 · 블로그 최신 글
├── about.html          소개 (말씀 · 진/셀 구조 · 섬기는 사람들 · 오시는 길)
├── worship.html        예배 (시간표 · 온라인 예배 · 헌금 계좌 복사 · 예배스케치)
├── events.html         특별사역 (내용은 data/ministries.json 의 events)
├── grow.html           양육 (새가족반 → 더 퀘스천 → 바이블 비기너 → 말씀학교 → 로고스랩)
├── community.html      공동체 (진모임 · 토또모 · 신혼목장 · 아주대 · 수련회 · 동호회 + 블로그 칩 필터)
├── news.html           이번 주 예배&모임 안내
├── welcome/index.html  ★ 태블릿 새가족 소개 (좌우로 넘기는 5장, 2분 동안 손대지 않으면 첫 장으로)
├── welcome/register.html ★ 예배 참석카드 (기본 정보 → 관심과 희망 → 동의). 항목은 data/card.json
├── admin.html          담당자 공간 (비밀번호) — 참석카드 보기/CSV/삭제 · 이번 주 안내 수정(카톡 글 붙여넣기)
├── 404.html
├── assets/css/style.css   공용 디자인 (맨 위 색 변수)
├── assets/css/welcome.css 태블릿 화면 전용
├── assets/css/admin.css   담당자 공간 전용
├── assets/js/main.js      메뉴 · 바닥글 · data 채우기 · 블로그 카드 · 안내
├── assets/js/welcome.js   태블릿 슬라이드
├── assets/js/register.js  참석카드
├── assets/js/admin.js     담당자 공간
└── data/
    ├── site.json       이름 · 말씀 · 예배 시간 · 헌금 계좌 · 사역자 · 주소 · SNS
    ├── ministries.json 양육 과정 · 공동체 모임 소개
    ├── news.json       이번 주 안내 기본값 (간사님이 저장하기 전까지 보임)
    └── blog.json       블로그 글 목록 ← 자동 생성, 손으로 고치지 않음
functions/
├── _lib/auth.js        비밀번호 확인 공용 부품 (틀린 시도 10분에 6번 제한)
└── api/
    ├── admin.js        로그인 확인
    ├── news.js         이번 주 안내 읽기(누구나) / 저장(간사님)
    ├── register.js     참석카드 쓰기(누구나) — 읽기는 불가
    └── registrations.js 참석카드 목록 · 담당 배정 · 삭제(담당자)
tools/
├── fetch_blog.mjs      네이버 블로그 RSS → blog.json
├── pages.py            일반 페이지 처음 만들 때 쓴 생성기 (다시 돌리면 덮어씀)
├── check-wording.py    표기 규칙 (일요일 → 주일)
└── verify.sh           빠른 점검 (JSON · JS 문법 · 표기)
.github/workflows/blog.yml   매일 05:17(한국 시간) 블로그 글 자동 수집 → main 커밋
.github/workflows/check.yml  푸시할 때 빠른 점검
```

## Cloudflare 처음 설정 (한 번만)
1. **Workers & Pages → 만들기 → Pages → Git 연결** → 이 저장소 선택
   - 프로젝트 이름: `kw-enssionworship` (주소가 `kw-enssionworship.pages.dev`가 됨. 이름에 `_`는 쓸 수 없어서 `-` 사용)
   - 프로덕션 브랜치 `main`, 빌드 명령 비움, 빌드 출력 디렉터리 `public`
2. KV `enssion-data`는 만들어져 있고 `wrangler.jsonc`에 연결되어 있습니다. (대시보드 바인딩 설정은 필요 없음)
3. Pages 프로젝트 → **설정 → 변수 및 비밀** → `ADMIN_PASSWORD`를 **비밀(Secret)** 로 추가
4. **배포 → 최신 배포 다시 시도**

KV를 연결하기 전에도 사이트는 열립니다. 이번 주 안내는 `news.json` 기본값이 보이고, 참석카드 저장만 "저장 공간이 아직 연결되지 않았어요"라고 나옵니다.

## 내용 고치기
| 무엇 | 어디서 |
|---|---|
| 이번 주 예배&모임 안내 | 담당자 공간 → 이번 주 안내 수정 (카톡 `[예배&모임 안내]` 글을 붙여 넣으면 자동으로 칸이 채워짐) |
| 예배 시간 · 계좌 · 말씀 · 주소 | `public/data/site.json` |
| 양육 · 공동체 소개 | `public/data/ministries.json` |
| 블로그 글 | 자동 (블로그에 올리면 다음 날 새벽 반영, 바로 하려면 Actions → 블로그 글 수집 → Run workflow) |
| 메뉴 | `public/assets/js/main.js` 맨 위 `NAV` |
| `입력 예정` 표시 | 이름의 뜻 · 비전 (about.html), 주소 (site.json) |

## 태블릿 사용법
- 소개: `/welcome/` 를 열고 홈 화면에 추가해 두면 앱처럼 전체 화면으로 열립니다.
- 참석카드: 소개 화면 `/welcome/` (휴대폰: 짧은 주소 `/card`, QR `/qr` · 함께 쓰는 태블릿: `/welcome/?tablet`)
- 받은 카드: `/admin` → 참석카드. 방문일부터 90일 뒤 자동 삭제 (방금 저장한 카드는 1분쯤 뒤에 보일 수 있음)

## 로컬에서 보기
```bash
python3 -m http.server -d public 8000
```
서버 코드(참석카드 · 담당자 공간)까지 확인하려면 `.dev.vars` 파일에 `ADMIN_PASSWORD=비밀번호`를 적고:
```bash
npx wrangler pages dev public --kv DATA --port 8790
```

## 개인정보
- 참석카드는 KV에 한 사람당 한 개씩 저장되고, 비밀번호가 있어야 볼 수 있습니다.
- 공개 사이트 쪽에는 참석카드를 읽는 주소가 없습니다.
- 가끔 담당자 공간에서 CSV를 받아 두고, 정리가 끝난 카드는 지워 주세요.
