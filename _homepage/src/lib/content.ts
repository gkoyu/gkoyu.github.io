/** Loads and checks everything in content/. Mistakes stop the build with a message that says which file to fix. */
import type { ImageMetadata } from 'astro';
import { marked } from 'marked';
import { parse } from 'yaml';
import { parseBib } from './bib';
import siteRaw from '../../content/site.yaml?raw';
import newsRaw from '../../content/news.yaml?raw';
import honorsRaw from '../../content/honors.yaml?raw';
import experienceRaw from '../../content/experience.yaml?raw';
import bibRaw from '../../content/papers.bib?raw';

/** Every section the template knows: its title in the menu and its icon. */
const SECTIONS = {
  about: { title: 'About', icon: 'user-round' },
  news: { title: 'News', icon: 'newspaper' },
  publications: { title: 'Publications', icon: 'book-open' },
  experience: { title: 'Education', icon: 'graduation-cap' },
  honors: { title: 'Honors', icon: 'award' },
};
type SectionId = keyof typeof SECTIONS;

interface Site {
  sections: Record<string, string>;
  name: string;
  name_native?: string;
  role?: string;
  affiliation: string;
  location: string;
  photo: string;
  interests?: { icon: string; text: string }[];
  links: { label: string; icon?: string; url: string }[];
  banner: string;
  banner_dark: string;
  icon?: string;
  accent: string;
  highlight: string;
  description: string;
  url: string;
}
interface News { date: string; text: string }
interface Job { org: string; title: string; time: string; place?: string; points?: string[] }

function yaml<T>(file: string, raw: string): T {
  try {
    // "failsafe" keeps 2023.10 as text instead of turning it into the number 2023.1
    return parse(raw, { schema: 'failsafe' }) as T;
  } catch (e) {
    throw new Error(`content/${file} 格式有误：${(e as Error).message}`);
  }
}
function need(file: string, item: object, keys: string[]) {
  for (const k of keys) if (!(item as Record<string, unknown>)?.[k]) throw new Error(`content/${file}：缺少 ${k}（${JSON.stringify(item).slice(0, 80)}）`);
}

export const site = yaml<Site>('site.yaml', siteRaw);
need('site.yaml', site, ['sections', 'name', 'affiliation', 'photo', 'links', 'banner', 'banner_dark', 'accent', 'highlight', 'description', 'url']);
site.links.forEach((l) => need('site.yaml', l, ['label', 'url']));
site.interests?.forEach((i) => need('site.yaml', i, ['icon', 'text']));
for (const k of ['accent', 'highlight'] as const)
  if (!/^#[0-9a-f]{6}$/i.test(site[k])) throw new Error(`content/site.yaml：${k} 要写成 #5b4596 这样的颜色，现在是 “${site[k]}”`);

export const sections = Object.entries(site.sections).filter(([id, state]) => {
  if (!(id in SECTIONS)) throw new Error(`content/site.yaml：没有名为 “${id}” 的栏目，可选：${Object.keys(SECTIONS).join('、')}`);
  if (state !== 'on' && state !== 'off') throw new Error(`content/site.yaml：sections 里的 ${id} 只能写 on 或 off，现在是 “${state}”`);
  return state === 'on';
}).map(([id]) => ({ id: id as SectionId, ...SECTIONS[id as SectionId] }));

export const news = yaml<News[] | null>('news.yaml', newsRaw) || [];
export const honors = yaml<News[] | null>('honors.yaml', honorsRaw) || [];
honors.forEach((n) => need('honors.yaml', n, ['date', 'text']));
news.forEach((n) => need('news.yaml', n, ['date', 'text']));

export const experience = yaml<Job[] | null>('experience.yaml', experienceRaw) || [];
experience.forEach((j) => need('experience.yaml', j, ['org', 'title', 'time']));

export const papers = parseBib(bibRaw);

for (const [id, items] of Object.entries({ news, experience, honors }))
  if (site.sections[id] === 'on' && !items.length) throw new Error(`content/site.yaml 打开了 ${id}，但 content/${id}.yaml 里还没有内容`);

const images = import.meta.glob<ImageMetadata>('/content/images/*.{png,jpg,jpeg,webp,gif,svg}', { eager: true, import: 'default' });
export function image(name: string): ImageMetadata {
  const found = images[`/content/images/${name}`];
  if (!found) throw new Error(`找不到图片 content/images/${name}`);
  return found;
}

export const initials = site.name.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase();
export const inline = (md: string) => marked.parseInline(md.replace(/(\w)'(\w)/g, '$1’$2'), { async: false });
