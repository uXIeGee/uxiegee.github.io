import { marked } from 'marked';
import hljs from 'highlight.js';

// 配置 marked 与 highlight.js 代码高亮
marked.setOptions({
  renderer: new marked.Renderer(),
  highlight: function(code, lang) {
    const language = hljs.getLanguage(lang) ? lang : 'plaintext';
    return hljs.highlight(code, { language }).value;
  },
  langPrefix: 'hljs language-',
  pedantic: false,
  gfm: true,
  breaks: true,
  sanitize: false,
  smartypants: false,
  xhtml: false
});

/**
 * 解析 Markdown 文本，并分离 Frontmatter 元数据
 * @param {string} rawMarkdown
 * @returns {{ metadata: Record<string, any>, html: string, toc: Array<{ id: string, text: string, level: number }> }}
 */
export function renderMarkdown(rawMarkdown) {
  let metadata = {};
  let content = rawMarkdown;

  // 匹配 frontmatter
  const frontmatterMatch = rawMarkdown.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (frontmatterMatch) {
    const yamlBlock = frontmatterMatch[1];
    content = frontmatterMatch[2];

    yamlBlock.split('\n').forEach(line => {
      const colonIdx = line.indexOf(':');
      if (colonIdx !== -1) {
        const key = line.slice(0, colonIdx).trim();
        let val = line.slice(colonIdx + 1).trim();
        if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
          val = val.slice(1, -1);
        }
        metadata[key] = val;
      }
    });
  }

  // 提取目录 (TOC)
  const toc = [];
  const renderer = new marked.Renderer();
  
  renderer.heading = function(arg) {
    let text = '';
    let depth = 2;
    if (typeof arg === 'object' && arg !== null) {
      depth = arg.depth || 2;
      text = arg.text || (arg.tokens ? arg.tokens.map(t => t.raw || t.text).join('') : '');
    } else {
      text = String(arg || '');
      depth = arguments[1] || 2;
    }
    const cleanText = text.trim();
    const slug = cleanText.replace(/[^\w\u4e00-\u9fa5]+/g, '-').replace(/^-+|-+$/g, '') || 'item';
    const id = `heading-${toc.length}-${slug}`;
    if (depth <= 6 && cleanText) {
      toc.push({ id, text: cleanText, level: depth });
    }
    return `<h${depth} id="${id}" class="post-heading">${cleanText}</h${depth}>`;
  };

  renderer.code = function({ text, lang }) {
    const language = hljs.getLanguage(lang) ? lang : 'plaintext';
    const highlighted = hljs.highlight(text, { language }).value;
    return `
      <div class="code-mac-container">
        <div class="code-mac-header">
          <span class="mac-dot mac-red"></span>
          <span class="mac-dot mac-yellow"></span>
          <span class="mac-dot mac-green"></span>
          <span class="mac-lang">${lang || 'CODE'}</span>
        </div>
        <pre><code class="hljs language-${language}">${highlighted}</code></pre>
      </div>
    `;
  };

  const html = marked.parse(content, { renderer });
  return { metadata, html, toc };
}
