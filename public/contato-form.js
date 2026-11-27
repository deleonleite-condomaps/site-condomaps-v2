// Envia o formulário de contato para /api/contato sem recarregar a página e mostra o resultado.
(() => {
  const form = document.querySelector('[data-contato-form]');
  if (!form) return;
  const status = form.querySelector('[data-contato-status]');
  const button = form.querySelector('button[type="submit"]');
  const WHATSAPP = '<a class="underline" href="https://wa.me/5511927405838" target="_blank" rel="noopener">WhatsApp</a>';
  const MESSAGES = {
    ok: 'Mensagem enviada! A equipe da CondoMaps vai responder pelos dados informados.',
    invalido: 'Confira os campos obrigatórios, o e-mail, o telefone e a autorização de contato.',
    erro: `Não foi possível enviar agora. Tente novamente ou fale com a gente pelo ${WHATSAPP}.`,
  };
  const show = (result) => {
    status.innerHTML = MESSAGES[result] || MESSAGES.erro;
    status.dataset.result = result;
  };

  // Volta do envio sem JavaScript (redirect da função).
  const fromRedirect = new URLSearchParams(location.search).get('envio');
  if (fromRedirect) show(fromRedirect);

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    button.disabled = true;
    status.textContent = 'Enviando…';
    try {
      const body = Object.fromEntries(new FormData(form));
      const response = await fetch(form.action, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const { result } = await response.json().catch(() => ({ result: 'erro' }));
      show(result);
      if (result === 'ok') form.reset();
    } catch {
      show('erro');
    } finally {
      button.disabled = false;
    }
  });
})();
