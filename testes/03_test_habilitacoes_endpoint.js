const http = require('http');

// Configurações do teste
const HOST = 'localhost';
const PORT = 3000;
const BASE_URL = `http://${HOST}:${PORT}`;

// Função auxiliar para fazer requisições HTTP
function makeRequest(path) {
  return new Promise((resolve, reject) => {
    const url = `${BASE_URL}${path}`;
    console.log(`\n🔄 Testando: ${url}`);
    
    http.get(url, (res) => {
      let data = '';
      
      res.on('data', (chunk) => {
        data += chunk;
      });
      
      res.on('end', () => {
        try {
          const jsonData = JSON.parse(data);
          console.log(`✅ Status: ${res.statusCode}`);
          console.log(`📊 Resultado:`);
          console.log(JSON.stringify(jsonData, null, 2));
          resolve({ status: res.statusCode, data: jsonData });
        } catch (error) {
          console.log(`❌ Erro ao parsear JSON: ${error.message}`);
          console.log(`📄 Resposta bruta: ${data}`);
          reject(error);
        }
      });
    }).on('error', (error) => {
      console.log(`❌ Erro na requisição: ${error.message}`);
      reject(error);
    });
  });
}

// Função principal de teste
async function testHabilitacoesEndpoint() {
  console.log('🧪 TESTE DO ENDPOINT /estatisticas/habilitacoes_ativas');
  console.log('=' * 60);
  
  const tests = [
    // Teste 1: Periodicidade anual sem filtro de anos
    '/estatisticas/habilitacoes_ativas?periodicidade=anual',
    
    // Teste 2: Periodicidade anual com filtro de 5 anos
    '/estatisticas/habilitacoes_ativas?periodicidade=anual&filtro_anos=5',
    
    // Teste 3: Periodicidade trimestral sem filtro
    '/estatisticas/habilitacoes_ativas?periodicidade=trimestral',
    
    // Teste 4: Periodicidade trimestral com filtro de 3 anos
    '/estatisticas/habilitacoes_ativas?periodicidade=trimestral&filtro_anos=3',
    
    // Teste 5: Periodicidade mensal sem filtro
    '/estatisticas/habilitacoes_ativas?periodicidade=mensal',
    
    // Teste 6: Periodicidade mensal com filtro de 2 anos
    '/estatisticas/habilitacoes_ativas?periodicidade=mensal&filtro_anos=2',
    
    // Teste 7: Erro - sem periodicidade
    '/estatisticas/habilitacoes_ativas',
    
    // Teste 8: Erro - periodicidade inválida
    '/estatisticas/habilitacoes_ativas?periodicidade=diario',
    
    // Teste 9: Erro - filtro_anos inválido
    '/estatisticas/habilitacoes_ativas?periodicidade=anual&filtro_anos=abc',
    
    // Teste 10: filtro_anos como null explícito
    '/estatisticas/habilitacoes_ativas?periodicidade=anual&filtro_anos=null'
  ];
  
  let sucessos = 0;
  let erros = 0;
  
  for (let i = 0; i < tests.length; i++) {
    try {
      console.log(`\n📋 TESTE ${i + 1}:`);
      const result = await makeRequest(tests[i]);
      
      // Validação específica para cada tipo de teste
      if (i < 6) { // Testes de sucesso (1-6)
        if (result.status === 200 && result.data.dados) {
          console.log(`✅ Teste ${i + 1} passou!`);
          console.log(`📈 Total de registros: ${result.data.total_registros}`);
          sucessos++;
        } else {
          console.log(`❌ Teste ${i + 1} falhou - esperava status 200 com dados`);
          erros++;
        }
      } else { // Testes de erro (7-9)
        if (result.status === 400) {
          console.log(`✅ Teste ${i + 1} passou! (erro esperado)`);
          sucessos++;
        } else {
          console.log(`❌ Teste ${i + 1} falhou - esperava status 400`);
          erros++;
        }
      }
      
      // Pequena pausa entre requisições
      await new Promise(resolve => setTimeout(resolve, 500));
      
    } catch (error) {
      console.log(`❌ Teste ${i + 1} falhou com erro: ${error.message}`);
      erros++;
    }
  }
  
  console.log('\n' + '=' * 60);
  console.log('📊 RESUMO DOS TESTES:');
  console.log(`✅ Sucessos: ${sucessos}`);
  console.log(`❌ Erros: ${erros}`);
  console.log(`📊 Total: ${sucessos + erros}`);
  
  if (erros === 0) {
    console.log('\n🎉 Todos os testes passaram!');
  } else {
    console.log(`\n⚠️ ${erros} teste(s) falharam. Verifique os logs acima.`);
  }
}

// Executar os testes
console.log('🚀 Iniciando testes do endpoint de habilitações ativas...\n');
testHabilitacoesEndpoint().catch(console.error);