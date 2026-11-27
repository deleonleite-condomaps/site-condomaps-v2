// Formulário de contato e de franquia: validação e respostas da função da Vercel (api/contato.js).
import assert from 'node:assert/strict';
import test from 'node:test';
import handler, { validate } from '../api/contato.js';

const ok = {
  nome: 'Ana',
  email: 'ana@exemplo.com.br',
  telefone: '(11) 92740-5838',
  organizacao: '',
  perfil: 'condominio',
  interesse: 'geral',
  mensagem: 'Olá',
  consentimento: '1',
  company_fax: '',
};

const fakeRes = () => ({
  code: 0,
  body: null,
  location: null,
  status(c) {
    this.code = c;
    return this;
  },
  json(b) {
    this.body = b;
    return this;
  },
  redirect(c, l) {
    this.code = c;
    this.location = l;
  },
  setHeader() {
    return this;
  },
  end() {},
});
const JSON_HEADERS = { 'content-type': 'application/json' };

test('aceita um contato válido', () => assert.ok(validate(ok)));

test('recusa campos inválidos ou desconhecidos', () => {
  for (const bad of [
    { consentimento: '' },
    { telefone: '123' },
    { email: 'sem-arroba' },
    { perfil: 'hacker' },
    { interesse: 'outro' },
    { mensagem: 'x'.repeat(2001) },
    { extra: '1' },
  ]) {
    assert.equal(validate({ ...ok, ...bad }), null, JSON.stringify(bad));
  }
});

test('franquia exige cidade / UF', () => {
  assert.equal(validate({ ...ok, interesse: 'franquia' }), null);
  assert.ok(validate({ ...ok, interesse: 'franquia', regiao: 'Barueri/SP' }));
});

test('campo isca: responde ok sem enviar', async () => {
  const res = fakeRes();
  await handler({ method: 'POST', headers: JSON_HEADERS, body: { ...ok, company_fax: 'robô' } }, res);
  assert.deepEqual([res.code, res.body.result], [200, 'ok']);
});

test('dados inválidos: 400', async () => {
  const res = fakeRes();
  await handler({ method: 'POST', headers: JSON_HEADERS, body: { ...ok, email: 'x' } }, res);
  assert.deepEqual([res.code, res.body.result], [400, 'invalido']);
});

test('sem as variáveis do Resend: 502 (o site indica o WhatsApp)', async () => {
  const saved = process.env.RESEND_API_KEY;
  delete process.env.RESEND_API_KEY;
  const originalError = console.error;
  console.error = () => {};
  try {
    const res = fakeRes();
    await handler({ method: 'POST', headers: JSON_HEADERS, body: ok }, res);
    assert.deepEqual([res.code, res.body.result], [502, 'erro']);
  } finally {
    console.error = originalError;
    if (saved !== undefined) process.env.RESEND_API_KEY = saved;
  }
});

test('sem JavaScript: volta para a página certa', async () => {
  const res = fakeRes();
  await handler({ method: 'POST', headers: {}, body: { ...ok, interesse: 'franquia' } }, res);
  assert.equal(res.location, '/franquia.html?envio=invalido#formulario');
});

test('só aceita POST', async () => {
  const res = fakeRes();
  await handler({ method: 'GET', headers: {} }, res);
  assert.equal(res.code, 405);
});
