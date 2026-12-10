import { readFile } from 'node:fs/promises';

import type { HtmlTagDescriptor, Plugin } from 'vite';

import releaseConfig from '../../release/config.json' with { type: 'json' };

const siteName = 'i日历';
const title = 'i日历 · 在线日历、农历、节气与放假调休查询';
const description =
  'i日历是免费、无广告、无需登录的在线日历。查看公历与农历、二十四节气、中国法定节假日和放假调休，也可查询传统黄历与计算日期间隔。';
const canonical = releaseConfig.website;
const latestRelease = `https://github.com/${releaseConfig.repository}/releases/latest`;
const shareImageFile = 'calendar-preview.webp';
const shareImage = new URL(shareImageFile, canonical).href;

/** 仅在官网部署构建中生成搜索元数据、分享预览和站点地图。 */
export function websiteSeo(): Plugin {
  return {
    name: 'i-calendar-website-seo',
    apply: (_, { command, mode }) => command === 'build' && mode === 'website',
    transformIndexHtml(html) {
      const openGraph = {
        'og:type': 'website',
        'og:site_name': siteName,
        'og:locale': 'zh_CN',
        'og:title': title,
        'og:description': description,
        'og:url': canonical,
        'og:image': shareImage,
        'og:image:type': 'image/webp',
        'og:image:width': '1228',
        'og:image:height': '765',
        'og:image:alt': 'i日历网页版的月历与日期详情',
      };
      const openGraphTags = Object.entries(openGraph).map<HtmlTagDescriptor>(
        ([property, content]) => ({ tag: 'meta', attrs: { property, content }, injectTo: 'head' }),
      );
      return {
        html: html
          .replace(/<title>[^<]*<\/title>/, `<title>${title}</title>`)
          .replace(
            /<meta\s+name="description"[^>]*>/,
            `<meta name="description" content="${description}">`,
          ),
        tags: [
          { tag: 'link', attrs: { rel: 'canonical', href: canonical }, injectTo: 'head' },
          ...openGraphTags,
          {
            tag: 'meta',
            attrs: { name: 'twitter:card', content: 'summary_large_image' },
            injectTo: 'head',
          },
          {
            tag: 'script',
            attrs: { type: 'application/ld+json' },
            injectTo: 'head',
            children: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'WebApplication',
              name: siteName,
              url: canonical,
              description,
              inLanguage: 'zh-CN',
              applicationCategory: 'UtilitiesApplication',
              offers: { '@type': 'Offer', price: 0 },
            }),
          },
          {
            tag: 'noscript',
            children: [{ tag: 'style', children: '#root { display: none }' }],
            injectTo: 'head',
          },
          {
            tag: 'noscript',
            injectTo: 'body-prepend',
            children: [
              {
                tag: 'main',
                children: [
                  { tag: 'h1', children: 'i日历在线日历' },
                  { tag: 'p', children: description },
                  { tag: 'p', children: '请启用 JavaScript 使用在线日历。' },
                  { tag: 'a', attrs: { href: latestRelease }, children: '下载 Mac 版' },
                ],
              },
            ],
          },
        ],
      };
    },
    async generateBundle() {
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${canonical}</loc></url>
</urlset>
`,
      });
      this.emitFile({
        type: 'asset',
        fileName: shareImageFile,
        source: await readFile(new URL('../../docs/images/web-calendar.webp', import.meta.url)),
      });
    },
  };
}
