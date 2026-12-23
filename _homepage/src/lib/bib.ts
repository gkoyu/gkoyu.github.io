/** Reads content/papers.bib: standard BibTeX plus a few fields that only the site uses. */
const SITE_FIELDS = ['abbr', 'short', 'tags', 'image', 'summary', 'abstract', 'code', 'project', 'slides', 'video', 'pdf', 'pdf_label', 'remark'];

export interface Paper {
  key: string;
  title: string;
  authors: string[];
  venue: string;
  year: string;
  url?: string;
  preprint: boolean;
  tags: string[];
  bibtex: string;
  extra: Record<string, string>;
}

const ACCENTS: Record<string, string> = { "'": '\u0301', '`': '\u0300', '^': '\u0302', '"': '\u0308', '~': '\u0303', c: '\u0327', v: '\u030c', '=': '\u0304' };

function plain(s: string) {
  return s
    .replace(/\\(['`^"~=]|[cv](?=[\s{]))\s*\{?\\?([a-zA-Z])\}?/g, (_, a, ch) => (ch + ACCENTS[a]).normalize('NFC'))
    .replace(/\\([&%$#_])/g, '$1')
    .replace(/[{}]/g, '')
    .replace(/---?/g, '–')
    .replace(/\s+/g, ' ')
    .trim();
}

function parseEntries(src: string) {
  const entries: { type: string; key: string; fields: [string, string][] }[] = [];
  const head = /@(\w+)\s*\{\s*([^,\s{}]+)\s*,/g;
  const text = src.replace(/^[ \t]*%.*$/gm, '');
  let m: RegExpExecArray | null;
  while ((m = head.exec(text))) {
    const [, type, key] = m;
    const fields: [string, string][] = [];
    let i = head.lastIndex;
    const fail = (why: string): never => {
      throw new Error(`content/papers.bib：条目 “${key}” ${why}`);
    };
    for (;;) {
      while (/[\s,]/.test(text[i] ?? '')) i++;
      if (text[i] === '}') break;
      const f = /^([\w-]+)\s*=\s*/.exec(text.slice(i, i + 80));
      if (!f) fail(`在 “${text.slice(i, i + 30).trim() || '文件末尾'}” 附近格式不对，检查是否漏了逗号或大括号`);
      i += f![0].length;
      let value = '';
      if (text[i] === '{' || text[i] === '"') {
        const quoted = text[i] === '"';
        const start = ++i;
        let depth = 0;
        for (; i < text.length; i++) {
          const c = text[i];
          if (c === '\\') i++;
          else if (quoted && c === '"' && depth === 0) break;
          else if (c === '{') depth++;
          else if (c === '}' && depth-- === 0) break;
        }
        if (i >= text.length) fail(`的 ${f![1]} 字段少了结尾的括号`);
        value = text.slice(start, i++);
      } else {
        const start = i;
        while (i < text.length && !/[,}\s]/.test(text[i])) i++;
        value = text.slice(start, i);
      }
      fields.push([f![1].toLowerCase(), value.replace(/\s+/g, ' ').trim()]);
    }
    head.lastIndex = i;
    entries.push({ type: type.toLowerCase(), key, fields });
  }
  return entries;
}

export function parseBib(src: string): Paper[] {
  const papers = parseEntries(src).map(({ type, key, fields }): Paper => {
    const f = Object.fromEntries(fields);
    for (const need of ['title', 'author']) if (!f[need]) throw new Error(`content/papers.bib：条目 “${key}” 缺少 ${need}`);

    const arxiv = /arxiv[:\s]*(\d{4}\.\d{4,5})/i.exec(f.journal ?? '')?.[1] ?? (/^\d{4}\.\d{4,5}/.test(f.eprint ?? '') ? f.eprint : undefined);
    const where = plain(f.journal ?? f.booktitle ?? (arxiv ? `arXiv preprint arXiv:${arxiv}` : f.note ?? f.publisher ?? ''));
    const shown = fields.filter(([k]) => !SITE_FIELDS.includes(k));
    const pad = Math.max(...shown.map(([k]) => k.length));

    return {
      key,
      title: plain(f.title).replace(/\b(\w)-(?=\w)/g, '$1\u2060-\u2060'), // never break inside “X-Ray”
      authors: f.author.split(/\s+and\s+/).map((a) => {
        const [last, first] = plain(a).split(/\s*,\s*/);
        return last === 'others' ? 'et al.' : first ? `${first} ${last}` : last;
      }),
      venue: where,
      year: f.year ?? '',
      url: f.url ?? (f.doi ? `https://doi.org/${f.doi}` : arxiv ? `https://arxiv.org/abs/${arxiv}` : undefined),
      preprint: Boolean(arxiv) || type === 'unpublished',
      tags: plain(f.tags ?? '').split(/\s*,\s*/).filter(Boolean),
      bibtex: `@${type}{${key},\n${shown.map(([k, v]) => `  ${k.padEnd(pad)} = {${v}}`).join(',\n')}\n}`,
      extra: Object.fromEntries(fields.filter(([k]) => SITE_FIELDS.includes(k)).map(([k, v]) => [k, /^https?:|^\//.test(v) ? v : plain(v)])),
    };
  });
  return papers.sort((a, b) => (Number(b.year) || 9999) - (Number(a.year) || 9999));
}
