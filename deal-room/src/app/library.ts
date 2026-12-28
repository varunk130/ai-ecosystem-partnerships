/** The repository's own skills, examples and plugin file, read at build time so the demo shows exactly what people install. */
import market from '../../../.claude-plugin/marketplace.json';

function parseSkill(raw: string) {
  const [, meta = '', body = raw] = raw.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/) ?? [];
  const field = (key: string) => meta.match(new RegExp(`^${key}:\\s*(.+)$`, 'm'))?.[1].trim().replace(/^'(.*)'$/, '$1').replace(/''/g, "'") ?? '';
  return { name: field('name'), description: field('description'), body: body.trim() };
}

const skillFiles = import.meta.glob('../../../skills/*/*/SKILL.md', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
const exampleFiles = import.meta.glob('../../../examples/*.md', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;

export interface LibrarySkill {
  name: string;
  title: string;
  category: string;
  summary: string;
  body: string;
  example: { prompt: string; output: string } | null;
}

const examples = Object.entries(exampleFiles).map(([path, raw]) => {
  const prompt = raw.match(/## The prompt\s+((?:>.*\n?)+)/)?.[1].replace(/^>\s?/gm, '').trim() ?? '';
  const output = raw.match(/```markdown\n([\s\S]*?)\n```/)?.[1] ?? '';
  return { file: path.split('/').pop()!, prompt, output };
});

export const LIBRARY: LibrarySkill[] = Object.entries(skillFiles)
  .map(([path, raw]) => {
    const { name, description, body } = parseSkill(raw);
    const found = examples.find((e) => e.file.startsWith(name));
    const [, title = name, rest = body] = body.match(/^#\s+(.+)\n([\s\S]*)$/) ?? [];
    return {
      name, title, body: rest.trim(), category: path.split('/').at(-3)!,
      summary: description.replace(/^['"]|['"]$/g, '').split(/\s*Use when/)[0].trim(),
      example: found?.output ? { prompt: found.prompt, output: found.output } : null,
    };
  })
  .sort((a, b) => a.category.localeCompare(b.category) || a.title.localeCompare(b.title));

export const CATEGORY: Record<string, string> = {
  '1-strategy': 'Strategy', '2-find-and-vet': 'Find and vet', '3-deal': 'Deal', '4-go-to-market': 'Go to market', '5-operate': 'Operate',
};

export interface Plugin {
  name: string;
  description: string;
  skills: LibrarySkill[];
}
export const PLUGINS: Plugin[] = market.plugins.map((p) => ({
  name: p.name, description: p.description, skills: p.skills.map((path) => LIBRARY.find((s) => path.endsWith('/' + s.name))!),
}));
export const REPO = 'varunk130/ai-ecosystem-partnerships';
