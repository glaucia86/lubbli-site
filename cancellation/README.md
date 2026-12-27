# Cancelamento do aviso do Lubbli

Os HTMLs em `docs/brevo` correspondem aos modelos de confirmação 5 (PT-BR), 6 (EN) e 7 (ES). Conservar o remetente Lubbli <hello@lubbli.com>, o assunto e o marcador de confirmação dupla.

1. O link público abre a página no idioma do e-mail. Não inclui dados pessoais. Antes de confirmar a inscrição, basta ignorar o primeiro e-mail.
2. O código só é enviado para um endereço confirmado na lista 3. A resposta ao pedido é a mesma para qualquer endereço válido. A página não informa se houve entrega.
3. A verificação usa um código de oito dígitos, de uso único, por até dez minutos. Há limites por IP e por endereço. A função só remove o ID correspondente da lista 3 após validar o código e conferir de novo a associação e a versão do cadastro. Se o cadastro mudar, solicite um novo código.
4. A automação de saída já existente na Brevo cuida dos dois campos específicos. O serviço não exclui contatos nem bloqueia envios.

## Validar antes da publicação

- No site, `NEXT_PUBLIC_BREVO_REVIEW=1` ativa uma demonstração sem rede com o endereço de exemplo e o código 12345678. Sem a prévia e sem ativação, a página oferece o e-mail de suporte.
- Na pasta cancellation, use `npm ci --ignore-scripts` e `npm test`. Os testes substituem a Brevo e o Redis. Para conferir o site, use `npm run typecheck`, `npm run build` e `npm test -- tests/cancel.spec.ts` na raiz.
- O serviço `lubbli-cancelamento` usa Vercel Functions com Node 24 e domínio `avisos.lubbli.com`. O site continua no GitHub Pages. Para atualizar a função, implante apenas `api/cancel.mjs`, `package.json` e `package-lock.json` desta pasta no projeto da Vercel. A publicação do Pages não atualiza a API. A origem aceita é https://lubbli.com. Utilizar Redis Upstash dedicado com suporte a transações REST, GETDEL e EXPIRE NX. O serviço aceita também KV_REST_API_URL e KV_REST_API_TOKEN fornecidos pela integração da Vercel. A conexão de produção usa esse segundo par. Depois de trocar uma credencial, reimplante a função. A chave restrita da Brevo expira em 27 de dezembro de 2027 ou após 90 dias sem uso. Para renová-la, limite o acesso a Contatos e E-mails transacionais.
- Guardar apenas no ambiente privado do serviço BREVO_API_KEY da conta que contém a lista Lubbli — Lançamento (ID 3), CANCEL_SECRET aleatório de pelo menos 32 bytes, UPSTASH_REDIS_REST_URL e UPSTASH_REDIS_REST_TOKEN. Desabilitar gravação de corpos, cabeçalhos sensíveis e URLs externas com identificadores nos registros de diagnóstico. Conferir a política de registros e retenção dos provedores.
- Com contas próprias autorizadas, verificar o envio do código nos três idiomas, expiração, cadastro simultâneo em outra lista, saída apenas da lista 3 e limpeza dos atributos. Verificar se modifiedAt permanece estável após a entrega do código. Validar que o link da confirmação dupla continua funcionando.
- Habilitar `NEXT_PUBLIC_CANCEL_ENABLED=1` no build do Pages apenas após validar o serviço. Verificar as páginas públicas antes de trocar os três modelos mediante aprovação. Não incluir segredos no site, nas variáveis públicas ou no repositório.
