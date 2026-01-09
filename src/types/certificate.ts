export interface CertificateData {
  internName: string;
  internshipDomain: string;
  organizationName: string;
  startDate: string;
  endDate: string;
  issueDate: string;
  certificateId: string;
  signatoryName: string;
  signatoryDesignation: string;
}

export interface ChatMessage {
  id: string;
  type: 'bot' | 'user';
  content: string;
  timestamp: Date;
  formField?: FormField;
  isForm?: boolean;
}

export interface FormField {
  name: keyof CertificateData;
  label: string;
  type: 'text' | 'date';
  placeholder: string;
  validation?: (value: string) => string | null;
}

export type ConversationStep = 
  | 'welcome'
  | 'internName'
  | 'internshipDomain'
  | 'organizationName'
  | 'startDate'
  | 'endDate'
  | 'signatoryName'
  | 'signatoryDesignation'
  | 'review'
  | 'complete';
