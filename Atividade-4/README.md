# Atividade 04 · Lista de tarefas

Aplicativo em React Native com Expo. O SQLite armazena as tarefas no dispositivo e mantém os dados entre aberturas do app.

## Como rodar no celular

1. Instale o Node.js 24 LTS no computador e o [Expo Go compatível com o SDK 58](https://expo.dev/go) no celular.
2. Extraia o ZIP e abra um terminal dentro da pasta `atividade04`.
3. Execute os comandos abaixo.

   ```bash
   npm ci
   npm start
   ```

4. Conecte o computador e o celular à mesma rede Wi-Fi. Escaneie o QR code pelo Expo Go no Android ou pela câmera do iPhone. No iPhone, entre na mesma conta Expo no app e no terminal (`npx expo login`).

## Como o código funciona

- `index.js` registra o componente principal do Expo.
- `App.js` valida o título com `trim()` e renderiza os registros com `FlatList`. A lista é atualizada depois que o SQLite confirma cada alteração.
- `banco.js` abre `atividade04-tarefas.db` com `openDatabaseAsync` e cria a tabela `tarefas` com `id INTEGER PRIMARY KEY AUTOINCREMENT` e `titulo TEXT NOT NULL`. `SELECT` lista os registros mais recentes primeiro, `INSERT` adiciona uma tarefa e `DELETE` remove uma tarefa pelo `id` ou limpa a tabela. Os `?` recebem os valores como parâmetros, inclusive quando o título contém aspas.

## Roteiro de teste

| Ação | Resultado esperado |
| --- | --- |
| Toque em **Adicionar** com o campo vazio ou só com espaços. | A tela pede um nome e a contagem permanece igual. |
| Adicione **Estudar SQLite** e **Revisar a atividade**. | As duas tarefas aparecem na lista. |
| Feche e reabra o projeto no Expo Go. | As duas tarefas continuam na lista. |
| Toque em **Excluir** ao lado de uma das tarefas. | Apenas a tarefa escolhida desaparece. |
| Toque em **Limpar tudo** e depois em **Cancelar**. | A tarefa restante continua na lista. |
| Toque em **Limpar tudo** e confirme. | A lista fica vazia e continua vazia ao reabrir o projeto. |

[Documentação do Expo SQLite](https://docs.expo.dev/versions/v58.0.0/sdk/sqlite/) · [Como abrir um projeto com o Expo Go](https://docs.expo.dev/get-started/start-developing/)
