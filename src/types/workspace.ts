export type WorkspaceTabId =
  | 'overview'
  | 'data'
  | 'univariate'
  | 'bivariate'
  | 'multivariate'
  | 'source'
  | 'alerts-reports';

export type SemanticType = 'Category' | 'ID' | 'Date' | 'Quantity' | 'Other';

export type Severity = 'serious' | 'moderate' | 'minor';

export type AlertStatus = 'active' | 'triggered' | 'paused' | 'needs_attention';

export interface KpiMetric {
  id: string;
  label: string;
  value: string;
  comparison?: string;
  trendDirection: 'up' | 'down' | 'neutral';
  positiveIsGood?: boolean;
  note?: string;
  tooltip: string;
  sparkline: number[];
}

export interface DataQualityIssue {
  id: string;
  title: string;
  severity: Severity;
  count: number; // number of issues / affected columns contributing to total 21
  affectedColumns: string[];
  whatIsIt: string;
  whyItMatters: string;
  exampleValues: string[];
  recommendedAction: string;
}

export interface DatasetColumn {
  name: string;
  businessName: string;
  description: string;
  semanticType: SemanticType;
  dataType: string;
  completeness: number; // 0 - 100
  missingCount: number;
  distinctValues: number;
  distribution: { label: string; pct: number }[];
  sampleValues: string[];
  status: 'healthy' | 'warning' | 'critical' | 'protected';
  issueIds: string[];
  nullMeaning?: string;
  protected?: boolean;
}

export interface KeyFinding {
  id: string;
  number: string;
  title: string;
  summary: string;
  metricBadge: string;
  evidenceTitle: string;
  evidenceDetails: string;
  suggestedQuestion: string;
  miniBars?: { label: string; value: number; display: string }[];
}

export interface CalculationRow {
  metric: string;
  formula: string;
  sourceColumns: string[];
  lastCalculated: string;
  status: 'Verified' | 'Calculated';
}

export interface AlertRule {
  id: string;
  name: string;
  metricId: string;
  metricLabel: string;
  condition: 'gt' | 'lt' | 'eq' | 'pct_change';
  conditionLabel: string;
  threshold: number;
  currentValue: number | null;
  status: AlertStatus;
  frequency: 'Once' | 'Daily' | 'Weekly';
  destination: string;
  lastTriggered: string;
  errorReason?: string;
}

export interface ScheduledReport {
  id: string;
  name: string;
  content: 'Full report' | 'Overview and findings' | 'Data quality summary' | 'Column details';
  format: 'PDF' | 'Excel';
  frequency: 'Daily' | 'Weekly' | 'Monthly';
  nextDelivery: string;
  recipients: string;
  status: 'Active' | 'Paused';
}

export interface SupportingDocument {
  id: string;
  name: string;
  fileType: string;
  uploadDate: string;
  status: 'Indexed' | 'Processing';
}

export interface SourceHistoryEntry {
  id: string;
  timestamp: string;
  action: string;
  user: string;
  status: 'Completed' | 'Updated';
}

export interface TrendPoint {
  label: string;
  reservations: number;
  totalRateM: number;
}

export interface CategoryRateItem {
  code: string;
  label: string;
  totalRate: number;
  sharePct: number;
  reservations: number;
}
