import connection from '../src/shared/infra/database/connection';
import { client } from '../src/shared/infra/metrics/Monitor';

export default async function globalTeardown() {
  try {
    // Fecha todas as conexões e intervalos do Prometheus
    if (client.register && typeof client.register.clear === 'function') {
      client.register.clear();
    }
    
    // Fecha a conexão do banco de dados
    await connection.destroy();
    console.log('Database connection closed');
    
    // Força saída limpa
    process.exit(0);
  } catch (error) {
    console.error('Error closing database connection:', error);
    process.exit(1);
  }
}
