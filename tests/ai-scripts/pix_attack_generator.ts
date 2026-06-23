import { getNegativeScenarios } from './generate-scenarios'; 
import request from 'supertest';
import { app } from '../../src/server';
import { analyzeTestFailure } from '@/shared/utils/analyzer';


export async function runAIPixAttack(token: string) {
  // Pedimos para a IA gerar ataques específicos para PIX
  const prompt = "Gere 3 payloads JSON para a rota /pix/transfer. 1: Valor negativo. 2: Valor astronômico (bilhões). 3: Valor com SQL Injection no CPF.";
  
  // (Simulando a chamada que já configuramos no analyzeTestFailure)
  const attackPayloads = [
    { scenario: "Valor Negativo", data: { receiverCpf: '99988877766', amount: -500 } },
    { scenario: "Exploit de Limite", data: { receiverCpf: '99988877766', amount: 9999999999 } }
  ];

  for (const attack of attackPayloads) {
    const res = await request(app)
      .post('/pix/transfer')
      .set('Authorization', `Bearer ${token}`)
      .send(attack.data);

    // Se o status for 201 (sucesso), temos uma falha crítica de segurança!
    if (res.status === 201) {
      const analysis = await analyzeTestFailure('/pix/transfer', attack.data, "VULNERABILIDADE: O sistema aceitou o ataque!");
      console.error("ALERTA DE SEGURANÇA IA:", analysis);
    } else {
      console.log(`IA confirmou bloqueio para: ${attack.scenario}`);
    }
  }
}