# Roteiro para o PC

> **Todos os passos daqui já foram feitos.** Guardo como registro. Para rodar agora, use o [roteiro único para o PC](../roteiro-do-pc.md). O `4-prova.cmd` do passo 7 não existe mais.

São sete passos. **Você escreve antes de medir e confere depois.** Só o passo 4 é demorado, e ele roda sozinho.

## 1. Baixar o projeto

Abra o PowerShell na pasta onde quer guardar e cole:

```powershell
git clone https://github.com/takeshinishikawa/plataforma-atendimento
```

Se aparecer erro de certificado SSL:

```powershell
git -c http.sslBackend=schannel clone https://github.com/takeshinishikawa/plataforma-atendimento
```

Confira o Node. Precisa ser 22.18 ou mais novo:

```powershell
node --version
```

Se for mais antigo ou não existir, instale o 26 em [nodejs.org](https://nodejs.org).

## 2. Escrever 10 mensagens

Abra `1-escrever.cmd` com dois cliques. Uma página abre no navegador com 10 situações.

- Escreva como cliente de verdade: gíria, pressa, erro de digitação.
- Não use dados reais seus nem de ninguém.
- Tudo é salvo sozinho.

**Por que antes:** se você visse as respostas da IA primeiro, escreveria pensando nelas.

## 3. Instalar o Ollama e os modelos

O programa não instala nem baixa nada por conta própria. Esta parte é sua.

**O Ollama** é o programa que roda a IA no seu PC. É grátis, com licença MIT. Baixe em [ollama.com/download](https://ollama.com/download). Pede Windows 10 22H2 ou mais novo e driver NVIDIA 551.61 ou mais novo.

**Para guardar os modelos em outro disco,** faça isto antes de baixá-los, trocando a pasta pela sua. Depois feche o Ollama no ícone ao lado do relógio e abra de novo:

```powershell
setx OLLAMA_MODELS "D:\ollama"
```

**Os modelos** somam até 19 GB:

| Modelo | Até | Licença |
|---|---|---|
| [Qwen 3.5 4B](https://ollama.com/library/qwen3.5:4b) | 4,0 GB | Apache 2.0 |
| [Ministral 3 8B](https://ollama.com/library/ministral-3:8b) | 6,0 GB | Apache 2.0 |
| [Qwen 3.5 9B](https://ollama.com/library/qwen3.5:9b) | 7,6 GB | Apache 2.0 |
| [BGE-M3](https://huggingface.co/BAAI/bge-m3), para a busca por significado | 1,2 GB | MIT |

Abra um PowerShell novo e cole uma linha por vez:

```powershell
ollama pull qwen3.5:4b
ollama pull ministral-3:8b
ollama pull qwen3.5:9b
ollama pull bge-m3
```

## 4. Medir

1. Feche o ComfyUI e jogos. Eles disputam a placa.
2. Em Configurações > Energia, deixe o PC sem suspender. Se ele suspender, nada se perde, só atrasa.
3. Abra `2-medir.cmd` com dois cliques.

A janela confere o que falta, mostra a porcentagem e estima quanto tempo resta. São de 1.000 a 1.800 perguntas aos modelos, conforme eles acertam ou erram. **Não sei quanto tempo leva no seu PC;** a estimativa aparece nos primeiros minutos.

**Se cair ou você fechar,** abra o mesmo arquivo de novo. Ele continua de onde parou.

## 5. Conferir 20 respostas

Quando a janela disser "Terminou", abra `3-conferir.cmd`. São 10 mensagens, cada uma com duas respostas, embaralhadas. Você não vê quem escreveu qual.

Para cada uma, responda duas perguntas: está certa pela política? Responde ao que o cliente perguntou?

## 6. Mandar o resultado

Mande na conversa este arquivo, que fica na pasta do projeto:

```
evals\resultados\ENVIAR-ESTE-ARQUIVO.json
```

Ele leva os resultados, suas 10 mensagens, suas 20 avaliações, o modelo da placa e as versões dos programas. Não leva seu nome nem pastas do PC. Não precisa abrir nem entender.

## 7. A prova final

São uns 8 minutos, pela velocidade medida no seu PC. Não há nada para escrever nem conferir.

1. Abra o PowerShell **na pasta do projeto**, a mesma da medição, e atualize:

   ```powershell
   git pull
   ```

   Seus resultados, mensagens e avaliações ficam onde estão. O Git não mexe neles.

2. Feche o ComfyUI, deixe o Ollama aberto e abra `4-prova.cmd` com dois cliques.
3. Quando aparecer "Terminou", mande na conversa o arquivo:

   ```
   evals\resultados\ENVIAR-A-PROVA.json
   ```

**Se cair ou fechar no meio,** abra o mesmo arquivo de novo. Ele continua de onde parou, e isso ainda conta como a mesma prova. Ela só fica gasta quando termina.

**Mande o arquivo mesmo se aparecer "não passou".** Não apague nada para tentar de novo: a segunda vez não valeria como prova.

**Se baixou o projeto em ZIP,** o `git pull` não funciona. Baixe o ZIP de novo, extraia numa **pasta nova** e abra o `4-prova.cmd` de lá. Os modelos já instalados continuam valendo.

## Se algo der errado

- **A janela explica o que fazer** nos casos comuns: Ollama fechado, modelo faltando, ComfyUI aberto.
- **"Só 70% do modelo coube na placa":** não é erro. Vai mais devagar, e isso faz parte do resultado.
- **Erro inesperado:** copie o texto da janela e mande na conversa.

Para liberar espaço depois: `ollama rm` e o nome do modelo. Espere o resultado ser lido antes, porque o escolhido continua em uso.
