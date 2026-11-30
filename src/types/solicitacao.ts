// contrato proposto ao backend (entidade SolicitacaoEspecie)
export type TipoSolicitacao = 'ANIMAL' | 'PLANTA';
export type StatusSolicitacao = 'PENDENTE' | 'ATENDIDA' | 'RECUSADA';

export type SolicitacaoEspecie = {
  idSolicitacao: number;
  tipo: TipoSolicitacao;
  nomePopular: string;
  nomeCientifico: string | null;
  observacao: string | null;
  status: StatusSolicitacao;
  dataSolicitacao: string;
  nomeUsuario: string;
};

export type NovaSolicitacao = {
  tipo: TipoSolicitacao;
  nomePopular: string;
  nomeCientifico: string | null;
  observacao: string | null;
};
