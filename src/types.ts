/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Company {
  id: string;
  name: string;
  industry: 'internet' | 'biomedicine' | 'technology' | 'new_energy' | 'consumer' | 'fintech';
  description: string;
  patentCount: number;
  trademarkCount: number;
  softwareCopyrightCount: number;
  revenueEst: string;
  employeeSize: number;
  heatScore: number; // 0 - 100
  logoBg: string; // colors for decorative logo placeholder
  establishedYear: number;
  globalLayout: boolean; // Yes/No
}

export interface AIAnalysisResult {
  score: number; // 0-100 IP demand score
  weaknesses: string[]; // Thin spots
  competitorWarnings: string[]; // Competitor warning items
  recommendedServices: Array<{
    type: string; // 发明专利, 实用新型, 外观专利, 商标, 软著, 版权, 知识产权贯标, 侵权监测
    reason: string;
    priority: 'high' | 'medium' | 'low';
  }>;
  priceEstimate: 'low' | 'medium' | 'high'; // low < 1w, medium 1-5w, high > 5w
  analysisTime: string;
}

export interface FollowUpLog {
  id: string;
  date: string;
  content: string;
  author: string;
  attachmentName?: string;
  attachmentPath?: string;
}

export interface CRMClient {
  id: string;
  companyId: string;
  companyName: string;
  industry: string;
  contactName: string;
  role: string;
  phone: string;
  email: string;
  status: 'pending' | 'following' | 'meeting' | 'quoted' | 'won' | 'lost'; // 待联系, 跟进中, 已约见, 已报价, 成交, 流失
  nextContactDate?: string; // reminder date
  logs: FollowUpLog[];
  createdAt: string;
}

export interface SalesScript {
  id: string;
  companyName: string;
  openings: {
    phone: string;
    wechat: string;
    meeting: string;
  };
  painPoints: string[];
  valuePropositions: string[];
  objections: Array<{
    objection: string;
    response: string;
  }>;
  nextSteps: string[];
}

export interface SystemSettings {
  deepseekApiKey: string;
  qichachaAppKey: string;
  qichachaAppSecret: string;
  theme: 'dark' | 'light';
  defaultView: 'dashboard' | 'explore' | 'crm';
  fontSize: 'sm' | 'base' | 'lg';
}

export interface DashboardStats {
  totalClients: number;
  activeLeads: number;
  signedContracts: number;
  conversionRate: number;
}
