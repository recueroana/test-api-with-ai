import connection from '../../shared/infra/database/connection';
import type { Knex } from 'knex';

export const createAccountForUser = async (userId: string, trx?: Knex.Transaction) => {
  const branch = "0001"; // Agência padrão
  const accountNumber = Math.floor(100000 + Math.random() * 900000).toString(); // 6 dígitos aleatórios

  const db = trx ?? connection;
  const [account] = await db('accounts').insert({
    branch,
    account_number: accountNumber,
    user_id: userId
  }).returning('*');

  return account;
};