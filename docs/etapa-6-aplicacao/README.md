# Etapa 6: Aplicação

> **Parte pronta: as telas.** Falta o conector do Salesforce. Nada foi aberto num navegador de verdade nem no Windows, e a etapa não está aprovada. Os passos estão no [roteiro do PC](../roteiro-do-pc.md).
>
> A loja, as pessoas e os casos são **inventados**.

Leitura: uns 8 minutos.

## Em 1 minuto

- **Três telas:** casos, política e painel. Rodam só no seu PC.
- **Nada sai sem nome.** A regra vale na tela, no programa e no banco de dados.
- **Mudar a política** pede uma pessoa para editar e outra para publicar, com o efeito nas respostas à vista.
- **Um revisor achou 12 falhas graves ou médias** que os meus testes não viam. Todas foram corrigidas.
- **O modelo aqui é uma gravação:** as telas usam o que o Qwen respondeu de verdade no seu PC.

## 1. O que foi feito

**Casos.** A lista vem do mais antigo para o mais novo. A partir do terceiro dia, o prazo aparece destacado. Dentro do caso ficam juntos a mensagem, o pedido, as regras e o rascunho. No alto, o que o programa já conferiu e o que falta **você** conferir.

**Política.** Líder ou jurídico propõe, e a tela mostra o antes e o depois. O sistema refaz as respostas dos casos de teste daquele assunto e diz quantas mudariam. Outra pessoa, do jurídico, publica. Voltar para uma versão antiga segue o mesmo caminho.

**Painel.** Quantos casos ganharam rascunho, quantos foram aprovados sem edição, o tempo de leitura e quantas aprovações levaram menos de 5 segundos. **O acerto não aparece,** porque só uma pessoa relendo uma amostra pode dizer.

**As peças em volta:**

- **Banco:** um arquivo SQLite, em `app/dados`.
- **Conectores simulados:** um finge ser o sistema de chamados, outro o de pedidos. O do Salesforce vai entrar no lugar do primeiro.
- **Sem JavaScript nas páginas.** Tudo é montado no servidor, o que tira do caminho uma família inteira de ataques.

## 2. Como nada sai sem aprovação

| Situação | O que acontece |
|---|---|
| Alguém chama o programa por fora, sem se identificar | recusado, e o banco também recusa |
| O rascunho ou a mensagem mudou depois que a tela abriu | recusado, com aviso para ler de novo |
| Duas pessoas aprovam ao mesmo tempo | sai uma resposta só |
| O sistema de chamados não confirma o envio | vira "envio em dúvida", e uma pessoa confere. Nada é reenviado sozinho |
| O programa fecha no meio de um envio | também vira dúvida |
| O modelo está fora do ar | o caso espera na fila, e dá para responder à mão |
| Outro site aberto no navegador tenta aprovar por você | recusado |

**Aprovação presa ao texto.** A tela guarda uma impressão digital do que você leu. Se uma letra mudou, a aprovação não vale.

## 3. Como foi decidido

- **Que dia conta?** Desistência e defeito novo contam do dia em que o cliente escreveu, para a demora da loja não tirar o direito dele. Entrega e conserto contam de hoje. O desenho da etapa 3 não dizia isso.
- **Data que já passou não vai na resposta.** Se o cliente escreveu no prazo e a loja demorou, uma pessoa resolve.
- **Mudar o texto de uma regra** manda os casos dela para uma pessoa, até alguém rever a resposta pronta. Mudar um prazo não precisa disso, porque a resposta lê o campo.
- **O alerta é lido antes de esconder os dados pessoais.** Quem esconde um endereço pode levar junto a ameaça escrita ao lado.
- **O código da prova não mudou.** As telas ficam em `app/` e só usam o que está em `src/`. Um teste confere que as duas partes decidem igual quando todos os prazos contam do mesmo dia.

**Descartei:**

- **Um framework de telas, como o React.** São três páginas de formulário. Ele traria dezenas de bibliotecas para nada.
- **Login com senha agora.** Você escolhe quem é numa lista. Serve para demonstrar os papéis, e **não protege nada**. Senha de verdade é assunto da validação.
- **Publicar com data futura.** A versão nova vale a partir do dia em que é publicada.

## 4. O que falta

1. **O conector do Salesforce.** Precisa de uma conta gratuita de desenvolvedor, que só você pode criar. Não crie agora: peço quando a etapa 4 fechar.
2. **Login de verdade.**
3. **Apagar o que venceu.** Os limites já estão escritos, 6 meses para texto e 24 para o registro, mas nada apaga ainda.
4. **O que você achar estranho nas telas.**

**Atualização de 29/12/2026:** a tela de aprovar ganhou um [teste](../etapa-4-evals/8-terceira-prova.md#5-o-teste-na-tela), que mede se a pessoa pega os casos sérios. As telas de demonstração usam respostas gravadas e ainda não têm a segunda leitura.

## 5. O pedido aos agentes, o que voltou errado e o custo

Um agente construiu e outro revisou, sem ver a conversa. O pedido ao revisor, copiado em parte:

> Revise de forma adversarial o código novo. [...] O que o código promete: 1. Nenhuma resposta sai sem o nome de quem aprovou (atendente ou líder), nem por chamada direta. A aprovação só vale para o texto e a mensagem exatos que a pessoa viu. [...] Procure falhas reais: escreva e rode pequenos testes para provar cada uma. Não altere nada no repositório. [...] Separe as suspeitas não comprovadas. Se não achar nada grave, diga.

**Por que o pedido funciona:** lista promessas que podem ser quebradas, exige prova e dá saída para "não achei nada". Sem essa saída, o revisor inventa problema.

**O que ele provou, e eu corrigi:**

1. **Mensagem nova sumia.** Se o cliente escrevesse "pegou fogo" enquanto a resposta anterior saía, o caso aparecia como respondido.
2. **Duas respostas para a mesma mensagem,** se a política fosse publicada no meio de um envio.
3. **Ameaça escondida junto com o endereço.** "Na rua e agora vou ao Procon" virava "na [endereço]".
4. **Rascunho com a política antiga,** em dois caminhos diferentes.
5. **Data vencida na resposta:** "devolver até 27 de dezembro", escrito no dia 29.
6. **Regra mudada, resposta igual.** O frete passava a ser do cliente, e o texto pronto seguia prometendo frete grátis.
7. **Erro de rede lido como recusa,** o que permitia uma segunda resposta.
8. **Mais cinco médias:** mensagem repetida ignorada, sistema de pedidos fora do ar parava tudo, aprovação sem buscar mensagem nova, aviso de envio em dúvida que sumia e página velha que ainda aprovava.

**O que eu mesmo peguei:** uma proteção faria o navegador esconder a origem dos nossos próprios formulários, e todos os botões seriam recusados. Nenhum teste via isso, porque os testes não são um navegador. **É por isso que a sua rodada importa.**

O custo medido do projeto está no [documento da etapa 4](../etapa-4-evals/README.md#8-o-pedido-ao-agente-o-que-voltou-errado-e-o-custo).

## 6. Crítica do próprio trabalho

- **Meus 14 testes passavam com 12 falhas dentro.** Testei cada passo sozinho, e as falhas estavam em duas coisas acontecendo juntas.
- **Depois da correção, ninguém revisou de novo.** São 20 testes das telas agora, escritos por mim.
- **Esconder endereço corta demais.** Na dúvida, some um pedaço da frase, e a tela avisa que há algo escondido. Não mexi porque essa parte está dentro da prova lacrada.
- **O painel conta, mas não julga.** Aprovar rápido é um sinal, não uma prova de que ninguém leu.

## 7. Termos novos

**Conector:** é a peça que traduz entre o nosso sistema e o de fora. **No projeto:** o simulado e o do Salesforce terão as mesmas três operações, buscar, anotar e enviar.

**Princípio dos quatro olhos:** é exigir duas pessoas para algo importante. **No projeto:** quem edita a política não publica.

**Condição de corrida:** é o erro que só aparece quando duas coisas acontecem ao mesmo tempo. **No projeto:** era a causa das duas primeiras falhas da lista.

**Idempotência:** é repetir um pedido sem repetir o efeito. **No projeto:** o mesmo envio, com a mesma chave, chega uma vez só ao cliente.

**Trilha de auditoria:** é o registro de quem fez o quê e quando. **No projeto:** o banco recusa alterar ou apagar uma linha dela.

**SQLite:** é um banco de dados que cabe num arquivo. **No projeto:** guarda casos, versões da política e o registro.

**CSRF:** é um site usar o seu navegador para agir em outro. **No projeto:** o programa só aceita formulários que vieram dele mesmo.

## 8. De PO para FDE: o que muda

- **O "e se" vira requisito.** "E se a mensagem chegar no meio do envio?" rendeu mais que qualquer tela nova.
- **Mostrar o que não foi conferido** é uma função do produto. Uma tela que só diz "tudo certo" ensina a aprovar sem ler.
- **Um simulador adianta a conversa.** Dá para discutir as telas antes de existir conta no Salesforce.

## 9. Para fixar

<details><summary>1. Por que o envio sem confirmação não é tentado de novo sozinho?</summary>

Porque ele pode ter chegado. O cliente receberia duas respostas, talvez diferentes. Uma pessoa olha antes.
</details>

<details><summary>2. A líder mudou o prazo de 7 para 10 dias. O que acontece com os rascunhos abertos?</summary>

São refeitos com a versão nova assim que ela é publicada. Uma aprovação feita na tela antiga é recusada.
</details>

<details><summary>3. Por que o banco também recusa uma resposta sem nome, se a tela já recusa?</summary>

Porque a tela não é o único caminho. Um erro no programa ou uma chamada por fora encontra a mesma regra.
</details>

<details><summary>4. O que as telas ainda não provam sobre a IA?</summary>

Nada. Elas usam respostas gravadas. Quem mede a IA é a prova.
</details>
