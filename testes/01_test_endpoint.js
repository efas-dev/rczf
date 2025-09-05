const axios = require('axios');

async function testEndpoint() {
    const baseUrl = 'http://localhost:3000';
    
    console.log('=== TESTANDO ENDPOINTS ===\n');
    
    // Teste 1: Endpoint root
    try {
        console.log('1. Testando endpoint root...');
        const response = await axios.get(`${baseUrl}/`);
        console.log('✅ Root OK:', response.data);
    } catch (error) {
        console.log('❌ Root falhou:', error.message);
    }
    
    // Teste 2: Endpoint com parâmetros válidos
    try {
        console.log('\n2. Testando endpoint com parâmetros válidos...');
        const response = await axios.get(`${baseUrl}/estatisticas/processos/pais/ano/null`);
        console.log('✅ Endpoint OK - Total de períodos:', response.data.dados.length);
    } catch (error) {
        console.log('❌ Endpoint falhou:', error.response?.data || error.message);
    }
    
    // Teste 3: Endpoint com filtro de anos
    try {
        console.log('\n3. Testando endpoint com filtro de anos...');
        const response = await axios.get(`${baseUrl}/estatisticas/processos/pais/ano/5`);
        console.log('✅ Endpoint com filtro OK - Total de períodos:', response.data.dados.length);
    } catch (error) {
        console.log('❌ Endpoint com filtro falhou:', error.response?.data || error.message);
    }
    
    // Teste 4: Teste com POST (simulando possível problema de validação)
    try {
        console.log('\n4. Testando POST (simulando frontend)...');
        const response = await axios.post(`${baseUrl}/estatisticas/processos/pais/ano/null`, {
            tipo_grupamento: 'ano',
            filtro_anos: null
        });
        console.log('✅ POST OK:', response.data);
    } catch (error) {
        console.log('❌ POST falhou:', error.response?.data || error.message);
    }
    
    // Teste 5: Swagger docs
    try {
        console.log('\n5. Testando documentação Swagger...');
        const response = await axios.get(`${baseUrl}/docs/`);
        console.log('✅ Swagger OK - Status:', response.status);
    } catch (error) {
        console.log('❌ Swagger falhou:', error.message);
    }
}

testEndpoint();