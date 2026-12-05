export type SlideLayoutType =
  | 'cover'
  | 'section-divider'
  | 'flow-rtl'
  | 'comparison-table'
  | 'cards-grid'
  | 'case-example'
  | 'architecture-layers'
  | 'interactive-charts'
  | 'battle-game'
  | 'references-list'
  | 'closing';

export interface FlowStep {
  stepNumber: number;
  title: string;
  subtitle?: string;
  description: string;
  details?: string[];
  metricOrTag?: string;
}

export interface TableData {
  primaryColumnHeader: string;
  comparisonHeaders: string[];
  rows: {
    criterion: string;
    values: string[];
    highlight?: boolean;
  }[];
  footnote?: string;
}

export interface ContentCard {
  title: string;
  subtitle?: string;
  points: string[];
  tag?: string;
}

export interface PracticalExampleBox {
  title: string;
  scenario: string;
  stepsOrMetrics: string[];
  outcome: string;
}

export interface ChartDataset {
  id: string;
  label: string;
  description: string;
  unit: string;
  items: {
    name: string;
    beforeValue?: number;
    afterValue: number;
    displayAfter: string;
    displayBefore?: string;
    note: string;
  }[];
}

export interface SlideData {
  id: number;
  sectionNumber: number; // 1 to 6
  sectionTitle: string;
  subSectionTitle?: string;
  presenterStudent: string;
  layout: SlideLayoutType;
  title: string;
  subtitle: string;
  academicCitation?: string;
  leadParagraph?: string;
  cards?: ContentCard[];
  flowSteps?: FlowStep[];
  table?: TableData;
  practicalExample?: PracticalExampleBox;
  chartDatasets?: ChartDataset[];
  keyTakeaway?: string;
}
