const axios = require('axios');

async function testQueryParams() {
    const baseUrl = 'http://localhost:3000';
    
    console.log('=== TESTANDO NOVO ENDPOINT COM QUERY PARAMETERS ===\n');
    
    // Teste 1: Sem parâmetros (deve dar erro)
    try {
        console.log('1. Testando sem parâmetros (deve dar erro)...');
        const response = await axios.get(`${baseUrl}/estatisticas/processos/pais`);
        console.log('❌ Não deveria funcionar:', response.data);
    } catch (error) {
        console.log('✅ Erro esperado:', error.response?.data?.error || error.message);
    }
    
    // Teste 2: Só tipo_grupamento
    try {
        console.log('\n2. Testando só tipo_grupamento=ano...');
        const response = await axios.get(`${baseUrl}/estatisticas/processos/pais?tipo_grupamento=ano`);
        console.log('✅ OK - Total de períodos:', response.data.total_registros);
    } catch (error) {
        console.log('❌ Falhou:', error.response?.data || error.message);
    }
    
    // Teste 3: Com filtro de anos
    try {
        console.log('\n3. Testando tipo_grupamento=ano&filtro_anos=5...');
        const response = await axios.get(`${baseUrl}/estatisticas/processos/pais?tipo_grupamento=ano&filtro_anos=5`);
        console.log('✅ OK - Total de períodos:', response.data.total_registros);
    } catch (error) {
        console.log('❌ Falhou:', error.response?.data || error.message);
    }
    
    // Teste 4: Com filtro null explícito
    try {
        console.log('\n4. Testando tipo_grupamento=mes&filtro_anos=null...');
        const response = await axios.get(`${baseUrl}/estatisticas/processos/pais?tipo_grupamento=mes&filtro_anos=null`);
        console.log('✅ OK - Total de períodos:', response.data.total_registros);
    } catch (error) {
        console.log('❌ Falhou:', error.response?.data || error.message);
    }
    
    // Teste 5: Trimestre
    try {
        console.log('\n5. Testando tipo_grupamento=trimestre&filtro_anos=1...');
        const response = await axios.get(`${baseUrl}/estatisticas/processos/pais?tipo_grupamento=trimestre&filtro_anos=1`);
        console.log('✅ OK - Total de períodos:', response.data.total_registros);
        console.log('Exemplo de dados:', response.data.dados.slice(0, 2));
    } catch (error) {
        console.log('❌ Falhou:', error.response?.data || error.message);
    }
    
    // Teste 6: Parâmetro inválido
    try {
        console.log('\n6. Testando parâmetro inválido (deve dar erro)...');
        const response = await axios.get(`${baseUrl}/estatisticas/processos/pais?tipo_grupamento=invalido`);
        console.log('❌ Não deveria funcionar:', response.data);
    } catch (error) {
        console.log('✅ Erro esperado:', error.response?.data?.error || error.message);
    }
}

testQueryParams();