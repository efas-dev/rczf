Login
    Google Auth (zanellafarah.com.br)
    MS365 (ribeirocredidio.com.br)

Páginas
    Habilitações
        Mesa de trabalho
            Informações que aparecem na aplicação de dados atual, reformulada
            Botões para geração de e-mails
            Botões para geração de procuração
            Botões para geração de carta
            Cadastro de herdeiros
        
        Dashboard
            Chart - Série histórica de entradas no fluxo ("falecimentos")
            Chart - Série histórica de saídas do fluxo ("finalização")
                    Barras indicativas casos com e sem sucesso na fase de busca
            Painel - Métricas de performance 
                    
        Edição de modelos
            Procuração
            E-mails
            Carta
            Matérias <> Expressões
            Lista de documentos

    Intimações ZF
        # https://primary-production-f89f.up.railway.app/workflow/hccLZuat43WuZL6J
        # Back (E-MAILS + API AASP) ->  Tratamento  ----------------------> Clickup
        #                                           ->  Usuário cadastra -> Clickup
        #   1. Normalizar número de processo (converter em numeração única - "CNJ")
        #   2. Se o caso é conhecido (true base de dados - Postgres)
        #   3. Enriquece com os dados da base dados (Título do caso, Responsável, com base no número de processo)
        #
        # DB
        #   TB_INTIMACOES_ZF
        #       - Colunas da aba Arquivo (https://docs.google.com/spreadsheets/d/1oc1opsQpnPQuaSjXtVyOW0Cjld4vyZvYYD_oi6Ol7uY/edit?gid=843918301#gid=843918301)
        #            Exceto: Método de contagem, Pasta no último Card, Ação, Revisado, Link no Trello, Data de tratamento em diante
        #            Puxar de TB_CASOS o CD_CASO e o CD_PESSOA
        #       - DT_CAPTURA
        #       - DT_FATAL (DT_CAPTURA+2)
        #       - ID_TASK_CLICKUP
        #
        #   TB_CASOS
        #       - CD_CASO
        #       - NRO_PROCESSO
        #       - DS_CASO
        #       - CD_PESSOA
        #
        #   TB_PESSOAS
        #       - CD_PESSOA
        #       - NM_PESSOA
        #       - ID_USER_CLICKUP (ver documentação api clickup)


        base de dados -> api -> workers -> front
           
        Dash
            Lista de casos não cadastrados
                onclick 
                    Tela de cadastro (form): 
                        - input Título do caso
                        - input Responsável
                        - input Numeração única (TJGO)
                        - botão Salvar 
            
