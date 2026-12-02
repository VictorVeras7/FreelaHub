import { ErroNaoEncontrado, ErroSemPermissao } from '../../domain/erros';
import { PerfilUsuario } from '../../domain/PerfilUsuario';
import { ContratoDetalhado, ContratoRepository } from '../ports/ContratoRepository';
import { Solicitante } from '../Solicitante';

/**
 * Lista e detalha contratos. Cliente e freelancer veem os contratos de que participam;
 * o Administrador consulta todos, somente para leitura (base da moderação do RF10).
 */
export class ConsultarContratos {
  constructor(private readonly contratos: ContratoRepository) {}

  listar(solicitante: Solicitante): Promise<ContratoDetalhado[]> {
    if (solicitante.perfil === PerfilUsuario.ADMINISTRADOR) return this.contratos.listarTodos();
    return this.contratos.listarPorUsuario(solicitante.id);
  }

  async buscar(contratoId: string, solicitante: Solicitante): Promise<ContratoDetalhado> {
    const contrato = await this.contratos.buscarPorId(contratoId);
    if (!contrato) throw new ErroNaoEncontrado('Contrato não encontrado.');
    if (!podeConsultar(contrato, solicitante)) {
      throw new ErroSemPermissao('Você não participa deste contrato.');
    }
    return contrato;
  }
}

/** Participantes do contrato e o Administrador podem consultá-lo. */
export function podeConsultar(contrato: ContratoDetalhado, solicitante: Solicitante): boolean {
  return (
    solicitante.perfil === PerfilUsuario.ADMINISTRADOR ||
    contrato.clienteId === solicitante.id ||
    contrato.freelancerId === solicitante.id
  );
}
