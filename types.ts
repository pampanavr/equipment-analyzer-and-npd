
export interface SafetyStandard {
  name: string;
  description: string;
}

export interface GroundingSource {
  web: {
    uri: string;
    title: string;
  };
}

export interface ReportData {
  description: {
    overview: string;
    purpose: string;
    workingPrinciple: string;
    specifications: string;
  };
  cadDiagram: {
    svg: string;
    exportNotes: string;
  };
  keyComponents: Array<{
    name: string;
    function: string;
    specs: string;
    failureModes: string;
    maintenance: string;
    improvements: string;
  }>;
  billOfQuantities: Array<{
    srNo: number;
    name: string;
    specification: string;
    quantity: number;
    unitCost: number;
    totalCost: number;
  }>;
  abbreviations: Array<{
    term: string;
    definition: string;
  }>;
  maintenanceGuide: {
    schedule: string;
    troubleshooting: Array<{
      problem: string;
      cause: string;
      remedy: string;
    }>;
    improvements: string;
  };
  safetyStandards: SafetyStandard[];
}

export interface ReportInput {
  text?: string;
  image?: {
    mimeType: string;
    data: string; // base64 encoded data without the data URI prefix
  };
  depth?: 'Basic' | 'Detailed' | 'Expert';
  language?: string;
}