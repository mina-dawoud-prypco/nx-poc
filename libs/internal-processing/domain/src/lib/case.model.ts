export interface Case {
  id: number;
  clientName: string;
  bankName: string;
  status: string;
  tags: string[];
  ai: string;
  action: string | null;
  lastInteraction: Date;
}

export interface TagColor {
  bg: string;
  color: string;
}

export interface StatusStyle {
  bg: string;
  color: string;
  dot: string;
}

export interface CaseFilters {
  search: string;
  bank: string;
  status: string;
  tag: string;
}
