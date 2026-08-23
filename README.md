# ConnectPlayers Manager

Painel de administração/testes da API ConnectPlayers, feito em Next.js.

## Rodando localmente

```bash
npm install
npm run dev
```

Abre em [http://localhost:3000](http://localhost:3000).

## Como usar

1. Vai em **Auth** (ou clica em "Entrar" no topo) e registra/loga — o token fica
   salvo no navegador (localStorage) e é usado automaticamente em todas as
   outras seções.
2. O botão de engrenagem (⚙) no topo direito deixa configurar a **Base URL**
   da API (por padrão já vem apontando pra
   `https://footballdata-qv1j.onrender.com`).
3. Cada seção (Players, Clubs, Squads, Contracts, Users) tem:
   - Um formulário de criação com os campos reais de cada entidade
   - Toggle **Visual / JSON** pra alternar entre cards com foto e o JSON cru
   - Busca, edição e exclusão (onde a API oferece esses endpoints)

## Endpoints cobertos

- **Auth**: `POST /auth/register`, `POST /auth/login`
- **Players**: `GET /players`, `GET /players/search`, `GET /players/{id}`,
  `POST /players/create`, `PUT /players/update/{id}`,
  `DELETE /players/delete/{id}`
- **Clubs**: `GET /clubs`, `GET /clubs/{id}`, `GET /clubs/search`,
  `POST /clubs/create`, `PUT /clubs/update/{id}`, `DELETE /clubs/delete/{id}`
- **Squads**: `GET /squad`, `GET /squad/current`, `GET /squad/{id}/season?year=`
- **Contracts**: `GET /contract`, `POST /contract/create`,
  `GET /contract/player/{playerId}`
- **Users**: `GET /users` (somente leitura — a API não expõe create/update/delete
  ainda)

## Observações

- O `/players/create` da API atual não devolve o `id` gerado na resposta —
  isso é uma limitação do backend, não do front. Depois de criar, a lista é
  recarregada via `GET /players` pra mostrar o registro novo.
- Se algum endpoint mudar de formato no backend, ajusta os `type`s em cada
  `app/<entidade>/page.tsx` pra bater com o novo DTO.
