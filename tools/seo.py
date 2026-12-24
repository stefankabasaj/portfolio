"""Deterministic SEO and non-visual form enhancements for the generated portfolio."""
import re
import json

SITE = "https://www.stefkabasaj.com/"
OLD_SITE = "https://stefan-kabasaj.vercel.app/"
TITLE = "Stefan Kabasaj | Tennis Player"
DESCRIPTION = "Stefan Kabasaj, former Sacramento State NCAA Division I tennis team member and Serbian junior tournament winner. Career, results and photography."
PAIRS = [["name=\"name\" placeholder=\" \" required autocomplete=\"name\"","name=\"name\" placeholder=\" \" required maxlength=\"120\" autocomplete=\"name\""],["name=\"email\" placeholder=\" \" required autocomplete=\"email\"","name=\"email\" placeholder=\" \" required maxlength=\"254\" autocomplete=\"email\""],["name=\"org\" placeholder=\" \" autocomplete=\"organization\"","name=\"org\" placeholder=\" \" maxlength=\"160\" autocomplete=\"organization\""],["name=\"msg\" rows=\"6\" placeholder=\" \" required","name=\"msg\" rows=\"6\" placeholder=\" \" maxlength=\"2000\" required"],["{\"@context\":\"https://schema.org\",\"@type\":\"Person\",\"name\":\"Stefan Kabasaj\",\"url\":\"https://stefan-kabasaj.vercel.app/\",\"jobTitle\":[\"Professional tennis player\",\"Tennis coach\"],\"description\":\"Professional tennis player and high-performance coach with Croatian and Serbian roots. NCAA Division I at Sacramento State, now studying Business & Information Technology at the University of Memphis.\",\"birthDate\":\"2001-03-04\",\"height\":\"196 cm\",\"weight\":\"87 kg\",\"nationality\":[\"Croatian\",\"Serbian\"],\"knowsLanguage\":[\"English\",\"Spanish\",\"Croatian\"],\"homeLocation\":{\"@type\":\"Place\",\"name\":\"Novi Sad, Serbia\"},\"alumniOf\":{\"@type\":\"CollegeOrUniversity\",\"name\":\"California State University, Sacramento\"},\"affiliation\":{\"@type\":\"CollegeOrUniversity\",\"name\":\"University of Memphis\"},\"knowsAbout\":[\"Tennis\",\"Tennis coaching\",\"Hitting partner\",\"Photography\",\"Technology\"],\"image\":\"https://stefan-kabasaj.vercel.app/og-image.jpg\"}","{\"@context\":\"https://schema.org\",\"@type\":\"Person\",\"name\":\"Stefan Kabasaj\",\"url\":\"https://stefan-kabasaj.vercel.app/\",\"jobTitle\":[\"Professional tennis player\",\"Tennis coach\"],\"description\":\"Professional tennis player and high-performance coach with Croatian and Serbian roots. NCAA Division I at Sacramento State, now studying Business & Information Technology at the University of Memphis.\",\"birthDate\":\"2001-03-04\",\"height\":\"196 cm\",\"weight\":\"87 kg\",\"nationality\":[\"Croatian\",\"Serbian\"],\"knowsLanguage\":[\"English\",\"Spanish\",\"Croatian\"],\"homeLocation\":{\"@type\":\"Place\",\"name\":\"Novi Sad, Serbia\"},\"alumniOf\":{\"@type\":\"CollegeOrUniversity\",\"name\":\"California State University, Sacramento\"},\"affiliation\":{\"@type\":\"CollegeOrUniversity\",\"name\":\"University of Memphis\"},\"knowsAbout\":[\"Tennis\",\"Tennis coaching\",\"Hitting partner\",\"Photography\",\"Technology\"],\"image\":\"https://stefan-kabasaj.vercel.app/og-image.jpg\",\"@id\":\"https://stefan-kabasaj.vercel.app/#person\",\"mainEntityOfPage\":{\"@id\":\"https://stefan-kabasaj.vercel.app/#profile\"}}"],["{\"@context\":\"https://schema.org\",\"@type\":\"WebSite\",\"name\":\"Stefan Kabasaj — Tennis Portfolio\",\"alternateName\":[\"Stefan Kabasaj\",\"Kabasaj\"],\"url\":\"https://stefan-kabasaj.vercel.app/\",\"inLanguage\":[\"en\",\"es\",\"fr\"],\"about\":{\"@type\":\"Person\",\"name\":\"Stefan Kabasaj\"}}","{\"@context\":\"https://schema.org\",\"@graph\":[{\"@type\":\"WebSite\",\"name\":\"Stefan Kabasaj — Tennis Portfolio\",\"alternateName\":[\"Stefan Kabasaj\",\"Kabasaj\"],\"url\":\"https://stefan-kabasaj.vercel.app/\",\"inLanguage\":[\"en\",\"es\",\"fr\"],\"about\":{\"@id\":\"https://stefan-kabasaj.vercel.app/#person\"},\"@id\":\"https://stefan-kabasaj.vercel.app/#website\"},{\"@type\":\"ProfilePage\",\"@id\":\"https://stefan-kabasaj.vercel.app/#profile\",\"url\":\"https://stefan-kabasaj.vercel.app/\",\"name\":\"Stefan Kabasaj | Tennis Player\",\"description\":\"Stefan Kabasaj, former Sacramento State NCAA Division I tennis team member and Serbian junior tournament winner. Career, results and photography.\",\"mainEntity\":{\"@id\":\"https://stefan-kabasaj.vercel.app/#person\"},\"isPartOf\":{\"@id\":\"https://stefan-kabasaj.vercel.app/#website\"},\"inLanguage\":\"en\"}]}"]]

def enhance(html):
    # Leave generic splitter fixtures unchanged.
    if 'https://stefan-kabasaj.vercel.app/' not in html or '<title>Stefan Kabasaj' not in html:
        return html
    html = re.sub(r'<title>[^<]+</title>', lambda m: '<title>' + TITLE + '</title>', html, count=1)
    html = re.sub(r'(<meta (?:name|property)="(?:description|twitter:description|og:description)" content=")[^"]*("?>)', lambda m: m[1] + DESCRIPTION + m[2], html)
    html = re.sub(r'(<meta (?:name|property)="(?:twitter:title|og:title)" content=")[^"]*("?>)', lambda m: m[1] + TITLE + m[2], html)
    html = re.sub(r'<meta name="keywords"[^>]*>\n', '', html)
    for old, new in PAIRS:
        html = html.replace(old, new, 1)
    head, sep, body = html.partition('</head>')
    if sep:
        seen = set()
        def unique_twitter(match):
            name = match[1]
            if name in seen:
                return ''
            seen.add(name)
            return match[0]
        head = re.sub(r'<meta name="(twitter:[^"]+)"[^>]*>\n?', unique_twitter, head)
        head = head.replace('Stefan Kabasaj — tennis player and coach', 'Stefan Kabasaj — tennis player')
        head = head.replace('Professional tennis player and high-performance coach with Croatian and Serbian roots. NCAA Division I at Sacramento State, now studying Business & Information Technology at the University of Memphis.', 'Former NCAA Division I tennis player at Sacramento State, ranked No. 2 in Serbia at U18 level, with Croatian and Serbian roots.')
        head = head.replace('"jobTitle":["Professional tennis player","Tennis coach"]', '"jobTitle":"Tennis player"')
        head = head.replace('content="Stefan Kabasaj — Tennis Portfolio"', 'content="Stefan Kabasaj"')
        def link_person(match):
            data = json.loads(match[2])
            if "@graph" in data:
                for node in data["@graph"]:
                    if node.get("@type") == "WebSite":
                        node["name"] = "Stefan Kabasaj"
                        node["alternateName"] = ["Stefan Kabasaj — Tennis Portfolio", "Kabasaj"]
                return match[1] + json.dumps(data, ensure_ascii=False, separators=(",", ":")) + match[3]
            if data.get("@type") != "Person":
                return match[0]
            data["description"] = "Tennis player from Novi Sad, Serbia. Former member of Sacramento State's NCAA Division I men's tennis team (2022) and winner of multiple Serbian junior singles tournaments."
            data["sameAs"] = ["https://hornetsports.com/sports/mens-tennis/roster/stefan-kabasaj/7564","https://www.world.tennis/en/players/stefan-kabasaj/800465483/srb/mt/S/overview/","https://sportsprosconnect.com/profiles/stefankabasaj/","https://www.touchtennis.com/gb/stefan-kabasaj-8180","https://opendorse.com/profile/stefan-kabasaj"]
            data["subjectOf"] = {"@type": "Article", "url": "https://hornetsports.com/news/2021/12/9/12_9_2021_541.aspx"}
            data["subjectOf"]["headline"] = "Men's Tennis Signs Stefan Kabasaj"
            data["subjectOf"]["datePublished"] = "2021-12-09"
            data["subjectOf"]["publisher"] = {"@type": "Organization", "name": "Sacramento State Athletics"}
            return match[1] + json.dumps(data, ensure_ascii=False, separators=(",", ":")) + match[3]
        head = re.sub(r'(<script type="application/ld\+json">)([\s\S]*?)(</script>)', link_person, head)
        html = head + sep + body
    assets = dict(re.findall(r"var ([A-Z][A-Z0-9_]*) = '(img/[A-Za-z0-9_.-]+)'", html))
    def image(match):
        tag = match[0]
        key = re.search(r'\bdata-img="([A-Z0-9_]+)"', tag)
        if not key or key[1] not in assets or 'loading="lazy"' not in tag or re.search(r'\bsrc=', tag) or 'data-dsrc=' in tag or not re.search(r'\balt="[^"]+"', tag):
            return tag
        return tag[:-1] + ' src="' + assets[key[1]] + '">'
    html = re.sub(r'<img\b[^>]*>', image, html, flags=re.I)
    # the site lives on its own domain; the old Vercel address only redirects there
    return html.replace(OLD_SITE, SITE)
