const express = require('express');
const { connectToDatabase, sql } = require('../config/database');

const router = express.Router();

/**
 * @swagger
 * /estatisticas/processos/pais:
 *   get:
 *     summary: Obtém estatísticas de processos pai agrupadas por período
 *     tags: [Estatísticas]
 *     parameters:
 *       - in: query
 *         name: tipo_grupamento
 *         required: true
 *         description: Tipo de agrupamento temporal
 *         schema:
 *           type: string
 *           enum: [ano, trimestre, mes]
 *       - in: query
 *         name: filtro_anos
 *         required: false
 *         description: Filtro de anos (não informar ou null para todos os anos)
 *         schema:
 *           type: integer
 *           minimum: 1
 *     responses:
 *       200:
 *         description: Estatísticas retornadas com sucesso
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 tipo_grupamento:
 *                   type: string
 *                 filtro_anos:
 *                   type: integer
 *                   nullable: true
 *                 dados:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       periodo:
 *                         type: string
 *                       total_ajuizamentos:
 *                         type: integer
 *                       primeira_data:
 *                         type: string
 *                         format: date
 *                       ultima_data:
 *                         type: string
 *                         format: date
 *       400:
 *         description: Parâmetros inválidos
 *       500:
 *         description: Erro interno do servidor
 */

// Endpoint com query parameters
router.get('/processos/pais', async (req, res) => {
  try {
    const { tipo_grupamento, filtro_anos } = req.query;
    
    // Validação do tipo_grupamento é obrigatória
    if (!tipo_grupamento || !['ano', 'trimestre', 'mes'].includes(tipo_grupamento)) {
      return res.status(400).json({ 
        error: 'Parâmetro tipo_grupamento é obrigatório. Use: ano, trimestre ou mes',
        received: { tipo_grupamento, filtro_anos }
      });
    }

    // filtro_anos é opcional - se não informado ou 'null', usa null
    const filtroAnosInt = (!filtro_anos || filtro_anos === 'null') ? null : parseInt(filtro_anos);
    
    // Validação do filtro_anos se fornecido
    if (filtro_anos && filtro_anos !== 'null' && (isNaN(filtroAnosInt) || filtroAnosInt < 1)) {
      return res.status(400).json({ 
        error: 'Parâmetro filtro_anos deve ser um número inteiro positivo ou null',
        received: { tipo_grupamento, filtro_anos }
      });
    }
    
    const pool = await connectToDatabase();
    
    const query = `
      SELECT 
        CASE 
          WHEN @tipo_agrupamento = 'ano' THEN CAST(YEAR(dt_ajuizamento) AS VARCHAR(4))
          WHEN @tipo_agrupamento = 'trimestre' THEN CONCAT(YEAR(dt_ajuizamento), '-T', CEILING(MONTH(dt_ajuizamento) / 3.0))
          WHEN @tipo_agrupamento = 'mes' THEN FORMAT(dt_ajuizamento, 'yyyy-MM')
          ELSE CAST(YEAR(dt_ajuizamento) AS VARCHAR(4))
        END as periodo,
        
        COUNT(*) as total_ajuizamentos,
        MIN(dt_ajuizamento) as primeira_data,
        MAX(dt_ajuizamento) as ultima_data
        
      FROM tb_processo 
      WHERE CD_PROCESSO_PAI IS NULL
      AND (@filtro_anos IS NULL OR dt_ajuizamento >= DATEADD(YEAR, -@filtro_anos, GETDATE()))
      
      GROUP BY 
        CASE 
          WHEN @tipo_agrupamento = 'ano' THEN CAST(YEAR(dt_ajuizamento) AS VARCHAR(4))
          WHEN @tipo_agrupamento = 'trimestre' THEN CONCAT(YEAR(dt_ajuizamento), '-T', CEILING(MONTH(dt_ajuizamento) / 3.0))
          WHEN @tipo_agrupamento = 'mes' THEN FORMAT(dt_ajuizamento, 'yyyy-MM')
          ELSE CAST(YEAR(dt_ajuizamento) AS VARCHAR(4))
        END
        
      ORDER BY 
        MIN(dt_ajuizamento)
    `;

    const request = pool.request();
    request.input('tipo_agrupamento', sql.VarChar(20), tipo_grupamento);
    request.input('filtro_anos', sql.Int, filtroAnosInt);
    
    const result = await request.query(query);
    
    res.json({
      tipo_grupamento,
      filtro_anos: filtroAnosInt,
      total_registros: result.recordset.length,
      dados: result.recordset
    });

  } catch (error) {
    console.error('Erro ao buscar estatísticas:', error);
    res.status(500).json({ 
      error: 'Erro interno do servidor',
      details: error.message 
    });
  }
});

/**
 * @swagger
 * /estatisticas/habilitacoes_ativas:
 *   get:
 *     summary: Obtém estatísticas de habilitações ativas agrupadas por período
 *     tags: [Estatísticas]
 *     parameters:
 *       - in: query
 *         name: periodicidade
 *         required: true
 *         description: Periodicidade do agrupamento temporal
 *         schema:
 *           type: string
 *           enum: [anual, trimestral, mensal]
 *       - in: query
 *         name: filtro_anos
 *         required: false
 *         description: Filtro de anos (não informar ou null para todos os anos)
 *         schema:
 *           type: integer
 *           minimum: 1
 *     responses:
 *       200:
 *         description: Estatísticas retornadas com sucesso
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 periodicidade:
 *                   type: string
 *                 filtro_anos:
 *                   type: integer
 *                   nullable: true
 *                 dados:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       periodo:
 *                         type: string
 *                       habilitacoes_ativas:
 *                         type: integer
 *                       inicio_periodo:
 *                         type: string
 *                         format: date
 *                       fim_periodo:
 *                         type: string
 *                         format: date
 *                       primeira_habilitacao:
 *                         type: string
 *                         format: date
 *                       ultima_habilitacao:
 *                         type: string
 *                         format: date
 *       400:
 *         description: Parâmetros inválidos
 *       500:
 *         description: Erro interno do servidor
 */

// Endpoint para habilitações ativas
router.get('/habilitacoes_ativas', async (req, res) => {
  try {
    const { periodicidade, filtro_anos } = req.query;
    
    // Validação da periodicidade é obrigatória
    if (!periodicidade || !['anual', 'trimestral', 'mensal'].includes(periodicidade)) {
      return res.status(400).json({ 
        error: 'Parâmetro periodicidade é obrigatório. Use: anual, trimestral ou mensal',
        received: { periodicidade, filtro_anos }
      });
    }

    // filtro_anos é opcional - se não informado ou 'null', usa null
    const filtroAnosInt = (!filtro_anos || filtro_anos === 'null') ? null : parseInt(filtro_anos);
    
    // Validação do filtro_anos se fornecido
    if (filtro_anos && filtro_anos !== 'null' && (isNaN(filtroAnosInt) || filtroAnosInt < 1)) {
      return res.status(400).json({ 
        error: 'Parâmetro filtro_anos deve ser um número inteiro positivo ou null',
        received: { periodicidade, filtro_anos }
      });
    }
    
    const pool = await connectToDatabase();
    
    // Seleciona a query otimizada baseada na periodicidade
    let query;
    
    if (periodicidade === 'anual') {
      query = `
        WITH anos_range AS (
          SELECT 
            start_year = CASE 
              WHEN @filtro_anos IS NULL THEN MIN(YEAR(DT_INICIO))
              ELSE YEAR(DATEADD(YEAR, -@filtro_anos, GETDATE()))
            END,
            end_year = MAX(YEAR(COALESCE(DT_FINAL, GETDATE())))
          FROM TB_PROC_AUTOR_HABILITACAO
        ),
        anos AS (
          SELECT start_year as ano FROM anos_range
          UNION ALL
          SELECT ano + 1 
          FROM anos a 
          CROSS JOIN anos_range r 
          WHERE a.ano < r.end_year
        )
        SELECT 
          CAST(a.ano AS VARCHAR(4)) as periodo,
          COUNT(DISTINCT h.CD_CLIENTE) AS habilitacoes_ativas,
          DATEFROMPARTS(a.ano, 1, 1) as inicio_periodo,
          DATEFROMPARTS(a.ano, 12, 31) as fim_periodo,
          MIN(h.DT_INICIO) as primeira_habilitacao,
          MAX(COALESCE(h.DT_FINAL, GETDATE())) as ultima_habilitacao
        FROM anos a
        LEFT JOIN TB_PROC_AUTOR_HABILITACAO h
          ON h.DT_INICIO < DATEFROMPARTS(a.ano + 1, 1, 1)
          AND (h.DT_FINAL IS NULL OR h.DT_FINAL >= DATEFROMPARTS(a.ano + 1, 1, 1))
        GROUP BY a.ano
        ORDER BY a.ano
        OPTION (MAXRECURSION 0);
      `;
    } else if (periodicidade === 'trimestral') {
      query = `
        WITH trimestres_range AS (
          SELECT 
            start_year = CASE 
              WHEN @filtro_anos IS NULL THEN MIN(YEAR(DT_INICIO))
              ELSE YEAR(DATEADD(YEAR, -@filtro_anos, GETDATE()))
            END,
            end_year = MAX(YEAR(COALESCE(DT_FINAL, GETDATE()))),
            end_trimestre = CEILING(MONTH(MAX(COALESCE(DT_FINAL, GETDATE()))) / 3.0)
          FROM TB_PROC_AUTOR_HABILITACAO
        ),
        trimestres AS (
          SELECT 
            start_year as ano, 
            1 as trimestre 
          FROM trimestres_range
          
          UNION ALL
          
          SELECT 
            CASE WHEN t.trimestre = 4 THEN t.ano + 1 ELSE t.ano END,
            CASE WHEN t.trimestre = 4 THEN 1 ELSE t.trimestre + 1 END
          FROM trimestres t 
          CROSS JOIN trimestres_range r
          WHERE t.ano < r.end_year 
             OR (t.ano = r.end_year AND t.trimestre < r.end_trimestre)
        )
        SELECT 
          CONCAT(t.ano, '-T', t.trimestre) as periodo,
          COUNT(DISTINCT h.CD_CLIENTE) AS habilitacoes_ativas,
          DATEFROMPARTS(t.ano, (t.trimestre - 1) * 3 + 1, 1) as inicio_periodo,
          EOMONTH(DATEFROMPARTS(t.ano, t.trimestre * 3, 1)) as fim_periodo,
          MIN(h.DT_INICIO) as primeira_habilitacao,
          MAX(COALESCE(h.DT_FINAL, GETDATE())) as ultima_habilitacao
        FROM trimestres t
        LEFT JOIN TB_PROC_AUTOR_HABILITACAO h
          ON h.DT_INICIO < CASE 
            WHEN t.trimestre = 4 THEN DATEFROMPARTS(t.ano + 1, 1, 1)
            ELSE DATEFROMPARTS(t.ano, t.trimestre * 3 + 1, 1)
          END
          AND (h.DT_FINAL IS NULL OR h.DT_FINAL >= CASE 
            WHEN t.trimestre = 4 THEN DATEFROMPARTS(t.ano + 1, 1, 1)
            ELSE DATEFROMPARTS(t.ano, t.trimestre * 3 + 1, 1)
          END)
        GROUP BY t.ano, t.trimestre
        ORDER BY t.ano, t.trimestre
        OPTION (MAXRECURSION 0);
      `;
    } else { // mensal
      query = `
        WITH meses_range AS (
          SELECT 
            start_date = CASE 
              WHEN @filtro_anos IS NULL THEN 
                DATEFROMPARTS(MIN(YEAR(DT_INICIO)), MIN(MONTH(DT_INICIO)), 1)
              ELSE 
                DATEFROMPARTS(YEAR(DATEADD(YEAR, -@filtro_anos, GETDATE())), 1, 1)
            END,
            end_date = EOMONTH(MAX(COALESCE(DT_FINAL, GETDATE())))
          FROM TB_PROC_AUTOR_HABILITACAO
        ),
        meses AS (
          SELECT start_date as data_mes FROM meses_range
          
          UNION ALL
          
          SELECT DATEADD(MONTH, 1, m.data_mes)
          FROM meses m 
          CROSS JOIN meses_range r 
          WHERE m.data_mes < r.end_date
        )
        SELECT 
          FORMAT(m.data_mes, 'yyyy-MM') as periodo,
          COUNT(DISTINCT h.CD_CLIENTE) AS habilitacoes_ativas,
          m.data_mes as inicio_periodo,
          EOMONTH(m.data_mes) as fim_periodo,
          MIN(h.DT_INICIO) as primeira_habilitacao,
          MAX(COALESCE(h.DT_FINAL, GETDATE())) as ultima_habilitacao
        FROM meses m
        LEFT JOIN TB_PROC_AUTOR_HABILITACAO h
          ON h.DT_INICIO < DATEADD(MONTH, 1, m.data_mes)
          AND (h.DT_FINAL IS NULL OR h.DT_FINAL >= DATEADD(MONTH, 1, m.data_mes))
        GROUP BY m.data_mes
        ORDER BY m.data_mes
        OPTION (MAXRECURSION 0);
      `;
    }

    const request = pool.request();
    request.input('filtro_anos', sql.Int, filtroAnosInt);
    
    const result = await request.query(query);
    
    res.json({
      periodicidade,
      filtro_anos: filtroAnosInt,
      total_registros: result.recordset.length,
      dados: result.recordset
    });

  } catch (error) {
    console.error('Erro ao buscar estatísticas de habilitações:', error);
    res.status(500).json({ 
      error: 'Erro interno do servidor',
      details: error.message 
    });
  }
});

module.exports = router;