#!/usr/bin/env node
/**
 * 扫描本库所有 .md，生成 site-manifest.json（index.html 的唯一数据源）。
 * 用法：node tools/build-manifest.js
 *
 * 约定：
 * - 分类 = 根目录下的顶层文件夹（排除 _重复待删 / tools / .obsidian / .trash）
 * - 子分类 = 分类下任意深度的文件夹（显示时取最深一层目录名）
 * - 文章 = 任意层级的 .md 文件，标题取文件名（去扩展名）
 * - 描述取正文第一个非标题、非代码块的段落，截断 96 字，供卡片与搜索展示
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'site-manifest.json');

const EXCLUDE_DIRS = new Set([
  '_重复待删', 'tools', 'node_modules', '.git', '.obsidian', '.trash', '.github',
]);

/* 顶层分类的展示名、简介与排序。未列出的目录按名称排在后面，展示名去数字前缀。 */
const CATEGORY_META = {
  '00_产品级理解': {
    name: '产品级理解',
    desc: '从场景、用户与数据出发，把产品的信息架构、功能流程和界面一步步拆开。',
    order: 1,
  },
  '01业务领域': {
    name: '业务领域',
    desc: '通用与专用业务场景：压测、报表、黑马头条、证券金融 IT 这些真实业务长什么样。',
    order: 2,
  },
  '02_后端技术底座': {
    name: '后端技术底座',
    desc: 'Java / JVM / Spring / MySQL / 中间件 / 微服务治理，按技术栈分层归档。',
    order: 3,
  },
  '03_前端与工程化': {
    name: '前端与工程化',
    desc: 'Vue 体系、页面布局、构建打包、vue-cli 十四层拆解与前端项目的把握方式。',
    order: 4,
  },
  '04_服务器与运维': {
    name: '服务器与运维',
    desc: 'Linux、Docker、部署上线与监控，从拿到一台机器到把服务跑起来。',
    order: 5,
  },
  '06_AI与Agent': {
    name: 'AI 与 Agent',
    desc: 'LLM、MCP、Skills、各家 Agent 工具的实际使用，以及用 AI 写代码的心得。',
    order: 6,
  },
  '07_职业相关要素': {
    name: '职业相关要素',
    desc: '程序员的职业观、软技能与长期投入方向。',
    order: 7,
  },
  'C_独立开发者': {
    name: '独立开发者',
    desc: '独立开发与全栈项目实践：从想法、数据、业务理解到把一套系统真正落地。',
    order: 8,
  },
  '元能力': {
    name: '元能力',
    desc: '学习能力、写文章、认识概念、多元能力——比具体技术更耐用的东西。',
    order: 9,
  },
  '视野和总结': {
    name: '视野与总结',
    desc: '跨领域的总结与理论视角：边界、博弈论、全链路交易观。',
    order: 10,
  },
  '999垃圾': {
    name: '零散记录',
    desc: '不成体系的早期草稿、随手记与书单，留着当线索。',
    order: 11,
  },
  '_索引': {
    name: '索引',
    desc: '全站总目录、待写清单、年度复盘与迁移经验。',
    order: 12,
  },
};

/** 去掉目录名里的排序前缀：00_ / 3. / A_ */
function cleanName(dir) {
  return dir.replace(/^\d+[_.、\s]+/, '').replace(/^[A-Z][_、\s]+/, '').trim() || dir;
}

/** 提取一段适合放卡片的摘要 */
function extractDesc(md) {
  let text = md.replace(/^\uFEFF/, '');
  // 仅当文件真的以 frontmatter 开头时剥离
  const fm = text.match(/^---\r?\n[\s\S]*?\r?\n---\r?\n/);
  if (fm && /^(title|tags|date|aliases)\s*:/.test(fm[0].slice(4))) {
    text = text.slice(fm[0].length);
  }

  const lines = text.split(/\r?\n/);
  const para = [];
  let inCode = false;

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
    if (/^(\||>|!\[|-{3,}$|={3,}$)/.test(line)) {
      if (para.length) break;
      continue;
    }
    if (/^([-*+]|\d+\.)\s/.test(line)) {
      if (para.length) break;
      continue;
    }
    para.push(line);
    if (para.join(' ').length > 110) break;
  }

  let out = para.join(' ')
    .replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, '$2')
    .replace(/\[\[([^\]]+)\]\]/g, '$1')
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
      const title = f.parts[f.parts.length - 1].replace(/\.md$/i, '');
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
        title,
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
    console.log(`  ${String(c.count).padStart(4)}  ${c.name}  (${c.dir})`);
  }
}

main();