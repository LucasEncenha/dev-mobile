# Entre Páginas

Trabalho final de Desenvolvimento Mobile. É um catálogo de livros com busca por título ou autor, detalhes da obra e uma lista de favoritos que fica no dispositivo.

## Como executar no celular

1. Use o Node.js 22 LTS (22.13 ou superior) ou 24 LTS e um Expo Go compatível com o SDK 57.
2. Extraia o ZIP e abra o terminal na pasta `EntrePaginas`.
3. Instale as dependências e inicie o projeto:

   ```bash
   npm ci
   npm start
   ```

4. Abra o QR code no Expo Go. O computador e o celular devem estar na mesma rede. Para usar um emulador Android configurado, execute `npm run android`.

A busca e os dados novos precisam de internet. A lista de favoritos fica no banco local e pode ser aberta sem conexão. As imagens dependem da rede ou do cache de imagens do dispositivo.

## O que mostrar na apresentação

1. Pesquise `Dom Casmurro` no catálogo. Os itens exibidos vêm da Open Library.
2. Abra um resultado. A tela mostra autor, ano da primeira publicação, número de edições no catálogo e descrição quando disponível.
3. Toque em **Salvar nos favoritos** e abra a aba **Favoritos**.
4. Feche e reabra o aplicativo. O livro deve aparecer na lista novamente.
5. Toque em **Remover** e confira que a lista foi atualizada.

## Como o código foi organizado

O ponto de entrada do aplicativo é o arquivo entrada.js.

- `Aplicativo.js` configura a pilha de navegação, as abas e o `SQLiteProvider`.
- `codigo/telas/` separa catálogo, detalhes e favoritos.
- `codigo/componentes/` reúne o cartão de livro, as capas e os estados de tela compartilhados.
- `codigo/consultaLivros.js` usa `fetch` para buscar resultados e detalhes na Open Library.
- `codigo/favoritos.js` cria a tabela e executa os comandos SQLite para salvar, listar e remover. O identificador da obra (`OL…W`) é a chave primária, o que evita favoritos duplicados. A aba usa `FlatList` e consulta os registros ao receber foco.

Fontes dos dados: [Open Library Search API](https://openlibrary.org/dev/docs/api/search) e [Covers API](https://openlibrary.org/dev/docs/api/covers).
