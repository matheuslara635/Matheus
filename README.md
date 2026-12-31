# Matheus
App no geral

## Sistema de evolução

RPG da vida real: missões dão XP, atributos e habilidades evoluem e chefes são metas grandes.

HTML, CSS e JavaScript puros, sem etapa de build.

- Rodar: `python3 -m http.server` e abrir http://localhost:8000
- Instalar no iPhone: hospedar a pasta em HTTPS, abrir no Safari, Compartilhar, Adicionar à Tela de Início. Funciona sem internet.
- O progresso fica no navegador do aparelho. Em Perfil há backup e restauração.
- O Gold mostra um total lido de uma planilha do Google, na versão aberta pelo Claude. A planilha é definida em `config.js`, que não vai para o repositório: `window.GOLD = { id: 'ID_DA_PLANILHA', range: 'ABA!A1:F40', label: 'Texto da célula à esquerda do valor', goal: 1000000 };`
- Habilidades são criadas pela pessoa e ganham XP das missões ligadas a elas.
- Missões podem ter prioridade de 1 a 99: a 1 aparece primeiro e as sem número ficam no fim.
- Missões diárias podem ser feitas até 20 vezes no dia; cada vez dá o XP da missão, e ela só conta como concluída ao chegar no total.
- O histórico de XP detalha os 600 ganhos mais recentes; antes disso fica o total de cada dia.
- Missões aceitam data: dia da única, dia que se repete na semanal e na mensal, início na diária. A tela Status mostra as datadas a partir de 7 dias antes.
