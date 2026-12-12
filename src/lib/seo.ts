import { SITE, AUTHOR } from '../data/site';

export const abs = (path: string) => new URL(path, SITE.url).href;
export const isoDate = (d: Date) => d.toISOString().slice(0, 10);
export const zhDate = (d: Date) => `${d.getUTCFullYear()} 年 ${d.getUTCMonth() + 1} 月 ${d.getUTCDate()} 日`;

export interface Crumb {
  name: string;
  href: string;
}

/** 作者实体：只输出已确认的资料，不含 sameAs、邮箱与未提供的属性 */
export const personLd = () => ({
  '@type': 'Person',
  '@id': abs(AUTHOR.path) + '#person',
  name: AUTHOR.name,
  alternateName: AUTHOR.alternateName,
  url: abs(AUTHOR.path),
  description: AUTHOR.bioMinimal,
  knowsAbout: [...AUTHOR.knowsAbout],
});

export const websiteLd = () => ({
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': abs('/') + '#website',
  url: abs('/'),
  name: SITE.name,
  description: SITE.description,
  inLanguage: 'zh-CN',
  publisher: { '@id': abs(AUTHOR.path) + '#person' },
  potentialAction: {
    '@type': 'SearchAction',
    target: { '@type': 'EntryPoint', urlTemplate: abs('/search/') + '?q={search_term_string}' },
    'query-input': 'required name=search_term_string',
  },
});

export const breadcrumbLd = (items: Crumb[]) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: items.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: abs(c.href) })),
});

export const webPageLd = (o: { type?: string; path: string; title: string; description: string; published?: Date; modified?: Date }) => ({
  '@context': 'https://schema.org',
  '@type': o.type || 'WebPage',
  '@id': abs(o.path) + '#webpage',
  url: abs(o.path),
  name: o.title,
  description: o.description,
  inLanguage: 'zh-CN',
  isPartOf: { '@id': abs('/') + '#website' },
  ...(o.published ? { datePublished: isoDate(o.published) } : {}),
  ...(o.modified ? { dateModified: isoDate(o.modified) } : {}),
  author: personLd(),
});

export const articleLd = (o: { path: string; headline: string; description: string; published: Date; modified: Date; section?: string; keywords?: string[] }) => ({
  '@context': 'https://schema.org',
  '@type': 'Article',
  '@id': abs(o.path) + '#article',
  mainEntityOfPage: abs(o.path),
  headline: o.headline,
  description: o.description,
  inLanguage: 'zh-CN',
  datePublished: isoDate(o.published),
  dateModified: isoDate(o.modified),
  author: personLd(),
  publisher: personLd(),
  image: abs(SITE.ogImage),
  ...(o.section ? { articleSection: o.section } : {}),
  ...(o.keywords && o.keywords.length ? { keywords: o.keywords.join(',') } : {}),
  isPartOf: { '@id': abs('/') + '#website' },
});

export const faqLd = (items: { q: string; a: string }[]) => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: items.map((i) => ({ '@type': 'Question', name: i.q, acceptedAnswer: { '@type': 'Answer', text: i.a } })),
});
