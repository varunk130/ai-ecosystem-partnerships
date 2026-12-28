import type { ReactNode } from 'react';

/** Small Markdown renderer for our own documents: headings, lists, tables, code, bold and quotes. Links show as text. */
function inline(text: string): ReactNode[] {
  return text
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .split(/(\*\*[^*]+\*\*|`[^`]+`)/g)
    .map((part, i) => {
      if (part.startsWith('**') && part.endsWith('**')) return <strong key={i}>{part.slice(2, -2)}</strong>;
      if (part.length > 2 && part.startsWith('`') && part.endsWith('`')) return <code key={i}>{part.slice(1, -1)}</code>;
      return <span key={i}>{part}</span>;
    });
}

const UL = /^\s*[-•]\s+/;
const OL = /^\s*\d+\.\s+/;
const BREAK = /^(#{1,6}\s|\||```|>|\s*[-•]\s|\s*\d+\.\s)/;

export function Markdown({ text }: { text: string }) {
  const lines = text.replace(/\r/g, '').split('\n');
  const out: ReactNode[] = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    const key = i;
    if (!line.trim()) {
      i++;
    } else if (line.startsWith('```')) {
      const body: string[] = [];
      for (i++; i < lines.length && !lines[i].startsWith('```'); i++) body.push(lines[i]);
      i++;
      out.push(<pre key={key}>{body.join('\n')}</pre>);
    } else if (/^#{1,6}\s/.test(line)) {
      const [, marks, title] = line.match(/^(#+)\s+(.*)$/)!;
      const H = marks.length === 1 ? 'h3' : marks.length === 2 ? 'h4' : 'h5';
      out.push(<H key={key}>{inline(title)}</H>);
      i++;
    } else if (line.startsWith('|')) {
      const rows: string[][] = [];
      for (; i < lines.length && lines[i].startsWith('|'); i++) {
        if (!/^\|[\s:|-]+\|$/.test(lines[i])) rows.push(lines[i].trim().slice(1, -1).split('|').map((c) => c.trim()));
      }
      const [head, ...body] = rows;
      out.push(
        <div className="scroll" key={key}>
          <table>
            <thead><tr>{head.map((c, j) => <th key={j}>{inline(c)}</th>)}</tr></thead>
            <tbody>{body.map((r, k) => <tr key={k}>{r.map((c, j) => <td key={j}>{inline(c)}</td>)}</tr>)}</tbody>
          </table>
        </div>,
      );
    } else if (UL.test(line) || OL.test(line)) {
      const mark = OL.test(line) ? OL : UL;
      const items: string[] = [];
      while (i < lines.length) {
        if (mark.test(lines[i])) items.push(lines[i].replace(mark, ''));
        else if (/^\s{2,}\S/.test(lines[i])) items[items.length - 1] += ' ' + lines[i].trim();
        else if (!(!lines[i].trim() && mark.test(lines[i + 1] ?? ''))) break;
        i++;
      }
      const List = mark === OL ? 'ol' : 'ul';
      out.push(<List key={key}>{items.map((it, k) => <li key={k}>{inline(it)}</li>)}</List>);
    } else {
      const para = [line.replace(/^>\s?/, '')];
      for (i++; i < lines.length && lines[i].trim() && !BREAK.test(lines[i]); i++) para.push(lines[i]);
      out.push(<p key={key}>{inline(para.join(' '))}</p>);
    }
  }
  return <div className="md">{out}</div>;
}
