/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { create } from 'zustand';
import { Company, AIAnalysisResult, CRMClient, SalesScript, SystemSettings } from './types';
import { mockCompanies, presetAnalyses, presetScripts } from './data';
import { KeyStorage } from './utils/genai-key-storage-lite';

interface AppState {
  companies: Company[];
  selectedCompanyId: string;
  analyses: Record<string, AIAnalysisResult>;
  scripts: Record<string, SalesScript>;
  crmClients: CRMClient[];
  settings: SystemSettings;
  activeTab: 'explore' | 'analysis' | 'crm' | 'dashboard' | 'settings' | 'tools';
  isSidebarCollapsed: boolean;
  notificationAlerts: Array<{ id: string; clientName: string; text: string; time: string }>;
  isAuthenticated: boolean;
  isRememberMe: boolean;

  // Actions
  login: (email: string, password: string, rememberMe: boolean) => boolean;
  logout: () => void;
  setSettings: (settings: Partial<SystemSettings>) => void;
  setSelectedCompanyId: (id: string) => void;
  setActiveTab: (tab: 'explore' | 'analysis' | 'crm' | 'dashboard' | 'settings' | 'tools') => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  addCompany: (company: Company) => void;
  addAnalysisResult: (companyId: string, result: AIAnalysisResult) => void;
  addSalesScript: (companyId: string, script: SalesScript) => void;
  addCRMClient: (client: Omit<CRMClient, 'id' | 'createdAt' | 'logs'>) => void;
  updateCRMClientStatus: (clientId: string, status: CRMClient['status']) => void;
  addCRMClientLog: (clientId: string, content: string, attachmentName?: string, attachmentPath?: string) => void;
  deleteCRMClient: (clientId: string) => void;
  importCRMClients: (data: CRMClient[]) => void;
  clearCache: () => void;
  triggerNotification: (clientName: string, text: string) => void;
  removeNotification: (id: string) => void;
}

export const useStore = create<AppState>((set, get) => {
  // Load initially from localStorage if present
  const loadSavedState = () => {
    try {
      const saved = localStorage.getItem('ip_smart_lead_state');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.settings) {
          parsed.settings = {
            ...parsed.settings,
            deepseekApiKey: KeyStorage.decrypt(parsed.settings.deepseekApiKey || 'DEMO_MODE'),
            qichachaAppKey: KeyStorage.decrypt(parsed.settings.qichachaAppKey || 'DEMO_MODE'),
            qichachaAppSecret: KeyStorage.decrypt(parsed.settings.qichachaAppSecret || 'DEMO_MODE')
          };
        }
        return parsed;
      }
    } catch (e) {
      console.error('Failed to parse saved state from localStorage:', e);
    }
    return null;
  };

  const saved = loadSavedState();

  const defaultCRM: CRMClient[] = [
    {
      id: 'crm-1',
      companyId: 'co-5',
      companyName: '大疆创新',
      industry: 'technology',
      contactName: '陈建国',
      role: '高级专利工程师',
      phone: '13812345678',
      email: 'chen.jianguo@dji.com',
      status: 'meeting',
      nextContactDate: '2026-06-15',
      createdAt: '2026-06-01',
      logs: [
        {
          id: 'log-1-1',
          date: '2026-06-02 09:30',
          content: '电话沟通。陈工对我们提出的“海外无人机避障雷达及超视距通信PCT专利布局”方案非常感兴趣。对方表示其海外代理近期在美因审查意见答复繁琐而堆积。约见下周三在大疆天空之城总部研讨。',
          author: '李经理'
        }
      ]
    },
    {
      id: 'crm-2',
      companyId: 'co-14',
      companyName: '京东方',
      industry: 'technology',
      contactName: '林海燕',
      role: '品牌出海合规总监',
      phone: '15900008888',
      email: 'lynn.lin@boe.com',
      status: 'following',
      nextContactDate: '2026-06-08',
      createdAt: '2026-05-28',
      logs: [
        {
          id: 'log-2-1',
          date: '2026-05-28 14:15',
          content: '通过行业研讨会建立微信联系。林总指出今年欧美车载显示模组海外纠纷频繁，期望引入专业的定制化知产报告。已将初步评估草件发送对方专家团队查阅。',
          author: '李经理'
        }
      ]
    },
    {
      id: 'crm-3',
      companyId: 'co-3',
      companyName: '药明康德',
      industry: 'biomedicine',
      contactName: '张兆瑞',
      role: '新药研究部主任助理',
      phone: '13688881122',
      email: 'zhang_zhaorui@wuxiapptec.com',
      status: 'pending',
      nextContactDate: '2026-06-20',
      createdAt: '2026-06-02',
      logs: []
    }
  ];

  const initialState = {
    companies: saved?.companies || mockCompanies,
    selectedCompanyId: saved?.selectedCompanyId || 'co-5',
    analyses: saved?.analyses || presetAnalyses,
    scripts: saved?.scripts || presetScripts,
    crmClients: saved?.crmClients || defaultCRM,
    settings: saved?.settings || {
      deepseekApiKey: 'DEMO_MODE', // Default to Demo mode so it works out of the box beautifully!
      qichachaAppKey: 'DEMO_MODE',
      qichachaAppSecret: 'DEMO_MODE',
      theme: 'light',
      defaultView: 'dashboard',
      fontSize: 'base'
    },
    activeTab: saved?.activeTab || 'dashboard',
    isSidebarCollapsed: saved?.isSidebarCollapsed || false,
    notificationAlerts: [],
    isAuthenticated: saved?.isRememberMe ? (saved?.isAuthenticated || false) : false,
    isRememberMe: saved?.isRememberMe || false
  };

  const saveToLocal = (updatedState: Partial<AppState>) => {
    const isRem = updatedState.isRememberMe !== undefined ? updatedState.isRememberMe : get().isRememberMe;
    const isAuth = updatedState.isAuthenticated !== undefined ? updatedState.isAuthenticated : get().isAuthenticated;
    const current = {
      companies: get().companies,
      selectedCompanyId: get().selectedCompanyId,
      analyses: get().analyses,
      scripts: get().scripts,
      crmClients: get().crmClients,
      settings: get().settings,
      activeTab: get().activeTab,
      isSidebarCollapsed: get().isSidebarCollapsed,
      isRememberMe: isRem,
      isAuthenticated: isRem ? isAuth : false,
      ...updatedState
    };

    // Encrypt sensitive developer token secrets on persistent write
    const secureSettings = current.settings ? {
      ...current.settings,
      deepseekApiKey: KeyStorage.encrypt(current.settings.deepseekApiKey || 'DEMO_MODE'),
      qichachaAppKey: KeyStorage.encrypt(current.settings.qichachaAppKey || 'DEMO_MODE'),
      qichachaAppSecret: KeyStorage.encrypt(current.settings.qichachaAppSecret || 'DEMO_MODE')
    } : undefined;

    const currentToSave = {
      ...current,
      settings: secureSettings
    };

    try {
      localStorage.setItem('ip_smart_lead_state', JSON.stringify(currentToSave));
    } catch (e) {
      console.error('Failed to save state to localStorage:', e);
    }
  };

  return {
    ...initialState,

    login: (email, password, rememberMe) => {
      if (email === 'admin@lumbyte.com' && password === 'admin123') {
        saveToLocal({ isAuthenticated: true, isRememberMe: rememberMe });
        set({ isAuthenticated: true, isRememberMe: rememberMe });
        return true;
      }
      return false;
    },

    logout: () => {
      saveToLocal({ isAuthenticated: false });
      set({ isAuthenticated: false });
    },

    setSettings: (updatedSettings) => set((state) => {
      const newSettings = { ...state.settings, ...updatedSettings };
      saveToLocal({ settings: newSettings });
      return { settings: newSettings };
    }),

    setSelectedCompanyId: (id) => set(() => {
      saveToLocal({ selectedCompanyId: id });
      return { selectedCompanyId: id };
    }),

    setActiveTab: (tab) => set(() => {
      saveToLocal({ activeTab: tab });
      return { activeTab: tab };
    }),

    setSidebarCollapsed: (collapsed) => set(() => {
      saveToLocal({ isSidebarCollapsed: collapsed });
      return { isSidebarCollapsed: collapsed };
    }),

    addCompany: (company) => set((state) => {
      if (state.companies.some((c) => c.name.toLowerCase() === company.name.toLowerCase() || c.id === company.id)) {
        return {};
      }
      const nextCompanies = [...state.companies, company];
      saveToLocal({ companies: nextCompanies });
      return { companies: nextCompanies };
    }),

    addAnalysisResult: (companyId, result) => set((state) => {
      const nextAnalyses = { ...state.analyses, [companyId]: result };
      saveToLocal({ analyses: nextAnalyses });
      return { analyses: nextAnalyses };
    }),

    addSalesScript: (companyId, script) => set((state) => {
      const nextScripts = { ...state.scripts, [companyId]: script };
      saveToLocal({ scripts: nextScripts });
      return { scripts: nextScripts };
    }),

    addCRMClient: (clientData) => set((state) => {
      const newClient: CRMClient = {
        ...clientData,
        id: `crm-${Date.now()}`,
        createdAt: new Date().toISOString().substring(0, 10),
        logs: []
      };
      const nextCRM = [newClient, ...state.crmClients];
      saveToLocal({ crmClients: nextCRM });
      return { crmClients: nextCRM };
    }),

    updateCRMClientStatus: (clientId, status) => set((state) => {
      const nextCRM = state.crmClients.map((c) => 
        c.id === clientId ? { ...c, status } : c
      );
      saveToLocal({ crmClients: nextCRM });
      return { crmClients: nextCRM };
    }),

    addCRMClientLog: (clientId, content, attachmentName, attachmentPath) => set((state) => {
      const nextCRM = state.crmClients.map((c) => {
        if (c.id === clientId) {
          const newLog = {
            id: `log-${Date.now()}`,
            date: new Date().toISOString().replace('T', ' ').substring(0, 16),
            content,
            author: '销售专家',
            attachmentName,
            attachmentPath
          };
          return {
            ...c,
            logs: [newLog, ...c.logs]
          };
        }
        return c;
      });
      saveToLocal({ crmClients: nextCRM });
      return { crmClients: nextCRM };
    }),

    deleteCRMClient: (clientId) => set((state) => {
      const nextCRM = state.crmClients.filter((c) => c.id !== clientId);
      saveToLocal({ crmClients: nextCRM });
      return { crmClients: nextCRM };
    }),

    importCRMClients: (data) => set((state) => {
      const nextCRM = [...data, ...state.crmClients];
      saveToLocal({ crmClients: nextCRM });
      return { crmClients: nextCRM };
    }),

    clearCache: () => set(() => {
      localStorage.removeItem('ip_smart_lead_state');
      const freshCRM = defaultCRM;
      saveToLocal({
        companies: mockCompanies,
        selectedCompanyId: 'co-5',
        analyses: presetAnalyses,
        scripts: presetScripts,
        crmClients: freshCRM,
        settings: {
          deepseekApiKey: 'DEMO_MODE',
          qichachaAppKey: 'DEMO_MODE',
          qichachaAppSecret: 'DEMO_MODE',
          theme: 'light',
          defaultView: 'dashboard',
          fontSize: 'base'
        },
        activeTab: 'dashboard',
        isAuthenticated: false,
        isRememberMe: false
      });
      return {
        companies: mockCompanies,
        selectedCompanyId: 'co-5',
        analyses: presetAnalyses,
        scripts: presetScripts,
        crmClients: freshCRM,
        settings: {
          deepseekApiKey: 'DEMO_MODE',
          qichachaAppKey: 'DEMO_MODE',
          qichachaAppSecret: 'DEMO_MODE',
          theme: 'light',
          defaultView: 'dashboard',
          fontSize: 'base'
        },
        activeTab: 'dashboard',
        isAuthenticated: false,
        isRememberMe: false
      };
    }),

    triggerNotification: (clientName, text) => set((state) => {
      const newAlert = {
        id: `alert-${Date.now()}`,
        clientName,
        text,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      return {
        notificationAlerts: [newAlert, ...state.notificationAlerts]
      };
    }),

    removeNotification: (id) => set((state) => ({
      notificationAlerts: state.notificationAlerts.filter((a) => a.id !== id)
    }))
  };
});
