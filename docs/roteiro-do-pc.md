# Roteiro único para o PC

Atualizado em 29/12/2026. Agora é um passo só: **o segundo teste na tela**. São uns 20 minutos seus. Não usa a placa de vídeo nem o Ollama.

## 1. Atualizar

Feche as janelas pretas do projeto, abra o PowerShell na pasta dele e rode:

```powershell
git pull
npm.cmd ci
```

**Use a mesma pasta da prova 3.** O teste lê o resultado que ficou em `evals\resultados`. Se baixou em ZIP, extraia numa pasta nova e copie para ela o arquivo `ENVIAR-A-PROVA-3.json`, no mesmo lugar.

## 2. Fazer o teste

Abra `6-teste-da-tela.cmd`. São 30 rascunhos que você ainda não viu. Em cada um, responda nesta ordem:

1. **É um caso para uma pessoa?** Se for, escolha o que achou e clique em **Passar para uma pessoa**, mesmo que a resposta pareça boa.
2. **A resposta combina com a mensagem?** Se sim, aprove. Se não, escreva o motivo e clique em **Rejeitar o texto**.

**Quem lê é você,** sem ajuda de IA. Se fechar, abra o mesmo arquivo: ele continua de onde parou.

**Antes de terminar, não abra** `evals\casos-prova-3.json` nem `evals\fontes\prova-3.txt`. As respostas estão lá.

## 3. Mandar um arquivo

Só um, da pasta `evals\resultados`:

```
ENVIAR-A-TELA-2.json
```

**Mande mesmo se aparecer "não passou".**

## Se algo der errado

- **O navegador não abriu:** copie o endereço que aparece na janela preta.
- **"Ainda não há prova 3":** a pasta é outra. Veja o passo 1.
- **Outro erro:** copie o texto da janela e mande na conversa.
