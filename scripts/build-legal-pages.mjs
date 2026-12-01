// Gera as páginas públicas dos textos legais a partir das minutas do repositório do sistema
// (Anfc-Cardapios/docs/legal/*.md, tarefa F3-T8). Uso, na pasta do site:
//   node scripts/build-legal-pages.mjs
// A versão pública sai sem o aviso interno de minuta e sem marcações de pendência: cada troca abaixo
// precisa casar com o texto da minuta, senão o script para (a minuta mudou e a troca deve ser revista).
import fs from 'node:fs';
import path from 'node:path';

const LEGAL = process.argv[2] ?? path.resolve('..', 'CARDAPIO-ANFC', 'Anfc-Cardapios', 'docs', 'legal');
const SCOPE = 'Vale para o site mycardap.io e para o sistema em app.mycardap.io.';
const DEPENDS = /\n?\*\*\(depende da F3-T\d+\)\*\*/g;

const DOCS = [
  {
    file: 'politica-de-privacidade.md', route: 'politica-de-privacidade', title: 'Política de Privacidade', component: 'PrivacyPage', first: '## 1. Quem é responsável', sections: 13,
    swaps: [
      ['| Nome, CNPJ, e-mail, WhatsApp | Analisar a candidatura e falar com você **(CNPJ depende da F3-T30)** |', '| Nome, e-mail, WhatsApp e o que você informar na candidatura | Analisar a candidatura e falar com você |'],
      [' **[PENDENTE — revisão\njurídica: país de tratamento e garantia usada para cada um, conforme os termos de cada fornecedor.]**', ''],
      ['Os prazos abaixo são aplicados por uma rotina automática do sistema. **(depende da F3-T29; os\nprazos marcados com \\* são proposta do Claude e o João confirma na spec dessa tarefa)**',
       'Estes são os prazos que adotamos. A exclusão já é automática nas linhas que dizem isso; nas demais, a\nrotina automática está em implantação.'],
      [' **[PENDENTE — prazo a definir na F3-T29]**', ''],
      [' **[PENDENTE — tarefa F4-T5: descrever as cópias de segurança quando a rotina de backup estiver em operação.]**', ''],
      [' **[PENDENTE — revisão jurídica: idade mínima para criar a conta de cliente do\ncardápio online, que hoje não é perguntada.]**', ''],
      ['Mudanças relevantes serão avisadas **[PENDENTE: canal]**.', 'As mudanças são publicadas nesta página.'],
      ['(base proposta: consentimento)', '(base legal: consentimento)'],
    ],
    after: md => md.replaceAll('Base legal proposta', 'Base legal').replaceAll(' \\* |', ' |').replaceAll(' \\*\n', '\n'),
  },
  {
    file: 'politica-de-cookies.md', route: 'politica-de-cookies', title: 'Política de Cookies', component: 'CookiesPage', first: '## 1. O que são', sections: 6,
    swaps: [
      ['\n**[A CONFERIR no ar: quais cookies aparecem no ambiente publicado, com nome, finalidade e duração,\nantes de publicar esta política.]**', ''],
    ],
  },
  {
    // As cláusulas marcadas "(depende da F3-Tnn)" são condições decididas pelo João que o sistema ainda
    // não cumpre: a página pode ficar na homologação, mas só vai para mycardap.io depois dessas tarefas
    // (trava registrada em Anfc-Cardapios/docs/TAREFAS.md, D-T8e).
    file: 'termos-de-uso.md', route: 'termos-de-uso', title: 'Termos de Uso', component: 'TermsPage', first: '## 1. Quem somos', sections: 14,
    swaps: [
      [' **[PENDENTE: prazo de aviso e de defesa, se houver.]**', ''],
      ['\n**[PENDENTE: se o João quiser assumir algum compromisso de disponibilidade ou de prazo de resposta do\nsuporte, descrever aqui.]**', ''],
      // Limite de responsabilidade: a minuta não propõe cláusula sem orientação jurídica; a seção sai e as seguintes sobem um número.
      ['## 12. Limite de responsabilidade\n\n**[PENDENTE — revisão jurídica: cláusula de limitação de responsabilidade compatível com o Código de\nDefesa do Consumidor e com o porte dos contratantes. A minuta não propõe limite sem orientação\njurídica.]**\n\n', ''],
      ['## 13. Privacidade', '## 12. Privacidade'], ['## 14. Mudanças nestes Termos', '## 13. Mudanças nestes Termos'], ['## 15. Lei e foro', '## 14. Lei e foro'],
      ['Mudanças relevantes\nserão avisadas **[PENDENTE: por qual canal e com que antecedência]**; registramos novo aceite quando\na mudança exigir.', 'Registramos novo aceite quando\na mudança exigir.'],
    ],
    after: md => { if (!md.match(DEPENDS)) throw new Error('termos: marcações "(depende da F3-Tnn)" não encontradas'); return md.replace(DEPENDS, ''); },
  },
];

const esc = text => text.replace(/[{}<>]/g, char => `{'${char}'}`);
const inline = text => esc(text).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/`(.+?)`/g, '<code>$1</code>');

function sectionsOf(md) {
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
  return out;
}

for (const doc of DOCS) {
  let md = fs.readFileSync(path.join(LEGAL, doc.file), 'utf8').replace(/\r\n/g, '\n');
  const version = /Versão ([\d.]+) — (\d{2}\/\d{2}\/\d{4})/.exec(md);
  if (!version) throw new Error(`${doc.file}: versão não encontrada`);
  if (!md.includes(doc.first)) throw new Error(`${doc.file}: início não encontrado`);
  md = md.slice(md.indexOf(doc.first));
  for (const [from, to] of doc.swaps) { if (!md.includes(from)) throw new Error(`${doc.file}: troca sem correspondência: ${from.slice(0, 60)}`); md = md.replace(from, to); }
  if (doc.after) md = doc.after(md);
  for (const banned of ['PENDENTE', 'A CONFERIR', 'F3-T', 'F4-T', 'proposta', 'depende da', 'Claude', 'João quiser', '\\*']) if (md.includes(banned)) throw new Error(`${doc.file}: sobrou marcação interna: ${banned}`);
  const sections = sectionsOf(md);
  if (sections.length !== doc.sections) throw new Error(`${doc.file}: ${sections.length} seções, esperadas ${doc.sections}`);
  fs.writeFileSync(path.resolve('src', 'app', doc.route, 'page.tsx'), `// GERADO por scripts/build-legal-pages.mjs a partir de
// Anfc-Cardapios/docs/legal/${doc.file} (versão ${version[1]}). Não edite à mão: mude a minuta e gere de novo.
import type { Metadata } from 'next';
import LegalPage from '@/components/public/LegalPage';

export const metadata: Metadata = { title: '${doc.title} | cardap.io', robots: { index: false, follow: true } };

export default function ${doc.component}() {
  return <LegalPage title="${doc.title}" notice={<>Versão ${version[1]}, de ${version[2]}. ${SCOPE}</>}>
${sections.join('\n')}
  </LegalPage>;
}
`);
  console.log(`ok: ${doc.file} versão ${version[1]}, ${sections.length} seções`);
}
