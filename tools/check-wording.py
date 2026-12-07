# 표기 규칙 검사: '일요일' 대신 '주일', 날짜 뒤 '(일)' 대신 '(주일)'
import pathlib, re, sys
root = pathlib.Path(__file__).resolve().parent.parent
bad = []
for p in list((root / "public").rglob("*.html")) + list((root / "public" / "data").glob("*.json")):
    if p.name == "blog.json":
        continue  # 블로그 원문 제목은 그대로 둠
    for i, line in enumerate(p.read_text(encoding="utf-8").splitlines(), 1):
        if "일요일" in line or re.search(r"\(일\)", line):
            bad.append(f"{p.relative_to(root)}:{i}: {line.strip()[:80]}")
print("\n".join(bad) or "표기 규칙 OK")
sys.exit(1 if bad else 0)
