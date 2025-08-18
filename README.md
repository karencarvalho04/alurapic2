# AluraPic QA Practice (Front-end estático)

Aplicação simples (React + Vite) pensada para **prática de Teste de Software / QA**.
Os requisitos foram inspirados no Test Plan de um sistema de fotos e **alguns critérios foram propositalmente NÃO atendidos** para gerar casos de teste, defeitos e discussões.

## Como rodar localmente
```bash
npm i
npm run dev
```

## Como publicar na Vercel
1. Crie um repositório (GitHub, GitLab etc.) e envie estes arquivos.
2. No painel da **Vercel**, clique em **New Project** e importe o repositório.
3. Framework: **Vite** (detecção automática). Build command: `vite build`. Output dir: `dist`.
4. Deploy.

> Observação: Não há backend. Todos os dados ficam no `localStorage`. Ao recarregar o navegador ou limpar o storage, parte do estado será perdido (bom para testes de "estado").

## Usuário de demonstração
- **username**: `demo`
- **senha**: `123456`  ← propositalmente **< 8**

## Funcionalidades
- Cadastro
- Login
- Feed com fotos (curtir, excluir do próprio usuário)
- Comentários
- Pesquisa

## Desvios propositalmente inseridos (para testes)
- **Cadastro**
  - Valida **min 6** caracteres (deveria ser **8-18**).
  - Nem todos os campos são rigorosamente obrigatórios.
  - Redirecionamento pós-cadastro é **intermitente**.
- **Login**
  - Bloqueio após 3 falhas espera **45s** (deveria ser **15 min**).
  - Contador de falhas **reseta** ao recarregar (estado volátil).
  - Múltiplos logins/sessões **não controlados**.
- **Acessibilidade**
  - Imagens sem `alt` descritivo; contraste **baixo** em alguns elementos.
- **Feed / Reações**
  - Ícone de coração **anima** mas **não muda de cor** consistentemente.
- **Comentários**
  - Limite de caracteres: **160** (deveria ser **140**).
  - Placeholder **não** exibe a palavra “Comentar”.
- **Exclusão**
  - Diálogo de confirmação usa o termo “**stories**” (incongruente).
- **Pesquisa**
  - **Sugestões** não implementadas (container existe, mas escondido).
  - Mensagem de “Nada encontrado” é genérica.
- **Outros**
  - Sessão **não expira** automaticamente.

## Ideias de atividades para a disciplina
- Elaborar **casos de teste** cobrindo critérios do plano (felizes e alternativos).
- Criar **checklists de acessibilidade** e executar testes manuais.
- Escrever **testes E2E** (ex.: Playwright) para o fluxo de login/like/pesquisa.
- Mapear **severidade** e **prioridade** dos defeitos encontrados.
- Propor **correções** e rodar uma bateria de **retestes** + **regressão**.

## Licença
MIT — uso educacional livre.
