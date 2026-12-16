#!/usr/bin/env node
/* onde-doi na linha de comando: diz onde dói, grava os desenhos animados.
 * Uso: node kit/onde-doi.js "dói o joelho" [pasta-de-saida] [--sem-alerta] */
const fs = require('fs'), path = require('path');
const C = require('../app/catalogo.js'), M = require('../app/motor.js');

const args = process.argv.slice(2);
const confirmou = args.includes('--sem-alerta');
const [texto, saida = 'saida'] = args.filter(a => a !== '--sem-alerta');
if (!texto) { console.error('uso: node kit/onde-doi.js "onde dói" [pasta] [--sem-alerta]'); process.exit(2); }

const r = M.entender(texto, C);
if (r.alerta.length) { console.log('SINAL DE ALERTA no que você escreveu. Não faça exercício; procure atendimento (SAMU 192 se for urgência).'); process.exit(3); }
if (r.regioes.length !== 1) {
  console.log(r.regioes.length ? 'Pode ser: ' + r.regioes.join(', ') + '. Escreva qual.' : 'Não reconheci. Regiões: ' + C.regioes.map(x => x.id).join(', '));
  process.exit(1);
}
const reg = C.regioes.find(x => x.id === r.regioes[0]);
if (!confirmou) {
  console.log(`${reg.nome}. Antes: você tem algum destes?`);
  reg.alerta.concat(C.alertaGeral).forEach(a => console.log('  - ' + a));
  console.log('Se não tem nenhum, rode de novo com --sem-alerta.');
  process.exit(4);
}
fs.mkdirSync(saida, { recursive: true });
for (const m of C.movimentos.filter(x => x.regiao === reg.id)) {
  const arq = path.join(saida, m.id + '.svg');
  fs.writeFileSync(arq, M.svgAnimado(m));
  console.log(`${arq}\n  ${m.nome}: ${m.passos.join(' ')}\n  Quanto: ${m.dose}. Evite: ${m.evite}\n  Fonte: ${m.fonte[1]}`);
}
console.log('Pare se a dor aumentar. Não substitui avaliação.');
