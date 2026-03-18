export interface AuthUser {
  uid?: string;
  name: string;
  email: string;
  role: 'inspector' | 'admin';
  title?: string;
  signature?: LogoData | null;
  reportConfig?: ReportConfig;
}

export interface LogoData {
  url: string;
  width: number;
  height: number;
}

export interface ReportConfig {
  governmentName: string;
  departmentName: string;
  signatureEntity: string;
  signatureLabel: string;
  // Estilos visuales del Word
  primaryColor: string;
  accentColor: string;
  fontFamily: string;
  // Logotipos personalizados con metadata
  logoLeft?: LogoData | null;
  logoRight?: LogoData | null;
}

export interface ASFLMember {
  name: string;
  role: string;
  cedula?: string;
  email?: string;
  telefono?: string;
}

export interface ASFLDocument {
  name: string;
  type: string;
  url: string;
  uploadDate: string;
}

export interface ASFL {
  rnc: string;
  name: string;
  siglas?: string;
  rnh?: string;
  organoSectorial?: string;
  clasificacion?: string;
  email: string;
  phone: string;
  location: string;
  municipio?: string;
  address: string;
  status?: 'Activa' | 'Inactiva';
  tipoResidencial?: 'Residencial' | 'No Residencial';
  socialLinks?: {
    web?: string;
    instagram?: string;
    x?: string;
    facebook?: string;
    youtube?: string;
  };
  contactoPrincipal?: {
    nombre: string;
    telefono: string;
    email: string;
    cargo: string;
  };
  comentarioGeneral?: string;
  mision?: string;
  vision?: string;
  valores?: string;
  quienesSomos?: string;
  members?: ASFLMember[];
  documents?: ASFLDocument[];
}

export type CriterionResponseValue = 'Cumple' | 'No cumple' | 'No aplica';

export type InspectionResponses = Record<string, CriterionResponseValue | null>;

export interface InspectionImage {
  url: string;
  description: string;
  width?: number;
  height?: number;
}

export interface DetailedMember {
  name: string;
  cedula: string;
  phone: string;
  role: string;
  isPep: boolean;
  isPublicServant: boolean;
  isPresent: boolean;
}

export interface ProgramExecution {
  activity: string;
  population: string;
  description: string;
  verificationSources: string;
}

export interface OtherFactors {
  boardMemberPublicServant: { response: string; details: string };
  memberCoincidenceOtherAsfl: { response: string; details: string };
  boardMemberRemuneration: { response: string; details: string };
}

export interface Criterion {
    id: string;
    text: string;
    dimension?: string;
    description?: string;
    verification?: string;
    notes?: string;
    category?: 'Micro' | 'Pequeña' | 'Mediana' | 'Grande';
    nonScoring?: boolean;
}
  
export interface Standard {
    id: string;
    name: string;
    weight: number;
    criteria: Criterion[];
}

export interface ScoreDetails {
  scores: {
    [standardId: string]: {
      score: number;
      weightedScore: number;
      earnedPoints: number;
      evaluatedCount: number;
    };
  };
  total: number;
  grade: 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | null;
  level: string | null;
}

export type InspectionFormData = {
  asflName: string;
  rnc?: string;
  siglas?: string;
  rnh?: string;
  organoSectorial?: string;
  email?: string;
  phone?: string;
  mision?: string;
  vision?: string;
  valores?: string;
  quienesSomos?: string;
  socialLinks?: { 
    web?: string; 
    instagram?: string;
    facebook?: string;
    youtube?: string;
  };
  visitDate: string;
  type: 'Rutina' | 'Seguimiento' | 'Especial';
  categorization: 'Micro' | 'Pequeña' | 'Mediana' | 'Grande';
  responses: InspectionResponses;
  comments: Record<string, string>;
  images: InspectionImage[];
  recommendations: string;
  membersInfo: DetailedMember[];
  collaboratorsInfo: DetailedMember[];
  programsExecution: ProgramExecution[];
  otherFactors: OtherFactors;
  inspectorEmail?: string;
  inspectorName?: string;
  inspectorTitle?: string;
};

export type StoredInspection = InspectionFormData & {
  id: string;
  score: number | null;
  grade: 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | null;
  status: 'Completada' | 'Borrador';
  modifiedBy?: string | null;
};
