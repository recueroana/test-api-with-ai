import connection from '../../shared/infra/database/connection';
import { checkTransactionSafety } from '../antifraud/AntifraudService';
import { NotificationService } from '../notifications/NotificationService';

/**
 * SERVIÇO: executePixTransfer
 * DESC: Realiza a transferência entre contas, valida antifraude e notifica usuários.
 */
export const executePixTransfer = async (senderId: string, receiverCpf: string, amount: number) => {
  
  // 1. Validação de Antifraude via IA antes de iniciar a transação
  // Buscamos o histórico simplificado para enviar à IA
  const history = await connection('transactions').where({ sender_id: senderId }).count();
  
  const safetyReport = await checkTransactionSafety({
    senderId,
    amount,
    receiverCpf,
    historyCount: Number(history[0].count)
  });

  if (safetyReport.decision === "BLOCK") {
    // Se a IA bloquear, registramos uma notificação de alerta de segurança antes de lançar o erro
    await NotificationService.send(
      senderId,
      'SECURITY_ALERT',
      `Uma tentativa de transferência de R$ ${amount} foi bloqueada por comportamento atípico.`
    );
    throw new Error(`Antifraude: ${safetyReport.reason}`);
  }

  // 2. Início da Transação Atômica no Banco de Dados
  const result = await connection.transaction(async (trx) => {
    
    // Busca o remetente e trava a linha (forUpdate) para evitar Race Conditions (Double Spending)
    const sender = await trx('users').where({ id: senderId }).forUpdate().first();
    
    // Busca o destinatário pelo CPF (Chave PIX)
    const receiver = await trx('users').where({ cpf: receiverCpf }).first();

    // Validações de negócio dentro da transação
    if (!sender) {
      throw new Error("Remetente não encontrado.");
    }

    if (!receiver) {
      throw new Error("Destinatário não encontrado com o CPF informado.");
    }

    if (sender.id === receiver.id) {
      throw new Error("Você não pode realizar um PIX para si mesmo.");
    }

    if (amount <= 0) {
      throw new Error("Valor do PIX deve ser maior que zero.");
    }

    if (Number(sender.balance) <= amount) {
      throw new Error("Saldo insuficiente para completar esta transação.");
    }

    // Ações de Débito e Crédito
    await trx('users').where({ id: senderId }).decrement('balance', amount);
    await trx('users').where({ id: receiver.id }).increment('balance', amount);

    // Registro da transação no extrato
    const [transaction] = await trx('transactions').insert({
      sender_id: senderId,
      receiver_id: receiver.id,
      amount,
      type: 'PIX'
    }).returning('*');

    return { transaction, sender, receiver };
  });

  // --- CÓDIGO DE NOTIFICAÇÃO ADICIONADO APÓS O SUCESSO DA TRANSAÇÃO ---

  // Notificar quem enviou
  await NotificationService.send(
    senderId, 
    'PIX_SENT', 
    `Você enviou um PIX de R$ ${amount} para o CPF ${receiverCpf}.`
  );

  // Notificar quem recebeu
  await NotificationService.send(
    result.receiver.id, 
    'PIX_RECEIVED', 
    `Você recebeu um PIX de R$ ${amount} de ${result.sender.name}.`
  );

  return {
    message: "PIX realizado com sucesso",
    transaction: result.transaction,
    ai_score: safetyReport.score
  };
};