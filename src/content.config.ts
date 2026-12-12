import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const sourceSchema = z.object({
  name: z.string(),
  url: z.string().url().optional(),
  note: z.string().optional(),
});

/** 原创文章：/articles/{slug}/ */
const articles = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/articles' }),
  schema: z.object({
    title: z.string().min(8).max(60),
    h1: z.string().min(6),
    description: z.string().min(40).max(170),
    summary: z.string().min(40),
    category: z.enum(['core', 'tizi-tools', 'crawler', 'providers', 'clients-tech']),
    tags: z.array(z.string()).default([]),
    published: z.coerce.date(),
    updated: z.coerce.date(),
    /** 由模板从品牌数据库生成的资料表（避免在正文里手写价格） */
    module: z.string().optional(),
    sources: z.array(sourceSchema).default([]),
    terms: z.array(z.object({ term: z.string(), def: z.string() })).default([]),
    related: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
  }),
});

/** 专题与固定页面：路径由 frontmatter.path 决定 */
const pages = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/pages' }),
  schema: z.object({
    path: z.string(),
    title: z.string().min(6).max(60),
    h1: z.string().min(4),
    description: z.string().min(40).max(170),
    lead: z.string().optional(),
    navLabel: z.string(),
    section: z.enum(['knowledge', 'tools', 'crawler', 'providers', 'site']),
    published: z.coerce.date(),
    updated: z.coerce.date(),
    /** 数据模块：由模板根据品牌数据库 / 工具库渲染 */
    module: z.string().optional(),
    modulePosition: z.enum(['before', 'after']).default('after'),
    /** 页面含品牌资料或推广链接时输出披露 */
    disclosure: z.boolean().default(false),
    sources: z.array(sourceSchema).default([]),
    related: z.array(z.string()).default([]),
    articleCategories: z.array(z.string()).default([]),
    schemaType: z.enum(['WebPage', 'AboutPage', 'ContactPage', 'ProfilePage', 'CollectionPage']).default('WebPage'),
  }),
});

export const collections = { articles, pages };
