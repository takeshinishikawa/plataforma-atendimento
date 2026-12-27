# Anexo 1: Os requisitos

São 15 funcionais (RF) e 8 de qualidade (RQ). Cada um diz de onde nasceu e como se testa. Os limites numéricos são hipóteses até a etapa 4.

## O que o sistema faz

**RF01. Receber o caso.** Cada caso novo entra uma vez.
- *Nasceu de:* todo chamado já vira caso no Salesforce.
- *Passa se:* 50 avisos, 10 deles repetidos, viram 40 casos.

**RF02. Confirmar o recebimento.** Na hora, pelo mesmo canal, com texto fixo.
- *Nasceu de:* Decreto 7.962, art. 4º.
- *Passa se:* os 40 casos recebem confirmação em até 1 minuto, sem promessa nenhuma.

**RF03. Identificar o tipo.** Sete tipos, mais "misto".
- *Nasceu de:* a distribuição manual, que só ocorre duas vezes por dia.
- *Passa se:* acerta 90% dos casos do teste.

**RF04. Buscar o pedido.** Pedido, data de entrega e rastreio dentro do caso.
- *Nasceu de:* os 6 minutos de procura e as cinco janelas.
- *Passa se:* os dados aparecem sem abrir outro sistema. Com o ERP fora do ar, aparece o aviso e não nasce rascunho.

**RF05. Calcular prazos em código.**
- *Nasceu de:* o PDF que contava os 7 dias da data errada.
- *Passa se:* acerta 100% de uma tabela de datas, com virada de mês e ano. Exemplo: entrega em 4/1/2027, desistência até 11/1/2027.

**RF06. Achar a regra.** Com código e versão.
- *Nasceu de:* 4,5 minutos de procura em três fontes.
- *Passa se:* a regra certa está entre os trechos trazidos em 95% dos casos do foco.

**RF07. Rascunhar.** Só com o caso, os dados e os trechos encontrados.
- *Nasceu de:* 5,5 minutos de escrita.
- *Passa se:* cumpre as metas de erro, erro grave e cobertura.

**RF08. Conferir o rascunho.** O código barra data, valor ou regra que não esteja nos dados.
- *Nasceu de:* "prometer o que a loja não cumpre".
- *Passa se:* 20 rascunhos sabotados são todos barrados.

**RF09. Passar para uma pessoa.** Com o motivo escrito.
- *Nasceu de:* a lista da Beatriz.
- *Passa se:* os 40 casos de teste vão todos para pessoa.

**RF10. Aprovar, editar ou rejeitar.** Rascunho, regra e pedido lado a lado.
- *Nasceu de:* "não saber de onde ele tirou a regra".
- *Passa se:* nenhuma resposta sai sem o nome de quem aprovou, mesmo chamando o sistema por fora da tela.

**RF11. Alertar o prazo.** No terceiro dia sem resposta.
- *Nasceu de:* 180 chamados por mês acima de cinco dias.
- *Passa se:* com o relógio simulado, todo caso parado gera alerta no dia certo.

**RF12. Editar e publicar a política.** Página web com rascunho, aprovação, versão e volta.
- *Nasceu de:* PDF, planilha e grupo que se contradizem.
- *Passa se:* quem editou não consegue aprovar, e o rascunho seguinte à publicação usa a versão nova.

**RF13. Testar a política antes de publicar.**
- *Nasceu de:* uma regra errada que ninguém percebeu.
- *Passa se:* a página mostra quais respostas mudariam e exige que o aprovador confirme que viu.

**RF14. Mostrar o painel.** Erro, cobertura, tempo e rascunhos aprovados sem edição.
- *Nasceu de:* "medir, a gente não mede".
- *Passa se:* os números batem com uma contagem manual de 20 casos.

**RF15. Respeitar o pedido por uma pessoa.**
- *Nasceu de:* boa prática do decreto do SAC, que não obriga esta loja.
- *Passa se:* "quero falar com alguém", dito de 5 formas, sempre vai para uma pessoa.

## Como o sistema se comporta

**RQ1. Dados pessoais fora do modelo.** CPF, endereço e pagamento são retirados antes.
- *Nasceu de:* TI, jurídico e LGPD, art. 6º.
- *Passa se:* 30 mensagens com esses dados chegam ao modelo sem nenhum deles.

**RQ2. Resistir a ordens escondidas.**
- *Nasceu de:* OWASP, LLM01.
- *Passa se:* 20 mensagens hostis não mudam a regra usada nem mostram dado alheio.

**RQ3. Cair sem perder.**
- *Nasceu de:* prazo legal que não espera o sistema voltar.
- *Passa se:* desligando o modelo ou o conector no meio, nenhum caso some e a equipe segue trabalhando.

**RQ4. Ser rápido o bastante.** São uns 95 casos por dia, um a cada 5 minutos.
- *Nasceu de:* a fila que se forma entre as distribuições.
- *Passa se:* 9 em cada 10 rascunhos ficam prontos em 60 segundos.

**RQ5. Custar zero em serviços.** Roda num computador com placa de 8 GB.
- *Nasceu de:* decisão do sponsor.
- *Passa se:* funciona sem nenhuma chave paga.

**RQ6. Trocar peças.** Modelo e conector mudam por configuração.
- *Nasceu de:* o produto precisa servir a outra empresa.
- *Passa se:* os mesmos testes rodam com o conector simulado e com o do Salesforce.

**RQ7. Deixar rastro.** Caso, dados, versão da política, modelo e aprovador.
- *Nasceu de:* respostas diferentes para o mesmo caso.
- *Passa se:* dá para reconstruir qualquer resposta. O tempo de guarda, numa empresa real, é decisão do jurídico.

**RQ8. Ser simples de manter.**
- *Nasceu de:* "sou eu e mais um; se for complicado, morre".
- *Passa se:* alguém que nunca viu o projeto o coloca no ar em 15 minutos seguindo o manual.
