# 12/20 사장: 네이버용 한국어 전용 사이트맵. sitemap.xml에서 /ko/ 주소만 골라 sitemap-ko.xml을 만든다.
# 12/24 실험1: /x/ 실험 쪽은 주소에 /ko/가 없어도 <html lang="ko">면 넣는다(자동 갱신이 손으로 넣은 줄을 지우던 것 막음).
import os, re
s = open('sitemap.xml', encoding='utf-8').read()
urls = re.findall(r'<url>.*?</url>', s, re.S)
def is_ko(u):
    loc = re.search(r'<loc>https://sajudelo\.com(/[^<]*)</loc>', u)
    if not loc: return False
    path = loc.group(1)
    if path.startswith('/ko/'): return True
    if path.startswith('/x/'):
        f = path.lstrip('/') + ('index.html' if path.endswith('/') else '')
        try: head = open(f, encoding='utf-8').read(400)
        except OSError: return False
        return re.search(r'<html[^>]*\blang="ko"', head) is not None
    return False
ko = [u for u in urls if is_ko(u)]
out = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + '\n'.join(ko) + '\n</urlset>\n'
open('sitemap-ko.xml', 'w', encoding='utf-8').write(out)
print(len(ko), 'ko urls')
