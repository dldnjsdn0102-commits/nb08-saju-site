# 12/20 사장: 네이버용 한국어 전용 사이트맵. sitemap.xml에서 /ko/ 주소만 골라 sitemap-ko.xml을 만든다.
import re
s = open('sitemap.xml', encoding='utf-8').read()
urls = re.findall(r'<url>.*?</url>', s, re.S)
ko = [u for u in urls if re.search(r'<loc>https://sajudelo\.com/ko/', u)]
out = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + '\n'.join(ko) + '\n</urlset>\n'
open('sitemap-ko.xml', 'w', encoding='utf-8').write(out)
print(len(ko), 'ko urls')
