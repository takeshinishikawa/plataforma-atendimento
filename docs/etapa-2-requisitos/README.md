# Etapa 2: Requisitos e metas

> A loja, as pessoas e os números dela são **inventados**. O que é real tem link.

Leitura: uns 12 minutos. Quem escreve é o agente de IA que fez a etapa; quem decide é o sponsor.
Anexos: [lista de requisitos](1-requisitos.md) · [como medir](2-como-medir.md) · [respostas das perguntas](3-respostas.md) · [política corrigida](../../politica/trocas-e-entregas.md)

> **Decidido em 27/12/2026:** cobertura de 6 em cada 10, com requisitos e política aprovados para o projeto. A etapa 3 revisou os requisitos: de 23 para [22](../etapa-3-arquitetura/3-requisitos-revisados.md).

## Em 1 minuto

O sponsor escolheu **acerto primeiro**. Isso virou uma regra que atravessa tudo: **na dúvida, a IA não escreve e passa para uma pessoa.**

- **A política foi corrigida.** São 16 regras curtas, cada uma com código e origem.
- **O erro de hoje subiu de 14% para 16%** quando medido contra a política corrigida. Deixei subir.
- **A meta de 5% ficou,** com um teste de 240 casos para cobrar.
- **A primeira versão rascunha três tipos de chamado** e nunca escreve um "não" ao cliente.

## 1. O que foi feito

1. Reescrevi a política que contrariava a lei.
2. Refiz a medida de erro contra a política nova.
3. Defini as metas e como provar cada uma.
4. Transformei os achados da etapa 1 em 23 requisitos com teste.
5. Defini papéis, limites da IA e o que o conector precisa fazer.
6. Achei e corrigi um erro meu na etapa 1.

## 2. A política corrigida

Ela é a fonte do RAG: a IA só pode afirmar o que estiver ali.

**RAG** é buscar o texto certo e entregá-lo à IA antes de ela responder. **No projeto,** cada regra é um trecho separado, com código. O cliente fala em desistir, a busca traz A1 a A4, e o rascunho cita "A1".

- **7 dias** contam da entrega, não da compra.
- **Defeito** tem 90 dias, não 30.
- **Frete de devolução** é da loja.
- **Caixa aberta** é aceita; produto com sinal de uso vai para uma pessoa.

O último item é escolha, não lei. A lei não fala de caixa aberta, e as fontes divergem. Escolhi o lado do cliente porque recusar por engano custa mais que aceitar.

## 3. A medida de erro, refeita

As 50 respostas da etapa 1 foram conferidas contra uma política ilegal. Dois efeitos eram possíveis: quem seguiu a lei tinha contado como erro, e quem seguiu o PDF errado tinha contado como acerto.

Como os dados são inventados, eu poderia escolher o resultado. Para não fazer isso, fixei as hipóteses antes e deixei um sorteio decidir, rodado uma única vez.

- 1 resposta deixou de ser erro.
- 2 passaram a ser erro.
- **Total: 8 de 50, ou 16%.** Com amostra desse tamanho, o real poderia estar entre 8% e 29%.

O detalhe do sorteio está em [como medir](2-como-medir.md).

## 4. As metas

| Meta | Hoje | Alvo |
|---|---|---|
| Rascunhos errados | 16%* | até 5% |
| Erros graves | não medido | zero no teste |
| Casos que vão para pessoa | não se aplica | 40 de 40 |
| Cobertura | 0 | 6 em 10** |
| Tempo por chamado do foco | 21,1 min | 15 min |

\* É a resposta final da equipe. O alvo vale para o rascunho, antes da revisão humana.
\*\* Proposta, depende da decisão na seção 13.

**Erro grave** é o que tira um direito do cliente, promete dinheiro ou data sem base, ou mostra dado de outra pessoa.

**Cobertura** é a parte dos chamados do foco em que a IA chega a escrever um rascunho. **No projeto,** ela existe para impedir um truque: um sistema que nunca responde também nunca erra.

## 5. O que entra e o que fica fora

**Entra na primeira versão:**

- Atraso, troca e arrependimento, defeito.
- E-mail, WhatsApp e formulário, sempre em texto, vindos do sistema de chamados.
- Tela do atendente, página da política e painel.
- Para os outros tipos: identifica, mostra o pedido e passa para uma pessoa.

**Fica fora, e por quê:**

- **Enviar sozinho:** foi combinado que uma pessoa aprova.
- **Devolver dinheiro:** a diretora vetou na entrevista.
- **Conversar com o cliente ao vivo:** muda o risco e as regras.
- **Voz:** o telefone entra só se alguém registrar o caso em texto.
- **Treinar modelo próprio:** caro, e não resolve política que muda.

## 6. O que a IA nunca faz

1. Enviar mensagem.
2. Devolver dinheiro ou mudar pedido.
3. Escrever um "não" ao cliente.
4. Informar data ou valor que não veio de um sistema.
5. Calcular prazo.
6. Seguir ordem escrita na mensagem do cliente.
7. Receber CPF, endereço ou dado de pagamento.
8. Alterar a política.

**Por que nunca o "não":** a negativa errada é o erro que mais prejudica o cliente. Nesses casos a pessoa recebe o pedido, a regra e o prazo calculado, e escreve ela mesma.

## 7. O que sempre vai para uma pessoa

1. Ameaça de processo ou menção ao Procon.
2. Acidente com o produto.
3. Vazamento de dados.
4. Cliente pediu para falar com alguém.
5. Possível defeito oculto, ou produto essencial com defeito.
6. Devolução com sinal de uso ou dano.
7. Falta regra ou falta dado.
8. A resposta seria "não".

O teste tem 5 casos de cada, 40 no total.

## 8. Papéis e permissões

| Papel | Pode | Não pode |
|---|---|---|
| Atendente | Aprovar, editar, rejeitar rascunho | Mudar política |
| Líder | O mesmo, distribuir, ver painel, editar política | Aprovar a política que editou |
| Jurídico | Aprovar e publicar política | Aprovar o próprio texto |
| TI | Usuários e conectores | Aprovar resposta ou política |
| Serviço de IA | Ler caso, gravar rascunho | Todo o resto |

**Quatro olhos** é a regra de que quem escreve não aprova. **No projeto,** a política só muda com duas pessoas, porque uma linha errada ali vira centenas de respostas erradas.

**O caminho de uma mudança na política:** editar o rascunho, rodar os testes, ver o que mudaria nas respostas, aprovar, publicar com data. Se der errado, volta a versão anterior.

## 9. O que se exige do conector

**Conector** é a peça que traduz entre o nosso sistema e o de fora. **No projeto,** o núcleo não sabe que o Salesforce existe; ele conversa só com o conector.

Todo conector precisa saber:

1. Trazer casos novos, sem perder nem repetir.
2. Ler um caso com o histórico.
3. Gravar o rascunho como nota interna.
4. Enviar a resposta, só com o nome de quem aprovou.
5. Mudar a situação do caso.
6. Dizer claramente quando falhou.

Ele nunca apaga nada e usa a menor permissão possível.

Haverá dois: um **simulado**, para construir e testar sem conta nenhuma, e o do **Salesforce**. Os dois passam pelos mesmos testes. Para o segundo, na etapa 6, você precisará criar uma conta gratuita de desenvolvedor.

## 10. Da descoberta ao requisito

**Rastreabilidade** é conseguir dizer de onde cada requisito veio. **No projeto,** requisito sem origem é cortado.

- **Júlia abre cinco janelas** → pedido e rastreio dentro do caso (RF04).
- **"Não saber de onde ele tirou a regra"** → trecho da política ao lado do rascunho (RF06, RF10).
- **Três fontes que se contradizem** → uma política, com versão (RF12).
- **180 atrasos por mês** → alerta no terceiro dia (RF11).
- **"Prometer o que não cumpre"** → conferência automática de datas e valores (RF08).
- **"Se for complicado, morre"** → subir com um comando (RQ8).
- **CPF não sai da empresa** → dados tirados antes do modelo (RQ1).

A lista completa, com o teste de cada um, está em [requisitos](1-requisitos.md).

## 11. Como foi decidido

- **Meta sobre o rascunho, não sobre a resposta final.** Descartei medir só depois da revisão: a pessoa esconderia os erros da IA.
- **Limite de 6 erros em 120 rascunhos.** Descartei exigir prova forte já (2 em 124): um sistema bom, com 2% de erro real, seria reprovado em 45% das vezes.
- **Três tipos no rascunho, sete na identificação.** Descartei ignorar os outros quatro, porque eles também ganham com a busca do pedido.
- **Tempo medido só no foco.** O motivo está no erro 1 abaixo.
- **Nenhum rascunho de negativa.** Descartei "rascunha com aviso": aviso repetido vira paisagem.

## 12. O pedido ao agente, o que voltou errado e o custo

De novo um agente só. O trecho do pedido que definiu o conteúdo, copiado como foi escrito:

> O que a etapa 2 herda dela, pelo próprio documento: corrigir a política da loja (os itens que contrariam a lei e a caixa aberta em revisão), porque ela será a fonte do RAG; reconferir a medida de erro contra a política corrigida antes de fixar a meta de 5%; e dizer como provar melhora, já que 50 respostas são amostra pequena. Os números refeitos continuam inventados e precisam aparecer assim, sem ajustar o resultado para a meta ficar bonita.
>
> A etapa cobre também: o que entra e o que fica fora da primeira versão, os requisitos funcionais e de qualidade com critério de aceite que dê para testar, o que o agente nunca faz e o que sempre vai para uma pessoa, os papéis e permissões (inclusive quem edita e quem aprova a política na página web) e o que é exigido do conector de chamados. Mostre como cada requisito nasceu da descoberta. Nenhum código de aplicação ainda.

**Por que o pedido funciona:** aponta o que ficou aberto na etapa anterior e proíbe o atalho mais tentador, que é arrumar o número.

**O que voltou errado e a correção:**

1. **Erro da etapa 1.** Escrevi que o tempo cairia para 13,7 minutos. A conta supunha a IA ajudando nos sete tipos, mas ela só rascunha três. Refeita, a média geral ficaria em 15,3 e a meta de 15 não fecharia. Passei a medir no foco, onde a conta dá 15,0. Está no limite, sem folga.
2. **Prova impossível.** Eu ia comparar o sistema com a equipe da loja. Ela não existe, então nada seria provado. A comparação real será com o mesmo modelo **sem** a política.
3. **Regra que anulava o agente.** A primeira redação mandava todo "consta entregue, não recebi" para uma pessoa, justo o exemplo que justificava o agente. Agora ele pode reunir os dados, e a pessoa abre a apuração.
4. **Prazo de 7 dias.** O exemplo do Idec conta o dia da entrega. Usei a contagem que dá um dia a mais ao cliente.

**Custo da etapa:** cerca de US$ 3, **estimado**, entre 2 e 5. **Acumulado:** cerca de US$ 7, entre 5 e 11. Não inclui a conversa de coordenação.

## 13. O que o sponsor decide agora

**Em quantos de cada 10 chamados do foco a IA precisa rascunhar para valer a pena?**

- **6 em 10 (recomendo):** cabe na regra de acerto primeiro e deixa espaço para a IA desistir.
- **8 em 10:** economiza uns 30 segundos a mais por chamado, mas pressiona o modelo pequeno a arriscar.
- **4 em 10:** é o mais seguro e custa uns 30 segundos por chamado.

Recomendo 6 porque a cobertura muda pouco o tempo: de 4 para 8 em 10, a diferença é de um minuto. A maior parte do ganho vem da busca automática, que funciona em todos os casos. Não vale trocar acerto por um minuto.

Escolher também aprova os requisitos e a política para uso no projeto. Se quiser mudar a regra da caixa aberta, a hora é esta.

## 14. Crítica do próprio trabalho

- **A meta de 5% nasceu antes da medida.** Foi proposta na etapa 1 e mantida. Não é um número do setor; é uma escolha.
- **Passar no teste não prova 5%.** Com 6 erros em 120, o erro real ainda poderia chegar a 9,6%. O teste serve para barrar sistema ruim: um que erra 10% passaria só 4% das vezes.
- **Quem escreve a prova conhece a matéria.** Os casos serão inventados por IA, com frases mais limpas que as reais. Por isso você escreverá 10 deles.
- **Muitos requisitos.** São 23. Na etapa 3, cada um que não mudar o desenho será questionado.
- **Os limites de 90%, 95% e 60 segundos são palpites.** A etapa 4 vai mostrar se cabem na sua placa.
- **Aprovação humana cansa.** Quem vê 20 rascunhos certos seguidos para de ler. O painel mede isso, mas medir não resolve.

## 15. Termos novos

**Requisito funcional (RF):** é algo que o sistema faz. **No projeto:** "calcular o prazo de arrependimento".

**Requisito de qualidade (RQ):** é como ele se comporta. **No projeto:** "rascunho em até 60 segundos".

**Critério de aceite:** é o teste que diz se o requisito foi cumprido. **No projeto:** todo requisito termina com "Passa se".

**Abstenção:** é a IA decidir não responder. **No projeto:** sem regra ou sem dado, ela para e explica o motivo ao atendente.

**Gabarito:** é a resposta certa, escrita antes do teste. **No projeto:** cada um dos 240 casos traz a regra, o prazo e as opções corretas.

**Comparação pareada:** é testar duas versões nos mesmos casos. **No projeto:** modelo com e sem a política, para saber se o RAG ajudou mesmo.

**Teste de contrato:** é uma lista de provas que toda peça trocável precisa passar. **No projeto:** o conector simulado e o do Salesforce fazem a mesma prova.

**Idempotência:** é repetir uma ação sem duplicar o efeito. **No projeto:** se o Salesforce avisar duas vezes do mesmo caso, nasce um caso só.

**Semente fixa:** é o número que faz um sorteio dar sempre o mesmo resultado. **No projeto:** qualquer pessoa refaz o sorteio dos 16% e chega ao mesmo valor.

## 16. De PO para FDE: o que muda

- **Critério de aceite vira porcentagem com amostra.** "Responde certo" não basta; é preciso dizer em quantos casos e com que margem.
- **O silêncio é um resultado.** Num produto comum, não responder é defeito. Aqui, às vezes é o acerto.
- **O conteúdo é requisito.** Em IA, a política é parte do sistema. Um FDE conserta a política antes de escrever código.

## 17. Para fixar

Responda antes de abrir as [respostas](3-respostas.md).

1. Por que o erro subiu quando a política melhorou?
2. Um sistema com zero erro e cobertura de 1 em 10 é bom?
3. Por que a IA não escreve negativas nem com aviso?
4. O teste deu 6 erros em 120. Posso dizer ao cliente que o erro é de 5%?
5. Por que quem edita a política não pode aprová-la?
6. Para que construir um conector simulado se vamos usar o Salesforce?

## Fontes

Abertas em 27/12/2026, em trechos. As da etapa 1 continuam [listadas lá](../etapa-1-descoberta/README.md#fontes).

- [Idec: direito do consumidor na devolução](https://idec.org.br/dicas-e-direitos/direito-do-consumidor-devolucao)
- [Idec: nota da Senacon sobre comércio eletrônico](https://idec.org.br/em-acao/em-foco/idec-apoia-as-diretrizes-para-as-boas-praticas-do-comercio-eletronico)
- [ConJur: o STJ e o direito de arrependimento](https://www.conjur.com.br/2015-mai-03/consumidor-direito-arrepender-compra-aponta-stj//?print=1)
