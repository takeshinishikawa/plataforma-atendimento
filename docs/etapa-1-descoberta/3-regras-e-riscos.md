# Anexo 3: Regras, riscos e guardrails

> Leitura para estudo, não parecer jurídico. As leis foram lidas em trechos e resumo.

## O que a lei pede e o que isso vira no sistema

**[CDC, Lei 8.078/1990](https://planalto.gov.br/ccivil_03/leis/l8078compilado.htm)**

- **Art. 49, arrependimento:** 7 dias "a contar de sua assinatura ou do ato de recebimento", com valores "devolvidos, de imediato". *No sistema:* o código calcula pela data de entrega.
- **Art. 26, prazo para reclamar:** 30 dias para não durável, 90 para durável. Em defeito oculto, conta de quando ele aparece. *No sistema:* defeito oculto vai para uma pessoa.
- **Art. 18, conserto:** até 30 dias. Depois, o cliente escolhe entre troca, dinheiro de volta ou abatimento. Se o produto é essencial, ou o conserto o compromete, pode escolher já. *No sistema:* o rascunho lista as três opções e nunca escolhe pelo cliente.
- **Art. 35, oferta não cumprida:** o cliente escolhe entre cumprir, equivalente ou cancelar. *No sistema:* vale para o atraso.
- **Art. 30, a oferta vincula:** informação precisa obriga a loja. *No sistema:* proibido prometer prazo ou valor que não veio de um dado.

**[Decreto 7.962/2013, lojas online](https://planalto.gov.br/ccivil_03/_ato2011-2014/2013/decreto/d7962.htm)**

- **Art. 4º:** confirmar o recebimento de imediato, pelo mesmo meio, e responder em até cinco dias. *No sistema:* confirmação automática e alerta no terceiro dia.
- **Art. 5º:** confirmar de imediato o pedido de arrependimento e avisar a administradora do cartão. *No sistema:* tarefa automática para o financeiro.

**[Decreto 13.135/2026, novo SAC](https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2026/decreto/d13135.htm)**

- Substitui o decreto de 2022. O texto indica vigência 20 dias após a publicação de 13/10/2026.
- **A quem obriga:** fornecedores regulados pelo governo federal e serviços financeiros digitais (art. 1º). Plataformas de venda de terceiros têm dever próprio (art. 2º).
- **Nossa leitura:** não obriga uma loja de produto próprio sem crédito próprio. **Há sites que dizem que vale para todo e-commerce.** Pelo texto do art. 1º, não concordo, mas uma empresa real deve confirmar com o jurídico.
- **O que aproveitamos:** o art. 3º, § 3º, aceita IA desde que o cliente possa falar com uma pessoa em tempo real.

**[LGPD, Lei 13.709/2018](https://planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709compilado.htm)**

- **Art. 6º, necessidade:** só o mínimo de dados. *No sistema:* CPF, endereço e pagamento não vão para o modelo.
- **Art. 20, decisão automatizada:** o cliente pode pedir revisão do que foi decidido "unicamente" por máquina. *No sistema:* uma pessoa aprova. Mas aprovar sem ler seria só fachada, então vamos medir quantos rascunhos passam sem edição e em quanto tempo.
- **Art. 33, envio ao exterior:** tem condições. *No sistema:* o modelo local evita a questão; trocar por um modelo de fora a reabre.

**Lei de IA:** o [PL 2338/2023](https://www.camara.leg.br/proposicoesWeb/fichadetramitacao?idProposicao=2487262) aguardava votação no plenário da Câmara na consulta de 27/12/2026. Ainda não é lei. Rever na etapa 7.

## Riscos de IA que pesam aqui

A [lista OWASP de 2026](https://github.com/GenAI-Security-Project/GenAI-LLM-Top10/blob/main/2026/README.md) tem dez. Estes cinco mudam o desenho:

1. **Injeção de prompt (LLM01):** o cliente escreve ordens para a IA, ou elas vêm escondidas num anexo. A OWASP diz que hoje não há prevenção totalmente confiável. *Guardrail:* limitar o que a IA consegue fazer, porque o filtro vai falhar um dia.
2. **Vazamento de dado sensível (LLM02):** o rascunho traz dado de outro cliente. *Guardrail:* a busca só recebe o pedido daquele caso.
3. **Autonomia demais (LLM03):** a IA pode mais do que precisa. *Guardrail:* ela só lê e escreve rascunho.
4. **Informação falsa (LLM07):** regra inventada. *Guardrail:* sem trecho da política, sem rascunho.
5. **Consumo sem limite (LLM06):** um caso entra em laço e trava a placa. *Guardrail:* limite de passos e de tempo.

Li a página de LLM01; das outras li só o título e a descrição curta. Os guardrails são propostas nossas, a aprofundar na etapa 3.

## O que a Anthropic recomenda e como usaremos

- **[Permitir "não sei"](https://platform.claude.com/docs/en/test-and-evaluate/strengthen-guardrails/reduce-hallucinations):** sem regra encontrada, o caso vai para uma pessoa.
- **Citar a fonte de cada afirmação:** o trecho aparece ao lado do rascunho.
- **Lembrar que isso reduz, mas não elimina, a alucinação:** por isso a aprovação humana fica.
- **[No atendimento](https://platform.claude.com/docs/en/about-claude/use-case-guides/customer-support-chat):** não prometer nem firmar acordo sem autorização, e usar ferramenta, não RAG, para dado que muda. *Exemplo:* a política vem por RAG; o rastreio vem por consulta direta.

## Sempre para uma pessoa

Ameaça de processo, Procon, acidente com produto, vazamento de dados, defeito oculto, pedido de falar com humano e qualquer caso sem regra encontrada.
