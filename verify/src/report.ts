/** Plain-text rendering of verification reports. */
import type { TreeReport } from './verify-tree';

export function formatTreeReport(report: TreeReport, colour: string, verbose: boolean): string {
  const out: string[] = [];
  const mark = report.ok ? '✓' : '✗';
  out.push(`${mark} ${report.key} (user: ${colour}) — ${report.lines.length} lines, ${report.positions} positions`);
  for (const f of report.treeFailures) out.push(`    ✗ ${f}`);
  for (const line of report.lines) {
    out.push(`  ${line.ok ? '✓' : '✗'} ${line.name}  [${line.goal ?? 'no goal'}]`);
    if (verbose || !line.ok) out.push(`      ${numbered(line.moves)}`);
    for (const f of line.failures) out.push(`      ✗ ${f.move} (${f.label}): ${f.message}`);
    if (verbose && line.goalMessage) out.push(`      · ${line.goalMessage}`);
  }
  return out.join('\n');
}

function numbered(moves: string[]): string {
  return moves.map((san, i) => (i % 2 === 0 ? `${i / 2 + 1}.${san}` : san)).join(' ');
}
