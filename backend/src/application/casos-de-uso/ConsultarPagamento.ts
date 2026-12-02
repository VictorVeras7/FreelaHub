import { ErroNaoEncontrado, ErroSemPermissao } from '../../domain/erros';
import { Pagamento } from '../../domain/pagamento/Pagamento';
import { ContratoRepository } from '../ports/ContratoRepository';
import { PagamentoRepository } from '../ports/PagamentoRepository';
import { Solicitante } from '../Solicitante';
import { podeConsultar } from './ConsultarContratos';

/** Consulta o pagamento: participantes do contrato e o Administrador (somente leitura). */
export class ConsultarPagamento {
  constructor(
    private readonly contratos: ContratoRepository,
    private readonly pagamentos: PagamentoRepository,
  ) {}

  async executar(contratoId: string, solicitante: Solicitante): Promise<Pagamento> {
    const contrato = await this.contratos.buscarPorId(contratoId);
    if (!contrato) throw new ErroNaoEncontrado('Contrato não encontrado.');
    if (!podeConsultar(contrato, solicitante)) {
      throw new ErroSemPermissao('Você não participa deste contrato.');
    }
    const pagamento = await this.pagamentos.buscarPorContrato(contratoId);
    if (!pagamento) throw new ErroNaoEncontrado('Pagamento não encontrado.');
    return pagamento;
  }
}
