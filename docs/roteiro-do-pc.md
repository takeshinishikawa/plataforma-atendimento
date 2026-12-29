# Roteiro único para o PC

Escrito em 29/12/2026. Faça nesta ordem. **Só o passo 2 demora, e quase tudo nele roda sozinho.**

> **Os passos 1 a 3 já foram feitos em 29/12/2026.** A [prova não passou](etapa-4-evals/7-segunda-prova.md), e a [comparação da escrita](etapa-5-agentes-e-rag/1-resultado.md) espera uma decisão. **Falta só o passo 4, as telas.** Não precisa de `git pull`.

Quando escrevi isto, nada daqui tinha rodado no Windows. Eu havia testado com um modelo falso, que imita o Ollama.

## 1. Atualizar o projeto

Abra o PowerShell na pasta do projeto, a mesma de antes:

```powershell
git pull
```

Seus resultados, mensagens e avaliações continuam lá. O `4-prova.cmd` some, porque o `4-rodar-tudo.cmd` tomou o lugar dele.

**Se baixou em ZIP,** baixe de novo e extraia numa pasta nova.

## 2. Rodar a prova e a comparação

1. Feche o ComfyUI e deixe o Ollama aberto.
2. Abra `4-rodar-tudo.cmd` com dois cliques. Ele faz três partes, uma depois da outra.

| Parte | O que faz | Tempo |
|---|---|---|
| 1 | A prova nova, com 240 casos que o sistema nunca viu | uns 8 minutos, pela velocidade medida no seu PC |
| 2 | A IA com RAG tenta completar 240 respostas prontas | de 10 a 20 minutos, que é um palpite |
| 3 | Abre uma página com 20 respostas para você ler | uns 15 minutos seus |

**Na parte 3, a leitura precisa ser sua.** No alto da página há uma caixa para marcar isso. Sem ela, o resultado não vale, porque da outra vez quem avaliou foi uma IA.

**Se cair ou fechar no meio,** abra o mesmo arquivo de novo. Ele continua de onde parou.

## 3. Mandar dois arquivos

Eles ficam na pasta `evals\resultados`:

```
ENVIAR-A-PROVA-2.json
ENVIAR-A-ETAPA-5.json
```

**Mande os dois mesmo se aparecer "não passou".** A prova só vale uma vez, então não apague nada para tentar de novo.

## 4. Abrir as telas

Isto não depende dos passos anteriores e não usa a placa de vídeo.

1. Na pasta do projeto, instale as bibliotecas. É só na primeira vez:

   ```powershell
   npm.cmd ci
   ```

   Ele baixa quatro bibliotecas grátis e de código aberto para dentro da pasta do projeto: Hono e o servidor dele, Zod e better-sqlite3. Baixa também o TypeScript, que confere o código.

2. Abra `5-abrir-telas.cmd`. O navegador abre com 24 casos inventados.
3. Experimente, nesta ordem:

   1. **Entre como Júlia,** no alto, abra um caso com rascunho e aprove.
   2. **Rejeite outro** e diga o motivo. Ele passa para uma pessoa.
   3. **Troque para Carlos,** abra **Política** e proponha mudar `A1`, o prazo de desistência, de 7 para 10 dias. Salve e olhe o efeito nas respostas.
   4. **Tente publicar como Carlos.** Não há botão, porque quem edita não aprova.
   5. **Troque para Beatriz,** leia, marque a caixa e publique.
   6. **Volte aos casos** e abra um de devolução. A data já conta 10 dias.
   7. **Feche a janela preta e abra de novo.** Tudo continua como estava.

Para recomeçar do zero, feche a janela e apague a pasta `app\dados`.

Não há arquivo para mandar. **Escreva o que achou estranho, difícil de achar ou faltando.**

## 5. O que cada resultado muda

- **A prova passou:** o caminho "a IA entende, o código decide, o texto pronto responde" está aprovado nas metas. Falta só a sua palavra para fechar a etapa 4.
- **A prova não passou:** refaço a parte que decide se o caso vai para uma pessoa, com casos novos outra vez. As telas e a comparação da escrita continuam valendo, porque nenhuma das duas faz essa escolha.
- **A IA ganhou a comparação:** ela entra para completar o texto pronto, depois de uma prova própria. A prova da parte 1 não mede a frase dela.
- **Empate ou a IA perdeu:** fica o texto pronto, como combinado.

## Se algo der errado

- **A janela explica** os casos comuns: Ollama fechado, modelo faltando, ComfyUI aberto.
- **O navegador não abriu:** copie o endereço que aparece na janela preta.
- **"Falta instalar as bibliotecas":** é o item 1 do passo 4.
- **Outro erro:** copie o texto da janela e mande na conversa.
