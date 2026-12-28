# Calculadora da clínica — Vercel + Supabase

Site estático (um único `index.html`) hospedado no Vercel, com banco de dados e login no Supabase.
Todos os aparelhos logados enxergam os mesmos dados, e as alterações aparecem quase em tempo real.

## Estrutura
- `index.html` — o aplicativo inteiro
- `adapter.js` — conexão com o Supabase e tela de login
- `equipe.js` — perfis de acesso, Home da equipe, aba Acessos e registro de alterações
- `ui.js` / `ui.css` — resumos, listas e visual (computador e celular)
- `instalar.js`, `app.webmanifest`, `sw.js` — app instalável; o `sw.js` guarda os arquivos no aparelho. **Se editar qualquer arquivo à mão, mude o texto da versão (`V="..."`) no `sw.js`**, senão os aparelhos continuam com a versão antiga
- `supabase/atividade.sql` — atividade da equipe e leitura rápida (rode depois do `equipe.sql`)
- `supabase/equipe.sql` e `supabase/functions/acessos` — permissões, convites, biometria e registro (rode depois do `schema.sql`)
- `config.js` — **você preenche** com a URL e a chave pública do seu projeto
- `supabase/schema.sql` — cria a tabela e as regras de segurança
- `vendor/supabase.js` — biblioteca do Supabase (já incluída)
- `vercel.json` — cabeçalhos de segurança

## Passo a passo (uma vez só, uns 20 minutos)

### 1. Banco de dados (Supabase)
1. Crie a conta em supabase.com e um **New project** (região *South America – São Paulo*). Guarde a senha do banco.
2. Menu **SQL Editor → New query**, cole o conteúdo de `supabase/schema.sql` e clique **Run**.
3. Menu **Authentication → Sign In / Providers → Email** (ou *Settings*): **desligue "Allow new users to sign up"**. Assim ninguém de fora cria conta.
4. Crie só o primeiro login em **Authentication → Users → Add user** (com **Auto Confirm User**) e depois rode `supabase/equipe.sql`: ele vira administrador. As demais pessoas são cadastradas na aba **Acessos**, que gera o link para cada uma criar a senha.
5. Menu **Project Settings → API**: copie a **Project URL** e a chave **anon / publishable**.
   Cole as duas em `config.js`. **Nunca** use a chave `service_role` ou `secret`.

### 2. Publicar (GitHub + Vercel)
1. No GitHub, crie um repositório **privado** e envie todo o conteúdo desta pasta.
2. Em vercel.com, **Add New → Project**, importe o repositório. Framework: **Other**. Não precisa de comando de build. Clique **Deploy**.
3. Abra o endereço que o Vercel gerou, entre com um dos logins criados. Se quiser um domínio próprio: **Settings → Domains**.

### 3. Levar os dados que já existem no artefato do Claude
1. No artefato antigo, no topo, clique **Exportar backup** (baixa um `.json`).
2. No site novo, faça login e clique **Importar backup** e escolha o arquivo. Vendas, planejamentos, relatórios arquivados, fluxo do mês, leads e configurações vão para o banco.

### 4. Atualizações futuras
Cada versão nova que eu gerar é uma nova pasta. Basta substituir `index.html` no repositório (mantendo o seu `config.js`);
o Vercel publica sozinho. Se você conectar o GitHub ao Claude (claude.ai → Configurações → Conectores), eu envio as alterações direto para o repositório.

## Segurança e cuidados
- A `anon key` é pública por desenho. Quem protege os dados é o login e a regra de segurança do `schema.sql` (só usuários logados leem e gravam).
- O campo "Preço doutora" (senha) só esconde o valor na tela; não é segurança de verdade. Quem tem login enxerga os dados.
- Ao clicar **Sair**, os dados locais do aparelho são apagados; ao entrar de novo, eles voltam do banco.
- Faça **Exportar backup** de vez em quando. Até onde sei, o plano gratuito do Supabase não tem backup diário automático, e projetos gratuitos ficam pausados após cerca de uma semana sem uso (reativam com um clique no painel).
