// 네이버 블로그(청년부) RSS를 읽어 public/data/blog.json 을 만듭니다.
// 사용: node tools/fetch_blog.mjs   (GitHub Actions 가 하루 한 번 자동 실행)
// 파일에서 읽기(테스트용): node tools/fetch_blog.mjs path/to/rss.xml
import { readFile, writeFile } from "node:fs/promises";

const BLOG_ID = "didrmswn";
const RSS_URL = `https://rss.blog.naver.com/${BLOG_ID}.xml`;
const OUT = new URL("../public/data/blog.json", import.meta.url);

const decode = (s = "") =>
  s.replace(/<!\[CDATA\[|\]\]>/g, "")
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'").replace(/&amp;/g, "&").trim();

const pick = (xml, tag) => {
  const m = xml.match(new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`));
  return m ? decode(m[1]) : "";
};

// 검색용으로 길게 붙인 제목을 화면용으로 줄임
function cleanTitle(raw) {
  let t = raw
    .replace(/^\d{4}년\s*/, "")
    .replace(/^(수원\s*)?경원교회\s*청년부\s*(예배\s*스케치)?\s*(\([\d.]+\))?\s*[-–|]\s*/, "")
    .replace(/^수원경원교회\s*청년부\s*(\([\d.]+\))?\s*[-–]\s*/, "")
    .replace(/^\[[^\]]+\]\s*/, "");
  // '|' 나 '｜' 로 나뉘면 가장 뜻이 많은(긴) 조각
  const parts = t.split(/\s*[|｜]\s*/).filter(Boolean);
  if (parts.length > 1) t = parts.sort((a, b) => b.length - a.length)[0];
  // 쉼표 뒤로 이어지는 지역·키워드 나열은 자름
  const segs = t.split(/\s*,\s*/);
  let out = segs[0];
  for (const s of segs.slice(1)) {
    if (out.length >= 28) break;
    out += ", " + s;
  }
  return out.replace(/\s+/g, " ").trim();
}

const cleanCategory = (c) => c.replace(/^\d{2}\/\d{2}년\s*/, "").trim();

function excerpt(desc) {
  const text = desc.replace(/<img[^>]*>/g, "").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
  return text.length > 110 ? text.slice(0, 110).replace(/\s\S*$/, "") + "…" : text;
}

async function main() {
  const local = process.argv[2];
  const xml = local
    ? await readFile(local, "utf8")
    : await (await fetch(RSS_URL, { headers: { "user-agent": "Mozilla/5.0 (blog-feed-sync)" } })).text();
  const items = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map((m) => m[1]);
  if (!items.length) throw new Error("RSS 에서 글을 찾지 못했어요.");

  const posts = items.map((it) => {
    const desc = pick(it, "description");
    const img = desc.match(/<img[^>]+src="([^"]+)"/);
    const raw = pick(it, "title");
    return {
      title: cleanTitle(raw),
      fullTitle: raw,
      link: pick(it, "guid") || pick(it, "link").replace(/\?.*$/, ""),
      // 한국 시간 기준 날짜
      date: new Date(new Date(pick(it, "pubDate")).getTime() + 9 * 3600e3).toISOString().slice(0, 10),
      category: cleanCategory(pick(it, "category")),
      thumb: img ? img[1].replace(/\?type=\w+$/, "?type=w2") : "",
      excerpt: excerpt(desc),
    };
  });

  const data = { source: `https://blog.naver.com/${BLOG_ID}`, fetchedAt: new Date().toISOString(), posts };
  await writeFile(OUT, JSON.stringify(data, null, 2) + "\n");
  console.log(`blog.json: ${posts.length}개 글`);
}

main().catch((e) => { console.error(e); process.exit(1); });
