# Aviso de lançamento do Lubbli com a Brevo

A lista é para **adultos que querem saber quando o aplicativo estará disponível**. A atividade em família funciona mesmo com a lista fechada. A publicação do site e o envio de uma campanha são ações separadas.

**Antes da abertura da lista**, enquanto a conta e os três formulários estiverem em preparação, deixe as variáveis de formulário ausentes. O botão **Brincar com a cesta** leva à cesta de frutas em `#family-heading`. O adulto também pode enviar o link do site. Quando os três formulários estiverem configurados, a primeira tela passa a mostrar **Quero saber quando lançar**, que leva à área do aviso. O contato por e-mail fica em uma área separada. Não há campo de e-mail nem requisição à Brevo na página pública.

### Conferir o desenho do formulário sem abrir inscrições

Depois de `npm run build` e `npm run preview`, confira a [prévia na página inicial](http://127.0.0.1:4173/pt-br/?preview=brevo#launch) ou a página para famílias em [português](http://127.0.0.1:4173/pt-br/familias/?preview=brevo#launch), [inglês](http://127.0.0.1:4173/en/families/?preview=brevo#launch) ou [espanhol](http://127.0.0.1:4173/es/familias/?preview=brevo#launch). Use apenas dados fictícios, como `alex@example.com`.

O parâmetro `preview=brevo` só funciona em `localhost`, `127.0.0.1` ou `[::1]`. A simulação mantém o envio desativado e não carrega a Brevo, mesmo com as três URLs configuradas. Trocar o idioma do aviso limpa os campos. Os campos são do site. O seletor de país exibe nomes e ordem alfabética no idioma do e-mail, preservando os códigos da Brevo.

Para revisar os formulários reais localmente, defina as três URLs de incorporação e `NEXT_PUBLIC_BREVO_REVIEW=1` somente no processo de compilação local. Abra a página de famílias em `#launch` e clique no botão de aviso. É possível preencher os campos, mas a prévia não contém uma ação de envio nem se conecta à Brevo. Para voltar à versão fechada, compile sem essas variáveis. Não publique a compilação de revisão.

## 1. Criar a conta gratuita

1. Abra o [cadastro oficial da Brevo](https://onboarding.brevo.com/account/register). Escolha o plano **Grátis**. Use um e-mail profissional sob seu controle.
2. Confirme o endereço pelo link recebido. Complete o perfil da organização com dados verdadeiros e faça as verificações que a Brevo solicitar. Confira o endereço que aparecerá no rodapé das mensagens antes de qualquer envio.
3. Se o cadastro pedir o site, informe [a página pública do Lubbli](https://lubbli.com/en/). Guarde senhas, códigos e dados da conta fora do repositório, do chat e das capturas compartilhadas.
4. Consulte o [limite atual do plano gratuito](https://help.brevo.com/hc/pt/articles/208580669). O plano prevê 300 e-mails por dia, inclui a marca da Brevo e tem limites de automação. Reserve parte do saldo para os e-mails de confirmação.

## 2. Receber mensagens e configurar o remetente

Use o domínio que você controla no lugar de `example.com`. Uma opção econômica é encaminhar as mensagens para uma caixa que você já consulta. A [Vercel gerencia o DNS](https://vercel.com/docs/domains/managing-dns-records), o [ImprovMX recebe e encaminha](https://improvmx.com/pricing/) e a Brevo envia as confirmações e o aviso. O encaminhamento sozinho não permite responder pela caixa pessoal usando o endereço da marca.

1. Confirme que você controla `example.com`. Se precisar registrar, procure o nome em [Vercel Domains](https://vercel.com/domains), confira o preço inicial e a renovação antes de comprar e conclua a verificação de titularidade. O site pode continuar no GitHub Pages.
2. No [ImprovMX](https://improvmx.com/), adicione o domínio, confirme o e-mail de destino e, em [Aliases](https://improvmx.com/guides/aliases/), cadastre apenas `hello` apontando para a sua caixa. Confira se há um curinga `*` e evite receber endereços que não pretende usar.
3. Se o DNS do domínio estiver na Vercel, abra **Domains → example.com → DNS Records**. Para um domínio novo, adicione os dois registros MX indicados abaixo. Confira os valores no painel do ImprovMX. Se já existir serviço de e-mail no domínio, planeje a migração antes de alterar os MX existentes.

| Tipo | Nome | Destino | Prioridade |
| --- | --- | --- | --- |
| MX | `@` | `mx1.improvmx.com` | 10 |
| MX | `@` | `mx2.improvmx.com` | 20 |

Confira também o [SPF indicado pelo ImprovMX](https://improvmx.com/guides/mx-spf-records/). Se o domínio já tiver SPF, incorpore a autorização ao registro existente, sem criar um segundo.

4. Confira a validação do DNS no ImprovMX e teste o recebimento em `hello@example.com` a partir de outra caixa antes de usar o endereço na Brevo. Não divulgue o destino pessoal.
5. Na Brevo, entre em **Configurações → Remetentes, domínios e IPs → Domínios**. Adicione `example.com` e copie para o DNS os valores de autenticação exibidos na sua conta, incluindo código Brevo, DKIM e DMARC. Se já houver DMARC, revise o registro existente para manter somente um. Os registros de autenticação coexistem com os MX de recebimento. Confira o [guia de autenticação da Brevo](https://help.brevo.com/hc/pt/articles/12163873383186).
6. Em **Remetentes**, [adicione o remetente](https://help.brevo.com/hc/pt/articles/208836149) **Lubbli** com o endereço `hello@example.com`. Caso a Brevo peça um código, consulte a caixa de destino e digite o código diretamente na Brevo. Confira o status do remetente e do domínio. Esta configuração não abre a lista.

Use o nome **Lubbli** nas confirmações dos três idiomas. Para uma caixa profissional completa, use os MX do seu provedor de e-mail no lugar dos registros de encaminhamento e confirme que pode receber respostas das famílias.

Confira se o remetente correto aparece no modelo de confirmação de cada idioma. Mantenha a lista fechada durante a configuração.

## 3. Preparar uma única lista para os três idiomas

Em **CRM → Listas**, procure a lista **Lubbli — Lançamento** antes de criar outra. Mantenha-a separada de perfis do app, contatos de suporte, pilotos, pagamentos e lembretes. Reserve a conta ou um espaço exclusivo para a lista se também usa a Brevo para outras finalidades. Excluir um contato na Brevo pode afetar todas as listas desse espaço.

Use os [atributos de contato personalizados](https://help.brevo.com/hc/pt/articles/10617359589906) para definir os seguintes dados. Os nomes abaixo são sugestões internas do painel.

| Dado | Configuração |
| --- | --- |
| E-mail do responsável | Campo de e-mail obrigatório da Brevo. Somente uma inscrição ativa por endereço. |
| Plataforma | `LUBBLI_PLATAFORMA`, categoria obrigatória de escolha única entre Android e iPhone. |
| Idioma do aviso | O idioma é identificado pelo formulário de origem no histórico do contato. O campo `LUBBLI_IDIOMA` não é preenchido automaticamente. |
| País | `_COUNTRY`, lista suspensa opcional. Teste se pode ficar em branco. Use apenas a escolha explícita do adulto. |
| Primeira confirmação | Data e hora da primeira confirmação válida, obtidas do evento da Brevo. Não as substitua em uma segunda confirmação. |
| Situação do aviso | Diferencie em espera, enviado e cancelado durante o processamento. Só contatos ativos, confirmados e ainda não avisados entram em um lote. |

Não solicite nome da criança, idade, voz, histórico de brincadeiras, telefone ou dados de pagamento.

## 4. Criar três formulários incorporados

Se já houver rascunhos em **Marketing → Formulários → Inscrição**, retome os três formulários **Lubbli — Lançamento** com sufixos **PT-BR**, **EN** e **ES**. Confira a lista e a confirmação dupla em cada um. O modelo padrão é provisório. Mantenha os rascunhos sem compartilhar até revisar o remetente, os modelos por idioma, a proteção contra spam, a retenção e o cancelamento.

1. Em **Marketing → Formulários**, crie um [formulário de assinatura de página inteira/incorporado](https://help.brevo.com/hc/pt/articles/208771869). Comece em português e duplique para inglês e espanhol. Dê um nome diferente a cada formulário e selecione a mesma lista de destino nos três.
2. Exiba o e-mail do adulto, a plataforma obrigatória e o país opcional. Use o bloco de escolha única para a plataforma. Configure um aceite explícito, desmarcado por padrão, com a finalidade e o prazo. Informe como cancelar. Revise também o texto de privacidade e o contato responsável pelo tratamento.
3. Use um formulário diferente para cada idioma. O campo oculto `locale` define o idioma da interface de envio. A página padrão após o clique no e-mail segue o idioma do navegador.
4. Selecione **E-mail de confirmação dupla**. Crie um modelo por idioma com o remetente Lubbli e o vínculo de confirmação próprio da Brevo. O link deve confirmar a inscrição, sem redirecionar diretamente para a loja. Desative mensagens ou campanhas adicionais que não façam parte desse aviso.
5. Traduza as mensagens de sucesso, erro, pedido duplicado e o caminho para tentar novamente. Depois do preenchimento, oriente o adulto a verificar a caixa de entrada. Só informe que a inscrição foi confirmada depois de clicar no link. Segundo a [documentação de confirmação dupla](https://help.brevo.com/hc/pt/articles/208733449), o link expira em 30 dias. Os pedidos pendentes ficam fora da lista ativa.
6. Em **Compartilhar → Incorporar → HTML simples**, confira o `action` de cada formulário e os campos `EMAIL`, `_COUNTRY` (opcional), `LUBBLI_PLATAFORMA` (1 para Android, 2 para iPhone), `OPT_IN`, `email_address_check`, `locale` e `html_type`. Finalize e salve cada um. O projeto aceita `https://<identificador>.sibforms.com/serve/<identificador-público>` e normaliza o caminho antigo `/v2/serve/` para `/serve/`. Compare o resultado com o HTML simples. Não copie a tag inteira, a URL de administração, parâmetros de rastreamento, senhas ou chaves de API. Se o formato oficial mudar, revise o validador com a equipe antes de ativar a lista.

### Mensagens do formulário para revisão

Antes de compartilhar, adapte também as respostas do formulário. A primeira mensagem deve pedir a confirmação do endereço.

| Mensagem | PT-BR | EN | ES |
| --- | --- | --- | --- |
| Pedido recebido | Falta um passo. Abra o e-mail do Lubbli e confirme sua inscrição pelo link. | One more step. Open the email from Lubbli and follow the link to confirm. | Falta un paso. Abre el correo de Lubbli y confirma tu inscripción con el enlace. |
| Formato inválido | Confira o formato dos dados e tente outra vez. | Check the format of your details and try again. | Revisa el formato de los datos e inténtalo de nuevo. |
| Falha no envio | Não conseguimos receber seu pedido agora. Tente mais tarde. | We couldn’t process your request. Please try again later. | No pudimos recibir tu solicitud. Inténtalo más tarde. |
| Campo obrigatório | Preencha este campo para continuar. | Complete this field to continue. | Completa este campo para continuar. |

### Texto sugerido para o aceite

| Idioma | Mensagem |
| --- | --- |
| PT-BR | Sou responsável e quero receber um aviso de lançamento para a plataforma escolhida. Posso cancelar a qualquer momento. Meus dados de inscrição serão excluídos após o aviso ou seis meses após a confirmação, o que ocorrer primeiro. |
| EN | I’m a parent or caregiver and want a launch alert for my chosen platform. I can unsubscribe at any time. My signup details will be deleted after the alert or six months after confirmation, whichever comes first. |
| ES | Soy una persona adulta responsable y quiero recibir un aviso de lanzamiento para la plataforma elegida. Puedo darme de baja en cualquier momento. Mis datos de inscripción se eliminarán tras el aviso o seis meses después de confirmar, lo que ocurra primero. |

## 5. Validar cancelamento e exclusão antes de abrir

O [serviço de cancelamento](../cancellation/README.md) recebe os pedidos das três páginas. O código enviado por e-mail vale por dez minutos. Após a validação, o serviço retira o contato da lista de lançamento. A automação de saída limpa os atributos específicos do Lubbli. Mantenha o e-mail de suporte para solicitações manuais.

A exportação estática do site não administra contatos. **Os controles de prazo e de exclusão precisam funcionar na conta antes da ativação pública.**

- Disponibilize um [link de cancelamento](https://help.brevo.com/hc/pt/articles/209553645) na campanha e um caminho para desistir antes de recebê-la, inclusive na confirmação da inscrição. Configure uma página pública de cancelamento ou um endereço de resposta monitorado. Confirme que um cancelamento bloqueia novos envios imediatamente, inclusive os já programados.
- Use a primeira confirmação do endereço como início do prazo. Configure uma rotina para [excluir os contatos da lista de lançamento](https://help.brevo.com/hc/pt/articles/5313915904914) após o envio do aviso correspondente ou ao completar **seis meses corridos** da confirmação, o que acontecer antes. O relógio não recomeça após um segundo clique. Não use a data de criação de um contato pré-existente.
- Verifique a exclusão dos dados dessa finalidade, inclusive dos registros de envio e confirmação. Tirar o contato de uma lista ou bloquear envios por si só não apaga todos os registros. A Brevo pode manter registros de pedidos pendentes. Revise a retenção desses registros e a remoção dos pedidos expirados.
- Teste a rotina com datas de teste e volumes compatíveis com o plano. Se a automação não cobrir algum cenário, valide uma rotina operacional equivalente antes de colocar os endereços públicos no build. Não importe listas antigas de volta.

### Rotina manual da lista de lançamento

- Monitore diariamente o marcador Lubbli da caixa de destino de `hello@lubbli.com`. Ao receber um pedido de cancelamento, retire o endereço da lista **Lubbli — Lançamento** e confira que ele não está em nenhum lote pendente. Antes de cada envio, confira novamente os pedidos e use a lista atual.
- Verifique diariamente o histórico de confirmação. Para cada contato, use a data da primeira confirmação mais seis meses corridos, com limite no último dia do mês de destino. Exemplo de controle de prazo — uma confirmação em 31 de agosto vence no último dia de fevereiro. Se o aviso sair antes, a exclusão vence no dia do envio.
- Remover da lista cancela o aviso, mas o contato continua no CRM. Para excluir, procure o endereço exato e confira se há outra finalidade. Se o contato for exclusivo do aviso, use **Mais ações → Excluir definitivamente**, confira a seleção e verifique a ausência no CRM. Se houver outra finalidade, preserve os outros dados e remova apenas os dados do aviso. Evite guardar uma segunda lista com endereços pessoais.
- Para separar idiomas, combine a lista ativa com [Formulário enviado](https://help.brevo.com/hc/en-us/articles/14902945335954) pelo nome **Lubbli — Lançamento · PT-BR**, **EN** ou **ES**. Compare os resultados com o histórico do contato. Em caso de sobreposição, use apenas o último idioma confirmado. Não deduza o idioma pelo país.

## 6. Conectar ao site e testar

O [guia de validação da área de famílias](family-preview.md) descreve como o convite muda com os links disponíveis. A comparação de preços é independente. Abrir os planos ou o exemplo do Parent Hub não abre a Brevo. Não inclua plano, perfil, desempenho ou escolhas da criança no endereço do formulário.

As variáveis são **públicas**. O Next.js incorpora os valores ao gerar o site. Para uma prévia local, defina-as no ambiente do processo de build e use apenas formulários de teste sob seu controle. Mantenha a configuração local fora do Git.

| Variável de build | URL pública de envio |
| --- | --- |
| `NEXT_PUBLIC_BREVO_FORM_EN` | Formulário em inglês |
| `NEXT_PUBLIC_BREVO_FORM_PT_BR` | Formulário em português brasileiro |
| `NEXT_PUBLIC_BREVO_FORM_ES` | Formulário em espanhol |

O [validador](../components/launch-config.ts) exige três URLs distintas no domínio permitido. Ele só confere o formato, sem consultar a conta. O [componente de disponibilidade](../components/launch.tsx) só carrega o formulário quando o adulto escolhe receber avisos. A própria Brevo trata os dados e as respostas. O site não armazena e-mails.

1. Faça uma prévia local com `npm run build` e `npm run preview`. Abra [a área adulta](http://127.0.0.1:4173/pt-br/familias/#launch). Confira também as versões em [inglês](http://127.0.0.1:4173/en/families/#launch) e [espanhol](http://127.0.0.1:4173/es/familias/#launch). Depois de encerrar a prévia, execute `npm test -- tests/family.spec.ts`.
2. No navegador, teste as telas pequena e grande sem o parâmetro de prévia. Abra a página e brinque antes de tocar no convite. Nenhuma requisição de cadastro deve sair. Com as três URLs de teste configuradas, verifique se o botão abre o formulário acima dos detalhes de privacidade. Confira a troca de idioma, o seletor de país e o consentimento. Apenas o envio deve iniciar uma conexão com a Brevo. O site envia os campos do HTML simples diretamente à Brevo e traduz a resposta JSON. Confira se o sucesso orienta a pessoa a abrir o e-mail e se uma falha permite corrigir e tentar de novo na mesma página.
3. Com endereços de teste próprios e consentidos, confira confirmação nos três idiomas, plataforma, país em branco, link repetido ou vencido, reenvio, cancelamento antes do lançamento e exclusão pelo prazo. Não use dados de famílias reais nos testes. Confira os resultados na Brevo. Os testes locais não demonstram entrega de e-mail ou retenção no fornecedor.
4. Só após validar a conta, a rotina de exclusão e o conteúdo, disponibilize as URLs de produção ao passo de build do [GitHub Actions](../.github/workflows/pages.yml). Em **Settings → Secrets and variables → Actions → Variables**, use os três nomes públicos acima. Verifique que o fluxo encaminha essas variáveis ao build. Gere e publique novamente, conferindo os três idiomas. Para fechar a lista, retire as variáveis, publique novamente e desative os formulários na Brevo. Continue respeitando as inscrições já confirmadas.

## 7. Quando a loja abrir

Antes de enviar, confira a ficha oficial do aplicativo e os mercados disponíveis. A estreia prevista é Android no Brasil. iPhone e outros países aguardam confirmação. O idioma do site não comprova disponibilidade regional.

- Somente com fichas oficiais ativas, defina `NEXT_PUBLIC_GOOGLE_PLAY_URL` e/ou `NEXT_PUBLIC_APP_STORE_URL` separadamente. O selo de cada plataforma só se transforma em link de download com URL da loja correspondente. Verifique o destino após publicar. Atualize também os textos que falam em app em desenvolvimento e em iPhone sem data (`pageTitle`, `meta` e `appStatus` em `content/*.json`, `retention` em `components/launch-copy.ts`).
- Na Brevo, filtre a [campanha](https://help.brevo.com/hc/pt/articles/4413566705298) por plataforma, idioma e país informado. Para quem omitiu o país, use uma mensagem que identifique os mercados atendidos, sem afirmar disponibilidade local. Não inclua cancelados, pendentes, vencidos ou quem já recebeu o aviso.
- Reserve capacidade para as confirmações. Se o saldo diário não bastar, retome apenas com os destinatários restantes, verificando cancelamentos e expirações entre os lotes. Confira os destinatários de teste e o link de saída antes de qualquer envio real. Exclua os dados da inscrição após o aviso.
