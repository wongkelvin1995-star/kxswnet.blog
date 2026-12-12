import { defineConfig } from 'astro/config';

// 静态输出（SSG）。所有正文在构建期输出为静态 HTML。
export default defineConfig({
  site: 'https://kxswnet.blog',
  trailingSlash: 'always',
  output: 'static',
  build: {
    format: 'directory',
    inlineStylesheets: 'auto',
  },
  compressHTML: true,
  markdown: {
    syntaxHighlight: false,
  },
});
