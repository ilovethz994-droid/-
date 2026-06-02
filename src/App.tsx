/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { useStore } from './store';
import { 
  Sparkles, BellRing, Settings as SettingsIcon,
  ChevronLeft, ChevronRight, Users,
  MessageSquare, LayoutDashboard, Database, X, LogOut, ShieldCheck
} from 'lucide-react';

// Subpages
import Dashboard from './components/Dashboard';
import Explore from './components/Explore';
import Analysis from './components/Analysis';
import SalesToolkit from './components/SalesToolkit';
import CRM from './components/CRM';
import Settings from './components/Settings';
import Login from './components/Login';

export default function App() {
  const { 
    settings, 
    activeTab, 
    setActiveTab, 
    selectedCompanyId, 
    companies, 
    isSidebarCollapsed, 
    setSidebarCollapsed,
    notificationAlerts,
    removeNotification,
    triggerNotification,
    isAuthenticated,
    logout
  } = useStore();

  const [macFullScreenSim, setMacFullScreenSim] = useState(false);
  const isLight = settings.theme === 'light';

  // If the user is outstanding/needs authentication, stop here is essential.
  if (!isAuthenticated) {
    return <Login />;
  }

  const activeCompanyName = companies.find(c => c.id === selectedCompanyId)?.name || '未选企业';

  return (
    <div className={`h-screen w-full flex flex-col overflow-hidden font-sans select-none transition-colors duration-300 ${
      isLight ? 'bg-slate-50 text-[#111827] antialiased' : 'bg-[#050505] text-slate-100 antialiased'
    } ${
      settings.fontSize === 'sm' ? 'text-xs' : settings.fontSize === 'lg' ? 'text-base' : 'text-sm font-semibold'
    }`}>



      {/* Main software panel workspace */}
      <div className="flex-1 flex overflow-hidden">
        
        {/* Collapsible Left navigation Sidebar */}
        <aside className={`flex flex-col shrink-0 border-r transition-all duration-300 z-20 ${
          isSidebarCollapsed ? 'w-16' : 'w-60'
        } ${
          isLight ? 'bg-white border-slate-200' : 'bg-slate-900 border-white/10'
        }`}>
          
          {/* Platform Branding header */}
          <div className={`p-4 flex items-center justify-between border-b shrink-0 ${
            isLight ? 'border-slate-100' : 'border-white/5'
          }`}>
            <div className="flex items-center gap-2.5 overflow-hidden">
              <div className="w-8 h-8 bg-gradient-to-tr from-[#2563EB] to-[#8B5CF6] rounded-xl flex items-center justify-center flex-shrink-0 shadow-md shadow-blue-500/20">
              </div>
              {!isSidebarCollapsed && (
                <span className={`font-black text-sm tracking-widest ${isLight ? 'text-[#111827]' : 'text-slate-100'}`}>
                  LumByte
                </span>
              )}
            </div>
            
            {/* Collapse Trigger button */}
            <button 
              type="button"
              onClick={() => setSidebarCollapsed(!isSidebarCollapsed)}
              className="p-1 hover:bg-slate-100 rounded-lg transition-colors text-slate-400 hover:text-blue-600 cursor-pointer"
            >
              {isSidebarCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            </button>
          </div>

          {/* Navigation link group */}
          <nav className="flex-1 py-4 space-y-1 select-none overflow-y-auto custom-scrollbar">
            
            {!isSidebarCollapsed && (
              <div className="px-5 py-1.5 text-[9px] font-black text-slate-450 uppercase tracking-widest">
                情报与拓客
              </div>
            )}

            <button 
              type="button"
              onClick={() => setActiveTab('dashboard')}
              title="查看核心数据总览"
              className={`w-full flex items-center px-5 py-3 text-xs text-left cursor-pointer transition-all ${
                activeTab === 'dashboard' 
                  ? 'bg-blue-50/70 border-r-4 border-[#2563EB] text-[#2563EB] font-black' 
                  : (isLight ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-50' : 'text-slate-400 hover:text-slate-200 hover:bg-white/[0.02]')
              }`}
            >
              <LayoutDashboard className="w-4.5 h-4.5 flex-shrink-0" />
              {!isSidebarCollapsed && <span className="ml-3 font-bold">工作台</span>}
            </button>

            <button 
              type="button"
              onClick={() => setActiveTab('explore')}
              title="发现目标企业"
              className={`w-full flex items-center px-5 py-3 text-xs text-left cursor-pointer transition-all ${
                activeTab === 'explore' 
                  ? 'bg-blue-50/70 border-r-4 border-[#2563EB] text-[#2563EB] font-black' 
                  : (isLight ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-50' : 'text-slate-400 hover:text-slate-200 hover:bg-white/[0.02]')
              }`}
            >
              <Database className="w-4.5 h-4.5 flex-shrink-0" />
              {!isSidebarCollapsed && <span className="ml-3 font-bold">企业拓客</span>}
            </button>

            {!isSidebarCollapsed && (
              <div className="px-5 py-1.5 mt-4 text-[9px] font-black text-slate-450 uppercase tracking-widest">
                AI 销售支撑集
              </div>
            )}

            <button 
              type="button"
              onClick={() => setActiveTab('analysis')}
              title="AI深度分析报告"
              className={`w-full flex items-center px-5 py-3 text-xs text-left cursor-pointer transition-all ${
                activeTab === 'analysis' 
                  ? 'bg-blue-50/70 border-r-4 border-[#2563EB] text-[#2563EB] font-black' 
                  : (isLight ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-50' : 'text-slate-400 hover:text-slate-200 hover:bg-white/[0.02]')
              }`}
            >
              <Sparkles className="w-4.5 h-4.5 flex-shrink-0" />
              {!isSidebarCollapsed && (
                <div className="ml-3 flex flex-col min-w-0">
                  <span className="font-bold truncate">智能评估</span>
                  <span className="text-[9px] text-[#2563EB] font-normal truncate mt-0.5">关联企业: {activeCompanyName}</span>
                </div>
              )}
            </button>

            <button 
              type="button"
              onClick={() => setActiveTab('tools')}
              title="沟通策略与话术支持"
              className={`w-full flex items-center px-5 py-3 text-xs text-left cursor-pointer transition-all ${
                activeTab === 'tools' 
                  ? 'bg-blue-50/70 border-r-4 border-[#2563EB] text-[#2563EB] font-black' 
                  : (isLight ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-50' : 'text-slate-400 hover:text-slate-200 hover:bg-white/[0.02]')
              }`}
            >
              <MessageSquare className="w-4.5 h-4.5 flex-shrink-0" />
              {!isSidebarCollapsed && <span className="ml-3 font-bold">销售锦囊</span>}
            </button>

            {!isSidebarCollapsed && (
              <div className="px-5 py-1.5 mt-4 text-[9px] font-black text-slate-450 uppercase tracking-widest">
                客户漏斗管理
              </div>
            )}

            <button 
              type="button"
              onClick={() => setActiveTab('crm')}
              title="销售流程与客户管理"
              className={`w-full flex items-center px-5 py-3 text-xs text-left cursor-pointer transition-all ${
                activeTab === 'crm' 
                  ? 'bg-blue-50/70 border-r-4 border-[#2563EB] text-[#2563EB] font-black' 
                  : (isLight ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-50' : 'text-slate-400 hover:text-slate-200 hover:bg-white/[0.02]')
              }`}
            >
              <Users className="w-4.5 h-4.5 flex-shrink-0" />
              {!isSidebarCollapsed && <span className="ml-3 font-bold">客户跟进</span>}
            </button>

            <button 
              type="button"
              onClick={() => setActiveTab('settings')}
              title="偏好与账号配置"
              className={`w-full flex items-center px-5 py-3 text-xs text-left cursor-pointer transition-all ${
                activeTab === 'settings' 
                  ? 'bg-blue-50/70 border-r-4 border-[#2563EB] text-[#2563EB] font-black' 
                  : (isLight ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-50' : 'text-slate-400 hover:text-slate-200 hover:bg-white/[0.02]')
              }`}
            >
              <SettingsIcon className="w-4.5 h-4.5 flex-shrink-0" />
              {!isSidebarCollapsed && <span className="ml-3 font-bold">系统设置</span>}
            </button>

          </nav>

          {/* User badge footer block */}
          <div className={`p-3 border-t shrink-0 select-none ${isLight ? 'border-slate-100' : 'border-white/5'}`}>
            <div className={`p-2 rounded-xl flex items-center justify-between ${
              isLight ? 'bg-slate-100 text-slate-800' : 'bg-white/[0.03] text-slate-300'
            }`}>
              <div className="flex items-center gap-2 min-w-0" title="切换账号或退出系统">
                <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center font-black text-[10px] text-white shrink-0">
                </div>
                {!isSidebarCollapsed && (
                  <div className="min-w-0">
                    <div className="font-extrabold text-[11px] truncate text-slate-900">李主管</div>
                    <div className="text-[9px] text-[#9CA3AF] font-bold">高级战略</div>
                  </div>
                )}
              </div>
              
              {!isSidebarCollapsed && (
                <button 
                  type="button"
                  onClick={() => {
                    logout();
                  }}
                  className="p-1 text-rose-600 hover:text-rose-800 hover:bg-rose-50 rounded"
                  title="切换账号或退出系统"
                >
                  <LogOut className="w-4 h-4 cursor-pointer" />
                </button>
              )}
            </div>
          </div>

        </aside>

        {/* Right workspace scrollable container */}
        <main className="flex-grow h-full flex flex-col relative overflow-hidden">
          
          {/* Header */}
          <header className={`h-14 border-b flex items-center justify-between px-6 z-10 ${
            isLight ? 'bg-white border-[#E5E7EB]' : 'bg-[#10172a] border-white/10'
          }`}>
            <h2 className="text-xs font-black flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#2563EB]"></span>
              {activeTab === 'dashboard' && '工作台'}
              {activeTab === 'explore' && '拓客中心'}
              {activeTab === 'analysis' && `知产需求评估报告`}
              {activeTab === 'tools' && `销售沟通锦囊`}
              {activeTab === 'crm' && '客户跟进管理'}
              {activeTab === 'settings' && '系统设置'}
            </h2>

            {/* Quick stats indicator */}
            <div className="flex items-center gap-4 text-xs font-mono font-bold">
              <span className="text-slate-400 hidden sm:inline">昨日触发侵权险警报: <b className="text-rose-600 font-bold">0</b> 件</span>
              <button 
                type="button"
                onClick={() => {
                  triggerNotification('数据库校验', 'SQLite 磁盘本地扇区同步检验无误差，状态：健康度 100%。');
                }}
                className={`px-2.5 py-1 border rounded-lg text-[10px] font-bold cursor-pointer transition-colors ${
                  isLight ? 'bg-slate-50 border-slate-200 text-[#4B5563] hover:bg-slate-100' : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                }`}
              >
                校验数据库一致性
              </button>
            </div>
          </header>

          {/* Subpages view wrapper */}
          <div className="flex-1 p-6 overflow-y-auto custom-scrollbar">
            {activeTab === 'dashboard' && <Dashboard />}
            {activeTab === 'explore' && <Explore />}
            {activeTab === 'analysis' && <Analysis />}
            {activeTab === 'tools' && <SalesToolkit />}
            {activeTab === 'crm' && <CRM />}
            {activeTab === 'settings' && <Settings />}
          </div>

        </main>
      </div>

      {/* Floating System Notifications Alerts queue */}
      {notificationAlerts.length > 0 && (
        <div id="toast-wrapper" className="fixed bottom-6 right-6 z-50 space-y-3 max-w-sm w-full font-sans">
          {notificationAlerts.map((alert) => (
            <div 
              key={alert.id}
              className={`p-4 rounded-xl shadow-2xl flex gap-3 animate-in fade-in slide-in-from-bottom-6 duration-200 border ${
                isLight ? 'bg-white border-blue-200 text-[#111827]' : 'bg-[#0f172a] border-emerald-500/30 text-slate-100'
              }`}
            >
              <div className="w-8 h-8 rounded-full bg-[#2563EB]/10 border border-[#2563EB]/25 flex items-center justify-center flex-shrink-0 animate-pulse">
                <BellRing className="w-4 h-4 text-[#2563EB]" />
              </div>
              <div className="flex-1 space-y-1 min-w-0">
                <div className="flex justify-between items-center">
                  <span className="font-extrabold text-xs truncate text-[#111827]">{alert.clientName}</span>
                  <span className="text-[9px] text-[#9CA3AF] font-bold font-mono">{alert.time}</span>
                </div>
                <p className="text-slate-500 text-[11px] leading-relaxed font-semibold">{alert.text}</p>
              </div>
              <button 
                type="button"
                onClick={() => removeNotification(alert.id)}
                className="text-slate-400 hover:text-slate-600 self-start cursor-pointer transition-colors"
              >
                <X className="w-4 h-4 font-black" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Elegant Desktop Border outline */}
      <div className="fixed inset-0 pointer-events-none z-50 border-4 border-slate-700/5 rounded-xl opacity-40"></div>
    </div>
  );
}
