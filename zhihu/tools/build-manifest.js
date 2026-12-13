#!/usr/bin/env node
/**
 * 扫描站内所有 .md，生成 site-manifest.json（index.html 的唯一数据源）。
 * 用法：node tools/build-manifest.js
 *
 * 约定（沿用 tech-blog-site 的结构）：
 * - 分类 = 根目录下的顶层文件夹（01_我的文章 / 02_点赞的文章 / 03_点赞的回答）
 * - 子分类 = 分类下最深一层的文件夹名（这里是内容所属领域）
 * - 文章标题 = 正文第一个 H1，没有则用文件名
 * - 卡片摘要 = 跳过 H1 与「链接/发布/赞同」等元信息后，第一段正文，截断 96 字
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'site-manifest.json');

const EXCLUDE_DIRS = new Set(['tools', 'node_modules', '.git', '.github', '.obsidian']);

const CATEGORY_META = {
  '01_我的文章': {
    name: '我的文章',
    desc: '我在知乎发布的文章：心理与自我、人际博弈、商业战略、学习认知与生活记录。',
    order: 1,
  },
  '02_点赞的文章': {
    name: '点赞的文章',
    desc: '我赞过的他人文章：工具、编程、AI 与实用方法论，偏「能立刻拿来用」。',
    order: 2,
  },
  '03_点赞的回答': {
    name: '点赞的回答',
    desc: '我赞过的回答：实战经验、行业观察与有洞见的表达。',
    order: 3,
  },
};

/** 去掉目录名里的排序前缀：01_ / 3. / A_ */
function cleanName(dir) {
  return dir.replace(/^\d+[_.、\s]+/, '').replace(/^[A-Z][_、\s]+/, '').trim() || dir;
}

/** 元信息行（文章头部：- 链接: … / - 发布: … / - 赞同/评论: …） */
const META_LINE = /^[-*+]\s*(链接|回答|作者|发布|更新|我点赞|回答发布|赞同\/评论|来源|类别)\s*[:：]/;

/** 提取标题：正文第一个 H1 */
function extractTitle(md, fallback) {
  const text = md.replace(/^\uFEFF/, '');
  const m = text.match(/^\s*#\s+(.+?)\s*$/m);
  return m ? m[1].trim() : fallback;
}

/** 提取一段适合放卡片的摘要 */
function extractDesc(md) {
  let text = md.replace(/^\uFEFF/, '');
  const fm = text.match(/^---\r?\n[\s\S]*?\r?\n---\r?\n/);
  if (fm && /^(title|tags|date|aliases)\s*:/.test(fm[0].slice(4))) {
    text = text.slice(fm[0].length);
  }

  const lines = text.split(/\r?\n/);
  const para = [];
  let inCode = false;
  let started = false; // 是否已遇到正文段落

  for (const raw of lines) {
    const line = raw.trim();
    if (/^(```|~~~)/.test(line)) {
      inCode = !inCode;
      continue;
    }
    if (inCode) continue;
    if (!line) {
      if (para.length) break;
      continue;
    }
    if (/^#{1,6}\s/.test(line)) {
      if (para.length) break;
      continue;
    }
    if (/^(\|>|!\[|-{3,}$|={3,}$)/.test(line)) {
      if (para.length) break;
      continue;
    }
    if (META_LINE.test(line)) continue;              // 头部元信息直接跳过
    if (/^([-*+]|\d+\.)\s/.test(line)) {
      if (para.length) break;
      if (!started) continue;                        // 段落还没开始，跳过零散列表
      continue;
    }
    started = true;
    para.push(line);
    if (para.join(' ').length > 110) break;
  }

  let out = para.join(' ')
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/`+/g, '')
    .replace(/[*_~]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (!out) return '';
  if (out.length > 96) out = out.slice(0, 96).replace(/[，。、；：]$/, '') + '…';
  return out;
}

/** 递归收集 md */
function walk(dir, relParts, sink) {
  let entries;
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch (_) {
    return;
  }
  entries.sort((a, b) => a.name.localeCompare(b.name, 'zh'));

  for (const ent of entries) {
    const abs = path.join(dir, ent.name);
    if (ent.isDirectory()) {
      if (EXCLUDE_DIRS.has(ent.name)) continue;
      if (ent.name.startsWith('.')) continue;
      walk(abs, relParts.concat(ent.name), sink);
    } else if (ent.isFile() && ent.name.toLowerCase().endsWith('.md')) {
      if (ent.name.startsWith('.')) continue;
      if (ent.name === 'README.md') continue; // 关于本站
      sink.push({ abs, parts: relParts.concat(ent.name) });
    }
  }
}

function main() {
  const rootEntries = fs.readdirSync(ROOT, { withFileTypes: true })
    .filter((d) => d.isDirectory() && !EXCLUDE_DIRS.has(d.name) && !d.name.startsWith('.'))
    .map((d) => d.name);

  const categories = [];
  let nextId = 1;

  for (const dir of rootEntries) {
    const files = [];
    walk(path.join(ROOT, dir), [dir], files);
    if (!files.length) continue;

    const meta = CATEGORY_META[dir] || { name: cleanName(dir), desc: '', order: 99 };
    const groupsMap = new Map();
    const articles = [];

    for (const f of files) {
      const rel = f.parts.join('/');
      const stem = f.parts[f.parts.length - 1].replace(/\.md$/i, '');
      const innerDirs = f.parts.slice(1, -1);
      const groupKey = innerDirs.join('/');
      const groupName = innerDirs.length ? cleanName(innerDirs[innerDirs.length - 1]) : '';
      const groupPath = innerDirs.map(cleanName).join(' › ');

      let md = '';
      try {
        md = fs.readFileSync(f.abs, 'utf8');
      } catch (_) {
        md = '';
      }

      const article = {
        id: nextId++,
        title: extractTitle(md, stem),
        file: rel,
        cat: dir,
        catName: meta.name,
        dirs: innerDirs,
        group: groupKey,
        groupName,
        groupPath,
        desc: extractDesc(md),
        chars: md.replace(/\s/g, '').length,
      };
      articles.push(article);

      if (!groupsMap.has(groupKey)) {
        groupsMap.set(groupKey, {
          key: groupKey,
          name: groupName,
          path: groupPath,
          articles: [],
        });
      }
      groupsMap.get(groupKey).articles.push(article);
    }

    const groups = [...groupsMap.values()].sort((a, b) => {
      if (!a.key) return -1;
      if (!b.key) return 1;
      return a.key.localeCompare(b.key, 'zh');
    });

    categories.push({
      dir,
      name: meta.name,
      desc: meta.desc || `共 ${articles.length} 篇。`,
      order: meta.order,
      count: articles.length,
      groups: groups.map((g) => ({ key: g.key, name: g.name, path: g.path, count: g.articles.length })),
      groupsDetail: groups,
      articles,
    });
  }

  categories.sort((a, b) => a.order - b.order || a.dir.localeCompare(b.dir, 'zh'));

  const allArticles = categories.flatMap((c) => c.articles);
  const manifest = {
    generatedAt: new Date().toISOString(),
    total: allArticles.length,
    categories,
    articles: allArticles,
  };

  fs.writeFileSync(OUT, JSON.stringify(manifest), 'utf8');

  console.log(`已生成 ${path.relative(ROOT, OUT)}`);
  console.log(`分类 ${categories.length} 个，文章 ${allArticles.length} 篇`);
  for (const c of categories) {
    console.log(`  ${String(c.count).padStart(4)}  ${c.name}  (${c.dir})  领域 ${c.groups.length} 个`);
  }
}

main();
