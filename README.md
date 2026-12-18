# Ritmo

Planejador pessoal que organiza compromissos, pausas e descanso em uma rotina de segunda a domingo. A agenda combina horários com um orçamento de energia para ajudar a avaliar se a carga planejada cabe no dia.

## Funcionalidades

- **Visões diária e semanal** com linha do tempo por horário e um quadro com os sete dias da semana. A interface exibe os dias da semana sem datas do mês.
- **Tarefas avulsas e recorrentes** com início, fim, categoria, notas e lembrete opcional. Blocos podem atravessar a meia-noite, e tarefas avulsas pendentes podem ser remarcadas.
- **Orçamento de energia** de 0 a 3 pontos por tarefa, com limite padrão e ajustes por dia. A carga planejada inclui os blocos já concluídos. Novos blocos de Sono e Manhã começam com 0 pontos.
- **Sugestões baseadas na rotina** para resolver sobreposições, encaixar pausas depois de tarefas exigentes e aproveitar intervalos compatíveis com a carga disponível.
- **Interface responsiva** com tema escuro padrão, tema claro opcional, semana de exemplo editável e importação e exportação da rotina em JSON.

## Tecnologias e arquitetura

Aplicação web estática desenvolvida com **HTML semântico**, **CSS** e **JavaScript nativo**. A interface usa Grid, Flexbox e media queries para se adaptar a telas diferentes. Propriedades customizadas do CSS definem as cores dos temas. O GitHub Pages serve os arquivos estáticos, e o navegador executa a lógica da aplicação.

| Arquivo | Responsabilidade |
| --- | --- |
| [`index.html`](index.html) | Estrutura da página, navegação e região dos diálogos. |
| [`style.css`](style.css) | Layout responsivo, componentes e temas. |
| [`app.js`](app.js) | Renderização do DOM, eventos, formulários, persistência e lembretes. |
| [`routine.js`](routine.js) | Modelo de dados, recorrência, cálculos de energia, sugestões e validação de backups. |
| [`alerts.js`](alerts.js) | Service worker para notificações do sistema em navegadores compatíveis. |

## Modelo de dados e persistência

O estado é serializado como JSON versionado no `localStorage`. Tarefas recorrentes guardam os dias da semana em que se repetem. Tarefas avulsas guardam a data da ocorrência, e cada conclusão é registrada por tarefa e data. Assim, concluir um bloco recorrente preserva as próximas ocorrências da rotina.

Os dados ficam no navegador de cada pessoa. A transferência entre dispositivos usa arquivos JSON, validados na importação. O aplicativo funciona sem backend, banco de dados remoto ou dependências de execução externas.

## Lembretes

A página verifica os horários localmente enquanto o Ritmo está aberto. Os lembretes aparecem na interface e podem chegar como notificações do sistema quando o navegador oferece suporte e o usuário concede permissão. O disparo dos avisos depende de a página estar aberta.
