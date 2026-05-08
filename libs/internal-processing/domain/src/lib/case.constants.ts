import { Case, StatusStyle, TagColor } from './case.model';

export const MOCK_DATA: Case[] = [
  {
    id: 1,
    clientName: 'Sarah Al Mansouri',
    bankName: 'Emirates NBD',
    status: 'Application Submitted',
    tags: ['Expat', 'Ready to Buy'],
    ai: 'High approval likelihood. Clean credit, stable employment. Minor documentation gap on NOC.',
    action: 'Chase NOC from employer',
    lastInteraction: new Date(Date.now() - 2 * 3600000),
  },
  {
    id: 2,
    clientName: 'James Fitzgerald',
    bankName: 'Abu Dhabi Islamic Bank',
    status: 'Pre-Approval Issued',
    tags: ['High Value', 'Investor'],
    ai: 'Pre-approval valid for 60 days. Client evaluating 3 properties.',
    action: 'Follow up on property shortlist',
    lastInteraction: new Date(Date.now() - 86400000),
  },
  {
    id: 3,
    clientName: 'Priya Nair',
    bankName: 'HSBC',
    status: 'Documents Pending',
    tags: ['Salaried', 'First-Time Buyer'],
    ai: '2 documents outstanding: salary certificate and 6-month bank statement.',
    action: 'Chase outstanding docs',
    lastInteraction: new Date(Date.now() - 3 * 86400000),
  },
  {
    id: 4,
    clientName: 'Omar Khalid Al Hassan',
    bankName: 'Dubai Islamic Bank',
    status: 'Offer Letter Received',
    tags: ['UAE National', 'Investor', 'High Value'],
    ai: 'Offer received at 3.5% fixed. Client comparing with ADIB counter-offer.',
    action: 'Present comparison sheet',
    lastInteraction: new Date(Date.now() - 5 * 86400000),
  },
  {
    id: 5,
    clientName: 'Mei Lin Chen',
    bankName: 'Mashreq Bank',
    status: 'Nurturing',
    tags: ['Expat', 'Not Ready Yet'],
    ai: 'Currently renting. Saving for down payment. Keep warm with market updates.',
    action: 'Send market update email',
    lastInteraction: new Date(Date.now() - 14 * 86400000),
  },
  {
    id: 6,
    clientName: 'Raj Subramaniam',
    bankName: 'Standard Chartered',
    status: 'Valuation Pending',
    tags: ['Salaried', 'Ready to Buy'],
    ai: 'Valuation ordered for Downtown unit. Expected 5 business days.',
    action: null,
    lastInteraction: new Date(Date.now() - 86400000),
  },
  {
    id: 7,
    clientName: 'Fatima Al Zaabi',
    bankName: 'First Abu Dhabi Bank',
    status: 'Declined',
    tags: ['UAE National', 'Re-apply Q4'],
    ai: 'Declined due to high DBR (58%). Suggest paying down car loan.',
    action: 'Advise debt reduction plan',
    lastInteraction: new Date(Date.now() - 21 * 86400000),
  },
  {
    id: 8,
    clientName: 'Andrew McCarthy',
    bankName: 'Emirates NBD',
    status: 'Pre-Approval Issued',
    tags: ['Expat', 'High Value'],
    ai: 'Pre-approved for AED 3.2M. Viewing properties in Palm Jumeirah.',
    action: null,
    lastInteraction: new Date(Date.now() - 8 * 86400000),
  },
  {
    id: 9,
    clientName: 'Hana Yamamoto',
    bankName: 'RAK Bank',
    status: 'Nurturing',
    tags: ['Expat', 'First-Time Buyer', 'Not Ready Yet'],
    ai: 'Relocating to Dubai in 3 months. Interested in pre-qualification.',
    action: 'Send pre-arrival checklist',
    lastInteraction: new Date(Date.now() - 30 * 86400000),
  },
  {
    id: 10,
    clientName: 'Carlos Mendez',
    bankName: 'HSBC',
    status: 'Application Submitted',
    tags: ['Salaried', 'Ready to Buy'],
    ai: 'Application under bank review. All documents complete.',
    action: null,
    lastInteraction: new Date(Date.now() - 2 * 86400000),
  },
  {
    id: 11,
    clientName: 'Aisha Bint Mohammed',
    bankName: 'Abu Dhabi Islamic Bank',
    status: 'Offer Letter Received',
    tags: ['UAE National', 'Investor'],
    ai: 'Sharia-compliant offer at Wakala rate. Client consulting with family.',
    action: 'Schedule decision call',
    lastInteraction: new Date(Date.now() - 6 * 86400000),
  },
  {
    id: 12,
    clientName: 'Daniel Kowalski',
    bankName: 'Dubai Islamic Bank',
    status: 'Documents Pending',
    tags: ['Expat', 'High Value'],
    ai: 'Awaiting employment contract and passport copy. Client travelling.',
    action: 'Follow up on passport copy',
    lastInteraction: new Date(),
  },
  {
    id: 13,
    clientName: 'Nina Okafor',
    bankName: 'Mashreq Bank',
    status: 'Nurturing',
    tags: ['First-Time Buyer', 'Expat'],
    ai: 'Exploring options, no firm budget. Interested in off-plan.',
    action: 'Share off-plan guide',
    lastInteraction: new Date(Date.now() - 45 * 86400000),
  },
  {
    id: 14,
    clientName: 'Khalid Al Romaithi',
    bankName: 'First Abu Dhabi Bank',
    status: 'Application Submitted',
    tags: ['UAE National', 'Salaried'],
    ai: 'Straightforward profile. Salary transfer confirmed with FAB.',
    action: null,
    lastInteraction: new Date(Date.now() - 4 * 86400000),
  },
];

export const STATUS_STYLES: Record<string, StatusStyle> = {
  'Pre-Approval Issued':   { bg: '#C0DD97', color: '#27500A', dot: '#639922' },
  'Offer Letter Received': { bg: '#9FE1CB', color: '#085041', dot: '#1D9E75' },
  'Application Submitted': { bg: '#B5D4F4', color: '#0C447C', dot: '#378ADD' },
  'Documents Pending':     { bg: '#FAC775', color: '#633806', dot: '#BA7517' },
  'Valuation Pending':     { bg: '#CECBF6', color: '#3C3489', dot: '#7F77DD' },
  'Declined':              { bg: '#F7C1C1', color: '#791F1F', dot: '#E24B4A' },
  'Nurturing':             { bg: '#D3D1C7', color: '#444441', dot: '#888780' },
};

export const TAG_PALETTE: TagColor[] = [
  { bg: '#B5D4F4', color: '#0C447C' },
  { bg: '#CECBF6', color: '#3C3489' },
  { bg: '#9FE1CB', color: '#085041' },
  { bg: '#FAC775', color: '#633806' },
  { bg: '#C0DD97', color: '#27500A' },
  { bg: '#D3D1C7', color: '#444441' },
  { bg: '#F7C1C1', color: '#791F1F' },
  { bg: '#F4C0D1', color: '#72243E' },
];

export const ALL_TAGS = [...new Set(MOCK_DATA.flatMap((r) => r.tags))];

export const TAG_COLOR_MAP: Record<string, TagColor> = Object.fromEntries(
  ALL_TAGS.map((t, i) => [t, TAG_PALETTE[i % TAG_PALETTE.length]]),
);

export const ALL_BANKS = [...new Set(MOCK_DATA.map((r) => r.bankName))];

export const ALL_STATUSES = [...new Set(MOCK_DATA.map((r) => r.status))];

export const IP_STATUSES = [
  'Application Submitted',
  'Pre-Approval Issued',
  'Documents Pending',
  'Valuation Pending',
  'Offer Letter Received',
];

export const NR_STATUSES = ['Nurturing'];

export const PIPELINE_TABS = ['In Progress', 'Nurture', 'All Cases'] as const;
export type PipelineTab = (typeof PIPELINE_TABS)[number];
