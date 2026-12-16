/**
 * Lector mínimo de robots.txt (BR-08): aplica los grupos `User-agent: *` y el
 * de nuestro bot, con reglas Allow/Disallow por prefijo (la más larga gana).
 */
export interface Robots {
  allowed: (path: string) => boolean;
}

export function parseRobots(text: string, agent: string): Robots {
  const groups: { agents: string[]; rules: { allow: boolean; path: string }[] }[] = [];
  let current: (typeof groups)[number] | null = null;
  let lastWasAgent = false;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.replace(/#.*/, '').trim();
    const m = line.match(/^([a-zA-Z-]+)\s*:\s*(.*)$/);
    if (!m) continue;
    const key = m[1]!.toLowerCase();
    const value = m[2]!.trim();
    if (key === 'user-agent') {
      if (!current || !lastWasAgent) {
        current = { agents: [], rules: [] };
        groups.push(current);
      }
      current.agents.push(value.toLowerCase());
      lastWasAgent = true;
    } else {
      lastWasAgent = false;
      if (current && (key === 'allow' || key === 'disallow') && value) current.rules.push({ allow: key === 'allow', path: value });
    }
  }
  const me = agent.toLowerCase();
  const mine = groups.filter((g) => g.agents.some((a) => a !== '*' && me.includes(a)));
  const rules = (mine.length ? mine : groups.filter((g) => g.agents.includes('*'))).flatMap((g) => g.rules);
  return {
    allowed(path) {
      let best: { allow: boolean; len: number } = { allow: true, len: -1 };
      for (const r of rules) {
        const pattern = r.path.replace(/\*/g, '.*').replace(/\$$/, '$');
        if (new RegExp(`^${pattern.replace(/[?]/g, '\\?')}`).test(path) && r.path.length > best.len) {
          best = { allow: r.allow, len: r.path.length };
        }
      }
      return best.allow;
    },
  };
}
