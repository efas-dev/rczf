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

// Endpoint original mantido para compatibilidade
router.get('/processos/pais/:tipo_grupamento/:filtro_anos', async (req, res) => {
  try {
    const { tipo_grupamento, filtro_anos } = req.params;
    
    if (!['ano', 'trimestre', 'mes'].includes(tipo_grupamento)) {
      return res.status(400).json({ 
        error: 'Tipo de agrupamento inválido. Use: ano, trimestre ou mes' 
      });
    }

    const filtroAnosInt = filtro_anos === 'null' ? null : parseInt(filtro_anos);
    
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

// Novo endpoint com query parameters (recomendado)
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

module.exports = router;