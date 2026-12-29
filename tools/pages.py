# 일반 페이지(public/*.html)를 같은 머리 부분으로 한 번에 만듭니다. 처음 세팅용.
# 이후에는 각 HTML 파일을 직접 고쳐도 됩니다. (다시 실행하면 덮어씀)
import pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent / "public"

HEAD = """<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:type" content="website">
<meta property="og:locale" content="ko_KR">
<meta property="og:site_name" content="엔션워십 · 경원교회 청년부">
<meta property="og:image" content="https://kw-enssionworship.pages.dev/images/og.jpg?v=4">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="https://kw-enssionworship.pages.dev/images/og.jpg?v=4">
<meta name="theme-color" content="#1c2846">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Gowun+Batang&display=swap">
<link rel="stylesheet" href="/assets/css/style.css">
</head>
<body data-page="{page}">
<header id="site-header"></header>
<main>
{body}
</main>
<footer id="site-footer"></footer>
<script src="/assets/js/main.js" defer></script>
</body>
</html>
"""

def head(title, lead):
    return f"""<section class="page-head"><div class="container"><h1>{title}</h1><p>{lead}</p></div></section>"""

PAGES = {}

PAGES["index"] = dict(page="home", title="엔션워십 | 경원교회 청년부", desc="수원 영통 · 아주대 근처 경원교회 청년부 엔션워십. 주일 오후 4시에 함께 예배해요.", body="""
<section class="home-intro" aria-labelledby="home-title">
  <img class="hero-bg" src="/images/hero-group.webp" alt="수련회에서 다 함께 손을 흔드는 엔션워십 청년들" fetchpriority="high" width="1280" height="570">
  <div class="container">
   <div class="intro-copy">
    <p class="intro-label">수원 영통 · 경원교회 청년부</p>
    <h1 id="home-title">함께 예배하는<br><span>주일 오후 4시</span><br class="dt"> 엔션워십</h1>
    <p class="intro-description"><span data-site="theme"></span> <span class="ref">· <span data-site="verseRef"></span></span></p>
    <div class="intro-actions">
      <a class="btn btn-glow" href="/welcome/">새가족 등록</a>
      <a class="btn btn-ghost" href="/about#visit">처음 오시는 길</a>
    </div>
    <p class="intro-note">본당 예배 · <a data-site-href="online.live" href="#" target="_blank" rel="noopener">유튜브 생중계</a>로도 함께해요</p>
   </div>
  </div>
</section>

<nav class="tiles container" aria-label="바로가기">
  <ul>
    <li><a href="/about"><span class="tile-ico"><svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M24 6v9M19.5 10.5h9"/><path d="M9 41V24l15-8.5L39 24v17"/><path d="M20 41v-9h8v9"/></svg></span><span class="tile-txt"><strong>소개</strong><small>비전 · 섬기는 사람들</small></span></a></li>
    <li><a href="/worship"><span class="tile-ico"><svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="24" cy="24" r="16"/><path d="M24 14v10l7 4.5"/></svg></span><span class="tile-txt"><strong>예배</strong><small>오후 4시 · 온라인</small></span></a></li>
    <li><a href="/grow"><span class="tile-ico"><svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M24 41V22"/><path d="M24 29c-8 0-12-5-12-12 8 0 12 5 12 12Z"/><path d="M24 22c0-7 4-12 12-12 0 7-4 12-12 12Z"/></svg></span><span class="tile-txt"><strong>신앙훈련</strong><small>새가족반 · 말씀학교</small></span></a></li>
    <li><a href="/community"><span class="tile-ico"><svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="17" cy="18" r="6"/><circle cx="32" cy="20" r="5"/><path d="M5 40c0-7 5-12 12-12s12 5 12 12"/><path d="M30 29c6 0 11 4 13 11"/></svg></span><span class="tile-txt"><strong>공동체</strong><small>진 소개 · 캠퍼스</small></span></a></li>
    <li><a href="/news"><span class="tile-ico"><svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="10" y="6" width="28" height="36" rx="3"/><path d="M16 15h16M16 22h16M16 29h10"/></svg></span><span class="tile-txt"><strong>이번 주 안내</strong><small>예배 · 모임 일정</small></span></a></li>
    <li><a href="/welcome/"><span class="tile-ico"><svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 24l9 9 19-19"/></svg></span><span class="tile-txt"><strong>새가족 등록</strong><small>소개 보고 카드 쓰기</small></span></a></li>
  </ul>
</nav>

<section class="section">
  <div class="container">
    <div class="section-head"><h2>이번 주 예배 &amp; 모임</h2><a href="/news">전체 보기</a></div>
    <div class="notice" data-campaign hidden></div>
    <ul class="rows" data-news="5"></ul>
  </div>
</section>

<section class="section">
  <div class="container">
    <div class="section-head"><h2>예배 시간</h2><a href="/worship">예배 안내</a></div>
    <div class="times" data-times></div>
  </div>
</section>

<section class="section">
  <div class="container">
    <div class="section-head"><h2>특별사역</h2><a href="/events">자세히 보기</a></div>
    <div class="events is-mini" data-events></div>
  </div>
</section>

<section class="section">
  <div class="container">
    <div class="welcome-band">
      <div>
        <h2>처음 오셨나요?</h2>
        <p>혼자 와도 괜찮아요. 새가족반에서 청년부를 천천히 소개해 드려요. 대학생, 직장인 모두 환영해요.</p>
      </div>
      <div class="btn-row">
        <a class="btn btn-dusk" href="/welcome/">새가족 등록</a>
        <a class="btn btn-ghost" href="/jin">진 소개 보기</a>
      </div>
    </div>
  </div>
</section>

<section class="section">
  <div class="container">
    <div class="section-head"><h2>청년부 이야기</h2><a href="https://blog.naver.com/didrmswn" target="_blank" rel="noopener">블로그에서 더 보기</a></div>
    <div class="posts" data-posts data-limit="6"></div>
  </div>
</section>
""")

PAGES["about"] = dict(page="about", title="소개 | 엔션워십", desc="경원교회 청년부 엔션워십을 소개합니다.", body=head("엔션워십을 소개해요", "수원 영통 · 아주대 근처에서 20·30 청년들이 함께 예배하고 삶을 나누는 경원교회 청년부입니다.") + """
<section class="section">
  <div class="container prose">
    <blockquote class="scripture"><span data-site="verse"></span><cite><span data-site="verseRef"></span> · 2027년 말씀 「<span data-site="theme"></span>」</cite></blockquote>
    <p>엔션워십은 대학생과 직장인, 신혼부부까지 함께 모이는 청년 공동체입니다. 주일 오후 4시에 예배하고, 예배 후에는 진모임으로 한 주의 말씀과 기도제목을 나눕니다.</p>
    <p class="slogan" data-site="slogan"></p>
    <p class="motto" lang="en" translate="no">Enssion Worship · <span data-site="motto"></span></p>
  </div>
</section>

<section class="section">
  <div class="container">
    <div class="section-head"><h2>이렇게 모여요</h2></div>
    <ul class="rows">
      <li><span class="row-title">진</span><span class="row-meta">청년부의 기본 공동체예요. 반기마다 새로 편성해요.</span></li>
      <li><span class="row-title">셀</span><span class="row-meta">진 안의 작은 모임이에요. 셀장과 함께 매주 나눠요.</span></li>
      <li><span class="row-title">신혼목장</span><span class="row-meta">신혼부부와 아기를 키우는 가정이 함께해요.</span></li>
      <li><span class="row-title">대표단 · 셀장단</span><span class="row-meta">청년부를 함께 섬기는 리더 모임이에요.</span></li>
    </ul>
  </div>
</section>

<section class="section">
  <div class="container">
    <div class="section-head"><h2>섬기는 사람들</h2></div>
    <ul class="staff" id="staff-list"></ul>
  </div>
</section>

<section class="section" id="visit">
  <div class="container">
    <div class="section-head"><h2>오시는 길</h2></div>
    <ul class="rows">
      <li><span class="row-title">주소</span><span class="row-meta" data-site="address"></span></li>
      <li><span class="row-title">전화</span><span class="row-meta"><a data-tel href="#"></a></span></li>
      <li><span class="row-title">가까운 곳</span><span class="row-meta">아주대 · 아주대병원 · 삼성전자 수원캠퍼스 인근</span></li>
      <li><span class="row-title">예배 장소</span><span class="row-meta"><span data-site="place"></span> (엔션워십 · 수요큐티예배 · 금요기도회)</span></li>
      <li><span class="row-title">지도 보기</span><span class="row-meta" id="map-links"></span></li>
      <li><span class="row-title">교회 홈페이지</span><span class="row-meta" id="church-links"></span></li>
      <li><span class="row-title">처음 오셨다면</span><span class="row-meta">예배 전에 조금 일찍 오시면 안내해 드려요. 참석카드를 써 주시면 새가족반과 진으로 연결해 드려요.</span></li>
    </ul>
  </div>
</section>
<script>
  fetch('/data/site.json').then(r => r.json()).then(s => {
    document.getElementById('staff-list').innerHTML = s.staff.map(p => `<li><strong>${p.name}</strong><span>${p.role}</span></li>`).join('');
    const t = document.querySelector('[data-tel]'); t.textContent = s.phone; t.href = 'tel:' + s.phone;
    document.getElementById('church-links').innerHTML = s.churchLinks.map(m => `<a href="${m.href}" target="_blank" rel="noopener">${m.name}</a>`).join(' · ');
    document.getElementById('map-links').innerHTML = s.mapLinks.map(m => `<a href="${m.href}" target="_blank" rel="noopener">${m.name}</a>`).join(' · ');
  });
</script>
""")

PAGES["worship"] = dict(page="worship", title="예배 | 엔션워십", desc="엔션워십 예배 시간과 온라인 예배, 헌금 안내.", body=head("예배", "주일 오후 4시 엔션워십을 중심으로, 주중에도 말씀과 기도로 함께해요.") + """
<section class="section">
  <div class="container">
    <div class="times" data-times="full"></div>
  </div>
</section>

<section class="section" id="order">
  <div class="container">
    <div class="section-head"><h2>주일 예배 순서</h2></div>
    <ol class="order" data-order></ol>
  </div>
</section>
<section class="section" id="online">
  <div class="container">
    <div class="section-head"><h2>온라인 예배</h2></div>
    <p class="lead" data-site="online.note"></p>
    <a class="btn btn-dusk" data-site-href="online.live" href="#" target="_blank" rel="noopener">유튜브 생중계 보기</a>
  </div>
</section>

<section class="section" id="offering">
  <div class="container">
    <div class="section-head"><h2>헌금</h2></div>
    <div class="account">
      <div class="bank"><span data-site="offering.bank"></span> · 예금주 <span data-site="offering.holder"></span></div>
      <div class="num" id="account-num" data-site="offering.account"></div>
      <p data-site="offering.memo"></p>
      <button class="btn btn-glow" type="button" data-copy data-copy-from="#account-num">계좌번호 복사</button>
    </div>
  </div>
</section>

<section class="section">
  <div class="container">
    <div class="section-head"><h2>예배 스케치</h2><a href="https://blog.naver.com/didrmswn" target="_blank" rel="noopener">블로그</a></div>
    <div class="posts" data-posts="예배스케치,큐티,기도" data-limit="6"></div>
  </div>
</section>
""")

PAGES["grow"] = dict(page="grow", title="신앙훈련 | 엔션워십", desc="새가족반부터 말씀학교까지, 엔션워십 신앙훈련 과정.", body=head("신앙훈련", "처음 오신 분부터 말씀을 깊이 알고 싶은 분까지, 단계별로 함께 자라요.") + """
<section class="section">
  <div class="container">
    <ol class="steps" data-steps></ol>
  </div>
</section>
<section class="section">
  <div class="container">
    <div class="section-head"><h2>삶의 훈련</h2></div>
    <div class="groups" data-groups="life"></div>
  </div>
</section>
<section class="section">
  <div class="container">
    <div class="section-head"><h2>신앙훈련 이야기</h2></div>
    <div class="posts" data-posts="새가족,교육" data-limit="6"></div>
  </div>
</section>
""")

PAGES["community"] = dict(page="community", title="공동체 | 엔션워십", desc="진모임, 토요또래모임, 신혼목장, 아주대 캠퍼스, 수련회까지.", body=head("공동체", "예배 밖에서도 삶을 나눠요. 진모임부터 캠퍼스, 동호회까지 함께하는 자리가 많아요.") + """
<section class="section">
  <div class="container">
    <div class="groups" data-groups></div>
    <a class="mission-link" href="/jin"><strong>진 소개</strong><span>첫 방문부터 진 편성까지</span></a>
    <a class="mission-link" href="https://2027-php-kwchurch.pages.dev/" target="_blank" rel="noopener"><strong>2027 필리핀 단기선교 ↗</strong><span>2월 21일 ~ 27일 · 까비떼 · 선교 홈페이지 보기</span></a>
  </div>
</section>
<section class="section">
  <div class="container">
    <div class="section-head"><h2>공동체 이야기</h2><a href="https://blog.naver.com/didrmswn" target="_blank" rel="noopener">블로그</a></div>
    <div class="filters" data-post-filter="community-posts"></div>
    <div class="posts" id="community-posts" data-posts data-limit="12"></div>
  </div>
</section>
""")

PAGES["events"] = dict(page="events", title="특별사역 | 엔션워십", desc="엔션투게더, 필리핀 선교, 수련회, 진소풍, 또래모임. 엔션워십의 특별한 자리.", body=head("특별사역", "예배 밖에서 함께 웃고 쉬고 섬기는 자리예요. 처음 온 분도 편하게 오세요.") + """
<section class="section">
  <div class="container">
    <div class="events" data-events></div>
  </div>
</section>
<section class="section">
  <div class="container">
    <div class="section-head"><h2>2027년 일정</h2><a href="/news">이번 주 안내</a></div>
    <ol class="year" data-year></ol>
    <p class="lead">일정은 바뀔 수 있어요. 시간과 장소는 이번 주 안내에서 알려 드려요.</p>
  </div>
</section>
""")

PAGES["jin"] = dict(page="jin", title="진 소개 | 엔션워십", desc="예배의 은혜를 삶으로 이어가는 청년부 소그룹, 진.", body=head("당신을 기억하는 작은 공동체, 진", "진은 예배의 은혜를 삶으로 이어가며 서로를 알아가고 기도하는 청년부 소그룹이에요.") + """
<section class="section">
  <div class="container">
    <img class="photo" src="/images/c-jin.webp" alt="식탁과 테이블에 둘러앉아 함께 웃는 진모임 청년들" width="1400" height="1400">
    <div class="section-head"><h2>진에서는 무엇을 하나요?</h2></div>
    <ul class="rows">
      <li><span class="row-title">주일 예배 후</span><span class="row-meta">말씀과 삶을 나눠요.</span></li>
      <li><span class="row-title">주중에</span><span class="row-meta">큐티와 기도제목을 나눠요.</span></li>
      <li><span class="row-title">함께</span><span class="row-meta">식사하고 서로의 일상을 응원해요.</span></li>
      <li><span class="row-title">처음이라면</span><span class="row-meta">진장이 공동체에 적응하도록 도와요.</span></li>
    </ul>
  </div>
</section>
<section class="section">
  <div class="container">
    <div class="section-head"><h2>처음 만남부터 진 편성까지</h2></div>
    <ol class="steps">
      <li><h3>환영과 안내</h3><div class="when">첫 방문</div><p>새가족 스텝과 만나 예배를 안내받아요.</p></li>
      <li><h3>서로 알아가기</h3><div class="when">새가족 안내</div><p>관심사, 일정, 신앙 여정에 맞추어 이야기를 나눠요.</p></li>
      <li><h3>함께 정하기</h3><div class="when">진 연결</div><p>담당자가 상황을 살펴보고 잘 맞는 진을 안내해요.</p></li>
      <li><h3>함께 자라기</h3><div class="when">공동체 생활</div><p>말씀, 교제, 기도를 통해 믿음을 쌓아가요.</p></li>
    </ol>
  </div>
</section>
<section class="section">
  <div class="container">
    <img class="photo" src="/images/jin-friends.webp?v=2" alt="모임에서 함께 웃는 청년들" width="960" height="540" loading="lazy">
    <div class="welcome-band">
      <div>
        <h2>어떤 진에 가게 되나요?</h2>
        <p>대학생, 직장인 등 각자의 상황을 살펴 담당자가 안내해 드려요.</p>
      </div>
      <div class="btn-row"><a class="btn btn-dusk" href="/welcome/register">예배 참석카드 작성</a></div>
    </div>
  </div>
</section>
""")

PAGES["news"] = dict(page="news", title="이번 주 안내 | 엔션워십", desc="이번 주 엔션워십 예배와 모임 안내.", body=head("이번 주 예배 &amp; 모임", "매주 토요일에 새 안내가 올라와요.") + """
<section class="section">
  <div class="container">
    <div class="section-head"><h2>안내</h2><span class="lead" data-news-updated style="margin:0"></span></div>
    <div class="notice" data-campaign hidden></div>
    <ul class="rows" data-news></ul>
  </div>
</section>
<section class="section">
  <div class="container">
    <div class="section-head"><h2>헌금 계좌</h2></div>
    <div class="account">
      <div class="bank"><span data-site="offering.bank"></span> · 예금주 <span data-site="offering.holder"></span></div>
      <div class="num" id="account-num" data-site="offering.account"></div>
      <p data-site="offering.memo"></p>
      <button class="btn btn-glow" type="button" data-copy data-copy-from="#account-num">계좌번호 복사</button>
    </div>
  </div>
</section>
""")

PAGES["404"] = dict(page="404", title="페이지를 찾을 수 없어요 | 엔션워십", desc="주소가 바뀌었거나 없는 페이지예요.", body=head("페이지를 찾을 수 없어요", "주소가 바뀌었거나 없는 페이지예요.") + """
<section class="section"><div class="container btn-row">
  <a class="btn btn-dusk" href="/">홈으로</a><a class="btn btn-ghost" href="/news">이번 주 안내</a>
</div></section>
""")

for name, p in PAGES.items():
    (ROOT / f"{name}.html").write_text(HEAD.format(**p), encoding="utf-8")
    print("wrote", name)
