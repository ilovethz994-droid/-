/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo } from 'react';
import { useStore } from '../store';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell
} from 'recharts';
import { 
  Building2, Users, FileCheck2, Sparkles, Target, 
  Award, ArrowUpRight, ChevronRight
} from 'lucide-react';

export default function Dashboard() {
  const { settings, companies, crmClients, setSelectedCompanyId, setActiveTab, triggerNotification } = useStore();
  const isLight = settings.theme === 'light';

  // Basic stats following criteria
  const stats = useMemo(() => {
    const total = crmClients.length;
    const following = crmClients.filter(c => c.status === 'following' || c.status === 'meeting' || c.status === 'quoted').length;
    const won = crmClients.filter(c => c.status === 'won').length;
    const conversionRate = total > 0 ? Math.round((won / total) * 100) : 0;
    
    return {
      total,
      following,
      won,
      conversionRate
    };
  }, [crmClients]);

  // Industry distribution for mock database
  const industryDistribution = useMemo(() => {
    const counts: Record<string, number> = {};
    companies.forEach(c => {
      counts[c.industry] = (counts[c.industry] || 0) + 1;
    });

    const labels: Record<string, string> = {
      internet: '互联网科技',
      biomedicine: '生物医药',
      technology: '高端制造',
      new_energy: '新能源',
      consumer: '消费零售',
      fintech: '金融科技'
    };

    return Object.keys(counts).map(key => ({
      name: labels[key] || key,
      value: counts[key]
    }));
  }, [companies]);

  // 30-day clients count simulation data
  const clientTrendData = [
    { name: '05-04', clients: 5, active: 3 },
    { name: '05-09', clients: 8, active: 4 },
    { name: '05-14', clients: 11, active: 7 },
    { name: '05-19', clients: 16, active: 10 },
    { name: '05-24', clients: 20, active: 12 },
    { name: '05-29', clients: 24, active: 16 },
    { name: '06-03', clients: 28, active: 19 }
  ];

  // Demand score distribution categorised into intervals
  const demandDistributionData = useMemo(() => {
    const intervals = [
      { name: '很强 90-100', count: 0 },
      { name: '强 80-89', count: 0 },
      { name: '一般 70-79', count: 0 },
      { name: '潜力 <70', count: 0 }
    ];

    companies.forEach(c => {
      if (c.heatScore >= 90) intervals[0].count++;
      else if (c.heatScore >= 80) intervals[1].count++;
      else if (c.heatScore >= 70) intervals[2].count++;
      else intervals[3].count++;
    });

    return intervals;
  }, [companies]);

  // Pipeline funnel stages matching 4.3 instructions
  const funnelStages = [
    { stage: '初步建联', count: 248, percentage: '100%', detail: '首次接触，建立联系', color: 'from-[#3B82F6] to-[#2563EB]' },
    { stage: '需求对接', count: 64, percentage: '25.8%', detail: '了解客户需求与痛点', color: 'from-[#6366F1] to-[#4F46E5]' },
    { stage: '深度洽谈', count: 28, percentage: '11.2%', detail: '方案演示与商务沟通', color: 'from-[#8B5CF6] to-[#7C3AED]' },
    { stage: '方案报价', count: 12, percentage: '4.8%', detail: '提交报价与服务方案', color: 'from-[#F59E0B] to-[#D97706]' },
    { stage: '签约合作', count: 5, percentage: '2.0%', detail: '达成合作，进入服务', color: 'from-[#10B981] to-[#059669]' }
  ];

  // Team sales ranking simulation matching 4.2 table instructions
  const teamRanks = [
    { rank: 1, name: '王顾问 (华东战略组)', amount: '¥1,240,500', targetRate: '达标率 124%', avatarBg: 'bg-blue-100 text-[#2563EB]' },
    { rank: 2, name: '李顾问 (华南战略组)', amount: '¥980,000', targetRate: '达标率 108%', avatarBg: 'bg-emerald-100 text-emerald-700' },
    { rank: 3, name: '张顾问 (华北战略组)', amount: '¥850,000', targetRate: '达标率 94%', avatarBg: 'bg-purple-100 text-purple-700' },
    { rank: 4, name: '刘顾问 (西南战略组)', amount: '¥620,000', targetRate: '达标率 88%', avatarBg: 'bg-orange-100 text-orange-700' }
  ];

  // Preset colors for pie chart (Deep corporate accents)
  const PIE_COLORS = ['#2563EB', '#10B981', '#6366F1', '#8B5CF6', '#EC4899', '#F59E0B'];

  const handleSelectQuickCompany = (coId: string) => {
    setSelectedCompanyId(coId);
    setActiveTab('analysis');
    triggerNotification('推荐企业已选定', '已成功加载该企业知产需求与风险诊断大盘。');
  };

  const cardBaseStyle = isLight 
    ? "bg-white border-[#E5E7EB] hover:shadow-md hover:-translate-y-0.5" 
    : "bg-[#1E293B]/70 border-[#334155] hover:bg-[#1E293B]/90 hover:shadow-slate-900/30";

  const labelColor = isLight ? "#4B5563" : "#9CA3AF";
  const gridColor = isLight ? "#E5E7EB" : "#334155";
  const textMainColor = isLight ? "text-[#111827]" : "text-[#F8FAFC]";

  return (
    <div className="space-y-6 font-sans">
      {/* Upper overview metrics cards following B2B standard and precise hover info */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        
        {/* Card 1: Enterprise clients total count */}
        <div 
          id="metric-clients-card" 
          title="已入库的目标企业总数"
          className={`p-5 rounded-xl border flex items-center justify-between transition-all duration-300 ${cardBaseStyle}`}
        >
          <div className="space-y-1">
            <span className={`text-[11px] font-bold uppercase tracking-wider block ${isLight ? 'text-[#4B5563]' : 'text-slate-400'}`}>企业客户总数</span>
            <div className="text-3xl font-black font-mono text-[#2563EB]">{stats.total} <span className="text-xs text-slate-400 font-normal">家</span></div>
            <p className="text-[10px] text-slate-400 flex items-center gap-1">
              <span className="text-emerald-600 font-extrabold">已更新</span> 全光谱数据库已就绪
            </p>
          </div>
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center border ${isLight ? 'bg-blue-50 border-blue-100' : 'bg-blue-950/30 border-blue-800'}`}>
            <Building2 className="w-6 h-6 text-[#2563EB]" />
          </div>
        </div>

        {/* Card 2: Active leads */}
        <div 
          id="metric-leads-card" 
          title="正在接洽推进的客户数量"
          className={`p-5 rounded-xl border flex items-center justify-between transition-all duration-300 ${cardBaseStyle}`}
        >
          <div className="space-y-1">
            <span className={`text-[11px] font-bold uppercase tracking-wider block ${isLight ? 'text-[#4B5563]' : 'text-slate-400'}`}>跟进中商机</span>
            <div className="text-3xl font-black font-mono text-indigo-600">{stats.following} <span className="text-xs text-slate-400 font-normal">个</span></div>
            <p className="text-[10px] text-slate-400 flex items-center gap-1">
              <span className="text-indigo-600 font-extrabold">跟进行动中</span> 商务洽谈有序推进中
            </p>
          </div>
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center border ${isLight ? 'bg-indigo-50 border-indigo-100' : 'bg-indigo-950/30 border-indigo-800'}`}>
            <Users className="w-6 h-6 text-indigo-600 animate-pulse" />
          </div>
        </div>

        {/* Card 3: Contracts signed */}
        <div 
          id="metric-deals-card" 
          title="成功达成合作的企业数量"
          className={`p-5 rounded-xl border flex items-center justify-between transition-all duration-300 ${cardBaseStyle}`}
        >
          <div className="space-y-1">
            <span className={`text-[11px] font-bold uppercase tracking-wider block ${isLight ? 'text-[#4B5563]' : 'text-slate-400'}`}>已签约客户</span>
            <div className="text-3xl font-black font-mono text-emerald-600">{stats.won} <span className="text-xs text-slate-400 font-normal">家</span></div>
            <p className="text-[10px] text-slate-400 flex items-center gap-1">
              <span className="text-emerald-600 font-extrabold">合作顺利</span> 履约率 100%
            </p>
          </div>
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center border ${isLight ? 'bg-emerald-50 border-emerald-100' : 'bg-emerald-950/30 border-emerald-800'}`}>
            <FileCheck2 className="w-6 h-6 text-emerald-600" />
          </div>
        </div>

        {/* Card 4: Total deal conversion rate */}
        <div 
          id="metric-conversion-card" 
          title="从跟进到签约的转化比例"
          className={`p-5 rounded-xl border flex items-center justify-between transition-all duration-300 ${cardBaseStyle}`}
        >
          <div className="space-y-1">
            <span className={`text-[11px] font-bold uppercase tracking-wider block ${isLight ? 'text-[#4B5563]' : 'text-slate-400'}`}>整体成交率</span>
            <div className="text-3xl font-black font-mono text-amber-500">{stats.conversionRate}%</div>
            <p className="text-[10px] text-slate-400 flex items-center gap-1">
              <span className="text-amber-500 font-extrabold">表现稳定</span> 数据按实时漏斗核算
            </p>
          </div>
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center border ${isLight ? 'bg-amber-50 border-amber-100' : 'bg-amber-950/30 border-amber-800'}`}>
            <Target className="w-6 h-6 text-amber-500" />
          </div>
        </div>
      </div>

      {/* Main Charts Matrix */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Trend Area - Line Chart */}
        <div id="trend-chart-panel" className={`p-5 rounded-xl border flex flex-col h-[320px] transition-all duration-300 ${isLight ? 'bg-white border-[#E5E7EB] shadow-sm' : 'bg-[#1E293B]/70 border-[#334155]'}`}>
          <div className="mb-4">
            <h3 className={`text-sm font-extrabold ${textMainColor}`}>近30天新增商机趋势</h3>
            <p className="text-[11px] text-slate-400">近期获客动态变化</p>
          </div>
          <div className="flex-1 min-h-0 text-[10px] font-medium font-mono text-zinc-500">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={clientTrendData}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                <XAxis dataKey="name" stroke={labelColor} fontSize={10} />
                <YAxis stroke={labelColor} fontSize={10} />
                <Tooltip 
                  contentStyle={isLight ? { background: '#ffffff', borderColor: '#E5E7EB', color: '#111827' } : { background: '#0f172a', borderColor: 'rgba(255,255,255,0.1)', color: '#fff' }}
                  labelStyle={isLight ? { color: '#4B5563' } : { color: '#94a3b8' }}
                />
                <Line type="monotone" dataKey="clients" stroke="#10b981" strokeWidth={3} name="推荐入库企业" activeDot={{ r: 6 }} />
                <Line type="monotone" dataKey="active" stroke="#2563EB" strokeWidth={3} name="高意向联系" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Industry Distribution Ratio - Donut Pie Chart */}
        <div id="pie-industry-panel" className={`p-5 rounded-xl border flex flex-col h-[320px] transition-all duration-300 ${isLight ? 'bg-white border-[#E5E7EB] shadow-sm' : 'bg-[#1E293B]/70 border-[#334155]'}`}>
          <h3 className={`text-sm font-extrabold ${textMainColor} mb-1`}>客户行业分布</h3>
          <p className="text-[11px] text-slate-400 mb-2">各行业客户占比情况</p>
          <div className="flex-1 min-h-0 relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={industryDistribution}
                  cx="50%"
                  cy="42%"
                  innerRadius={50}
                  outerRadius={75}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {industryDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={isLight ? { background: '#ffffff', borderColor: '#E5E7EB', color: '#111827' } : { background: '#0f172a', borderColor: 'rgba(255,255,255,0.1)', color: '#fff' }}
                />
              </PieChart>
            </ResponsiveContainer>
            
            {/* Custom Pie Legend */}
            <div className={`absolute bottom-0 inset-x-0 grid grid-cols-3 gap-1 text-[10px] font-medium border-t pt-2 ${isLight ? 'text-[#4B5563] border-[#E5E7EB]' : 'text-slate-400 border-[#334155]'}`}>
              {industryDistribution.slice(0, 6).map((item, index) => (
                <div key={item.name} className="flex items-center gap-1.5 truncate">
                  <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: PIE_COLORS[index % PIE_COLORS.length] }}></span>
                  <span className="truncate">{item.name} ({item.value}家)</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Heat Distribution column - Bar Chart */}
        <div id="heat-chart-panel" className={`p-5 rounded-xl border flex flex-col h-[320px] transition-all duration-300 ${isLight ? 'bg-white border-[#E5E7EB] shadow-sm' : 'bg-[#1E293B]/70 border-[#334155]'}`}>
          <h3 className={`text-sm font-extrabold ${textMainColor} mb-1`}>智能知产布局需求分布</h3>
          <p className="text-[11px] text-slate-400 mb-3">依据自主核心缺项与同族规模评估等级占比</p>
          <div className="flex-1 min-h-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={demandDistributionData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                <XAxis type="number" stroke={labelColor} fontSize={10} />
                <YAxis dataKey="name" type="category" stroke={labelColor} fontSize={10} width={80} />
                <Tooltip
                  contentStyle={isLight ? { background: '#ffffff', borderColor: '#E5E7EB', color: '#111827' } : { background: '#0f172a', borderColor: 'rgba(255,255,255,0.1)', color: '#fff' }}
                />
                <Bar dataKey="count" fill="#2563EB" radius={[0, 4, 4, 0]}>
                  {demandDistributionData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* Second row of analysis */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

        {/* Sales Pipeline Funnel matching Section 4.3 */}
        <div id="funnel-panel" className={`lg:col-span-12 p-5 rounded-xl border flex flex-col h-[300px] transition-all duration-300 ${isLight ? 'bg-white border-[#E5E7EB] shadow-sm' : 'bg-[#1E293B]/70 border-[#334155]'}`}>
          <h3 className={`text-sm font-extrabold ${textMainColor} mb-1`}>销售转化漏斗</h3>
          <p className="text-[11px] text-slate-400 mb-4 font-medium">各阶段商机流转情况</p>
          
          <div className="flex-1 flex flex-col justify-between text-xs pb-1">
            {funnelStages.map((stage, idx) => (
              <div key={idx} className="flex items-center gap-3">
                <div className="w-8 text-[10px] font-mono font-bold text-slate-400 text-right">{stage.percentage}</div>
                <div className={`flex-1 relative h-7 rounded-lg overflow-hidden flex items-center px-3 border ${isLight ? 'bg-[#F9FAFB] border-[#E5E7EB]' : 'bg-[#0F172A]/40 border-[#334155]'}`}>
                  <div className={`absolute left-0 inset-y-0 opacity-15 bg-gradient-to-r ${stage.color}`} style={{ width: stage.percentage }}></div>
                  <div className="relative z-10 text-[11px] font-bold flex justify-between w-full">
                    <span className={isLight ? 'text-[#111827]' : 'text-slate-300'}>{stage.stage}</span>
                    <span className="text-[10px] text-slate-400 font-normal hidden sm:inline">{stage.detail}</span>
                  </div>
                </div>
                <div className={`w-12 text-[11px] font-mono font-bold text-right ${isLight ? 'text-[#111827]' : 'text-slate-300'}`}>{stage.count} 家</div>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Recommended Hot Leads quick action row */}
      <div className={`p-5 rounded-xl border transition-all duration-300 ${isLight ? 'bg-white border-[#E5E7EB] shadow-sm' : 'bg-[#1E293B]/70 border-[#334155]'}`}>
        <div className="flex justify-between items-center mb-4">
          <div>
            <h3 className={`text-sm font-black flex items-center gap-2 ${textMainColor}`}>
              <Sparkles className="w-4 h-4 text-[#2563EB] animate-pulse" />
              智能推荐：高价值商业知识产权拓展企业
            </h3>
            <p className="text-xs text-slate-400">系统算法精选本周内外部风险卡位、急需申报海外同族的黄金跟进客户</p>
          </div>
          <button 
            type="button"
            onClick={() => setActiveTab('explore')}
            className="text-xs text-[#2563EB] hover:text-[#1D4ED8] font-bold flex items-center gap-1 transition-colors hover:underline cursor-pointer"
          >
            查看全量拓客池 <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {companies.slice(0, 3).map((co, idx) => (
            <div 
              key={co.id}
              onClick={() => handleSelectQuickCompany(co.id)}
              className={`p-4 rounded-xl border cursor-pointer flex flex-col justify-between group transition-all duration-300 ${isLight ? 'bg-slate-50 border-slate-200 hover:border-blue-400 hover:bg-white' : 'bg-[#0F172A]/40 border-[#334155] hover:border-blue-500 hover:bg-[#0F172A]'}`}
            >
              <div>
                <div className="flex justify-between items-start mb-2.5">
                  <span className={`px-2 py-0.5 text-[9px] uppercase font-bold rounded ${
                    idx === 0 ? 'bg-red-50 text-red-700 border border-red-100' : 
                    idx === 1 ? 'bg-blue-50 text-blue-700 border border-blue-100' : 
                    'bg-purple-50 text-purple-700 border border-purple-100'
                  }`}>
                    {idx === 0 ? '出海高风险' : idx === 1 ? 'PCT专项缺口' : '国标贯标潜力'}
                  </span>
                  <div className="text-[10px] text-blue-600 font-mono font-bold">需求指数: {co.heatScore}</div>
                </div>
                <h4 className={`text-xs font-black transition-colors mb-1 truncate ${isLight ? 'text-[#111827] group-hover:text-[#2563EB]' : 'text-slate-100 group-hover:text-[#2563EB]'}`}>{co.name}</h4>
                <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed mb-4">{co.description}</p>
              </div>

              <div className={`pt-3 border-t flex justify-between items-center text-[10px] ${isLight ? 'border-slate-100 text-slate-400' : 'border-[#334155] text-slate-400'}`}>
                <div className="flex gap-2">
                  <span>专利持有量: <b className={isLight ? "text-slate-700" : "text-slate-200"}>{co.patentCount}</b></span>
                  <span>商标注册量: <b className={isLight ? "text-slate-700" : "text-slate-200"}>{co.trademarkCount}</b></span>
                </div>
                <span className="text-[#2563EB] font-bold group-hover:underline flex items-center gap-0.5">
                  智能评估 <ArrowUpRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
