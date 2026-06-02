/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { useStore } from '../store';
import { Company } from '../types';
import { 
  Search, Grid, List, Check, ArrowUpDown, Plus, 
  Sparkles, Building, UserCheck
} from 'lucide-react';

const INDUSTRY_LABELS: Record<string, { label: string; lightColor: string; darkColor: string }> = {
  internet: { label: '互联网科技', lightColor: 'bg-emerald-50 text-emerald-700 border-emerald-100', darkColor: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/20' },
  biomedicine: { label: '生物医药', lightColor: 'bg-[#EEF2FF] text-[#4F46E5] border-[#DDECFF]', darkColor: 'bg-indigo-500/15 text-indigo-400 border-indigo-500/20' },
  technology: { label: '高端制造', lightColor: 'bg-blue-50 text-blue-700 border-blue-100', darkColor: 'bg-cyan-500/15 text-cyan-400 border-cyan-500/20' },
  new_energy: { label: '新能源', lightColor: 'bg-teal-50 text-teal-700 border-teal-100', darkColor: 'bg-teal-500/15 text-teal-400 border-teal-500/20' },
  consumer: { label: '消费零售', lightColor: 'bg-rose-50 text-rose-700 border-rose-100', darkColor: 'bg-fuchsia-500/15 text-fuchsia-400 border-fuchsia-500/20' },
  fintech: { label: '金融科技', lightColor: 'bg-amber-50 text-amber-700 border-amber-100', darkColor: 'bg-amber-500/15 text-amber-400 border-amber-500/20' }
};

export default function Explore() {
  const { 
    settings,
    companies, 
    crmClients, 
    addCompany,
    addCRMClient, 
    setSelectedCompanyId, 
    setActiveTab, 
    triggerNotification 
  } = useStore();

  const isLight = settings.theme === 'light';

  const [searchQuery, setSearchQuery] = useState('');
  const [searchingQcc, setSearchingQcc] = useState(false);
  const [selectedIndustries, setSelectedIndustries] = useState<string[]>([]);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = useState<'patentCount' | 'heatScore' | 'name'>('heatScore');
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc');

  const handleQccSearch = async () => {
    if (!searchQuery.trim()) return;
    setSearchingQcc(true);
    try {
      const response = await fetch('/api/qichacha', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-qcc-appkey': settings.qichachaAppKey || '',
          'x-qcc-appsecret': settings.qichachaAppSecret || ''
        },
        body: JSON.stringify({ companyName: searchQuery.trim() })
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || '企查查数据通道异常');
      }

      const data = await response.json();
      if (!data.company) {
        throw new Error('未检索到该公司的相关工商记录');
      }

      // Add to store
      addCompany(data.company);
      
      triggerNotification(
        '企查查数据拉取已完成', 
        `已成功建立‘${data.company.name}’工商与知产底座（包含：${data.company.patentCount}件专利、${data.company.trademarkCount}件商标），您可立即对其发起大模型评估。`
      );

      // Select and redirect to automated analysis
      handleAnalyzeImmediate(data.company.id);

    } catch (err: any) {
      console.error(err);
      triggerNotification('企查查查询未成功', err.message || '通信阻碍，请检查凭证设置后再试。');
    } finally {
      setSearchingQcc(false);
    }
  };

  // Multi-select industry helper
  const toggleIndustry = (industry: string) => {
    if (selectedIndustries.includes(industry)) {
      setSelectedIndustries(selectedIndustries.filter(i => i !== industry));
    } else {
      setSelectedIndustries([...selectedIndustries, industry]);
    }
  };

  // Check if company is already added in CRM
  const isCompanyInCRM = (companyId: string) => {
    return crmClients.some(client => client.companyId === companyId);
  };

  const handleAddToCRM = (company: Company) => {
    if (isCompanyInCRM(company.id)) return;

    addCRMClient({
      companyId: company.id,
      companyName: company.name,
      industry: company.industry,
      contactName: '高工',
      role: '研发副总裁 / 知识产权对接人',
      phone: '13811992288',
      email: `ip_partner@${company.id}.com`,
      status: 'pending' // Maps to Potential Lead
    });

    triggerNotification(company.name, '已成功将该企业加入跟进，当前跟进流程已流转至[潜在商机]阶段');
  };

  const handleAnalyzeImmediate = (companyId: string) => {
    setSelectedCompanyId(companyId);
    setActiveTab('analysis');
    triggerNotification('诊断机制已就绪', '已为该企业创建智能风险评估并生成雷达指标。');
  };

  // Filter and Sort algorithm
  const filteredAndSortedCompanies = useMemo(() => {
    let result = [...companies];

    // Search query
    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      result = result.filter(c => 
        c.name.toLowerCase().includes(q) || 
        c.description.toLowerCase().includes(q)
      );
    }

    // Category multiple filters
    if (selectedIndustries.length > 0) {
      result = result.filter(c => selectedIndustries.includes(c.industry));
    }

    // Sorters
    result.sort((a, b) => {
      let valA = a[sortBy];
      let valB = b[sortBy];

      if (typeof valA === 'string' && typeof valB === 'string') {
        return sortOrder === 'asc' 
          ? valA.localeCompare(valB) 
          : valB.localeCompare(valA);
      } else {
        return sortOrder === 'asc'
          ? (valA as number) - (valB as number)
          : (valB as number) - (valA as number);
      }
    });

    return result;
  }, [companies, searchQuery, selectedIndustries, sortBy, sortOrder]);

  const toggleSort = (field: 'patentCount' | 'heatScore' | 'name') => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc');
    } else {
      setSortBy(field);
      setSortOrder('desc');
    }
  };

  const wrapperClass = isLight 
    ? "bg-white border-[#E5E7EB] shadow-sm text-[#111827]" 
    : "bg-[#1E293B]/70 border-[#334155] text-slate-100";

  return (
    <div className="space-y-6 font-sans">
      
      {/* Top Filter and Search Matrix with exact user wording */}
      <div id="filter-wrapper" className={`p-5 rounded-xl border space-y-4 ${wrapperClass}`}>
        <div className="flex flex-col md:flex-row gap-4 justify-between items-start md:items-center">
          
          {/* Search Inputs with integrated Qichacha query action button */}
          <div className="flex gap-2 w-full md:flex-1">
            <div className="relative flex-1 text-slate-400">
              <Search className="absolute left-3.5 top-3 w-4 h-4 text-[#9CA3AF]" />
              <input 
                type="text" 
                placeholder="请输入企业姓名，或直接连线企查查实时检索立户..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    handleQccSearch();
                  }
                }}
                className={`w-full rounded-xl py-2.5 pl-10 pr-4 text-xs font-semibold focus:outline-none transition-all ${
                  isLight 
                    ? 'bg-[#F9FAFB] border border-[#E5E7EB] text-[#111827] focus:border-[#2563EB] focus:bg-white focus:ring-4 focus:ring-blue-100' 
                    : 'bg-[#0F172A]/80 border border-[#334155] text-slate-100 focus:border-[#2563EB] focus:bg-[#0F172A]'
                }`}
              />
            </div>
            
            <button
              onClick={handleQccSearch}
              disabled={searchingQcc || !searchQuery.trim()}
              className="px-5 py-2.5 bg-[#2563EB] hover:bg-[#1D4ED8] disabled:bg-slate-300 disabled:cursor-not-allowed text-white text-xs font-bold rounded-xl transition-all shadow-md flex items-center gap-1.5 shrink-0 whitespace-nowrap"
            >
              {searchingQcc ? (
                <span className="flex items-center gap-1">正在加载，请稍候...</span>
              ) : (
                <>
                  <Building className="w-4 h-4" />
                  查询企业
                </>
              )}
            </button>
          </div>

          {/* Sorters and View Modes */}
          <div className="flex items-center gap-3 w-full md:w-auto shrink-0 justify-end">
            
            {/* View Mode Toggle */}
            <div className={`flex p-1 rounded-lg border ${isLight ? 'bg-slate-100 border-[#E5E7EB]' : 'bg-slate-900 border-[#334155]'}`}>
              <button 
                type="button"
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded-md transition-colors cursor-pointer ${viewMode === 'grid' ? (isLight ? 'bg-white shadow text-[#2563EB] font-bold' : 'bg-slate-800 text-white') : 'text-slate-400 hover:text-slate-200'}`}
                title="网格视图"
              >
                <Grid className="w-4 h-4" />
              </button>
              <button 
                type="button"
                onClick={() => setViewMode('list')}
                className={`p-1.5 rounded-md transition-colors cursor-pointer ${viewMode === 'list' ? (isLight ? 'bg-white shadow text-[#2563EB] font-bold' : 'bg-slate-800 text-white') : 'text-slate-400 hover:text-slate-200'}`}
                title="列表视图"
              >
                <List className="w-4 h-4" />
              </button>
            </div>

            {/* Sorters buttons with exact user-requested sort title */}
            <div className="flex gap-2">
              <button 
                type="button"
                onClick={() => toggleSort('heatScore')}
                className={`text-xs px-3 py-1.5 rounded-lg border flex items-center gap-1.5 transition-all cursor-pointer font-bold ${
                  sortBy === 'heatScore'
                    ? 'bg-blue-50 border-blue-200 text-[#2563EB]'
                    : (isLight ? 'bg-white border-[#E5E7EB] text-[#4B5563] hover:bg-slate-50' : 'bg-slate-800 border-[#334155] text-slate-300')
                }`}
              >
                <ArrowUpDown className="w-3 h-3" /> 按评估热度排序 {sortBy === 'heatScore' && (sortOrder === 'desc' ? '↓' : '↑')}
              </button>
              <button 
                type="button"
                onClick={() => toggleSort('patentCount')}
                className={`text-xs px-3 py-1.5 rounded-lg border flex items-center gap-1.5 transition-all cursor-pointer font-bold ${
                  sortBy === 'patentCount'
                    ? 'bg-blue-50 border-blue-200 text-[#2563EB]'
                    : (isLight ? 'bg-white border-[#E5E7EB] text-[#4B5563] hover:bg-slate-50' : 'bg-slate-800 border-[#334155] text-slate-300')
                }`}
              >
                <ArrowUpDown className="w-3 h-3" /> 按专利总量排序 {sortBy === 'patentCount' && (sortOrder === 'desc' ? '↓' : '↑')}
              </button>
            </div>

          </div>
        </div>

        {/* Industry Multi-select Options with specified filter title */}
        <div className={`flex flex-wrap items-center gap-2 pt-3 border-t text-xs ${isLight ? 'border-slate-100' : 'border-[#334155]'}`}>
          <span className="text-[#4B5563] font-bold mr-2">战略版图：</span>
          {Object.entries(INDUSTRY_LABELS).map(([key, val]) => {
            const isSelected = selectedIndustries.includes(key);
            const colInfo = isLight ? val.lightColor : val.darkColor;
            return (
              <button
                key={key}
                type="button"
                onClick={() => toggleIndustry(key)}
                className={`px-3 py-1 rounded-full text-xs font-semibold border transition-all flex items-center gap-1 cursor-pointer ${
                  isSelected 
                    ? 'bg-[#2563EB] border-[#2563EB] text-white' 
                    : (isLight ? 'bg-slate-50 border-[#E5E7EB] text-[#4B5563] hover:bg-slate-100' : 'bg-white/5 border-white/5 text-slate-400')
                }`}
              >
                {isSelected && <Check className="w-3 h-3" />}
                {val.label}
              </button>
            );
          })}
          {selectedIndustries.length > 0 && (
            <button 
              type="button"
              onClick={() => setSelectedIndustries([])}
              className="text-[#2563EB] hover:text-[#1D4ED8] font-bold underline pl-2 cursor-pointer"
            >
              放弃筛选条件
            </button>
          )}
        </div>

      </div>

      {/* Grid rendering mode */}
      {viewMode === 'grid' ? (
        <div id="grid-list-view" className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {filteredAndSortedCompanies.map((company) => {
            const inCRM = isCompanyInCRM(company.id);
            const indInfo = INDUSTRY_LABELS[company.industry] || { label: company.industry, lightColor: 'bg-slate-105 border-slate-205 text-slate-600', darkColor: 'bg-white/5 border-white/5 text-slate-300' };
            const tagStyle = isLight ? indInfo.lightColor : indInfo.darkColor;

            return (
              <div 
                key={company.id}
                className={`rounded-xl p-5 border flex flex-col justify-between transition-all duration-300 group hover:-translate-y-1 block ${
                  isLight 
                    ? 'bg-white border-[#E5E7EB] shadow-sm hover:shadow-lg hover:border-blue-400' 
                    : 'bg-[#1E293B]/70 border-[#334155] hover:border-[#2563EB]'
                }`}
              >
                <div>
                  <div className="flex justify-between items-start gap-2 mb-3">
                    <div className={`w-10 h-10 rounded-xl font-mono text-sm font-black flex items-center justify-center border ${
                      isLight ? 'bg-slate-50 border-[#E5E7EB] text-[#2563EB]' : company.logoBg
                    }`}>
                      {company.name.substring(0, 2)}
                    </div>
                    
                    <div className="flex flex-col items-end gap-1.5">
                      <span className={`px-2.5 py-0.5 text-[10px] font-bold border rounded ${tagStyle}`}>
                        {indInfo.label}
                      </span>
                      {company.globalLayout && (
                        <span className={`px-1.5 py-0.5 text-[9px] font-mono border rounded ${isLight ? 'bg-sky-50 text-sky-700 border-sky-100' : 'bg-sky-950/20 text-sky-400 border-sky-800'}`}>
                          全球PCT高成长
                        </span>
                      )}
                    </div>
                  </div>

                  <h3 className={`font-black text-sm group-hover:text-[#2563EB] transition-colors duration-200 mb-2 truncate ${isLight ? 'text-[#111827]' : 'text-slate-100'}`}>
                    {company.name}
                  </h3>
                  <p className="text-[#4B5563] text-xs leading-relaxed line-clamp-3 mb-4 h-16 font-medium">
                    {company.description}
                  </p>

                  {/* High accuracy counters */}
                  <div className={`grid grid-cols-3 gap-2 p-2.5 rounded-xl border text-[11px] text-center font-bold mb-4 font-mono ${
                    isLight ? 'bg-[#F9FAFB] border-[#E5E7EB]' : 'bg-white/[0.02] border-white/5'
                  }`}>
                    <div>
                      <div className="text-slate-400 text-[9px] uppercase">发明专利</div>
                      <div className={`font-extrabold mt-0.5 ${isLight ? 'text-[#111827]' : 'text-slate-300'}`}>{company.patentCount.toLocaleString()}</div>
                    </div>
                    <div>
                      <div className="text-slate-400 text-[9px] uppercase">防御商标</div>
                      <div className={`font-extrabold mt-0.5 ${isLight ? 'text-[#111827]' : 'text-slate-300'}`}>{company.trademarkCount.toLocaleString()}</div>
                    </div>
                    <div>
                      <div className="text-slate-400 text-[9px] uppercase">软件著作</div>
                      <div className={`font-extrabold mt-0.5 ${isLight ? 'text-[#111827]' : 'text-slate-300'}`}>{company.softwareCopyrightCount.toLocaleString()}</div>
                    </div>
                  </div>

                  {/* Demand scores progress bars */}
                  <div className="space-y-1.5 mb-5">
                    <div className="flex justify-between items-center text-xs font-mono">
                      <span className="text-slate-400 font-bold">精准评估热度</span>
                      <span className={`font-extrabold ${company.heatScore >= 90 ? 'text-red-500' : 'text-[#2563EB]'}`}>
                        {company.heatScore}% {company.heatScore >= 90 ? '极迫切' : '意向强'}
                      </span>
                    </div>
                    <div className={`h-1.5 w-full rounded-full overflow-hidden ${isLight ? 'bg-slate-100' : 'bg-white/10'}`}>
                      <div 
                        className={`h-full rounded-full transition-all duration-500 ${
                          company.heatScore >= 90 ? 'bg-red-500' : 'bg-[#2563EB]'
                        }`}
                        style={{ width: `${company.heatScore}%` }}
                      ></div>
                    </div>
                  </div>
                </div>

                {/* Footer Buttons with exact user labels and actions */}
                <div className={`pt-3 border-t flex gap-2 ${isLight ? 'border-slate-100' : 'border-white/5'}`}>
                  <button 
                    type="button"
                    onClick={() => handleAnalyzeImmediate(company.id)}
                    className="flex-1 py-3 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-bold rounded-lg cursor-pointer transition-all flex items-center justify-center gap-1 shadow-md shadow-blue-500/10"
                  >
                    <Sparkles className="w-3.5 h-3.5" /> 开始智能评估
                  </button>

                  <button 
                    type="button"
                    onClick={() => handleAddToCRM(company)}
                    disabled={inCRM}
                    className={`px-3 py-3 rounded-lg border text-xs font-bold cursor-pointer transition-all flex items-center justify-center gap-1 shrink-0 ${
                      inCRM 
                        ? 'bg-transparent border-[#E5E7EB] text-emerald-600 cursor-not-allowed opacity-80' 
                        : (isLight 
                            ? 'bg-white border-[#E5E7EB] text-[#4B5563] hover:bg-slate-50' 
                            : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10')
                    }`}
                  >
                    {inCRM ? <UserCheck className="w-3.5 h-3.5 text-emerald-600" /> : <Plus className="w-3.5 h-3.5 text-[#2563EB]" />}
                    {inCRM ? '跟进中' : '加入跟进'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* List rendering mode */
        <div id="explore-table-view" className={`border rounded-xl overflow-hidden ${isLight ? 'bg-white border-[#E5E7EB]' : 'bg-[#1E293B]/70 border-[#334155]'}`}>
          <table className="w-full text-left text-xs text-slate-300 border-collapse">
            <thead className={`border-b ${isLight ? 'bg-[#F9FAFB] border-[#E5E7EB]' : 'bg-white/[0.02] border-white/5'}`}>
              <tr className={isLight ? 'text-[#4B5563]' : 'text-slate-400'}>
                <th className="p-4 font-bold text-xs">公司名称</th>
                <th className="p-4 font-bold text-xs">行业板块</th>
                <th className="p-4 text-center font-bold text-xs">发明专利</th>
                <th className="p-4 text-center font-bold text-xs">商标统计</th>
                <th className="p-4 text-center font-bold text-xs">软件著作</th>
                <th className="p-4 font-bold text-xs">成立与规模</th>
                <th className="p-4 font-bold text-xs">布局评估</th>
                <th className="p-4 text-right font-bold text-xs">操作</th>
              </tr>
            </thead>
            <tbody className={`divide-y ${isLight ? 'divide-slate-100 text-[#111827]' : 'divide-white/5 text-slate-300'}`}>
              {filteredAndSortedCompanies.map((company) => {
                const inCRM = isCompanyInCRM(company.id);
                const indInfo = INDUSTRY_LABELS[company.industry] || { label: company.industry, lightColor: 'bg-slate-100 text-slate-600', darkColor: 'bg-white/5 text-slate-300' };
                const tagStyle = isLight ? indInfo.lightColor : indInfo.darkColor;

                return (
                  <tr key={company.id} className={isLight ? 'hover:bg-slate-50/50' : 'hover:bg-white/[0.01]'}>
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-lg border font-mono text-[10px] font-bold flex items-center justify-center shrink-0 ${
                          isLight ? 'bg-slate-50 border-slate-200 text-[#2563EB]' : company.logoBg
                        }`}>
                          {company.name.substring(0, 2)}
                        </div>
                        <div className="min-w-0">
                          <span className={`font-bold block text-sm ${isLight ? 'text-[#111827]' : 'text-slate-100'}`}>{company.name}</span>
                          <span className="text-[10px] text-slate-400 truncate max-w-[240px] block font-medium">{company.description}</span>
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                      <span className={`px-2 py-0.5 rounded border text-[10px] font-bold ${tagStyle}`}>
                        {indInfo.label}
                      </span>
                    </td>
                    <td className={`p-4 text-center font-mono font-bold ${isLight ? 'text-[#111827]' : 'text-slate-300'}`}>
                      {company.patentCount.toLocaleString()}
                    </td>
                    <td className="p-4 text-center font-mono text-slate-400 font-medium">
                      {company.trademarkCount.toLocaleString()}
                    </td>
                    <td className="p-4 text-center font-mono text-slate-400 font-medium font-bold">
                      {company.softwareCopyrightCount}
                    </td>
                    <td className="p-4 font-mono text-slate-400 font-medium">
                      <div>成立: {company.establishedYear}年</div>
                      <div className="text-[10px] text-slate-400">规模: {company.employeeSize.toLocaleString()}人</div>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <div className={`w-16 h-2 rounded-full overflow-hidden shrink-0 ${isLight ? 'bg-slate-100' : 'bg-white/5'}`}>
                          <div className={`h-full rounded-full ${company.heatScore >= 90 ? 'bg-red-500' : 'bg-[#2563EB]'}`} style={{ width: `${company.heatScore}%` }}></div>
                        </div>
                        <span className={`font-mono text-[11px] font-extrabold ${company.heatScore >= 90 ? 'text-red-500' : 'text-[#2563EB]'}`}>{company.heatScore}%</span>
                      </div>
                    </td>
                    <td className="p-4 text-right">
                      <div className="inline-flex gap-2">
                        <button 
                          type="button"
                          onClick={() => handleAnalyzeImmediate(company.id)}
                          className="px-3 py-1.5 bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold rounded-lg transition-all text-xs shadow-sm cursor-pointer whitespace-nowrap"
                        >
                          开始智能评估
                        </button>
                        <button 
                          type="button"
                          onClick={() => handleAddToCRM(company)}
                          disabled={inCRM}
                          className={`px-3 py-1.5 rounded-lg border text-xs font-bold cursor-pointer whitespace-nowrap ${
                            inCRM 
                              ? 'border-transparent text-emerald-600 bg-transparent cursor-not-allowed' 
                              : (isLight 
                                  ? 'border-[#E5E7EB] bg-white text-[#4B5563] hover:bg-slate-100/50' 
                                  : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10')
                          }`}
                        >
                          {inCRM ? '跟进中' : '加入跟进'}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {filteredAndSortedCompanies.length === 0 && (
            <div className="p-12 text-center text-slate-455 font-medium font-sans">
              <Building className="w-12 h-12 mx-auto mb-2 opacity-20" />
              暂无相关记录，您可通过“校验数据库一致性”或调整检索条件重新检索
            </div>
          )}
        </div>
      )}
    </div>
  );
}
