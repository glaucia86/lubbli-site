# Aviso de lançamento do Lubbli com a Brevo

A lista é para **adultos que querem saber quando o aplicativo estará disponível**. A atividade em família funciona mesmo com a lista fechada. A publicação do site e o envio de uma campanha são ações separadas.

**Estado inicial** — sem conta ou formulários verificados, deixe as três variáveis de formulário ausentes. O site mostra a disponibilidade de Android e iPhone, a brincadeira e o contato público. Não há campo de e-mail ou pedido à Brevo nesse estado.

## 1. Criar a conta gratuita

1. Abra o [cadastro oficial da Brevo](https://onboarding.brevo.com/account/register). Escolha o plano **Grátis**. Use um e-mail profissional sob seu controle.
2. Confirme o endereço pelo link recebido. Complete o perfil da organização com dados verdadeiros e faça as verificações que a Brevo solicitar. Confira o endereço que aparecerá no rodapé das mensagens antes de qualquer envio.
3. Se o cadastro pedir o site, informe [a página pública do Lubbli](https://glaucia86.github.io/lubbli-site/). Guarde senhas, códigos e dados da conta fora do repositório, do chat e das capturas compartilhadas.
4. Consulte o [limite atual do plano gratuito](https://help.brevo.com/hc/pt/articles/208580669). O plano prevê 300 e-mails por dia, inclui a marca da Brevo e tem limites de automação. Reserve parte do saldo para os e-mails de confirmação.

## 2. Identificar o remetente

O nome que os responsáveis verão será **Lubbli**, inclusive nas confirmações dos três idiomas. Escolha uma caixa profissional que você consiga consultar e que possa receber respostas das famílias.

- Em **Configurações → Remetentes, domínios e IPs → Remetentes**, escolha **Adicionar um remetente**. Informe o nome e o endereço. Conclua a [verificação do remetente](https://help.brevo.com/hc/pt/articles/208836149) dentro da conta.
- Se usar domínio próprio, siga a [autenticação de domínio](https://help.brevo.com/hc/pt/articles/12163873383186). Use os registros fornecidos pela Brevo no serviço que administra o DNS desse domínio. A hospedagem do site no GitHub Pages não dá controle do domínio de e-mail do GitHub.
- Confira o resultado na conta, inclusive o remetente usado pelo modelo de confirmação. Se a caixa profissional ou a verificação ainda estiver pendente, mantenha a lista fechada.

## 3. Preparar uma única lista para os três idiomas

Em **CRM → Contatos → Listas**, crie uma lista exclusiva para os avisos de lançamento, por exemplo **Lubbli — Lançamento**. Mantenha-a separada de perfis do app, contatos de suporte, pilotos, pagamentos e lembretes. Reserve a conta ou um espaço exclusivo para a lista se também usa a Brevo para outras finalidades. Excluir um contato na Brevo pode afetar todas as listas desse espaço.

Use os [atributos de contato personalizados](https://help.brevo.com/hc/pt/articles/10617359589906) para definir os seguintes dados. Os nomes abaixo são sugestões internas do painel.

| Dado | Configuração |
| --- | --- |
| E-mail do responsável | Campo de e-mail obrigatório da Brevo. Somente uma inscrição ativa por endereço. |
| Plataforma | Categoria obrigatória de escolha única, Android ou iPhone. |
| Idioma do aviso | `en`, `pt-BR` ou `es`. A escolha do adulto no site abre o formulário correspondente. Grave esse idioma a partir do formulário confirmado. |
| País | Opcional, com indicação de que pode ficar em branco. Use nomes de países e valores coerentes entre os três formulários. Nunca deduza o país pelo idioma. |
| Primeira confirmação | Data e hora da primeira confirmação válida, obtidas do evento da Brevo. Não as substitua em uma segunda confirmação. |
| Situação do aviso | Diferencie em espera, enviado e cancelado durante o processamento. Só contatos ativos, confirmados e ainda não avisados entram em um lote. |

Não solicite nome da criança, idade, voz, histórico de brincadeiras, telefone ou dados de pagamento.

## 4. Criar três formulários incorporados

1. Em **Marketing → Formulários**, crie um [formulário de assinatura de página inteira/incorporado](https://help.brevo.com/hc/pt/articles/208771869). Comece em português e duplique para inglês e espanhol. Dê um nome diferente a cada formulário e selecione a mesma lista de destino nos três.
2. Exiba o e-mail do adulto, a plataforma obrigatória e o país opcional. Use o bloco de escolha única para a plataforma. Configure um aceite explícito, desmarcado por padrão, com a finalidade e o prazo. Informe como cancelar. Revise também o texto de privacidade e o contato responsável pelo tratamento.
3. No painel, ligue cada formulário ao idioma escolhido. Uma opção é usar o [gatilho de formulário enviado e a ação de atualização de atributo](https://help.brevo.com/hc/pt/articles/15445989568402). Verifique com inscrições de teste que o idioma só passa a valer na inscrição confirmada. O site não consegue ler ou preencher o conteúdo do formulário incorporado da Brevo.
4. Selecione **E-mail de confirmação dupla**. Crie um modelo por idioma com o remetente Lubbli e o vínculo de confirmação próprio da Brevo. O link deve confirmar a inscrição, sem redirecionar diretamente para a loja. Desative mensagens ou campanhas adicionais que não façam parte desse aviso.
5. Traduza as mensagens de sucesso, erro, pedido duplicado e o caminho para tentar novamente. Depois do preenchimento, oriente o adulto a verificar a caixa de entrada. Só informe que a inscrição foi confirmada depois de clicar no link. Segundo a [documentação de confirmação dupla](https://help.brevo.com/hc/pt/articles/208733449), o link expira em 30 dias. Os pedidos pendentes ficam fora da lista ativa.
6. Em **Compartilhar → Incorporar → Iframe**, guarde o valor público de `src` de cada formulário. Finalize e salve cada um. O projeto aceita endereços HTTPS do tipo `https://<identificador>.sibforms.com/serve/<identificador-público>`. Não copie a tag inteira, a URL de administração, parâmetros de rastreamento, senhas ou chaves de API. Se o formato oficial mudar, revise o validador com a equipe antes de ativar a lista.

### Texto sugerido para o aceite

| Idioma | Mensagem |
| --- | --- |
| PT-BR | Sou responsável e quero receber um aviso de lançamento para a plataforma escolhida. Posso cancelar a qualquer momento. Meus dados de inscrição serão excluídos após o aviso ou seis meses após a confirmação, o que ocorrer primeiro. |
| EN | I’m a parent or caregiver and want a launch alert for my chosen platform. I can unsubscribe at any time. My signup details will be deleted after the alert or six months after confirmation, whichever comes first. |
| ES | Soy una persona adulta responsable y quiero recibir un aviso de lanzamiento para la plataforma elegida. Puedo darme de baja en cualquier momento. Mis datos de inscripción se eliminarán tras el aviso o seis meses después de confirmar, lo que ocurra primero. |

## 5. Validar cancelamento e exclusão antes de abrir

A exportação estática do site não administra contatos. **Os controles de prazo e de exclusão precisam funcionar na conta antes da ativação pública.**

- Disponibilize um [link de cancelamento](https://help.brevo.com/hc/pt/articles/209553645) na campanha e um caminho para desistir antes de recebê-la, inclusive na confirmação da inscrição. Configure uma página pública de cancelamento ou um endereço de resposta monitorado. Confirme que um cancelamento bloqueia novos envios imediatamente, inclusive os já programados.
- Use a primeira confirmação do endereço como início do prazo. Configure uma rotina para [excluir os contatos da lista de lançamento](https://help.brevo.com/hc/pt/articles/5313915904914) após o envio do aviso correspondente ou ao completar **seis meses corridos** da confirmação, o que acontecer antes. O relógio não recomeça após um segundo clique. Não use a data de criação de um contato pré-existente.
- Verifique a exclusão dos dados dessa finalidade, inclusive dos registros de envio e confirmação. Tirar o contato de uma lista ou bloquear envios por si só não apaga todos os registros. A Brevo pode manter registros de pedidos pendentes. Revise a retenção desses registros e a remoção dos pedidos expirados.
- Teste a rotina com datas de teste e volumes compatíveis com o plano. Se a automação não cobrir algum cenário, valide uma rotina operacional equivalente antes de colocar os endereços públicos no build. Não importe listas antigas de volta.

## 6. Conectar ao site e testar

As variáveis são **públicas**. O Next.js incorpora os valores ao gerar o site. Para uma prévia local, defina-as no ambiente do processo de build e use apenas formulários de teste sob seu controle. Mantenha a configuração local fora do Git.

| Variável de build | URL pública do iframe |
| --- | --- |
| `NEXT_PUBLIC_BREVO_FORM_EN` | Formulário em inglês |
| `NEXT_PUBLIC_BREVO_FORM_PT_BR` | Formulário em português brasileiro |
| `NEXT_PUBLIC_BREVO_FORM_ES` | Formulário em espanhol |

O [validador](../components/launch-config.ts) exige três URLs distintas no domínio permitido. Ele só confere o formato, sem consultar a conta. O [componente de disponibilidade](../components/launch.tsx) só carrega o formulário quando o adulto escolhe receber avisos. A própria Brevo trata os dados e as respostas. O site não armazena e-mails.

1. Faça uma prévia local com `npm run build` e `npm run preview`. Abra [a área adulta](http://127.0.0.1:4173/lubbli-site/familias.html?lang=pt-BR#launch). Confira também `?lang=en` e `?lang=es`. Depois de encerrar a prévia, execute `npm test -- tests/family.spec.ts`.
2. No navegador, teste as telas pequena e grande. Abra a página, brinque e imprima antes de tocar no convite. Nenhuma requisição de cadastro deve sair. Verifique a troca de idioma do aviso, a abertura do formulário em outra aba e a alternativa de contato em caso de falha.
3. Com endereços de teste próprios e consentidos, confira confirmação nos três idiomas, plataforma, país em branco, link repetido ou vencido, reenvio, cancelamento antes do lançamento e exclusão pelo prazo. Não use dados de famílias reais nos testes. Confira os resultados na Brevo. Os testes locais não demonstram entrega de e-mail ou retenção no fornecedor.
4. Só após validar a conta, a rotina de exclusão e o conteúdo, disponibilize as URLs de produção ao passo de build do [GitHub Actions](../.github/workflows/pages.yml). Em **Settings → Secrets and variables → Actions → Variables**, use os três nomes públicos acima. Verifique que o fluxo encaminha essas variáveis ao build. Gere e publique novamente, conferindo os três idiomas. Para fechar a lista, retire as variáveis, publique novamente e desative os formulários na Brevo. Continue respeitando as inscrições já confirmadas.

## 7. Quando a loja abrir

Antes de enviar, confira a ficha oficial do aplicativo e os mercados disponíveis. A estreia prevista é Android no Brasil. iPhone e outros países aguardam confirmação. O idioma do site não comprova disponibilidade regional.

- Somente com fichas oficiais ativas, defina `NEXT_PUBLIC_GOOGLE_PLAY_URL` e/ou `NEXT_PUBLIC_APP_STORE_URL` separadamente. O selo de cada plataforma só se transforma em link de download com URL da loja correspondente. Verifique o destino após publicar.
- Na Brevo, filtre a [campanha](https://help.brevo.com/hc/pt/articles/4413566705298) por plataforma, idioma e país informado. Para quem omitiu o país, use uma mensagem que identifique os mercados atendidos, sem afirmar disponibilidade local. Não inclua cancelados, pendentes, vencidos ou quem já recebeu o aviso.
- Reserve capacidade para as confirmações. Se o saldo diário não bastar, retome apenas com os destinatários restantes, verificando cancelamentos e expirações entre os lotes. Confira os destinatários de teste e o link de saída antes de qualquer envio real. Exclua os dados da inscrição após o aviso.
