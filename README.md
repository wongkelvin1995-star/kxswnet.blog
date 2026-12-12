# 科学上网 kxswnet.blog

科学上网知识、工具、梯子与机场品牌资料的中文博客。Astro 5 + TypeScript，静态输出（SSG）。

- 作者编辑：凯文（网络爱好者）；品牌页面按推广链接披露
- 品牌资料库核对日期：2026-12-09｜建站日期：2026-12-11

## 常用命令

```powershell
npm install
npm run dev              # 本地开发
npm run build            # 构建到 dist/
npm run preview          # 本地预览构建结果
npm run audit            # 30 项自动化审计（需先构建）→ docs/audit-result.json
npm run indexnow         # 预览需要提交 IndexNow 的 URL；加 -- --submit 才真正提交
npm run extract:brands   # content-source/ 资料更新后，重新生成 src/data/brands.json
```

## 目录

| 目录 | 内容 |
| --- | --- |
| `src/data/` | `brands.json`（脚本生成，勿手改）、`tools.ts`、`faq.ts`、`wiki.ts`、`site.ts` |
| `src/content/articles/` | 原创文章（Markdown） |
| `src/content/pages/` | 专题与固定页面正文（Markdown） |
| `src/lib/brands.ts` | 品牌分类、核实状态、资料完整度的规则 |
| `scripts/` | 品牌资料提取、审计、状态码检查与 IndexNow 提交脚本 |
| `public/` | 静态文件（favicon、分享图、IndexNow 密钥文件） |

以下内容只保存在本地，不入库：

- `content-source/`：原始资料库与作者资料。`npm run extract:brands` 需要它；构建只读取已生成的 `src/data/brands.json`，不依赖它。
- `docs/`：交付报告、审计与测试结果，由审计等脚本写入。
- `scripts/generate-reports.mjs`：报告生成脚本（`npm run reports`）。

## 必须遵守的内容规则

1. 作者凯文的身份是“网络爱好者”；含推广链接的页面必须在开头披露。
2. 本站没有独立测试资料：不写“实测 / 亲测”，不评分、不排名；品牌方提供的测速只能标为“提供方记录”。
3. 资料缺失写“待核实 / 资料未列”，不补写、不推测。
4. 发布与修改时间如实记录。
5. 推广链接统一 `rel="sponsored nofollow noopener"`。
6. 爬虫专题只写合法、授权的数据采集知识。
