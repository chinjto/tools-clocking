import {WorkWeek} from './work-week';
import {MonthlyMode} from './reporting-configuration';
import {ReportingPeriod} from '../../shared/utils/reporting-period.utils';

export interface MonthlyWeekReport {
  week: WorkWeek;
  weekStart: string;
  effectiveStart: string;
  effectiveEnd: string;
  partial: boolean;
  actualMinutes: number;
  scheduledMinutes: number;
  projectedMinutes: number;
  contractualMinutes: number;
}

export interface MonthlyReport {
  period: ReportingPeriod;
  mode: MonthlyMode;
  actualMinutes: number;
  scheduledMinutes: number;
  projectedMinutes: number;
  contractualMinutes: number;
  weeks: MonthlyWeekReport[];
  warnings: MonthlyReportingWarning[];
}

export interface MonthlyReportingWarning {
  type: 'overlap' | 'gap';
  message: string;
  before: ReportingPeriod;
  after: ReportingPeriod;
}
