/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { useStore } from '../store';
import { CRMClient } from '../types';
import { 
  Building2, User, Phone, Mail, ChevronRight, Search, 
  Plus, FileSpreadsheet, Download, Calendar, Trash2, 
  X, Clock, Bell, PlusCircle
} from 'lucide-react';

const INDUSTRY_LABELS_MAPPED: Record<string, string> = {
  internet: '互联网科技',
  biomedicine: '生物医药',
  technology: '高端制造',
  new_energy: '新能源',
  consumer: '消费零售',
  fintech: '金融科技'
};

const getStatusBadge = (status: CRMClient['status'], isLight: boolean) => {
  const map: Record<CRMClient['status'], { label: string; light: string; dark: string }> = {
    pending: { label: '潜在商机', light: 'bg-slate-100 text-slate-600 border-slate-200', dark: 'bg-slate-500/10 text-slate-400 border-slate-500/20 font-bold' },
    following: { label: '意向联络', light: 'bg-blue-50 text-[#2563EB] border-blue-105', dark: 'bg-blue-500/10 text-blue-450 border-blue-500/20 font-bold' },
    meeting: { label: '技术诊断', light: 'bg-indigo-50 text-indigo-700 border-indigo-100', dark: 'bg-purple-500/10 text-purple-400 border-purple-500/20 font-bold' },
    quoted: { label: '商务报价', light: 'bg-amber-50 text-amber-750 border-amber-100', dark: 'bg-amber-500/10 text-amber-400 border-amber-500/20' },
    won: { label: '已签约', light: 'bg-emerald-50 text-emerald-850 border-emerald-100', dark: 'bg-emerald-505/10 text-emerald-400 border-emerald-505/20 font-bold' },
    lost: { label: '冷冻/流失', light: 'bg-rose-50 text-rose-700 border-rose-105', dark: 'bg-red-500/10 text-red-400 border-red-500/20 font-bold' }
  };
  const val = map[status] || map.pending;
  return {
    label: val.label,
    classStr: val[isLight ? 'light' : 'dark']
  };
};

export default function CRM() {
  const { 
    settings,
    companies, 
    crmClients, 
    addCRMClient, 
    updateCRMClientStatus, 
    addCRMClientLog, 
    deleteCRMClient, 
    importCRMClients, 
    triggerNotification 
  } = useStore();

  const isLight = settings.theme === 'light';

  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<CRMClient['status'] | 'all'>('all');
  const [selectedClientId, setSelectedClientId] = useState<string | null>(null);

  // New Client Form Modal states with correct vocabulary
  const [showAddModal, setShowAddModal] = useState(false);
  const [newClientCompanyId, setNewClientCompanyId] = useState(companies[0]?.id || '');
  const [newClientContact, setNewClientContact] = useState('');
  const [newClientRole, setNewClientRole] = useState('知产权技术负责人');
  const [newClientPhone, setNewClientPhone] = useState('');
  const [newClientEmail, setNewClientEmail] = useState('');
  const [newClientStatus, setNewClientStatus] = useState<CRMClient['status']>('pending');

  // Follow-up Log form states (inside sidebar) with correct vocabulary
  const [newLogContent, setNewLogContent] = useState('');
  const [newLogFile, setNewLogFile] = useState('');

  // Selected client details
  const selectedClient = useMemo(() => {
    return crmClients.find(c => c.id === selectedClientId) || null;
  }, [crmClients, selectedClientId]);

  // Filters
  const filteredClients = useMemo(() => {
    let result = [...crmClients];

    if (filterStatus !== 'all') {
      result = result.filter(c => c.status === filterStatus);
    }

    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      result = result.filter(c => 
        c.companyName.toLowerCase().includes(q) || 
        c.contactName.toLowerCase().includes(q) || 
        c.phone.includes(q)
      );
    }

    return result;
  }, [crmClients, filterStatus, searchQuery]);

  const handleOpenAddModal = () => {
    if (companies.length > 0) {
      setNewClientCompanyId(companies[0].id);
    }
    setNewClientContact('');
    setNewClientRole('研发部副总裁');
    setNewClientPhone('');
    setNewClientEmail('');
    setNewClientStatus('pending');
    setShowAddModal(true);
  };

  const handleSaveNewClient = (e: React.FormEvent) => {
    e.preventDefault();
    const targetedCo = companies.find(c => c.id === newClientCompanyId);
    if (!targetedCo) return;

    if (!newClientContact.trim() || !newClientPhone.trim()) {
      triggerNotification('校验失败', '请完整填写关键决策人及外呼直拨手机！');
      return;
    }

    addCRMClient({
      companyId: targetedCo.id,
      companyName: targetedCo.name,
      industry: targetedCo.industry,
      contactName: newClientContact,
      role: newClientRole,
      phone: newClientPhone,
      email: newClientEmail || `ip_partner@${targetedCo.id}.com`,
      status: newClientStatus
    });

    setShowAddModal(false);
    triggerNotification('商机已录入', `已成功将 ${targetedCo.name} 纳入跟进流程，系统已自动建立初始风险档案。`);
  };

  const handleAddLogSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClientId || !newLogContent.trim()) return;

    addCRMClientLog(
      selectedClientId, 
      newLogContent, 
      newLogFile ? newLogFile.substring(newLogFile.lastIndexOf('/') + 1) : undefined,
      newLogFile ? newLogFile : undefined
    );

    setNewLogContent('');
    setNewLogFile('');
    triggerNotification('客情日志已登记', '本次会谈纪要已被安全暂存入库。');
  };

  const handleExportCSV = () => {
    if (crmClients.length === 0) return;

    const headers = ['CRM编号', '企业名称', '行业', '决策人', '职位', '联系电话', '邮箱', '跟进流转状态', '创建日期'];
    const rows = crmClients.map(c => [
      c.id,
      c.companyName,
      INDUSTRY_LABELS_MAPPED[c.industry] || c.industry,
      c.contactName,
      c.role,
      c.phone,
      c.email,
      getStatusBadge(c.status, isLight).label,
      c.createdAt
    ]);

    const csvContent = "data:text/csv;charset=utf-8,\uFEFF" 
      + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `LumByte_IP客管系统_CRM跟进大池_${new Date().toISOString().substring(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    triggerNotification('导出已完成', '已成功生成本地 CRM 数据表备份。');
  };

  const handleImportCSVData = () => {
    const mockImports: CRMClient[] = [
      {
        id: `crm-imp-1`,
        companyId: 'co-11',
        companyName: '比亚迪汽车工业有限公司',
        industry: 'new_energy',
        contactName: '钟科峰',
        role: '出口专利法务总监',
        phone: '13555544433',
        email: 'zhong.kf@byd.com',
        status: 'pending',
        createdAt: '2026-06-02',
        logs: []
      },
      {
        id: `crm-imp-2`,
        companyId: 'co-12',
        companyName: '小米微波通信技术有限公司',
        industry: 'technology',
        contactName: '雷小军',
        role: '生态链专利合作部投融官',
        phone: '18889998811',
        email: 'lei.xiaojun@xiaomi.com',
        status: 'quoted',
        createdAt: '2026-06-02',
        logs: [
          {
            id: 'log-imp-1',
            date: '2026-06-02 12:00',
            content: '委派商务合伙人前往其中关村总部，针对PCT海外加速方案进行了方案呈递和商务报价沟通，反馈积极。',
            author: '专人数据恢复'
          }
        ]
      }
    ];

    importCRMClients(mockImports);
    triggerNotification('数据已恢复', '已成功将 2 家特级战略客户档案导入客管大池。');
  };

  const handleTriggerInstantClock = (clientName: string) => {
    triggerNotification(`${clientName} 闹铃设定中`, '5秒内自动流转排程闹铃提示。');
    setTimeout(() => {
      triggerNotification('⏰ 待办提醒', `【高优先代办】请立即跟进 ${clientName}，核对 PCT 申报的一审反馈结果！`);
    }, 5000);
  };

  const wrapperClass = isLight 
    ? "bg-white border-[#E5E7EB] text-[#111827] shadow-sm" 
    : "bg-[#1E293B]/70 border-[#334155] text-slate-100";

  return (
    <div className="space-y-6 relative font-sans text-xs">
      
      {/* Top action grid with exact B2B design formatting */}
      <div id="crm-controls" className={`p-4 border rounded-xl flex flex-col md:flex-row gap-4 justify-between items-stretch md:items-center ${wrapperClass}`}>
        
        {/* Search Input */}
        <div className="relative flex-1 text-slate-400 font-semibold">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
          <input 
            type="text" 
            placeholder="在库检索联系人、外呼电话、目标企业商号..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className={`w-full rounded-lg py-2 pl-9 pr-4 text-xs font-semibold focus:outline-none transition-all ${
              isLight 
                ? 'bg-slate-50 border border-[#E5E7EB] text-[#111827] focus:border-[#2563EB] focus:bg-white focus:ring-2 focus:ring-blue-100' 
                : 'bg-[#0f172a]/40 border border-[#334155] text-slate-100 focus:border-[#2563EB]'
            }`}
          />
        </div>

        {/* Action button set */}
        <div className="flex flex-wrap items-center gap-2">
          <button 
            type="button"
            onClick={handleImportCSVData}
            className={`px-3 py-2 border rounded-xl font-bold flex items-center gap-1 cursor-pointer transition-colors ${
              isLight ? 'bg-slate-50 border-slate-200 text-[#4B5563] hover:bg-slate-100' : 'bg-white/5 border-white/5 text-slate-300'
            }`}
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-650" />
            快速数据包导入
          </button>

          <button 
            type="button"
            onClick={handleExportCSV}
            className={`px-3 py-2 border rounded-xl font-bold flex items-center gap-1 cursor-pointer transition-colors ${
              isLight ? 'bg-slate-50 border-slate-200 text-[#4B5563] hover:bg-slate-100' : 'bg-white/5 border-white/5 text-slate-300'
            }`}
          >
            <Download className="w-4 h-4 text-blue-600" />
            数据导出 (Excel/CSV)
          </button>

          <button 
            type="button"
            onClick={handleOpenAddModal}
            className="px-4 py-2 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-bold rounded-xl transition-all shadow-md shadow-blue-500/10 flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4.5 h-4.5" />
            新建录入
          </button>
        </div>
      </div>

      {/* Main CRM Table split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left client List panel */}
        <div className={`transition-all duration-300 ${selectedClientId ? 'lg:col-span-7 xl:col-span-8' : 'lg:col-span-12'} space-y-4`}>
          
          {/* Status filtering selector chips with exact custom labels mappings */}
          <div className="flex gap-1 overflow-x-auto p-1 rounded-xl border text-[11px] whitespace-nowrap bg-indigo-50/50 border-indigo-100/50 font-bold">
            <button 
              type="button"
              onClick={() => setFilterStatus('all')}
              className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${filterStatus === 'all' ? 'bg-white shadow text-[#2563EB] font-black' : 'text-slate-550 hover:text-slate-800'}`}
            >
              全部总览 ({crmClients.length})
            </button>
            {['pending', 'following', 'meeting', 'quoted', 'won', 'lost'].map((stKey) => {
              const info = getStatusBadge(stKey as any, true);
              const count = crmClients.filter(c => c.status === stKey).length;
              return (
                <button
                  key={stKey}
                  type="button"
                  onClick={() => setFilterStatus(stKey as any)}
                  className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                    filterStatus === stKey 
                      ? 'bg-white shadow text-[#2563EB] font-black border border-indigo-50' 
                      : 'text-slate-500 hover:text-slate-700'
                  }`}
                >
                  {info.label} ({count})
                </button>
              );
            })}
          </div>

          {/* Core Table */}
          <div className={`border rounded-xl overflow-hidden overflow-x-auto ${isLight ? 'bg-white border-[#E5E7EB]' : 'bg-[#1E293B]/70 border-[#334155]'}`}>
            <table className="w-full text-left font-sans border-collapse">
              <thead className={`border-b text-[10px] uppercase font-bold text-slate-400 ${isLight ? 'bg-[#F9FAFB] border-[#E5E7EB]' : 'bg-white/[0.02]/30 border-white/5'}`}>
                <tr>
                  <th className="p-4 text-xs font-bold">跟进客户企业 / 所属版图</th>
                  <th className="p-4 text-xs font-bold">决策人 / 核心职位</th>
                  <th className="p-4 text-xs font-bold">管辖销售阶段</th>
                  <th className="p-4 text-xs font-bold">下次排程</th>
                  <th className="p-4 text-center text-xs font-bold">跟进次数</th>
                  <th className="p-4 text-right text-xs font-bold">操作项</th>
                </tr>
              </thead>
              <tbody className={`divide-y font-bold ${isLight ? 'divide-slate-100 text-[#111827]' : 'divide-white/5 text-slate-300'}`}>
                {filteredClients.map((client) => {
                  const badge = getStatusBadge(client.status, isLight);
                  return (
                    <tr 
                      key={client.id}
                      onClick={() => setSelectedClientId(client.id)}
                      className={`cursor-pointer transition-all ${
                        selectedClientId === client.id 
                          ? (isLight ? 'bg-blue-50/70 font-bold border-l-4 border-l-[#2563EB]' : 'bg-[#2563EB]/10') 
                          : (isLight ? 'hover:bg-slate-50/70' : 'hover:bg-white/[0.01]')
                      }`}
                    >
                      <td className="p-4">
                        <div className="flex items-center gap-2.5">
                          <Building2 className={`w-4 h-4 ${isLight ? 'text-blue-600' : 'text-slate-400'}`} />
                          <div className="min-w-0">
                            <span className={`font-black block text-sm ${isLight ? 'text-[#111827]' : 'text-slate-100'}`}>{client.companyName}</span>
                            <span className="text-[10px] text-slate-400 font-bold">{INDUSTRY_LABELS_MAPPED[client.industry] || client.industry}</span>
                          </div>
                        </div>
                      </td>
                      <td className="p-4">
                        <div>
                          <span className={`font-black block ${isLight ? 'text-slate-800' : 'text-slate-100'}`}>{client.contactName}</span>
                          <span className="text-[10px] text-slate-450 font-semibold block">{client.role}</span>
                        </div>
                      </td>
                      <td className="p-4">
                        <span className={`px-2.5 py-1 rounded-md border text-[10px] font-bold ${badge.classStr}`}>
                          {badge.label}
                        </span>
                      </td>
                      <td className="p-4 font-mono font-black text-slate-600 text-xs">
                        {client.nextContactDate ? (
                          <div className="flex items-center gap-1.5 text-blue-600">
                            <Calendar className="w-3.5 h-3.5 text-[#2563EB]" />
                            <span>{client.nextContactDate}</span>
                          </div>
                        ) : '暂未排定'}
                      </td>
                      <td className="p-4 text-center">
                        <span className={`px-2 py-0.5 rounded-full font-mono text-[10px] font-bold border ${isLight ? 'bg-slate-50 border-slate-200 text-slate-500' : 'bg-white/5 border-white/5 text-slate-400'}`}>
                          {client.logs.length} 条
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <button 
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedClientId(client.id);
                          }}
                          className={`p-1 px-2.5 border rounded-lg font-black text-[10px] inline-flex items-center gap-1 cursor-pointer transition-colors ${
                            isLight ? 'bg-white border-[#E5E7EB] text-[#4B5563] hover:bg-slate-50' : 'bg-white/5 border-white/10 text-slate-250'
                          }`}
                        >
                          工作合拢
                          <ChevronRight className="w-3 h-3" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {filteredClients.length === 0 && (
              <div className="p-16 text-center text-slate-450 font-bold">
                <Building2 className="w-12 h-12 mx-auto opacity-10 mb-2" />
                当前检索区内暂无相关记录，请调整筛选条件重新检索
              </div>
            )}
          </div>
        </div>

        {/* Right slide-out Inspect Panel with correct labels */}
        {selectedClientId && selectedClient && (
          <div className={`lg:col-span-5 xl:col-span-4 p-5 rounded-xl border space-y-5 animate-in slide-in-from-right-5 duration-200 ${wrapperClass}`}>
            
            <div className={`flex justify-between items-start border-b pb-3 ${isLight ? 'border-slate-100' : 'border-white/5'}`}>
              <div>
                <span className="text-[9px] text-[#9CA3AF] font-bold block mb-0.5">DETAIL // 客户跟进纪要管理</span>
                <h3 className="font-black text-sm text-slate-900">{selectedClient.companyName}</h3>
              </div>
              <button 
                type="button"
                onClick={() => setSelectedClientId(null)}
                className="p-1 hover:bg-slate-100 rounded-lg cursor-pointer text-slate-400"
              >
                <X className="w-4 h-4 text-slate-400 font-black" />
              </button>
            </div>

            {/* Stage actions form config */}
            <div className="space-y-4 font-bold">
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="space-y-1">
                  <span className="text-[10px] text-slate-400 font-bold">跟进状态分类</span>
                  <select 
                    value={selectedClient.status}
                    onChange={(e) => updateCRMClientStatus(selectedClient.id, e.target.value as any)}
                    className={`w-full rounded-lg p-2 text-xs font-black focus:outline-none focus:border-[#2563EB] cursor-pointer ${
                      isLight ? 'bg-slate-50 border border-slate-205 text-[#111827]' : 'bg-slate-900 border border-white/10 text-slate-200'
                    }`}
                  >
                    <option value="pending">潜在商机</option>
                    <option value="following">意向联络</option>
                    <option value="meeting">技术诊断</option>
                    <option value="quoted">商务报价</option>
                    <option value="won">已签约</option>
                    <option value="lost">冷冻/流失</option>
                  </select>
                </div>

                <div className="space-y-1 text-xs">
                  <span className="text-[10px] text-slate-400 font-bold">下次排程</span>
                  <input 
                    type="date"
                    value={selectedClient.nextContactDate || ''}
                    onChange={(e) => {
                      useStore.setState(state => {
                        const nextClients = state.crmClients.map(c => 
                          c.id === selectedClient.id ? { ...c, nextContactDate: e.target.value } : c
                        );
                        return { crmClients: nextClients };
                      });
                    }}
                    className={`w-full rounded-lg p-1.5 text-xs font-black font-mono focus:outline-none focus:border-[#2563EB] ${
                      isLight ? 'bg-slate-50 border border-slate-205 text-[#111827]' : 'bg-slate-900 border border-white/10 text-slate-200'
                    }`}
                  />
                </div>
              </div>

              {/* Profiles */}
              <div className={`p-4 rounded-xl border text-xs space-y-3 ${isLight ? 'bg-slate-50 border-slate-200/80 text-slate-700' : 'bg-white/[0.012] border-white/5 text-slate-300'}`}>
                <div className="flex items-center gap-2">
                  <User className="w-3.5 h-3.5 text-[#2563EB]" />
                  <span className="font-bold">{selectedClient.contactName} - <b className="font-black text-slate-900">{selectedClient.role}</b></span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-[#2563EB]" />
                  <span className="font-black font-mono text-slate-800">{selectedClient.phone}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 text-[#2563EB]" />
                  <span className="font-bold font-mono text-slate-600">{selectedClient.email}</span>
                </div>

                <div className={`pt-2.5 border-t flex gap-2 ${isLight ? 'border-slate-200' : 'border-white/5'}`}>
                  <button 
                    type="button"
                    onClick={() => handleTriggerInstantClock(selectedClient.contactName)}
                    className="flex-grow py-1.5 bg-[#2563EB] hover:bg-[#1D4ED8] text-white rounded-lg text-[10px] font-bold transition-all flex items-center justify-center gap-1 shadow-sm cursor-pointer"
                  >
                    <Bell className="w-3 h-3 text-white" />
                    设置闹铃
                  </button>
                  <button 
                    type="button"
                    onClick={() => {
                      if (confirm('确认归档此客户的所有CRM活动记录与跟进阶段？')) {
                        deleteCRMClient(selectedClient.id);
                        setSelectedClientId(null);
                        triggerNotification('已彻底归档', '企业档案信息已成功移出客管大盘。');
                      }
                    }}
                    className="p-1 px-2.5 bg-rose-50 text-rose-700 hover:bg-rose-500 hover:text-white rounded-lg border border-rose-200 transition-colors cursor-pointer"
                    title="归档企业档案"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

            </div>

            {/* Add logs timeline */}
            <form onSubmit={handleAddLogSubmit} className={`space-y-2 pt-3 border-t text-xs ${isLight ? 'border-slate-100' : 'border-white/5'}`}>
              <div className="flex justify-between items-center text-[9px] text-[#9CA3AF] font-bold font-mono">
                <span>NEW ACTION RECORD // 建置新跟进纪要</span>
                <Clock className="w-3.5 h-3.5 text-slate-400" />
              </div>
              <textarea
                placeholder="键入与此决策负责人的面谈纪要、代理意向及后续推进备忘..."
                value={newLogContent}
                onChange={(e) => setNewLogContent(e.target.value)}
                required
                className={`w-full h-16 rounded-lg p-2 text-xs font-bold focus:outline-none focus:border-[#2563EB] resize-none border ${
                  isLight ? 'bg-white border-slate-200 text-[#111827]' : 'bg-slate-900 border-white/10 text-slate-100'
                }`}
              ></textarea>
              
              <div className="flex items-center gap-2">
                <input 
                  type="text"
                  placeholder="关联的文档/材料(路径), e.g. C:/Patent/Form_V2.pdf"
                  value={newLogFile}
                  onChange={(e) => setNewLogFile(e.target.value)}
                  className={`flex-1 rounded-lg py-1.5 px-2 text-[10px] font-mono focus:outline-none border ${
                    isLight ? 'bg-[#F9FAFB] border-slate-205 text-[#111827]' : 'bg-[#0f172a] border-white/5 text-slate-105'
                  }`}
                />
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-[10px] font-bold rounded-lg cursor-pointer transition-colors shadow-sm"
                >
                  确认保存
                </button>
              </div>
            </form>

            {/* History timeline log list */}
            <div className={`pt-3 border-t space-y-2.5 ${isLight ? 'border-indigo-50' : 'border-white/5'}`}>
              <span className="text-[9px] text-slate-400 uppercase tracking-widest font-black block">跟进足迹日志 ({selectedClient.logs.length})</span>
              <div className="max-h-[150px] overflow-y-auto space-y-3 pr-1 custom-scrollbar">
                {selectedClient.logs.map((log) => (
                  <div key={log.id} className={`p-2.5 rounded-lg border-b text-[11px] space-y-1 relative ${
                    isLight ? 'bg-slate-55/50 border-slate-150' : 'bg-white/[0.012] border-white/5'
                  }`}>
                    <div className="flex justify-between text-[9px] text-slate-400 font-bold font-mono">
                      <span>{log.author}</span>
                      <span>{log.date}</span>
                    </div>
                    <p className="text-slate-650 font-bold leading-normal">{log.content}</p>
                    {log.attachmentName && (
                      <div className="flex items-center gap-1 text-[9px] text-blue-700 bg-blue-50/50 p-1 rounded border border-blue-100 max-w-[200px] truncate">
                        <span className="truncate">{log.attachmentName}</span>
                      </div>
                    )}
                  </div>
                ))}
                {selectedClient.logs.length === 0 && (
                  <div className="p-4 text-center text-slate-400 font-bold text-[11px]">
                    该客户暂无历史纪要记录，请尽快拨号联络。
                  </div>
                )}
              </div>
            </div>

          </div>
        )}

      </div>

      {/* New Client Modal with exact requested labels */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white border border-[#E5E7EB] rounded-xl w-full max-w-md p-6 space-y-4 animate-in zoom-in-95 duration-100 text-[#111827]">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="font-black text-sm flex items-center gap-2 text-[#2563EB]">
                <PlusCircle className="w-5 h-5 text-[#2563EB]" />
                建档潜在商机项目
              </h3>
              <button 
                type="button"
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-slate-650 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveNewClient} className="space-y-4 text-xs font-bold">
              <div className="space-y-1">
                <label className="text-slate-500 font-bold">关联大池企业</label>
                <select
                  value={newClientCompanyId}
                  onChange={(e) => setNewClientCompanyId(e.target.value)}
                  className="bg-slate-50 border border-[#E5E7EB] w-full rounded-lg p-2.5 text-[#111827] focus:outline-none focus:border-[#2563EB] cursor-pointer"
                >
                  {companies.map(co => (
                    <option key={co.id} value={co.id}>{co.name} (热度:{co.heatScore}%)</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-slate-500 font-bold">关键决策人 *</label>
                  <input 
                    type="text"
                    required
                    placeholder="e.g. 钟主管"
                    value={newClientContact}
                    onChange={(e) => setNewClientContact(e.target.value)}
                    className="bg-slate-50 border border-[#E5E7EB] w-full rounded-lg p-2.5 text-[#111827] focus:outline-none focus:border-[#2563EB]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-slate-500 font-bold">核心职位</label>
                  <input 
                    type="text"
                    placeholder="e.g. 专利部主管 / 副总裁"
                    value={newClientRole}
                    onChange={(e) => setNewClientRole(e.target.value)}
                    className="bg-slate-50 border border-[#E5E7EB] w-full rounded-lg p-2.5 text-[#111827] focus:outline-none focus:border-[#2563EB]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-slate-500 font-bold">外呼直拨(特定号码) *</label>
                  <input 
                    type="text"
                    required
                    placeholder="e.g. 13811112222"
                    value={newClientPhone}
                    onChange={(e) => setNewClientPhone(e.target.value)}
                    className="bg-slate-50 border border-[#E5E7EB] w-full rounded-lg p-2.5 text-[#111827] font-mono focus:outline-none focus:border-[#2563EB]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-slate-500 font-bold">商务邮箱</label>
                  <input 
                    type="email"
                    placeholder="e.g. ip@firm.com"
                    value={newClientEmail}
                    onChange={(e) => setNewClientEmail(e.target.value)}
                    className="bg-slate-50 border border-[#E5E7EB] w-full rounded-lg p-2.5 text-[#111827] font-mono focus:outline-none focus:border-[#2563EB]"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-slate-500 font-bold">跟进流转状态</label>
                <div className="grid grid-cols-3 gap-2">
                  {['pending', 'following', 'meeting'].map((stKey) => {
                    const pillColor = getStatusBadge(stKey as any, true);
                    return (
                      <button
                        key={stKey}
                        type="button"
                        onClick={() => setNewClientStatus(stKey as any)}
                        className={`p-2 rounded-lg border text-center font-bold font-sans cursor-pointer transition-all ${
                          newClientStatus === stKey 
                            ? 'bg-blue-105 border-[#2563EB] text-[#2563EB] ring-2 ring-blue-100 font-bold' 
                            : 'bg-slate-50 border-slate-200 text-slate-500 hover:bg-slate-100'
                        }`}
                      >
                        {pillColor.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex gap-2 justify-end">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-650 rounded-lg cursor-pointer font-bold transition-all"
                >
                  返回
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold rounded-lg transition-colors cursor-pointer"
                >
                  确认保存
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
