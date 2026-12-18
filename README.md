# Ritmo

Planejador pessoal de segunda a domingo, com uma visão diária por horário e uma visão semanal. A interface usa só os nomes dos dias.

## Começar

Abra o `index.html` em um navegador atual para experimentar. Para o uso diário, acesse sempre o mesmo endereço no navegador que guarda sua rotina. O salvamento ao abrir um arquivo diretamente depende do navegador.

O Ritmo começa com uma semana de exemplo. Você pode editar os blocos existentes ou limpar os exemplos em **Configurações → Semana de exemplo**. Os blocos de exemplo editados ou já marcados como concluídos são preservados.

- **Nova tarefa** cria um bloco com hora de início e fim, categoria, energia, notas e lembrete opcional. Se a hora de fim for anterior à de início, o bloco termina no dia seguinte.
- **Repetir toda semana** permite escolher vários dias. Uma tarefa avulsa vale para a próxima ocorrência do dia escolhido. Avulsas pendentes ficam disponíveis em **Sugestões** para remarcar ou concluir.
- **Energia do dia** soma a carga planejada, inclusive dos blocos já concluídos. **Sem gasto** vale 0 pontos, baixa custa 1, média custa 2 e alta custa 3. Blocos novos nas categorias Sono e Manhã começam com 0 pontos, e você pode ajustar o valor no formulário. Ajuste o limite padrão em **Configurações** ou clique no cartão de energia para personalizar um dia.
- **Sugestões** usa o horário e o orçamento para detectar sobreposições, propor pausas, identificar horários livres e indicar dias com espaço na agenda e no orçamento.
- **Lembretes** aparecem com o Ritmo aberto. Quando o navegador oferece suporte, você também pode ativar notificações do sistema em **Configurações**. Com a página fechada ou suspensa pelo aparelho, novos avisos podem não chegar.
- **Configurações → Aparência** alterna entre os temas Claro e Escuro. A escolha fica salva no navegador.

## Publicar no GitHub Pages

O Ritmo é feito com HTML, CSS e JavaScript. O site já está pronto para hospedagem estática, sem etapa de compilação, instalação de pacotes, banco de dados ou servidor de aplicação.

1. Crie um repositório público no GitHub e envie os arquivos do projeto para a raiz da branch `main`.
2. No repositório, abra **Settings → Pages** e escolha **Deploy from a branch**.
3. Selecione `main` e `/(root)` e salve. O GitHub mostra o endereço publicado nessa mesma seção depois da implantação.

O plano gratuito do GitHub oferece Pages em repositórios públicos. Nesse formato, o **código e o endereço do site** são públicos. A rotina é guardada no `localStorage` do navegador, sem ser enviada ao GitHub. [Documentação do GitHub Pages](https://docs.github.com/pt/pages/getting-started-with-github-pages/what-is-github-pages)

## Usar no celular e no notebook

Abra o mesmo endereço em cada aparelho. Cada navegador mantém sua própria cópia. Para transferir tarefas e configurações, use **Configurações → Backup da rotina → Exportar** em um aparelho e **Importar** no outro. Importar substitui a rotina local após confirmação. Guarde o arquivo JSON separadamente dos arquivos públicos do site.
