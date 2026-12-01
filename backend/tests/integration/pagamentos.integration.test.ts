import { randomBytes, randomUUID } from 'node:crypto';
import { Pool } from 'pg';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { InMemoryNotificationService } from '../../src/adapters/out/memoria/InMemoryNotificationService';
import { FakePaymentAdapter } from '../../src/adapters/out/payment/FakePaymentAdapter';
import { PostgresContratoRepository } from '../../src/adapters/out/persistence/PostgresContratoRepository';
import { PostgresPagamentoRepository } from '../../src/adapters/out/persistence/PostgresPagamentoRepository';
import { PostgresProjetoInicio } from '../../src/adapters/out/persistence/PostgresProjetoInicio';
import { PostgresProjetoRepository } from '../../src/adapters/out/persistence/PostgresProjetoRepository';
import { PostgresPropostaRepository } from '../../src/adapters/out/persistence/PostgresPropostaRepository';
import { PostgresUnidadeDeTrabalho } from '../../src/adapters/out/persistence/PostgresUnidadeDeTrabalho';
import { PostgresUsuarioRepository } from '../../src/adapters/out/persistence/PostgresUsuarioRepository';
import { aplicarMigrations } from '../../src/adapters/out/persistence/migrations/Migrador';
import { AceitarProposta } from '../../src/application/casos-de-uso/AceitarProposta';
import { LiberarPagamento } from '../../src/application/casos-de-uso/LiberarPagamento';
import { RealizarPagamento } from '../../src/application/casos-de-uso/RealizarPagamento';
import { PaymentGateway } from '../../src/application/ports/PaymentGateway';
import { ErroConflito } from '../../src/domain/erros';
import { Pagamento } from '../../src/domain/pagamento/Pagamento';
import { PerfilUsuario } from '../../src/domain/PerfilUsuario';
import { Projeto } from '../../src/domain/projeto/Projeto';
import { Proposta } from '../../src/domain/proposta/Proposta';

const URL_BANCO = process.env.TEST_DATABASE_URL;
if (!URL_BANCO) {
  throw new Error('Defina TEST_DATABASE_URL para rodar os testes de integração.');
}

// Cada execução usa um schema próprio e descartável, sem tocar nos dados do ambiente.
const SCHEMA = `teste_rf06_${randomBytes(6).toString('hex')}`;

describe('RF06 com PostgreSQL', () => {
  let controle: Pool;
  let pool: Pool;
  let uow: PostgresUnidadeDeTrabalho;
  let projetos: PostgresProjetoRepository;
  let propostas: PostgresPropostaRepository;
  let contratos: PostgresContratoRepository;
  let pagamentos: PostgresPagamentoRepository;
  let notificacoes: InMemoryNotificationService;
  let clienteId: string;
  let freelancerId: string;
  let contratoId: string;
  let projetoId: string;

  const realizar = (gateway: PaymentGateway = new FakePaymentAdapter()) =>
    new RealizarPagamento({ contratos, pagamentos, gateway, unidadeDeTrabalho: uow, gerarId: randomUUID });
  const liberar = (gateway: PaymentGateway = new FakePaymentAdapter()) =>
    new LiberarPagamento({ contratos, pagamentos, projetos, gateway, unidadeDeTrabalho: uow, notificacoes });
  const statusProjeto = async () =>
    (await pool.query<{ status: string }>('SELECT status FROM projetos WHERE id = $1', [projetoId])).rows[0].status;

  beforeAll(async () => {
    controle = new Pool({ connectionString: URL_BANCO });
    await controle.query(`CREATE SCHEMA ${SCHEMA}`);
    pool = new Pool({ connectionString: URL_BANCO, options: `-c search_path=${SCHEMA}` });
    await aplicarMigrations(pool);
    uow = new PostgresUnidadeDeTrabalho(pool);
    projetos = new PostgresProjetoRepository(uow.conexao);
    propostas = new PostgresPropostaRepository(uow.conexao);
    contratos = new PostgresContratoRepository(uow.conexao);
    pagamentos = new PostgresPagamentoRepository(uow.conexao);
  });

  beforeEach(async () => {
    await pool.query('TRUNCATE pagamentos, contratos, propostas, projetos, usuarios');
    notificacoes = new InMemoryNotificationService();
    const usuarios = new PostgresUsuarioRepository(pool);
    const senhaHash = 'hash';
    clienteId = (
      await usuarios.incluir({ nome: 'Ana', email: 'ana@exemplo.com', senhaHash, perfil: PerfilUsuario.CLIENTE })
    ).id;
    freelancerId = (
      await usuarios.incluir({ nome: 'Caio', email: 'caio@exemplo.com', senhaHash, perfil: PerfilUsuario.FREELANCER })
    ).id;

    const projeto = Projeto.criar({
      id: randomUUID(),
      clienteId,
      titulo: 'Landing page',
      descricao: 'Página de captura.',
      orcamento: 1500,
    });
    projetoId = projeto.id;
    await projetos.salvar(projeto);
    const proposta = Proposta.criar({
      id: randomUUID(),
      projetoId,
      freelancerId,
      valor: 1234.5,
      prazoDias: 10,
      mensagem: 'Olá',
    });
    await propostas.salvar(proposta);

    const aceitar = new AceitarProposta({
      propostas,
      projetos,
      projetoInicio: new PostgresProjetoInicio(uow.conexao),
      contratos,
      unidadeDeTrabalho: uow,
      notificacoes: new InMemoryNotificationService(),
      gerarId: randomUUID,
    });
    contratoId = (await aceitar.executar({ propostaId: proposta.id, usuarioId: clienteId })).id;
  });

  afterAll(async () => {
    await pool?.end();
    await controle.query(`DROP SCHEMA IF EXISTS ${SCHEMA} CASCADE`);
    await controle.end();
  });

  it('retém o valor da proposta aceita e lê o pagamento de volta do banco', async () => {
    const pagamento = await realizar().executar(contratoId, clienteId);

    const salvo = await pagamentos.buscarPorContrato(contratoId);
    expect(salvo?.paraDados()).toEqual(pagamento.paraDados());
    expect(salvo).toMatchObject({ status: 'RETIDO', valor: 1234.5 });
    expect(salvo?.transacaoId).toMatch(/^sim-/);
  });

  it('libera o pagamento e conclui contrato e projeto na mesma transação', async () => {
    await realizar().executar(contratoId, clienteId);
    await liberar().executar(contratoId, clienteId);

    expect((await pagamentos.buscarPorContrato(contratoId))?.status).toBe('LIBERADO');
    expect((await contratos.buscarPorId(contratoId))?.status).toBe('CONCLUIDO');
    expect(await statusProjeto()).toBe('CONCLUIDO');
    expect(notificacoes.enviadas).toEqual([
      expect.objectContaining({ tipo: 'PAGAMENTO_LIBERADO', destinatarioId: freelancerId }),
    ]);
  });

  it('desfaz todas as gravações se o repasse falhar', async () => {
    await realizar().executar(contratoId, clienteId);
    const gatewayFalho: PaymentGateway = {
      cobrar: async () => 'sim-x',
      liberar: async () => {
        throw new Error('gateway indisponível');
      },
    };

    await expect(liberar(gatewayFalho).executar(contratoId, clienteId)).rejects.toThrow('gateway indisponível');
    expect((await pagamentos.buscarPorContrato(contratoId))?.status).toBe('RETIDO');
    expect((await contratos.buscarPorId(contratoId))?.status).toBe('ATIVO');
    expect(await statusProjeto()).toBe('EM_ANDAMENTO');
    expect(notificacoes.enviadas).toHaveLength(0);
  });

  it('não grava pagamento quando a cobrança falha', async () => {
    const gatewayFalho: PaymentGateway = {
      cobrar: async () => {
        throw new Error('cobrança recusada');
      },
      liberar: async () => {},
    };

    await expect(realizar(gatewayFalho).executar(contratoId, clienteId)).rejects.toThrow('cobrança recusada');
    expect(await pagamentos.buscarPorContrato(contratoId)).toBeNull();
  });

  it('recusa um segundo pagamento para o mesmo contrato', async () => {
    await realizar().executar(contratoId, clienteId);
    await expect(realizar().executar(contratoId, clienteId)).rejects.toThrow(ErroConflito);

    const outro = Pagamento.criar({ id: randomUUID(), contratoId, valor: 10 });
    await expect(pagamentos.salvar(outro)).rejects.toThrow(ErroConflito);
  });
});
