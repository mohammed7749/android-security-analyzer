export enum Severity {
  CRITICAL = 'CRITICAL',
  HIGH = 'HIGH',
  MEDIUM = 'MEDIUM',
  LOW = 'LOW',
  INFO = 'INFO'
}

export interface Vulnerability {
  id: string;
  title: string;
  description: string;
  severity: Severity;
  file: string;
  line?: number;
  snippet?: string;
  recommendation: string;
  category: 'CRYPTO' | 'NETWORK' | 'MANIFEST' | 'STORAGE' | 'CODE';
}

export interface AppMetadata {
  packageName: string;
  versionCode: string;
  versionName: string;
  targetSdk: string;
  minSdk: string;
  fingerprint: string;
  size: string;
}

export interface AnalysisReport {
  metadata: AppMetadata;
  vulnerabilities: Vulnerability[];
  exportedComponents: {
    activities: number;
    services: number;
    receivers: number;
    providers: number;
  };
  permissions: string[];
}

export enum AnalysisStep {
  IDLE = 'IDLE',
  VALIDATING = 'VALIDATING',
  DECOMPILING = 'DECOMPILING',
  STATIC_ANALYSIS = 'STATIC_ANALYSIS',
  STRUCTURAL_ANALYSIS = 'STRUCTURAL_ANALYSIS',
  DYNAMIC_PREP = 'DYNAMIC_PREP',
  GENERATING_REPORT = 'GENERATING_REPORT',
  COMPLETED = 'COMPLETED'
}