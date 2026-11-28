import type { IFlagsmithExperiment } from '@flagsmith/flagsmith';

export type ReportFormVariant = 'A' | 'B';

export interface FlagsmithFeatureState {
  enabled: boolean;
  value: string | null;
  variant?: string;
  experiment?: IFlagsmithExperiment | null;
}

export interface FlagsmithInitResult {
  isLive: boolean;
  variant: ReportFormVariant;
  rawValue: string | null;
  remoteVariant: string | null;
  experiment: IFlagsmithExperiment | null;
  isDepartmentFilterEnabled: boolean;
}

export interface FlagsmithContextValue {
  isLoaded: boolean;
  isLiveConnected: boolean;
  environmentKey: string | null;
  reportFormVariant: ReportFormVariant;
  rawFeatureValue: string | null;
  remoteVariantName: string | null;
  experimentInfo: IFlagsmithExperiment | null;
  isDepartmentFilterEnabled: boolean;
  overrideVariant: (variant: ReportFormVariant | null) => void;
  activeVariantOverride: ReportFormVariant | null;
  recordExposure: (userId: string) => Promise<void>;
  recordConversion: (userId: string, reportId?: string) => Promise<void>;
}
