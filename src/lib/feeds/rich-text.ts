export type RichNode =
  | { type: 'text'; text: string }
  | { type: 'bold'; children: RichNode[] }
  | { type: 'italic'; children: RichNode[] }
  | { type: 'code'; text: string }
  | { type: 'link'; href: string; children: RichNode[] }
  | { type: 'break' };

function isHttps(value: string): boolean {
  try {
    return new URL(value).protocol === 'https:';
  } catch {
    return false;
  }
}

function parseInline(line: string): RichNode[] {
  const nodes: RichNode[] = [];
  let text = '';
  let index = 0;
  const flush = () => {
    if (text) nodes.push({ type: 'text', text });
    text = '';
  };

  while (index < line.length) {
    if (line.startsWith('`', index)) {
      const end = line.indexOf('`', index + 1);
      if (end > index) {
        flush();
        nodes.push({ type: 'code', text: line.slice(index + 1, end) });
        index = end + 1;
        continue;
      }
    }
    if (line.startsWith('**', index)) {
      const end = line.indexOf('**', index + 2);
      if (end > index + 1) {
        flush();
        nodes.push({ type: 'bold', children: parseInline(line.slice(index + 2, end)) });
        index = end + 2;
        continue;
      }
    }
    if (line[index] === '*' && line[index + 1] !== '*') {
      const end = line.indexOf('*', index + 1);
      if (end > index + 1) {
        flush();
        nodes.push({ type: 'italic', children: parseInline(line.slice(index + 1, end)) });
        index = end + 1;
        continue;
      }
    }
    if (line[index] === '[') {
      const close = line.indexOf(']', index + 1);
      if (close > index && line[close + 1] === '(') {
        const hrefEnd = line.indexOf(')', close + 2);
        const href = hrefEnd > close ? line.slice(close + 2, hrefEnd) : '';
        if (href && isHttps(href)) {
          flush();
          nodes.push({ type: 'link', href, children: [{ type: 'text', text: line.slice(index + 1, close) }] });
          index = hrefEnd + 1;
          continue;
        }
      }
    }
    text += line[index];
    index += 1;
  }
  flush();
  return nodes;
}

/** Constrained caption markup. Raw HTML stays text. Links must be https. */
export function parseRichText(source: string): RichNode[] {
  const lines = source.split(/\r\n|\n|\r/);
  const nodes: RichNode[] = [];
  lines.forEach((line, lineIndex) => {
    if (lineIndex > 0) nodes.push({ type: 'break' });
    nodes.push(...parseInline(line));
  });
  return nodes;
}

export function appendRichText(parent: HTMLElement, source: string): void {
  const append = (target: HTMLElement, node: RichNode) => {
    if (node.type === 'text') {
      target.append(document.createTextNode(node.text));
      return;
    }
    if (node.type === 'break') {
      target.append(document.createElement('br'));
      return;
    }
    if (node.type === 'code') {
      const code = document.createElement('code');
      code.textContent = node.text;
      target.append(code);
      return;
    }
    if (node.type === 'bold' || node.type === 'italic') {
      const el = document.createElement(node.type === 'bold' ? 'strong' : 'em');
      for (const child of node.children) append(el, child);
      target.append(el);
      return;
    }
    const link = document.createElement('a');
    link.href = node.href;
    link.rel = 'noreferrer noopener';
    for (const child of node.children) append(link, child);
    target.append(link);
  };
  for (const node of parseRichText(source)) append(parent, node);
}
