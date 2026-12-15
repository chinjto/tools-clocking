export interface MonthlyReport {
  actualMinutes: number;
  scheduledMinutes: number;
  projectedMinutes: number;
  contractualMinutes: number;
  actual?: number;
  scheduled?: number;
  projected?: number;
  contractual?: number;
  contributions: Record<string, number>;
  warnings: MonthlyReportingWarning[];
}

export interface MonthlyReportingWarning {
  type: 'overlap' | 'gap';
  message: string;
  dates?: string[];
}
