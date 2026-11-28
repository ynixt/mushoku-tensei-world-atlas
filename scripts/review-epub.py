"""Index names by chapter in a local EPUB and inspect selected paragraphs."""

import argparse
from collections import Counter
from html import unescape
from posixpath import dirname, join, normpath
import re
from urllib.parse import unquote
from xml.etree import ElementTree
from zipfile import ZipFile


CHAPTER = re.compile(r'^(?:chapter|capítulo|capitulo)\s+(\d+(?:\.\d+)?)\b', re.I)
SPECIAL = re.compile(
    r'^(prologue|prólogo|epilogue|epílogo|side story|história paralela|interlude|interlúdio|interludio|extra chapter|capítulo extra)\b',
    re.I,
)
DEFAULT_NAMES = 'Rudeus|Rudy,Paul,Zenith,Lilia|Lylia,Roxy,Sylphiette|Sylphie|Sylphy|Sylph|Silphie|Fitz|Fitts,Eris,Ghislaine|Ghyslaine|Ghislaine|Girenu,Ruijerd|Ruijerd|Rujierd,Norn,Aisha,Orsted|Orstead|Dragon God,Hitogami|Man-God|Man God|Human God,Nanahoshi|Shizuka|Silent Sevenstar,Zanoba,Cliff,Elinalise|Elinalize|Erinarize,Geese|Gisu,Talhand|Tallhand,Ariel,Luke,Linia|Rinia|Linnea,Pursena|Pursenia,Juliette|Juliet|Julie,Badigadi|Badigardi|Badi,Kishirika|Kishirica,Atoferatofe|Atofe,Perugius,Laplace,Pax,Randolph,Soldat|Zoldat,Sara|Sarah,Suzanne,Timothy,Mimir,Patris,Gal Farion|Gall Farion|Gall Falion|Gal Falion,Nina,Gino|Jino,Isolte|Isolde,Reida|Reida Reia,Auber|Ober,Sandor|Sándor|Alex|Kalman II,Doga|Dohga,Moore|Moure,Almanfi|Arumanfi,Sylvaril|Silvaril,Philip|Phillip,Hilda,Sauros,Therese|Theresa,Claire|Clair,Carlisle|Carlyle,Gustav,Gyes,Minitona,Tersena,Ginger,Jinas|Jenius|Jenas|Genus,Darius,Pilemon|Philemon,Grabell|Grabel,Lucy,Lara,Ars,Sieghart|Sieg|Siegheart,Lily|Lili,Christina|Christina Greyrat,Alek|Alexander|Kalman III'


def tag(element):
    return element.tag.rsplit('}', 1)[-1]


def read_xml(book, member):
    raw = book.read(member).decode('utf-8-sig')
    # Some editions use HTML entities in their XHTML files.
    raw = re.sub(r'&[a-z][a-z0-9]+;', lambda match: match[0] if match[0] in {
        '&amp;', '&lt;', '&gt;', '&apos;', '&quot;',
    } else unescape(match[0]), raw, flags=re.I)
    return ElementTree.fromstring(raw)


def chapter_key(title):
    numbered = CHAPTER.match(title)
    if numbered:
        return numbered[1]
    special = SPECIAL.match(title)
    if special:
        return ' '.join(title.casefold().split())
    return None


def member_path(parent, href):
    return normpath(join(dirname(parent), unquote(href.split('#', 1)[0])))


def chapter_starts(book, package, opf):
    for item in package.iter():
        if tag(item) != 'item':
            continue
        href = item.get('href', '')
        if item.get('media-type') == 'application/x-dtbncx+xml':
            member = member_path(opf, href)
            for point in read_xml(book, member).iter():
                if tag(point) != 'navPoint':
                    continue
                label = next((child for child in point if tag(child) == 'navLabel'), None)
                content = next((child for child in point if tag(child) == 'content'), None)
                if label is not None and content is not None:
                    yield member_path(member, content.get('src')), ' '.join(''.join(label.itertext()).split())
            return
        if 'nav' in item.get('properties', '').split():
            member = member_path(opf, href)
            nav = next((el for el in read_xml(book, member).iter() if tag(el) == 'nav'
                        and any(key.endswith('}type') and value == 'toc' for key, value in el.attrib.items())), None)
            if nav is not None:
                for link in nav.iter():
                    if tag(link) == 'a' and link.get('href'):
                        yield member_path(member, link.get('href')), ' '.join(''.join(link.itertext()).split())
                return


def read_sections(path):
    with ZipFile(path) as book:
        container = read_xml(book, 'META-INF/container.xml')
        opf = next(item.get('full-path') for item in container.iter() if tag(item) == 'rootfile')
        package = read_xml(book, opf)
        hrefs = {item.get('id'): item.get('href') for item in package.iter() if tag(item) == 'item'}
        starts = dict(chapter_starts(book, package, opf))
        current = None
        for item in package.iter():
            if tag(item) != 'itemref' or item.get('linear') == 'no':
                continue
            href = hrefs.get(item.get('idref'))
            if not href or not href.lower().endswith(('.html', '.xhtml')):
                continue
            member = member_path(opf, href)
            root = read_xml(book, member)
            body = next((element for element in root.iter() if tag(element) == 'body'), None)
            if body is None:
                continue
            if member in starts or not starts:
                title = starts[member] if starts else next(
                    (''.join(element.itertext()).strip() for element in root.iter() if tag(element) == 'title'), '',
                )
                if title and chapter_key(title):
                    if not current or chapter_key(title) != chapter_key(current[0]):
                        current = (title, [])
                        yield current
                else:
                    current = None
            if current:
                for index, element in enumerate((element for element in body.iter() if tag(element) == 'p'), 1):
                    text = ' '.join(''.join(element.itertext()).split())
                    if text:
                        current[1].append((member, index, text))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('epub')
    parser.add_argument('--chapter', help='Chapter number or text from a special chapter title')
    parser.add_argument('--names', default=DEFAULT_NAMES, help='Comma-separated names, with | between spelling variants')
    parser.add_argument('--find', help='Show matching paragraphs in the selected chapter, using this regular expression')
    parser.add_argument('--limit', type=int, default=12, help='Maximum matches emitted for one chapter')
    args = parser.parse_args()
    if args.find and not args.chapter:
        parser.error('--find requires --chapter')
    patterns = {
        variants.split('|')[0]: re.compile(r'(?<!\w)(?:' + '|'.join(map(re.escape, variants.split('|'))) + r')(?!\w)', re.I)
        for variants in map(str.strip, args.names.split(',')) if variants
    }
    sections = list(read_sections(args.epub))
    for title, paragraphs in sections:
        if not paragraphs:
            continue
        if args.chapter:
            key = chapter_key(title)
            matches = key == args.chapter if re.fullmatch(r'\d+(?:\.\d+)?', args.chapter) else args.chapter.casefold() in title.casefold()
            if not matches:
                continue
        print(f'{title} · {len(paragraphs)} paragraphs')
        if args.find:
            search = re.compile(args.find, re.I)
            hits = ((file, index, paragraph) for file, index, paragraph in paragraphs if search.search(paragraph))
            for count, (file, index, paragraph) in enumerate(hits):
                if count >= args.limit:
                    break
                print(f'  {file} ¶{index}: {paragraph[:300]}')
        else:
            counts = Counter(name for _, _, paragraph in paragraphs for name, pattern in patterns.items() if pattern.search(paragraph))
            print('  ' + ', '.join(f'{name} {count}' for name, count in counts.most_common()))
    if not sections:
        parser.exit(1, 'No chapters found in the EPUB reading order.\n')


if __name__ == '__main__':
    main()
