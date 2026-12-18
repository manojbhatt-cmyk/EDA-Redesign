import type { SemanticType } from '../types/workspace';

export type UnivariateGroup = 'Numbers' | 'Categories' | 'Dates' | 'Identifiers' | 'Other';

export interface UnivariateStatCard {
  label: string;
  value: string;
  subtext?: string;
}

export interface HistogramBin {
  label: string;
  count: number;
  logCount: number;
  cumulativePct: number;
  isOutlier?: boolean;
}

export interface BoxPlotStats {
  min: number;
  q1: number;
  median: number;
  q3: number;
  max: number;
  unit: string;
  outliersCount: number;
}

export interface UnivariateRecommendation {
  id: string;
  badge: string;
  title: string;
  description: string;
  primaryAction: string;
  secondaryAction: string;
  codeSnippet?: string;
}

export interface UnivariateColumnProfile {
  name: string;
  businessName: string;
  group: UnivariateGroup;
  semanticType: SemanticType;
  observation: string;
  flagged: boolean;
  stats: UnivariateStatCard[];
  bins: HistogramBin[];
  boxPlot?: BoxPlotStats;
  agentReadout: string;
  details: { label: string; value: string }[];
  recommendations: UnivariateRecommendation[];
}

export const UNIVARIATE_COLUMNS: UnivariateColumnProfile[] = [
  {
    name: 'Total_Res_Rate',
    businessName: 'Total reservation rate',
    group: 'Numbers',
    semanticType: 'Quantity',
    observation: 'Right-skewed · 137.4K missing',
    flagged: true,
    stats: [
      { label: 'Mean', value: '₹36,315', subtext: 'Priced rows' },
      { label: 'Median', value: '₹24,500', subtext: 'Middle value' },
      { label: 'Skew', value: '2.4', subtext: 'Right-skewed' },
      { label: 'Missing', value: '29.1%', subtext: '137,400 rows' },
      { label: 'Outliers', value: '1.9%', subtext: '8,960 rows' },
      { label: 'Unique', value: '48,210', subtext: 'Distinct values' },
    ],
    bins: [
      { label: '0–10K', count: 52400, logCount: 4.72, cumulativePct: 16 },
      { label: '10–20K', count: 88200, logCount: 4.95, cumulativePct: 42 },
      { label: '20–30K', count: 74100, logCount: 4.87, cumulativePct: 64 },
      { label: '30–50K', count: 65300, logCount: 4.81, cumulativePct: 84 },
      { label: '50–80K', count: 36800, logCount: 4.57, cumulativePct: 95 },
      { label: '80–150K', count: 12900, logCount: 4.11, cumulativePct: 98.7, isOutlier: true },
      { label: '150K+', count: 4620, logCount: 3.66, cumulativePct: 100, isOutlier: true },
    ],
    boxPlot: {
      min: 0,
      q1: 14200,
      median: 24500,
      q3: 46800,
      max: 95000,
      unit: '₹',
      outliersCount: 8960,
    },
    agentReadout:
      'Rates run long to the right: the mean (₹36,315) sits 48% above the median (₹24,500), so the median is the fairer summary. 137.4K rows have no recorded rate, mostly cancelled or complimentary stays.',
    details: [
      { label: 'Shape', value: 'Right-skewed (2.4)' },
      { label: 'Outliers (IQR)', value: '8,960 rows' },
      { label: 'Missing / NULL', value: '137,400 rows' },
      { label: 'Settings used', value: 'IQR 1.5x · Non-null rows' },
    ],
    recommendations: [
      {
        id: 'rec-log-rate',
        badge: 'RECOMMENDATION 1',
        title: 'Log-transform for modelling',
        description: 'Skew is 2.4; regression and clustering models fit better on the log1p scale.',
        primaryAction: 'Apply',
        secondaryAction: 'View code',
        codeSnippet: 'df["Total_Res_Rate_log"] = np.log1p(df["Total_Res_Rate"].clip(lower=0))',
      },
      {
        id: 'rec-null-rate',
        badge: 'RECOMMENDATION 2',
        title: 'Separate complimentary / unpriced rows',
        description: '137.4K unpriced rows distort mean revenue calculations when included.',
        primaryAction: 'Apply',
        secondaryAction: 'Show rows',
      },
      {
        id: 'rec-biv-rate',
        badge: 'DIG DEEPER',
        title: 'Outliers within each Rate_Typ_Grp_Cd',
        description: 'A luxury suite or package above ₹80,000 may be normal for INT/BAR.',
        primaryAction: 'Run',
        secondaryAction: 'Compare in Bivariate',
      },
    ],
  },
  {
    name: 'Nights_Qty',
    businessName: 'Nights stayed',
    group: 'Numbers',
    semanticType: 'Quantity',
    observation: 'Right-skewed · max 124 nights',
    flagged: true,
    stats: [
      { label: 'Mean', value: '1.94', subtext: 'nights' },
      { label: 'Median', value: '1.0', subtext: 'nights' },
      { label: 'Skew', value: '3.1', subtext: 'Long stay tail' },
      { label: 'Missing', value: '0.0%', subtext: '0 rows' },
      { label: 'Outliers', value: '0.3%', subtext: '1,415 rows' },
      { label: 'Unique', value: '48', subtext: 'Distinct lengths' },
    ],
    bins: [
      { label: '1 night', count: 207556, logCount: 5.32, cumulativePct: 44 },
      { label: '2 nights', count: 94345, logCount: 4.97, cumulativePct: 64 },
      { label: '3 nights', count: 75475, logCount: 4.88, cumulativePct: 80 },
      { label: '4–5 nights', count: 56607, logCount: 4.75, cumulativePct: 92 },
      { label: '6–10 nights', count: 28303, logCount: 4.45, cumulativePct: 98 },
      { label: '11–30 nights', count: 8019, logCount: 3.9, cumulativePct: 99.7, isOutlier: true },
      { label: '31+ nights', count: 1415, logCount: 3.15, cumulativePct: 100, isOutlier: true },
    ],
    boxPlot: {
      min: 1,
      q1: 1,
      median: 1,
      q3: 3,
      max: 6,
      unit: ' nights',
      outliersCount: 1415,
    },
    agentReadout:
      '64% of all reservations are 1–2 night stays (median 1 night). A small long-stay tail (above 10 nights, max 124) pulls the mean up to 1.94 nights and explains 57% of total rate variation.',
    details: [
      { label: 'Shape', value: 'Right-skewed (3.1)' },
      { label: 'Outliers (IQR)', value: '1,415 rows (>10 nights)' },
      { label: 'Zeros', value: '0' },
      { label: 'Settings used', value: 'IQR 1.5x · All 471,720 rows' },
    ],
    recommendations: [
      {
        id: 'rec-cap-nights',
        badge: 'RECOMMENDATION 1',
        title: 'Group stays into 1–2, 3–5, and 6+ nights',
        description: 'Bucketing long-stay outliers stabilizes stay-length comparisons.',
        primaryAction: 'Apply',
        secondaryAction: 'View code',
        codeSnippet: 'pd.cut(df["Nights_Qty"], bins=[0, 2, 5, 200], labels=["1-2", "3-5", "6+"])',
      },
      {
        id: 'rec-biv-nights',
        badge: 'DIG DEEPER',
        title: 'Inspect Nights_Qty vs Total_Res_Rate',
        description: 'Nights stayed is the #1 driver (57%) of total reservation rate.',
        primaryAction: 'Run',
        secondaryAction: 'Compare in Bivariate',
      },
    ],
  },
  {
    name: 'Lead_Time_Days',
    businessName: 'Booking lead time (days)',
    group: 'Numbers',
    semanticType: 'Other',
    observation: 'Stored as text · 0.6% missing',
    flagged: true,
    stats: [
      { label: 'Mean', value: '18.4', subtext: 'days' },
      { label: 'Median', value: '9.0', subtext: 'days' },
      { label: 'Skew', value: '1.8', subtext: 'Right-skewed' },
      { label: 'Missing', value: '0.6%', subtext: '2,830 rows' },
      { label: 'Outliers', value: '2.1%', subtext: '9,840 rows' },
      { label: 'Unique', value: '195', subtext: 'Distinct days' },
    ],
    bins: [
      { label: '0–3 days', count: 146233, logCount: 5.16, cumulativePct: 31 },
      { label: '4–7 days', count: 80192, logCount: 4.9, cumulativePct: 48 },
      { label: '8–14 days', count: 84909, logCount: 4.93, cumulativePct: 66 },
      { label: '15–30 days', count: 70758, logCount: 4.85, cumulativePct: 81 },
      { label: '31–60 days', count: 51889, logCount: 4.71, cumulativePct: 92 },
      { label: '61–120 days', count: 25040, logCount: 4.4, cumulativePct: 97.3, isOutlier: true },
      { label: '121+ days', count: 9869, logCount: 3.99, cumulativePct: 100, isOutlier: true },
    ],
    boxPlot: {
      min: 0,
      q1: 3,
      median: 9,
      q3: 24,
      max: 55,
      unit: 'd',
      outliersCount: 9840,
    },
    agentReadout:
      'Nearly half of all bookings (48%) are made within 7 days of arrival. Currently stored as numeric text strings in the source CSV.',
    details: [
      { label: 'Shape', value: 'Right-skewed (1.8)' },
      { label: 'Outliers (IQR)', value: '9,840 rows (>55d)' },
      { label: 'Zeros (Same-day)', value: '42,100 rows' },
      { label: 'Settings used', value: 'Parsed as integer · 468,890 rows' },
    ],
    recommendations: [
      {
        id: 'rec-cast-lead',
        badge: 'RECOMMENDATION 1',
        title: 'Convert Lead_Time_Days from text to integer',
        description: 'Numeric casting enables direct sorting, mean, and cancellation correlation.',
        primaryAction: 'Apply',
        secondaryAction: 'View code',
        codeSnippet: 'df["Lead_Time_Days"] = pd.to_numeric(df["Lead_Time_Days"], errors="coerce")',
      },
    ],
  },
  {
    name: 'Room_Qty',
    businessName: 'Rooms booked',
    group: 'Numbers',
    semanticType: 'Quantity',
    observation: 'Looks clean',
    flagged: false,
    stats: [
      { label: 'Mean', value: '1.002', subtext: 'rooms' },
      { label: 'Median', value: '1.0', subtext: 'rooms' },
      { label: 'Skew', value: '4.2', subtext: '88% single-room' },
      { label: 'Missing', value: '0.0%', subtext: '0 rows' },
      { label: 'Outliers', value: '1.1%', subtext: '5,188 rows' },
      { label: 'Unique', value: '16', subtext: 'Distinct counts' },
    ],
    bins: [
      { label: '1 room', count: 415114, logCount: 5.62, cumulativePct: 88 },
      { label: '2 rooms', count: 42455, logCount: 4.63, cumulativePct: 97 },
      { label: '3 rooms', count: 8963, logCount: 3.95, cumulativePct: 98.9 },
      { label: '4+ rooms', count: 5188, logCount: 3.71, cumulativePct: 100, isOutlier: true },
    ],
    boxPlot: {
      min: 1,
      q1: 1,
      median: 1,
      q3: 1,
      max: 2,
      unit: ' rm',
      outliersCount: 5188,
    },
    agentReadout:
      '88% of reservations are for a single room (472,781 total rooms across 471,720 bookings). Multi-room bookings (4+) represent group or wedding blocks.',
    details: [
      { label: 'Shape', value: 'Concentrated at 1' },
      { label: 'Outliers', value: '5,188 group bookings' },
      { label: 'Zeros', value: '0' },
      { label: 'Settings used', value: 'All 471,720 rows' },
    ],
    recommendations: [
      {
        id: 'rec-room-flag',
        badge: 'DIG DEEPER',
        title: 'Flag multi-room bookings (>= 3 rooms)',
        description: 'Group blocks behave differently on cancellation rate and lead time.',
        primaryAction: 'Run',
        secondaryAction: 'Compare in Bivariate',
      },
    ],
  },
  {
    name: 'Rate_Typ_Grp_Cd',
    businessName: 'Rate type group code',
    group: 'Categories',
    semanticType: 'Category',
    observation: 'NULL means missing · 5.8% empty',
    flagged: true,
    stats: [
      { label: 'Top Value', value: 'INT', subtext: '33.0% share' },
      { label: '2nd Value', value: 'BAR', subtext: '22.0% share' },
      { label: 'Categories', value: '8', subtext: 'Distinct codes' },
      { label: 'Missing', value: '5.8%', subtext: '27,360 rows' },
      { label: 'Rare (<5%)', value: '3 codes', subtext: 'PKG, GRP, RAC' },
      { label: 'Top 3 Share', value: '75.0%', subtext: 'INT + BAR + PRO' },
    ],
    bins: [
      { label: 'INT', count: 155668, logCount: 5.19, cumulativePct: 33 },
      { label: 'BAR', count: 103778, logCount: 5.02, cumulativePct: 55 },
      { label: 'PRO', count: 94344, logCount: 4.97, cumulativePct: 75 },
      { label: 'COR', count: 47172, logCount: 4.67, cumulativePct: 85 },
      { label: 'COM', count: 28303, logCount: 4.45, cumulativePct: 91 },
      { label: 'PKG', count: 18869, logCount: 4.28, cumulativePct: 95 },
      { label: 'GRP', count: 14152, logCount: 4.15, cumulativePct: 98 },
      { label: 'RAC', count: 9434, logCount: 3.97, cumulativePct: 100 },
    ],
    agentReadout:
      'Three rate groups (INT 33%, BAR 22%, PRO 20%) represent 75% of all bookings and ₹1.32B in reservation value. 27,360 rows are NULL.',
    details: [
      { label: 'Distribution', value: 'Top-heavy (3 codes = 75%)' },
      { label: 'Missing / NULL', value: '27,360 rows (5.8%)' },
      { label: 'Overlap', value: 'Closely mirrors Sec_Src_Cd' },
      { label: 'Settings used', value: 'All 471,720 rows' },
    ],
    recommendations: [
      {
        id: 'rec-rate-biv',
        badge: 'DIG DEEPER',
        title: 'Compare Rate_Typ_Grp_Cd against Total_Res_Rate',
        description: 'INT and BAR command significantly higher rates than COM or PRO.',
        primaryAction: 'Run',
        secondaryAction: 'Compare in Bivariate',
      },
    ],
  },
  {
    name: 'Chain_NM',
    businessName: 'Hotel chain name',
    group: 'Categories',
    semanticType: 'Category',
    observation: 'Looks clean · 100% filled',
    flagged: false,
    stats: [
      { label: 'Top Value', value: 'Taj Hotels', subtext: '46.0% share' },
      { label: '2nd Value', value: 'Vivanta', subtext: '24.0% share' },
      { label: 'Categories', value: '5', subtext: 'Hotel brands' },
      { label: 'Missing', value: '0.0%', subtext: '0 rows' },
      { label: 'Rare (<5%)', value: '0', subtext: 'All well-represented' },
      { label: 'Completeness', value: '100%', subtext: 'All 471.7K rows' },
    ],
    bins: [
      { label: 'Taj Hotels', count: 216991, logCount: 5.34, cumulativePct: 46 },
      { label: 'Vivanta', count: 113213, logCount: 5.05, cumulativePct: 70 },
      { label: 'SeleQtions', count: 75475, logCount: 4.88, cumulativePct: 86 },
      { label: 'Ginger', count: 66041, logCount: 4.82, cumulativePct: 100 },
    ],
    agentReadout:
      'Taj Hotels accounts for 46% of bookings, followed by Vivanta (24%), SeleQtions (16%), and Ginger (14%). Zero missing values.',
    details: [
      { label: 'Distribution', value: 'Balanced across 4 main brands' },
      { label: 'Missing', value: '0 rows' },
      { label: 'Settings used', value: 'All 471,720 rows' },
    ],
    recommendations: [
      {
        id: 'rec-chain-status',
        badge: 'DIG DEEPER',
        title: 'Compare cancellation rates across chains',
        description: 'Check whether budget vs luxury chains differ in cancellation share.',
        primaryAction: 'Run',
        secondaryAction: 'Compare in Bivariate',
      },
    ],
  },
  {
    name: 'Channel_Cd',
    businessName: 'Booking channel code',
    group: 'Categories',
    semanticType: 'Category',
    observation: 'Looks clean · 14 channels',
    flagged: false,
    stats: [
      { label: 'Top Value', value: 'WEB', subtext: '38.0% share' },
      { label: '2nd Value', value: 'OTA', subtext: '27.0% share' },
      { label: 'Categories', value: '14', subtext: 'Distinct channels' },
      { label: 'Missing', value: '0.9%', subtext: '4,245 rows' },
      { label: 'Rare (<5%)', value: '9', subtext: 'Minor channels' },
      { label: 'Top 3 Share', value: '84.0%', subtext: 'WEB + OTA + GDS' },
    ],
    bins: [
      { label: 'WEB', count: 179254, logCount: 5.25, cumulativePct: 38 },
      { label: 'OTA', count: 127364, logCount: 5.1, cumulativePct: 65 },
      { label: 'GDS', count: 89627, logCount: 4.95, cumulativePct: 84 },
      { label: 'VOICE', count: 42455, logCount: 4.63, cumulativePct: 93 },
      { label: 'CORP_PORTAL', count: 33020, logCount: 4.52, cumulativePct: 100 },
    ],
    agentReadout:
      'Direct Web (38%) and OTAs (27%) drive 65% of reservation volume. OTA bookings show higher cancellation sensitivity than direct web bookings.',
    details: [
      { label: 'Distribution', value: 'Top 3 = 84%' },
      { label: 'Missing', value: '4,245 rows (0.9%)' },
      { label: 'Settings used', value: 'All 471,720 rows' },
    ],
    recommendations: [
      {
        id: 'rec-chan-cancel',
        badge: 'DIG DEEPER',
        title: 'Compare Channel_Cd against Is_Cancelled',
        description: 'Identify which booking channels contribute most to the 15.2% cancellation rate.',
        primaryAction: 'Run',
        secondaryAction: 'Compare in Bivariate',
      },
    ],
  },
  {
    name: 'Res_Status_Cd',
    businessName: 'Reservation status',
    group: 'Categories',
    semanticType: 'Category',
    observation: '15.2% cancelled',
    flagged: false,
    stats: [
      { label: 'Top Value', value: 'Checked Out', subtext: '68.0% share' },
      { label: 'Cancelled', value: '15.2%', subtext: '71,701 rows' },
      { label: 'Categories', value: '4', subtext: 'Status values' },
      { label: 'Missing', value: '0.0%', subtext: '0 rows' },
      { label: 'Confirmed', value: '14.8%', subtext: 'Upcoming stays' },
      { label: 'No Show', value: '2.0%', subtext: '9,434 rows' },
    ],
    bins: [
      { label: 'Checked Out', count: 320770, logCount: 5.51, cumulativePct: 68 },
      { label: 'Cancelled', count: 71701, logCount: 4.86, cumulativePct: 83.2 },
      { label: 'Confirmed', count: 69815, logCount: 4.84, cumulativePct: 98 },
      { label: 'No Show', count: 9434, logCount: 3.97, cumulativePct: 100 },
    ],
    agentReadout:
      '68% of bookings have checked out and 15.2% were cancelled. No-shows account for 2.0% of all records.',
    details: [
      { label: 'Distribution', value: '4 status states' },
      { label: 'Missing', value: '0 rows' },
      { label: 'Settings used', value: 'All 471,720 rows' },
    ],
    recommendations: [
      {
        id: 'rec-status-drivers',
        badge: 'DIG DEEPER',
        title: 'Explore Drivers of Cancellation in Multivariate',
        description: 'See how lead time, channel, and loyalty status associate with cancellations.',
        primaryAction: 'Run',
        secondaryAction: 'Compare in Bivariate',
      },
    ],
  },
  {
    name: 'Arrival_Dt',
    businessName: 'Arrival date',
    group: 'Dates',
    semanticType: 'Date',
    observation: 'Last month only partly populated',
    flagged: false,
    stats: [
      { label: 'Earliest', value: '31 Jul 2025', subtext: 'Start of range' },
      { label: 'Latest', value: '30 Apr 2026', subtext: 'End of range' },
      { label: 'Span', value: '10 mos', subtext: '274 days' },
      { label: 'Missing', value: '0.0%', subtext: '0 rows' },
      { label: 'Peak Month', value: 'Oct 2025', subtext: '28% of volume' },
      { label: 'Unique', value: '274', subtext: 'Distinct dates' },
    ],
    bins: [
      { label: 'Aug 2025', count: 68400, logCount: 4.84, cumulativePct: 15 },
      { label: 'Sep 2025', count: 113200, logCount: 5.05, cumulativePct: 39 },
      { label: 'Oct 2025', count: 132100, logCount: 5.12, cumulativePct: 67 },
      { label: 'Nov 2025', count: 66040, logCount: 4.82, cumulativePct: 81 },
      { label: 'Dec 2025', count: 47170, logCount: 4.67, cumulativePct: 91 },
      { label: 'Jan–Feb 26', count: 28300, logCount: 4.45, cumulativePct: 97 },
      { label: 'Mar–Apr 26', count: 16510, logCount: 4.22, cumulativePct: 100 },
    ],
    agentReadout:
      'Arrivals peak in Sep–Oct 2025 (52% of dataset) before stepping down sharply in November 2025 and stabilizing at lower forward-booking levels in Q1 2026.',
    details: [
      { label: 'Range', value: '31 Jul 2025 – 30 Apr 2026' },
      { label: 'Completeness', value: '100% (0 missing)' },
      { label: 'Settings used', value: 'Monthly buckets · All rows' },
    ],
    recommendations: [
      {
        id: 'rec-arr-time',
        badge: 'DIG DEEPER',
        title: 'Compare Arrival_Dt against Total_Res_Rate',
        description: 'Inspect how average rate evolved as arrival volume declined after October.',
        primaryAction: 'Run',
        secondaryAction: 'Compare in Bivariate',
      },
    ],
  },
  {
    name: 'Hotel_ID',
    businessName: 'Hotel identification number',
    group: 'Identifiers',
    semanticType: 'ID',
    observation: 'Numbers stored as text · 184 properties',
    flagged: true,
    stats: [
      { label: 'Unique', value: '184', subtext: 'Properties' },
      { label: 'Completeness', value: '100%', subtext: '0 missing' },
      { label: 'Top Property', value: '001042', subtext: '9.0% share' },
      { label: 'Duplicates', value: 'Expected', subtext: 'Many bookings/hotel' },
      { label: 'Format', value: 'String', subtext: '6-char padded' },
      { label: 'Status', value: 'Identifier', subtext: 'Not aggregated' },
    ],
    bins: [
      { label: '001042', count: 42455, logCount: 4.63, cumulativePct: 9 },
      { label: '001088', count: 33020, logCount: 4.52, cumulativePct: 16 },
      { label: '002019', count: 28303, logCount: 4.45, cumulativePct: 22 },
      { label: 'Other 181', count: 367942, logCount: 5.57, cumulativePct: 100 },
    ],
    agentReadout:
      'Hotel_ID uniquely identifies 184 properties. Stored as zero-padded text strings; correctly classified as ID so it is never summed or averaged.',
    details: [
      { label: 'Cardinality', value: '184 distinct properties' },
      { label: 'Missing', value: '0 rows' },
      { label: 'Settings used', value: 'Identifier profiling' },
    ],
    recommendations: [],
  },
  {
    name: 'HOTEL_CITY',
    businessName: 'Hotel city',
    group: 'Other',
    semanticType: 'Other',
    observation: '99.6% filled · 92 cities',
    flagged: false,
    stats: [
      { label: 'Unique', value: '92', subtext: 'Cities' },
      { label: 'Completeness', value: '99.6%', subtext: '1,886 missing' },
      { label: 'Top City', value: 'Mumbai', subtext: '22.0% share' },
      { label: '2nd City', value: 'New Delhi', subtext: '17.0% share' },
      { label: '3rd City', value: 'Bengaluru', subtext: '13.0% share' },
      { label: 'Top 3 Share', value: '52.0%', subtext: 'Metro concentration' },
    ],
    bins: [
      { label: 'Mumbai', count: 103778, logCount: 5.02, cumulativePct: 22 },
      { label: 'New Delhi', count: 80192, logCount: 4.9, cumulativePct: 39 },
      { label: 'Bengaluru', count: 61324, logCount: 4.79, cumulativePct: 52 },
      { label: 'Goa', count: 42455, logCount: 4.63, cumulativePct: 61 },
      { label: 'Other 88', count: 182085, logCount: 5.26, cumulativePct: 100 },
    ],
    agentReadout:
      'Mumbai, New Delhi, and Bengaluru represent 52% of all bookings across 92 cities.',
    details: [
      { label: 'Missing', value: '1,886 rows (0.4%)' },
      { label: 'Settings used', value: 'Top 5 cities · All rows' },
    ],
    recommendations: [],
  },
];

// --- BIVARIATE DATA ---

export interface BivariateField {
  name: string;
  label: string;
  type: 'Number' | 'Category' | 'Date';
}

export const BIVARIATE_FIELDS: BivariateField[] = [
  { name: 'Total_Res_Rate', label: 'Total_Res_Rate', type: 'Number' },
  { name: 'Lead_Time_Days', label: 'Lead_Time_Days', type: 'Number' },
  { name: 'Nights_Qty', label: 'Nights_Qty', type: 'Number' },
  { name: 'Room_Qty', label: 'Room_Qty', type: 'Number' },
  { name: 'Chain_NM', label: 'Chain_NM', type: 'Category' },
  { name: 'Rate_Typ_Grp_Cd', label: 'Rate_Typ_Grp_Cd', type: 'Category' },
  { name: 'Channel_Cd', label: 'Channel_Cd', type: 'Category' },
  { name: 'Res_Status_Cd', label: 'Res_Status_Cd', type: 'Category' },
  { name: 'Arrival_Dt', label: 'Arrival_Dt', type: 'Date' },
];

export const SUGGESTED_PAIRS: { x: string; y: string; label: string }[] = [
  { x: 'Rate_Typ_Grp_Cd', y: 'Total_Res_Rate', label: 'Rate_Typ_Grp_Cd × Total_Res_Rate' },
  { x: 'Lead_Time_Days', y: 'Total_Res_Rate', label: 'Lead_Time_Days × Total_Res_Rate' },
  { x: 'Chain_NM', y: 'Res_Status_Cd', label: 'Chain_NM × Res_Status_Cd' },
  { x: 'Channel_Cd', y: 'Res_Status_Cd', label: 'Channel_Cd × Cancelled' },
];

export interface BoxGroupItem {
  group: string;
  min: number;
  q1: number;
  median: number;
  q3: number;
  max: number;
  count: string;
}

export interface BivariateAnalysisResult {
  pairType: 'Category × Number' | 'Number × Number' | 'Category × Category' | 'Date × Number';
  method: string;
  methodTooltip: string;
  finding: string;
  strength: 'Strong' | 'Moderate' | 'Weak';
  measureLabel: string;
  measureValue: string;
  pValueLabel: string;
  rowsUsed: string;
  groupDiffSummary: string;
  notes: string;
  nextPair: { x: string; y: string; label: string };
  boxGroups?: BoxGroupItem[];
  scatterPoints?: { x: number; y: number }[];
  stackedGroups?: { group: string; primaryPct: number; secondaryPct: number; primaryLabel: string; secondaryLabel: string }[];
  timePoints?: { label: string; value: number }[];
}

export function getBivariateAnalysis(xName: string, yName: string): BivariateAnalysisResult {
  const xField = BIVARIATE_FIELDS.find((f) => f.name === xName) ?? BIVARIATE_FIELDS[5];
  const yField = BIVARIATE_FIELDS.find((f) => f.name === yName) ?? BIVARIATE_FIELDS[0];

  const hasNum = xField.type === 'Number' || yField.type === 'Number';
  const hasDate = xField.type === 'Date' || yField.type === 'Date';

  if (hasDate && hasNum) {
    return {
      pairType: 'Date × Number',
      method: 'Time-series trend & period comparison',
      methodTooltip: 'Compares monthly averages and volume shifts across the selected time column.',
      finding: `Average ${yField.name} rose 2.7% in Apr 2026 even as arrival volume declined after Nov 2025.`,
      strength: 'Moderate',
      measureLabel: 'Period Δ',
      measureValue: '+2.7%',
      pValueLabel: 'Consistent shift',
      rowsUsed: '334,320',
      groupDiffSummary: 'Oct 2025 recorded peak total volume (138.5M) while Q1 2026 held higher per-booking rates.',
      notes: '137.4K unpriced rows excluded from rate averages.',
      nextPair: { x: 'Rate_Typ_Grp_Cd', y: 'Total_Res_Rate', label: 'Rate_Typ_Grp_Cd × Total_Res_Rate' },
      timePoints: [
        { label: 'Aug 25', value: 34200 },
        { label: 'Sep 25', value: 35100 },
        { label: 'Oct 25', value: 36400 },
        { label: 'Nov 25', value: 35800 },
        { label: 'Dec 25', value: 37200 },
        { label: 'Jan 26', value: 35900 },
        { label: 'Feb 26', value: 35400 },
        { label: 'Mar 26', value: 35360 },
        { label: 'Apr 26', value: 36315 },
      ],
    };
  }

  if (xField.type === 'Number' && yField.type === 'Number') {
    const isNightsRate =
      (xName === 'Nights_Qty' && yName === 'Total_Res_Rate') ||
      (yName === 'Nights_Qty' && xName === 'Total_Res_Rate');
    return {
      pairType: 'Number × Number',
      method: 'Spearman rank correlation (ρ)',
      methodTooltip: 'Measures monotonic association between two numeric variables without assuming linearity.',
      finding: isNightsRate
        ? 'Longer stays strongly increase total reservation rate: Nights_Qty explains 57% of rate variation.'
        : `${xField.name} shows a modest negative association with ${yField.name} (r = -0.22).`,
      strength: isNightsRate ? 'Strong' : 'Moderate',
      measureLabel: 'Spearman ρ',
      measureValue: isNightsRate ? '0.68' : '-0.22',
      pValueLabel: 'Very unlikely',
      rowsUsed: '334,320',
      groupDiffSummary: isNightsRate
        ? 'Bookings of 3–5 nights average ₹47,850 vs ₹28,420 for 1–2 night stays.'
        : 'Short-lead bookings (<7 days) tend to carry slightly higher last-minute BAR rates.',
      notes: 'Computed on non-null numeric pairs; extreme >99th percentile outliers capped for display.',
      nextPair: { x: 'Rate_Typ_Grp_Cd', y: 'Total_Res_Rate', label: 'Rate_Typ_Grp_Cd × Total_Res_Rate' },
      scatterPoints: isNightsRate
        ? [
            { x: 1, y: 18500 },
            { x: 1, y: 24500 },
            { x: 2, y: 31200 },
            { x: 2, y: 38900 },
            { x: 3, y: 46500 },
            { x: 3, y: 54200 },
            { x: 4, y: 63800 },
            { x: 5, y: 74500 },
            { x: 6, y: 89100 },
            { x: 7, y: 102400 },
            { x: 8, y: 118000 },
          ]
        : [
            { x: 2, y: 42000 },
            { x: 5, y: 39500 },
            { x: 9, y: 36300 },
            { x: 14, y: 34100 },
            { x: 21, y: 31800 },
            { x: 30, y: 29400 },
            { x: 45, y: 27900 },
            { x: 60, y: 26200 },
          ],
    };
  }

  if (xField.type === 'Category' && yField.type === 'Category') {
    const isChannel = xName === 'Channel_Cd' || yName === 'Channel_Cd';
    return {
      pairType: 'Category × Category',
      method: "Chi-square test & Cramér's V",
      methodTooltip: 'Tests whether the distribution of one category depends on the other category.',
      finding: isChannel
        ? 'OTA bookings show a higher cancellation share (21.4%) than Direct Web (12.1%) and Corporate (9.8%).'
        : 'Cancellation share varies meaningfully across hotel chains, with Ginger lowest (11.8%) and SeleQtions highest (17.6%).',
      strength: 'Moderate',
      measureLabel: "Cramér's V",
      measureValue: isChannel ? '0.24' : '0.18',
      pValueLabel: 'Very unlikely',
      rowsUsed: '467,475',
      groupDiffSummary: isChannel
        ? 'OTA vs Direct Web accounts for the largest gap (+9.3 percentage points cancellation).'
        : 'SeleQtions vs Ginger shows a +5.8 percentage point difference in cancellations.',
      notes: 'Missing values (<1%) excluded from contingency table.',
      nextPair: { x: 'Rate_Typ_Grp_Cd', y: 'Total_Res_Rate', label: 'Rate_Typ_Grp_Cd × Total_Res_Rate' },
      stackedGroups: isChannel
        ? [
            { group: 'WEB', primaryPct: 87.9, secondaryPct: 12.1, primaryLabel: 'Completed/Active', secondaryLabel: 'Cancelled' },
            { group: 'OTA', primaryPct: 78.6, secondaryPct: 21.4, primaryLabel: 'Completed/Active', secondaryLabel: 'Cancelled' },
            { group: 'GDS', primaryPct: 85.2, secondaryPct: 14.8, primaryLabel: 'Completed/Active', secondaryLabel: 'Cancelled' },
            { group: 'VOICE', primaryPct: 89.4, secondaryPct: 10.6, primaryLabel: 'Completed/Active', secondaryLabel: 'Cancelled' },
          ]
        : [
            { group: 'Taj Hotels', primaryPct: 84.5, secondaryPct: 15.5, primaryLabel: 'Completed/Active', secondaryLabel: 'Cancelled' },
            { group: 'Vivanta', primaryPct: 85.1, secondaryPct: 14.9, primaryLabel: 'Completed/Active', secondaryLabel: 'Cancelled' },
            { group: 'SeleQtions', primaryPct: 82.4, secondaryPct: 17.6, primaryLabel: 'Completed/Active', secondaryLabel: 'Cancelled' },
            { group: 'Ginger', primaryPct: 88.2, secondaryPct: 11.8, primaryLabel: 'Completed/Active', secondaryLabel: 'Cancelled' },
          ],
    };
  }

  // Default: Category × Number (e.g. Rate_Typ_Grp_Cd × Total_Res_Rate or Chain_NM × Total_Res_Rate)
  const catName = xField.type === 'Category' ? xField.name : yField.name;
  const isChain = catName === 'Chain_NM';
  return {
    pairType: 'Category × Number',
    method: 'Compare groups by rank (Kruskal-Wallis)',
    methodTooltip: 'Non-parametric test comparing median and rank spread across groups without assuming normality.',
    finding: isChain
      ? 'Taj Hotels commands roughly 2.2× the median rate of Ginger; hotel brand explains most of the rate spread.'
      : 'INT and BAR rate groups carry significantly higher median rates than PRO and COM; rate group explains most of the spread.',
    strength: 'Strong',
    measureLabel: 'Epsilon² (ε²)',
    measureValue: isChain ? '0.54' : '0.61',
    pValueLabel: 'Very unlikely',
    rowsUsed: '334,320',
    groupDiffSummary: isChain
      ? 'All 6 pairs differ. Taj Hotels vs Ginger is the largest gap (median +₹22,400).'
      : 'All 6 pairs differ. INT vs COM is the largest gap (median +₹29,800).',
    notes: 'Blanks dropped; all groups exceed minimum n=30 threshold.',
    nextPair: { x: 'Lead_Time_Days', y: 'Total_Res_Rate', label: 'Lead_Time_Days × Total_Res_Rate' },
    boxGroups: isChain
      ? [
          { group: 'Taj Hotels', min: 14000, q1: 24500, median: 38200, q3: 58400, max: 94000, count: '154K' },
          { group: 'SeleQtions', min: 11000, q1: 19200, median: 29400, q3: 44100, max: 72000, count: '53K' },
          { group: 'Vivanta', min: 8500, q1: 14800, median: 22100, q3: 33600, max: 54000, count: '80K' },
          { group: 'Ginger', min: 4200, q1: 8900, median: 13400, q3: 18900, max: 29000, count: '47K' },
        ]
      : [
          { group: 'INT', min: 12000, q1: 22400, median: 36800, q3: 56200, max: 92000, count: '112K' },
          { group: 'BAR', min: 10500, q1: 19800, median: 31400, q3: 48900, max: 81000, count: '78K' },
          { group: 'PRO', min: 8200, q1: 14900, median: 22900, q3: 34800, max: 61000, count: '69K' },
          { group: 'COR', min: 7800, q1: 13500, median: 20400, q3: 31200, max: 54000, count: '38K' },
        ],
  };
}

// --- MULTIVARIATE DATA ---

export const CORRELATION_VARS = ['Rate', 'Nights', 'Lead', 'Room', 'Channel', 'RateGrp'];

export const CORRELATION_MATRIX: number[][] = [
  [1.0, 0.68, -0.22, 0.41, 0.21, 0.78],
  [0.68, 1.0, 0.14, 0.29, -0.09, 0.34],
  [-0.22, 0.14, 1.0, 0.11, 0.32, -0.15],
  [0.41, 0.29, 0.11, 1.0, 0.08, 0.24],
  [0.21, -0.09, 0.32, 0.08, 1.0, 0.44],
  [0.78, 0.34, -0.15, 0.24, 0.44, 1.0],
];

export interface DriverItem {
  variable: string;
  importancePct: number;
  direction: 'positive' | 'negative' | 'categorical';
  note: string;
}

export const DRIVERS_BY_TARGET: Record<
  'Is_Cancelled' | 'Total_Res_Rate',
  {
    modelSummary: string;
    sampleSize: string;
    metricLabel: string;
    drivers: DriverItem[];
  }
> = {
  Is_Cancelled: {
    modelSummary: 'Gradient-boosted classification summary (prototype)',
    sampleSize: '471,720 rows',
    metricLabel: 'ROC-AUC: 0.74',
    drivers: [
      { variable: 'Lead_Time_Days', importancePct: 34, direction: 'positive', note: 'Longer lead times associate with higher cancellations' },
      { variable: 'Channel_Cd (OTA)', importancePct: 26, direction: 'positive', note: 'OTA channel has 21.4% cancel rate vs 12.1% Web' },
      { variable: 'Loyal_Cust_Ind', importancePct: 19, direction: 'negative', note: 'Loyalty members cancel 38% less often' },
      { variable: 'Rate_Typ_Grp_Cd', importancePct: 12, direction: 'categorical', note: 'Promotional rates cancel more often than Corporate' },
      { variable: 'Nights_Qty', importancePct: 9, direction: 'negative', note: 'Single-night stays cancel slightly more often' },
    ],
  },
  Total_Res_Rate: {
    modelSummary: 'Variance decomposition across priced bookings (prototype)',
    sampleSize: '334,320 rows',
    metricLabel: 'Explained R²: 0.61',
    drivers: [
      { variable: 'Nights_Qty', importancePct: 57, direction: 'positive', note: 'Primary volume driver of total stay revenue' },
      { variable: 'Rate_Typ_Grp_Cd', importancePct: 21, direction: 'categorical', note: 'INT & BAR command 2–3× higher median rates' },
      { variable: 'Chain_NM', importancePct: 12, direction: 'categorical', note: 'Taj Hotels vs Ginger brand tier spread' },
      { variable: 'Room_Qty', importancePct: 6, direction: 'positive', note: 'Multi-room bookings scale total rate linearly' },
      { variable: 'Lead_Time_Days', importancePct: 4, direction: 'negative', note: 'Last-minute bookings carry modest rate premium' },
    ],
  },
};

export interface ClusterItem {
  id: string;
  name: string;
  sharePct: number;
  count: string;
  avgRate: string;
  avgNights: string;
  cancelRate: string;
  summary: string;
  color: string;
}

export const CLUSTERS_DATA: ClusterItem[] = [
  {
    id: 'cluster-1',
    name: 'Cluster 1: Short-stay direct bookings',
    sharePct: 54,
    count: '254,729',
    avgRate: '₹28,400',
    avgNights: '1.3 nights',
    cancelRate: '11.4%',
    summary: 'High loyalty share (63%), booked 0–7 days before arrival via Direct Web.',
    color: '#2568B2',
  },
  {
    id: 'cluster-2',
    name: 'Cluster 2: Advance OTA & leisure stays',
    sharePct: 29,
    count: '136,799',
    avgRate: '₹39,150',
    avgNights: '2.6 nights',
    cancelRate: '22.8%',
    summary: 'Longer lead times (21+ days), predominantly OTA/PRO bookings with higher cancellation risk.',
    color: '#4FC6DF',
  },
  {
    id: 'cluster-3',
    name: 'Cluster 3: Premium long-stay & group blocks',
    sharePct: 17,
    count: '80,192',
    avgRate: '₹76,800',
    avgNights: '4.8 nights',
    cancelRate: '9.1%',
    summary: 'Multi-room or 4+ night luxury stays concentrated at Taj Hotels on INT/BAR/COR rates.',
    color: '#0E7490',
  },
];

export const PCA_COMPONENTS = [
  { pc: 'PC1', variancePct: 42, topLoadings: 'Total_Res_Rate (+0.62), Nights_Qty (+0.58), Room_Qty (+0.41)' },
  { pc: 'PC2', variancePct: 26, topLoadings: 'Lead_Time_Days (+0.71), Is_Cancelled (+0.54), Loyal_Cust_Ind (-0.39)' },
  { pc: 'PC3', variancePct: 15, topLoadings: 'Room_Qty (+0.68), Nights_Qty (-0.42)' },
  { pc: 'PC4', variancePct: 10, topLoadings: 'Total_Res_Rate (+0.49), Lead_Time_Days (-0.45)' },
  { pc: 'PC5', variancePct: 7, topLoadings: 'Residual variance across standardized numerical features' },
];
