const sql = require('mssql');

const config = {
  server: process.env.SGEA_DB_SERVER || 'sql0119bk',
  database: process.env.SGEA_DB_DATABASE || 'SGEA',
  user: process.env.SGEA_DB_USER || 'rcy',
  password: process.env.SGEA_DB_PASSWORD || 'RCY15820',
  options: {
    encrypt: true,
    trustServerCertificate: true
  },
  requestTimeout: 60000, // 60 segundos
  connectionTimeout: 30000 // 30 segundos para conexão
};

async function connectToDatabase() {
  try {
    const pool = await sql.connect(config);
    console.log('Conectado ao banco de dados MSSQL');
    return pool;
  } catch (err) {
    console.error('Erro ao conectar ao banco:', err);
    throw err;
  }
}

module.exports = { connectToDatabase, sql };