# Anexo 3: Os 23 requisitos, questionados

A pergunta para cada um: **se eu tirar, o que quebra?** O texto original continua na [etapa 2](../etapa-2-requisitos/1-requisitos.md).

## Saíram ou mudaram de lugar

- **RF02, confirmar o recebimento.** Sai do nosso código e vira configuração do sistema de chamados. O dever legal continua, então o conector precisa provar que a confirmação está ligada. O conector simulado a imita. *Pendente:* as [regras do Salesforce](https://help.salesforce.com/s/articleView?language=en_US&id=creating_auto-response_rules.htm&type=5) citam e-mail e formulário, não WhatsApp.
- **RF15, respeitar o pedido por uma pessoa.** Já era um dos motivos do RF09. O teste continua.
- **RQ5, custo zero.** É restrição de projeto. Vale para toda escolha.

## Encolheram

- **RF11, alerta de prazo.** Sem mensagens nem notificações: a lista ordena pelo prazo e destaca o terceiro dia.
- **RF13, testar a política antes de publicar.** Roda só os casos do tipo alterado, não os 240.
- **RF14, painel.** Uma página com erro, cobertura, tempo e aprovações rápidas demais.
- **RQ7, deixar rastro.** Reconstruir a resposta inteira vale por 6 meses. Depois, fica o registro sem texto.

## Entrou

**RF16. Conferir o dono do pedido.** Sem coincidência de e-mail ou telefone, nenhum dado do pedido entra no rascunho.
- *Nasceu de:* leitura da OWASP sobre vazamento. As entrevistas não pegaram.
- *Passa se:* 10 casos com remetente diferente vão todos para pessoa.

**RF17. Um prazo, um lugar.** Cada prazo ou lista de opções existe só num campo da regra.
- *Nasceu de:* uma pergunta do sponsor ao ler esta etapa.
- *Passa se:* mudar o campo de A1 de 7 para 10 muda o cálculo, o texto da regra, o pedido ao modelo e a resposta pronta; nenhum prazo aparece escrito no código; e a política recusa valor abaixo da lei. **Este teste já existe** em `testes/regras.test.ts`.
- *Pedido antigo:* fica com o prazo melhor para o cliente. Também tem teste.

## Ficaram como estavam

| Requisito | Se tirar, o que quebra |
|---|---|
| RF01 receber | Nada começa |
| RF03 identificar | A busca por tipo não funciona |
| RF04 buscar pedido | Perde-se o maior ganho de tempo |
| RF05 prazos | Volta o erro do PDF |
| RF06 achar regra | Não há em que se basear |
| RF07 rascunhar | Não há projeto |
| RF08 conferir | Datas falsas passam |
| RF09 encaminhar | Casos graves recebem rascunho |
| RF10 aprovar | A IA falaria sozinha |
| RF12 política | Voltam as três fontes |
| RQ1 dados pessoais | Fere a LGPD |
| RQ2 ordens escondidas | Mensagem vira comando |
| RQ3 cair sem perder | Estoura o prazo legal |
| RQ4 velocidade | A fila cresce |
| RQ6 trocar peças | Só serve ao Salesforce |
| RQ8 simplicidade | "Morre", como disse o Renato |

**Conta:** 23 − 3 + 2 = **22**.

## Em que etapa cada um é testado

- **Etapa 4:** RF03, RF06, RF07, RQ4, com um protótipo mínimo, e RF17.
- **Etapa 5:** RF05, RF08, RF09, RF16, RQ1, RQ2, RQ3, e os da etapa 4 de novo.
- **Etapa 6:** RF01, RF04, RF10 a RF14, RQ6, RQ7.
- **Etapa 7:** tudo de novo, em paralelo.
- **Etapa 8:** RQ8.
