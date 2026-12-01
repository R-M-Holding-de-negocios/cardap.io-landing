// Gera a página pública da Política de Privacidade a partir da minuta do repositório do sistema
// (Anfc-Cardapios/docs/legal/politica-de-privacidade.md, tarefa F3-T8). Uso, na pasta do site:
//   node scripts/build-privacy-page.mjs
// A versão pública sai sem o aviso interno de minuta e sem marcações de pendência: cada troca abaixo
// precisa casar com o texto da minuta, senão o script para (a minuta mudou e a troca deve ser revista).
import fs from 'node:fs';
import path from 'node:path';

const SOURCE = process.argv[2] ?? path.resolve('..', 'CARDAPIO-ANFC', 'Anfc-Cardapios', 'docs', 'legal', 'politica-de-privacidade.md');
const TARGET = path.resolve('src', 'app', 'politica-de-privacidade', 'page.tsx');
let md = fs.readFileSync(SOURCE, 'utf8').replace(/\r\n/g, '\n');

const version = /Versão ([\d.]+) — (\d{2}\/\d{2}\/\d{4})/.exec(md);
if (!version) throw new Error('versão não encontrada na minuta');
md = md.slice(md.indexOf('## 1. Quem é responsável'));

const swaps = [
  ['| Nome, CNPJ, e-mail, WhatsApp | Analisar a candidatura e falar com você **(CNPJ depende da F3-T30)** |', '| Nome, e-mail, WhatsApp e o que você informar na candidatura | Analisar a candidatura e falar com você |'],
  [' **[PENDENTE — revisão\njurídica: país de tratamento e garantia usada para cada um, conforme os termos de cada fornecedor.]**', ''],
  ['Os prazos abaixo são aplicados por uma rotina automática do sistema. **(depende da F3-T29; os\nprazos marcados com \\* são proposta do Claude e o João confirma na spec dessa tarefa)**',
   'Estes são os prazos que adotamos. A exclusão já é automática nas linhas que dizem isso; nas demais, a\nrotina automática está em implantação.'],
  [' **[PENDENTE — prazo a definir na F3-T29]**', ''],
  [' **[PENDENTE — tarefa F4-T5: descrever as cópias de segurança quando a rotina de backup estiver em operação.]**', ''],
  [' **[PENDENTE — revisão jurídica: idade mínima para criar a conta de cliente do\ncardápio online, que hoje não é perguntada.]**', ''],
  ['Mudanças relevantes serão avisadas **[PENDENTE: canal]**.', 'As mudanças são publicadas nesta página.'],
  ['(base proposta: consentimento)', '(base legal: consentimento)'],
];
for (const [from, to] of swaps) { if (!md.includes(from)) throw new Error(`troca sem correspondência: ${from.slice(0, 60)}`); md = md.replace(from, to); }
md = md.replaceAll('Base legal proposta', 'Base legal').replaceAll(' \\* |', ' |').replaceAll(' \\*\n', '\n');
for (const banned of ['PENDENTE', 'F3-T', 'F4-T', 'proposta', 'depende da', 'Claude', '\\*']) if (md.includes(banned)) throw new Error(`sobrou marcação interna: ${banned}`);

const esc = text => text.replace(/[{}<>]/g, char => `{'${char}'}`);
const inline = text => esc(text).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/`(.+?)`/g, '<code>$1</code>');
const out = [];
let section = [];
const flush = () => { if (section.length) { out.push(`    <section>${section.join('')}</section>`); section = []; } };
const lines = md.split('\n');
for (let i = 0; i < lines.length;) {
  const line = lines[i];
  if (!line.trim()) { i++; continue; }
  if (line.startsWith('## ')) { flush(); section.push(`<h2 className="text-2xl font-black text-ink">${inline(line.slice(3))}</h2>`); i++; continue; }
  if (line.startsWith('### ')) { section.push(`<h3 className="mt-6 text-lg font-black text-ink">${inline(line.slice(4))}</h3>`); i++; continue; }
  if (line.startsWith('|')) {
    const rows = [];
    while (i < lines.length && lines[i].startsWith('|')) { rows.push(lines[i].slice(1, -1).split('|').map(cell => cell.trim())); i++; }
    const [head, , ...body] = rows;
    section.push(`<div className="mt-4 overflow-x-auto"><table className="w-full border-collapse text-left text-sm"><thead><tr>${head.map(cell => `<th className="border border-outline bg-peach p-2 font-bold text-ink">${inline(cell)}</th>`).join('')}</tr></thead><tbody>${body.map(row => `<tr>${row.map(cell => `<td className="border border-outline p-2 align-top">${inline(cell)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`);
    continue;
  }
  if (line.startsWith('- ')) {
    const items = [];
    while (i < lines.length && (lines[i].startsWith('- ') || (lines[i].startsWith('  ') && lines[i].trim()))) {
      if (lines[i].startsWith('- ')) items.push(lines[i].slice(2)); else items[items.length - 1] += ` ${lines[i].trim()}`;
      i++;
    }
    section.push(`<ul className="mt-4 list-disc space-y-2 pl-5">${items.map(item => `<li>${inline(item)}</li>`).join('')}</ul>`);
    continue;
  }
  const paragraph = [];
  while (i < lines.length && lines[i].trim() && !/^(## |### |\||- )/.test(lines[i])) { paragraph.push(lines[i].trim()); i++; }
  section.push(`<p className="mt-4">${inline(paragraph.join(' '))}</p>`);
}
flush();

const page = `// GERADO por scripts/build-privacy-page.mjs a partir de
// Anfc-Cardapios/docs/legal/politica-de-privacidade.md (versão ${version[1]}). Não edite à mão: mude a minuta e gere de novo.
import type { Metadata } from 'next';
import LegalPage from '@/components/public/LegalPage';

export const metadata: Metadata = { title: 'Política de Privacidade | cardap.io', robots: { index: false, follow: true } };

export default function PrivacyPage() {
  return <LegalPage title="Política de Privacidade" notice={<>Versão ${version[1]}, de ${version[2]}. Vale para o site mycardap.io e para o sistema em app.mycardap.io.</>}>
${out.join('\n')}
  </LegalPage>;
}
`;
fs.writeFileSync(TARGET, page);
console.log(`ok: versão ${version[1]}, ${out.length} seções`);
