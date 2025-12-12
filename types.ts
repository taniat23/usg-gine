
export interface Dimensions {
  length: string;
  height: string;
  width: string;
  volume: string;
}

export interface OvaryData {
  visible: boolean;
  dimensions: Dimensions;
  appearance: string; // e.g., "Normal", "Polycystic", "Cystic Mass"
  notes: string;
}

export interface UterusData {
  position: string; // e.g., "Anteverted", "Retroverted"
  dimensions: Dimensions;
  myometrium: string; // e.g., "Homogeneous", "Heterogeneous", "Fibroids"
  endometriumThickness: string;
  endometriumAppearance: string; // e.g., "Proliferative", "Secretory", "Atrophic"
}

export interface ReportData {
  // Clinic Info
  logo: string | null;

  patientName: string;
  patientId: string;
  patientAge: string;
  date: string;
  referringDoctor: string;
  indication: string; // Why the scan is being done
  lastPeriod: string;
  
  uterus: UterusData;
  rightOvary: OvaryData;
  leftOvary: OvaryData;
  
  // Posterior Compartment / Specifics
  douglasPouch: string; // Free fluid?
  vaginalFornix: string; // Fondos de saco vaginales
  torusUterinus: string; // Ligamentos uterosacros
  bladder: string;
  
  images: string[]; // Base64 strings of uploaded images
  conclusion: string;
}

export const getInitialData = (): ReportData => ({
  logo: null,
  patientName: '',
  patientId: '',
  patientAge: '',
  date: new Date().toISOString().split('T')[0],
  referringDoctor: '',
  indication: '',
  lastPeriod: '',
  
  uterus: {
    position: 'Anteversoflexión (AVF)',
    dimensions: { length: '', height: '', width: '', volume: '0.0' },
    myometrium: 'Homogéneo',
    endometriumThickness: '',
    endometriumAppearance: 'Trilaminar',
  },
  
  rightOvary: {
    visible: true,
    dimensions: { length: '', height: '', width: '', volume: '0.0' },
    appearance: 'Aspecto normal, folículos presentes',
    notes: '',
  },
  
  leftOvary: {
    visible: true,
    dimensions: { length: '', height: '', width: '', volume: '0.0' },
    appearance: 'Aspecto normal, folículos presentes',
    notes: '',
  },
  
  douglasPouch: 'Sin líquido libre',
  vaginalFornix: 'Libres, sin nódulos visibles',
  torusUterinus: 'Normal, no doloroso a la presión',
  bladder: 'Paredes delgadas, contenido anecoico',
  
  images: [],
  conclusion: '',
});
