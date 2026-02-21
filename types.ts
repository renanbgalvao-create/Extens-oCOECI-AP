
export enum ActivityCategory {
  PROJETOS = 'Projetos de Extensão',
  CURSOS = 'Cursos de Extensão',
  ACOES = 'Ações/Eventos de Extensão',
  EMPRESA_JR = 'Atividades extensionistas via Empresa Júnior',
  ESTAGIO = 'Atividades extensionistas via Estágio Não Obrigatório',
  OUTROS = 'Outros'
}

export interface Activity {
  id: string;
  title: string;
  category: ActivityCategory;
  hours: number;
  date: string;
  description: string;
  file?: string; // base64
  fileName?: string;
}

export interface StudentInfo {
  name: string;
  registration: string;
  period: string;
  email: string;
}

export interface SubmissionFeedback {
  valid: boolean;
  score: number;
  suggestions: string;
}
