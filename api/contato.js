// Função da Vercel que envia o formulário de contato por e-mail (Resend).
// Mesma configuração do site Next.js da CondoMaps: RESEND_API_KEY, CONTACT_FROM_EMAIL e CONTACT_TO_EMAIL.
// Aceita JSON (envio pelo contato-form.js) e formulário comum (navegador sem JavaScript: volta para contato.html).

const PROFILES = {
  condominio: 'Síndico ou condomínio',
  administradora: 'Administradora',
  empresa: 'Empresa prestadora de serviços',
  profissional: 'Profissional do setor',
  parceiro: 'Parceiro comercial',
  investidor: 'Investidor',
  imprensa: 'Imprensa',
  outro: 'Outro',
};
const INTERESTS = {
  geral: 'CondoMaps (geral)',
  direciona: 'Direciona',
  realty: 'Realty',
  connect: 'Connect',
  market: 'Market',
  certifica: 'Certifica',
  franquia: 'Seja um franqueado',
};
const FIELDS = ['nome', 'email', 'telefone', 'organizacao', 'perfil', 'interesse', 'mensagem', 'consentimento', 'company_fax', 'regiao'];
const SEND_TIMEOUT_MS = 8000;

const str = (v) => (typeof v === 'string' ? v.trim() : '');

export function validate(body) {
  if (!body || typeof body !== 'object') return null;
  // Campo desconhecido é recusado, como o strictObject do site atual.
  if (Object.keys(body).some((k) => !FIELDS.includes(k))) return null;
  const d = Object.fromEntries(FIELDS.map((k) => [k, str(body[k])]));
  const digits = d.telefone.replace(/\D/g, '').length;
  const ok =
    d.nome.length >= 1 && d.nome.length <= 200 &&
    d.email.length <= 200 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email) &&
    digits >= 10 && digits <= 15 &&
    d.organizacao.length <= 200 &&
    d.regiao.length <= 200 &&
    // franquia sempre informa a cidade / UF do candidato
    (d.interesse !== 'franquia' || d.regiao.length >= 2) &&
    d.perfil in PROFILES &&
    d.interesse in INTERESTS &&
    d.mensagem.length >= 1 && d.mensagem.length <= 2000 &&
    d.consentimento === '1';
  return ok ? d : null;
}

async function sendLeadEmail(d) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.CONTACT_FROM_EMAIL;
  const to = process.env.CONTACT_TO_EMAIL || 'contato@condomaps.com.br';
  if (!apiKey || !from) throw new Error('RESEND_API_KEY ou CONTACT_FROM_EMAIL não configurados');

  const profile = PROFILES[d.perfil];
  const interest = INTERESTS[d.interesse];
  const text = [
    'Novo contato recebido pelo site da CondoMaps.',
    '',
    `Nome: ${d.nome}`,
    `E-mail: ${d.email}`,
    `Telefone: ${d.telefone}`,
    `Empresa / condomínio: ${d.organizacao || '—'}`,
    ...(d.regiao ? [`Cidade / UF: ${d.regiao}`] : []),
    `Perfil: ${profile}`,
    `Interesse: ${interest}`,
    '',
    'Mensagem:',
    d.mensagem,
  ].join('\n');

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from, to: [to], reply_to: d.email, subject: `Site CondoMaps: ${profile} · ${interest}`, text }),
    signal: AbortSignal.timeout(SEND_TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`Resend respondeu ${response.status}`);
}

export default async function handler(req, res) {
  const isJson = String(req.headers['content-type'] || '').includes('application/json');
  // sem JavaScript, volta para a página de onde veio o formulário
  const page = req.body?.interesse === 'franquia' ? 'franquia' : 'contato';
  const reply = (status, result) =>
    isJson ? res.status(status).json({ result }) : res.redirect(303, `/${page}.html?envio=${result}#formulario`);

  if (req.method !== 'POST') return res.status(405).setHeader('Allow', 'POST').end();

  const body = req.body || {};
  // Robô preencheu o campo escondido: responde como sucesso para não ensinar a burlar.
  if (str(body.company_fax)) return reply(200, 'ok');

  const data = validate(body);
  if (!data) return reply(400, 'invalido');

  try {
    await sendLeadEmail(data);
    return reply(200, 'ok');
  } catch (error) {
    // Só o motivo técnico vai para o log: nada dos dados pessoais do visitante.
    console.error('Falha ao enviar o contato do site', error instanceof Error ? error.message : 'erro desconhecido');
    return reply(502, 'erro');
  }
}
