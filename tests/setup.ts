import dotenv from 'dotenv';

// Carrega as variáveis de ambiente para os testes
dotenv.config();

// Configurações específicas para testes
process.env.NODE_ENV = 'test';