/* node --test tests/ */
const test = require('node:test'), assert = require('node:assert');
const { execFileSync } = require('node:child_process');
const fs = require('fs'), os = require('os'), path = require('path');
const C = require('../app/catalogo.js'), M = require('../app/motor.js');
const cli = path.join(__dirname, '../kit/onde-doi.js');
const rodar = (...a) => { try { return [0, execFileSync('node', [cli, ...a], { encoding: 'utf8' })]; } catch (e) { return [e.status, e.stdout]; } };

test('cada região tem 2 movimentos, alertas e fonte', () => {
  for (const r of C.regioes) {
    assert.equal(C.movimentos.filter(m => m.regiao === r.id).length, 2, r.id);
    assert.ok(r.alerta.length >= 3, r.id);
    assert.match(r.fonteAlerta, /^https:\/\/www\.nhs\.uk\//);
  }
  for (const m of C.movimentos) assert.ok(m.fonte[1].startsWith('http') && m.passos.length >= 3 && m.dose && m.evite, m.id);
});

test('todo desenho sai sem NaN, dentro do quadro, e se mexe', () => {
  for (const m of C.movimentos) {
    const vistos = new Set();
    for (let i = 0; i < 40; i++) {
      const j = M.juntas(m, i / 40);
      for (const [n, p] of Object.entries(j)) {
        if (!Array.isArray(p)) continue;
        assert.ok(p.every(Number.isFinite), `${m.id} ${n}`);
        assert.ok(p[0] >= 0 && p[0] <= 400 && p[1] >= 0 && p[1] <= 300, `${m.id} ${n} fora: ${p}`);
      }
      vistos.add(M.quadro(m, i / 40));
    }
    assert.ok(vistos.size > 3, m.id + ' parado');
    assert.doesNotMatch(M.svgAnimado(m), /NaN|undefined/);
  }
});

test('entende o que a pessoa escreve', () => {
  const casos = { 'dor no joelho': ['joelho'], 'dói embaixo nas costas': ['lombar'], 'dor na lombar': ['lombar'],
    'meu pescoço está duro': ['pescoco'], 'dor no ciático': ['quadril'], 'pulso': ['punho'], 'dói o pé': ['tornozelo'],
    'dor nas costas': ['lombar', 'costas'], 'entre os ombros': ['costas'] };
  for (const [t, esperado] of Object.entries(casos)) assert.deepEqual(M.entender(t, C).regioes.slice().sort(), esperado.slice().sort(), t);
  assert.deepEqual(M.entender('dor de dente', C).regioes, []);
});

test('frases que já enganaram o app', () => {
  assert.ok(M.entender('dor no braço esquerdo e aperto no coração', C).alerta.length);
  assert.ok(M.entender('levei um tombo', C).alerta.length);
  assert.deepEqual(M.entender('dor no pé da barriga', C).regioes, []);
  assert.deepEqual(M.entender('dor no cangote', C).regioes, ['pescoco']);
  assert.deepEqual(M.entender('dói o pescoço quando abaixo a cabeça', C).regioes, ['pescoco']);
  assert.deepEqual(M.entender('sinto um aperto no ombro', C).alerta, []);
  for (const t of ['dói o pé do ouvido', 'dor no pé do estômago', 'nervo do dente doendo']) assert.deepEqual(M.entender(t, C).regioes, [], t);
  assert.ok(M.entender('dor nas costa', C).regioes.includes('lombar'));
});

test('sinal de alerta não mostra exercício', () => {
  for (const t of ['dor no peito', 'caí e dói o joelho', 'lombar com formigamento', 'joelho inchado', 'febre e dor nas costas'])
    assert.ok(M.entender(t, C).alerta.length, t);
  for (const t of ['dor no joelho', 'o ombro dói quando levanto', 'dor no pé']) assert.deepEqual(M.entender(t, C).alerta, [], t);
  assert.equal(rodar('caí e dói o joelho', '--sem-alerta')[0], 3);
});

test('linha de comando pede a triagem antes e grava os desenhos depois', () => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'onde-'));
  assert.equal(rodar('joelho', d)[0], 4);
  assert.equal(fs.readdirSync(d).length, 0);
  assert.equal(rodar('joelho', d, '--sem-alerta')[0], 0);
  assert.deepEqual(fs.readdirSync(d).sort(), ['levantar-perna.svg', 'sentar-levantar.svg']);
  fs.rmSync(d, { recursive: true });
});
