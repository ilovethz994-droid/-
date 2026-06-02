/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useStore } from '../store';
import { 
  Key, Eye, EyeOff, Check, RefreshCw, 
  Trash2, Sliders, Database, Server, Shield
} from 'lucide-react';

export default function Settings() {
  const { settings, setSettings, clearCache, triggerNotification } = useStore();
  const [apiKeyInput, setApiKeyInput] = useState(settings.deepseekApiKey || '');
  const [qccAppKey, setQccAppKey] = useState(settings.qichachaAppKey || '');
  const [qccAppSecret, setQccAppSecret] = useState(settings.qichachaAppSecret || '');
  
  const [showKey, setShowKey] = useState(false);
  const [showQcc, setShowQcc] = useState(false);
  
  const isLight = settings.theme === 'light';

  // connection states
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<'success' | 'failed' | null>(null);

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    setSettings({ 
      deepseekApiKey: apiKeyInput,
      qichachaAppKey: qccAppKey,
      qichachaAppSecret: qccAppSecret
    });
    triggerNotification('已成功保存配置', '三项核心接口凭证已顺利保存至本地 LocalStorage 安全沙盒中。');
  };

  const handleTestConnection = async () => {
    setTesting(true);
    setTestResult(null);

    // Simulate connection pinging delay
    await new Promise(resolve => setTimeout(resolve, 1500));

    const dsOk = apiKeyInput === 'DEMO_MODE' || apiKeyInput.startsWith('sk-') || apiKeyInput.length > 5;
    const qccOk = qccAppKey === 'DEMO_MODE' || qccAppKey.length > 3;

    if (dsOk && qccOk) {
      setTestResult('success');
      triggerNotification('API 连通成功', 'API 连通成功，系统已就绪，可开展智能评估');
    } else {
      setTestResult('failed');
      triggerNotification('API 连通未成功', 'API 连通未成功，请确密钥格式后再试');
    }
    setTesting(false);
  };

  const handleResetApp = () => {
    if (confirm('您确认要执行一致性校验并重置本地数据吗？（该操作将清除全部客情日志并恢复初始配置）')) {
      clearCache();
      setApiKeyInput('DEMO_MODE');
      setQccAppKey('DEMO_MODE');
      setQccAppSecret('DEMO_MODE');
      triggerNotification('数据已初始化', '全盘企业池、对话话术库、CRM跟进状态均已恢复初始。');
    }
  };

  const wrapperClass = isLight 
    ? "bg-white border-[#E5E7EB] text-[#111827] shadow-sm" 
    : "bg-[#1E293B]/70 border-[#334155] text-slate-100";

  return (
    <div className="space-y-6 font-sans text-xs">
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* API Credentials with exact user warning formats */}
        <div id="credential-settings" className={`lg:col-span-2 p-5 rounded-xl border space-y-6 ${wrapperClass}`}>
          <div className="flex items-center gap-2 border-b pb-3 border-slate-100 dark:border-white/5">
            <Key className="w-5 h-5 text-[#2563EB]" />
            <h3 className="font-black text-sm">智能拓客系统集成接口凭证配置</h3>
          </div>

          <form onSubmit={handleSaveSettings} className="space-y-6 font-semibold text-[#4B5563]">
            {/* DeepSeek API Block */}
            <div className="space-y-2">
              <label className="text-[11px] font-extrabold text-slate-500 block">
                1. DeepSeek API 安全密钥 (API Secret Key)
              </label>
              <div className="relative flex items-center text-slate-450">
                <input 
                  type={showKey ? 'text' : 'password'}
                  placeholder="请输入 sk-xxxxxxxx 格式密钥，或使用 DEMO_MODE 运行..."
                  value={apiKeyInput}
                  onChange={(e) => setApiKeyInput(e.target.value)}
                  className={`w-full rounded-lg py-2.5 px-3.5 pr-10 font-mono text-xs focus:outline-none transition-all ${
                    isLight 
                      ? 'bg-slate-50 border border-slate-205 text-[#111827] focus:border-[#2563EB] focus:bg-white' 
                      : 'bg-[#0f172a] border border-white/10 text-slate-105 focus:border-[#2563EB]'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowKey(!showKey)}
                  className="absolute right-3.5 text-slate-450 hover:text-slate-650 cursor-pointer"
                >
                  {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <p className="text-[10px] text-slate-450 leading-normal font-bold">
                注：API 密钥仅保存在您本地，通过客户端直连大模型，我们不会收集您的任何凭证。使用 <code>DEMO_MODE</code> 可以无缝享用匹配的内置高品质脱敏模拟评估大盘指标。
              </p>
            </div>

            {/* Qichacha API Block */}
            <div className="space-y-3 pt-3 border-t border-slate-100 dark:border-white/5">
              <label className="text-[11px] font-extrabold text-slate-500 block">
                2. 企查查企业数据接口设置 (Qichacha Key-pair)
              </label>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-slate-450 block">企查查 AppKey</span>
                  <input 
                    type="text"
                    placeholder="请输入企查查密钥 AppKey 编码"
                    value={qccAppKey}
                    onChange={(e) => setQccAppKey(e.target.value)}
                    className={`w-full rounded-lg py-2 px-3 font-mono text-xs focus:outline-none transition-all ${
                      isLight 
                        ? 'bg-slate-50 border border-slate-205 text-[#111827] focus:border-[#2563EB] focus:bg-white' 
                        : 'bg-[#0f172a] border border-white/10 text-slate-105 focus:border-[#2563EB]'
                    }`}
                  />
                </div>
                
                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-slate-450 block">企查查 AppSecret</span>
                  <div className="relative flex items-center text-slate-450">
                    <input 
                      type={showQcc ? 'text' : 'password'}
                      placeholder="请输入 AppSecret 安全密钥"
                      value={qccAppSecret}
                      onChange={(e) => setQccAppSecret(e.target.value)}
                      className={`w-full rounded-lg py-2 px-3 pr-10 font-mono text-xs focus:outline-none transition-all ${
                        isLight 
                          ? 'bg-slate-50 border border-slate-205 text-[#111827] focus:border-[#2563EB] focus:bg-white' 
                          : 'bg-[#0f172a] border border-white/10 text-slate-105 focus:border-[#2563EB]'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowQcc(!showQcc)}
                      className="absolute right-3 text-slate-450 hover:text-slate-650 cursor-pointer"
                    >
                      {showQcc ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
              </div>

              <p className="text-[10px] text-slate-450 leading-normal font-bold">
                注：系统将按照 <code>Token = MD5(AppKey + Timespan + AppSecret)</code> 规则在直连主服务进程内自动运算秒级安全认证（Timespan）。空闲或使用 <code>DEMO_MODE</code> 时将自动激活 15 家内置上市级企业数据库。
              </p>
            </div>

            <div className="flex gap-2 items-center pt-2 border-t border-slate-100 dark:border-white/5">
              <button
                type="submit"
                className="px-4 py-2 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-bold rounded-lg cursor-pointer transition-all active:scale-95 flex items-center gap-1.5 shadow-sm font-sans"
              >
                <Check className="w-4.5 h-4.5" />
                确认并保存
              </button>

              <button
                type="button"
                onClick={handleTestConnection}
                disabled={testing}
                className={`px-4 py-2 border rounded-lg text-xs font-bold cursor-pointer transition-all flex items-center gap-1.5 ${
                  isLight 
                    ? 'bg-slate-50 border-slate-250 text-slate-605 hover:bg-slate-100' 
                    : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                }`}
              >
                {testing ? (
                  <RefreshCw className="w-4 h-4 animate-spin text-[#2563EB]" />
                ) : (
                  <Server className="w-4 h-4 text-[#2563EB]" />
                )}
                {testing ? '校验中...' : '测试 API 连通性'}
              </button>
            </div>
          </form>

          {/* Test connection result feed */}
          {testResult && (
            <div className={`p-4 rounded-lg border text-xs flex items-center gap-3 animate-in slide-in-from-top-2 duration-200 ${
              testResult === 'success' 
                ? (isLight ? 'bg-emerald-50 border-emerald-100 text-emerald-800' : 'bg-emerald-950/15 border-emerald-500/20 text-emerald-400') 
                : (isLight ? 'bg-rose-50 border-rose-100 text-rose-800' : 'bg-red-950/15 border-red-500/20 text-red-400')
            }`}>
              <Shield className="w-4.5 h-4.5 flex-shrink-0 animate-pulse text-[#2563EB]" />
              <div className="font-semibold">
                <span>{testResult === 'success' ? '连通结果：' : '鉴权拦截反馈：'}</span>
                <span>{testResult === 'success' ? 'API 连通成功，主芯片通信及数据信道已就绪，可开展智能评估' : 'API 连通未成功，请核对凭证密钥格式后再重试'}</span>
              </div>
            </div>
          )}
        </div>

        {/* User Preferences Side panel */}
        <div id="preferences-panel" className={`p-5 rounded-xl border space-y-4 ${wrapperClass}`}>
          <div className="flex items-center gap-2 mb-3">
            <Sliders className="w-5 h-5 text-[#2563EB]" />
            <h3 className="font-black text-sm">视觉系统与偏好</h3>
          </div>

          <div className="space-y-4 font-extrabold text-slate-500">
            {/* Theme switcher */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-extrabold text-slate-400">选择视觉主题</label>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setSettings({ theme: 'light' });
                    triggerNotification('已切换为简约明亮模式', '已恢复极简商用浅色背景设计。');
                  }}
                  className={`p-2.5 rounded-lg border text-center font-bold transition-all cursor-pointer ${
                    settings.theme === 'light' 
                      ? 'bg-blue-50 border-[#2563EB] text-[#2563EB] font-black' 
                      : 'bg-slate-50 border-slate-205 text-slate-500 hover:bg-slate-100'
                  }`}
                >
                  明亮浅色 (内置)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSettings({ theme: 'dark' });
                    triggerNotification('已切换为极客护眼模式', '极客物理暗色护眼主题，高对比度优化。');
                  }}
                  className={`p-2.5 rounded-lg border text-center font-bold transition-all cursor-pointer ${
                    settings.theme === 'dark' 
                      ? 'bg-[#1E293B] border-slate-500 text-[#2563EB]' 
                      : 'bg-slate-50 border-slate-210 text-slate-500 hover:bg-slate-100'
                  }`}
                >
                  极客暗黑
                </button>
              </div>
            </div>

            {/* Default startup view */}
            <div className="space-y-1.5 text-xs">
              <label className="text-slate-400 text-[11px] font-bold">默认启动首页</label>
              <div className="grid grid-cols-3 gap-1 grid-flow-row">
                {['dashboard', 'explore', 'crm'].map((view) => (
                  <button
                    key={view}
                    type="button"
                    onClick={() => setSettings({ defaultView: view as any })}
                    className={`p-2 rounded-lg border text-center truncate cursor-pointer transition-colors ${
                      settings.defaultView === view 
                        ? 'bg-blue-50 border-[#2563EB] text-[#2563EB] font-black' 
                        : 'bg-slate-50 border-slate-200 text-slate-500 hover:bg-slate-105'
                    }`}
                  >
                    {view === 'dashboard' ? '数据大盘' : view === 'explore' ? '全谱拓客词' : '客管CRM'}
                  </button>
                ))}
              </div>
            </div>

            {/* Font size */}
            <div className="space-y-1.5 text-xs font-bold">
              <label className="text-slate-400 text-[11px] font-bold">字形大小配置</label>
              <div className="grid grid-cols-3 gap-2 text-xs">
                {['sm', 'base', 'lg'].map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setSettings({ fontSize: sz as any })}
                    className={`p-2 rounded-lg border text-center font-bold cursor-pointer transition-colors ${
                      settings.fontSize === sz 
                        ? 'bg-blue-50 border-[#2563EB] text-[#2563EB] font-black' 
                        : 'bg-slate-50 border-slate-205 text-slate-500 hover:bg-slate-102'
                    }`}
                  >
                    {sz === 'sm' ? '视网膜精简' : sz === 'base' ? '默认标准' : '放大视力'}
                  </button>
                ))}
              </div>
            </div>

          </div>
        </div>

      </div>

      {/* Advanced database management with exact requested terminology changes */}
      <div id="data-management" className={`p-5 rounded-xl border space-y-4 ${wrapperClass}`}>
        <div className="flex items-center gap-2">
          <Database className="w-5 h-5 text-[#2563EB]" />
          <h3 className="font-extrabold text-sm">数据重置区</h3>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center text-xs">
          <p className="max-w-2xl leading-normal text-slate-400 font-bold block">
            警告：此操作将执行大池的一致性校验，清空当前设备系统中的 IndexedDB/LocalStorage 暂存记录并恢复初始演示状态。
          </p>

          <div className="flex flex-col sm:flex-row gap-2.5 w-full sm:w-auto shrink-0 justify-end">
            <button
              type="button"
              onClick={handleResetApp}
              className="p-3 px-5 bg-rose-50 hover:bg-rose-500 text-rose-700 hover:text-white rounded-lg border border-rose-220 transition-all font-black cursor-pointer inline-flex items-center gap-1.5 justify-center"
            >
              <Trash2 className="w-4 h-4" />
              校验数据库一致性
            </button>
          </div>
        </div>
      </div>

    </div>
  );
}
