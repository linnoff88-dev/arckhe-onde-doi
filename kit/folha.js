/* Folha de conferência: cada movimento no começo, no meio e no fim. Uso: node kit/folha.js > folha.svg */
const C = require('../app/catalogo.js'), M = require('../app/motor.js');
const lista = process.argv[2] ? C.movimentos.filter(m => process.argv.slice(2).includes(m.id)) : C.movimentos;
let s = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="${lista.length * 300}" viewBox="0 0 1200 ${lista.length * 300}">`;
lista.forEach((m, i) => {
  const fim = m.poses.length >= 6 ? 0.5 : m.poses.length === 4 ? 0.25 : 0.5;
  [0, fim / 2, fim].forEach((u, c) => {
    const svg = M.svgParado(m, u).replace('<svg ', `<svg x="${c * 400}" y="${i * 300}" width="400" height="300" `);
    s += svg;
  });
  s += `<text x="12" y="${i * 300 + 24}" fill="#6c67bd" font-size="18" font-family="sans-serif">${m.id}</text>`;
});
process.stdout.write(s + '</svg>');
