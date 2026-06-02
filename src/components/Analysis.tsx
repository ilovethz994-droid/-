/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useRef } from 'react';
import { useStore } from '../store';
import { 
  Sparkles, ShieldCheck, FileDown, Layers, 
  Activity, AlertTriangle, BadgeAlert
} from 'lucide-react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

export default function Analysis() {
  const { 
    companies, 
    selectedCompanyId, 
    analyses, 
    addAnalysisResult, 
    settings, 
    triggerNotification 
  } = useStore();

  const isLight = settings.theme === 'light';

  const [loading, setLoading] = useState(false);
  const [loadingProgress, setLoadingProgress] = useState(0);

  // Print Ref for HTML2Canvas + jsPDF
  const reportRef = useRef<HTMLDivElement>(null);

  // Active Company
  const company = useMemo(() => {
    return companies.find(c => c.id === selectedCompanyId) || companies[0];
  }, [companies, selectedCompanyId]);

  // Read analysis from store (contains defaults or previously generated ones)
  const analysis = useMemo(() => {
    return analyses[company.id];
  }, [analyses, company]);

  const handleStartAnalysis = async () => {
    setLoading(true);
    setLoadingProgress(10);
    
    // Animate a professional progress meter with appropriate wording
    const interval = setInterval(() => {
      setLoadingProgress(p => {
        if (p >= 90) {
          clearInterval(interval);
          return 90;
        }
        return p + Math.round(Math.random() * 12);
      });
    }, 300);

    try {
      const response = await fetch('/api/deepseek', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${settings.deepseekApiKey}`
        },
        body: JSON.stringify({
          companyName: company.name,
          industry: company.industry,
          description: company.description,
          patentCount: company.patentCount,
          trademarkCount: company.trademarkCount,
          softwareCopyrightCount: company.softwareCopyrightCount
        })
      });

      clearInterval(interval);
      setLoadingProgress(100);

      if (!response.ok) {
        throw new Error(`审计流转反馈未成功: HTTP ${response.status}`);
      }

      const result = await response.json();
      
      // Save analysis results in global store
      addAnalysisResult(company.id, {
        score: result.score,
        weaknesses: result.weaknesses,
        competitorWarnings: result.competitorWarnings,
        recommendedServices: result.recommendedServices,
        priceEstimate: result.priceEstimate,
        analysisTime: new Date().toISOString().replace('T', ' ').substring(0, 19)
      });

      triggerNotification(company.name, '已完成智能风险诊断及漏斗卡位扫描，报告内容已写入本地。');
    } catch (e: any) {
      console.error(e);
      triggerNotification('正在重新加载', `请检查API配存或网络连通状态并重试 (${e.message})`);
    } finally {
      setTimeout(() => {
        setLoading(false);
        setLoadingProgress(0);
      }, 500);
    }
  };

  // Radar chart dynamic polygons coordinates based on company metrics
  const radarPoints = useMemo(() => {
    const ipScore = company.patentCount > 1000 ? 95 : company.patentCount > 100 ? 75 : 50;
    const brandScore = company.trademarkCount > 1000 ? 90 : company.trademarkCount > 100 ? 70 : 45;
    const softScore = company.softwareCopyrightCount > 500 ? 95 : company.softwareCopyrightCount > 50 ? 70 : 40;
    const designScore = company.industry === 'consumer' || company.industry === 'technology' ? 85 : 55;
    const globalScore = company.globalLayout ? 90 : 40;
    const rightScore = company.patentCount > 5000 ? 92 : 60;

    const center = 75;
    const maxRadius = 55;
    const angleStep = Math.PI / 3; 

    const getCoord = (scorePercent: number, index: number) => {
      const radius = (scorePercent / 100) * maxRadius;
      const angle = index * angleStep - Math.PI / 2; // Start from top
      const x = center + radius * Math.cos(angle);
      const y = center + radius * Math.sin(angle);
      return { x, y };
    };

    const targetPoints = [ipScore, brandScore, softScore, designScore, globalScore, rightScore];
    const pointsStr = targetPoints.map((score, idx) => {
      const { x, y } = getCoord(score, idx);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    }).join(' ');

    const benchmarkPoints = [85, 80, 75, 70, 75, 80].map((score, idx) => {
      const { x, y } = getCoord(score, idx);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    }).join(' ');

    return {
      pointsStr,
      benchmarkPoints,
      raw: { ipScore, brandScore, softScore, designScore, globalScore, rightScore }
    };
  }, [company]);

  // Premium export function using HTML2Canvas and jsPDF for crystal design output
  const handleExportPDF = async () => {
    if (!reportRef.current) return;
    
    triggerNotification('正在准备排版', '正排版下载节点图，请稍候...');
    
    try {
      const element = reportRef.current;
      
      const canvas = await html2canvas(element, {
        scale: 2, 
        useCORS: true,
        backgroundColor: isLight ? '#ffffff' : '#0f172a',
      });
      
      const imgData = canvas.toDataURL('image/png');
      
      const imgWidth = 210; 
      const pageHeight = 295; 
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;
      const doc = new jsPDF('p', 'mm', 'a4');
      let position = 0;
      
      doc.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;
      
      while (heightLeft >= 0) {
        position = heightLeft - imgHeight;
        doc.addPage();
        doc.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }
      
      doc.save(`LumByte专利漏洞评估报告_${company.name}.pdf`);
      triggerNotification('已完成导出', `《LumByte专利漏洞评估报告_${company.name}》已成功保存至您的本地磁盘。`);
    } catch (error: any) {
      console.error('Export PDF task uncompleted', error);
      triggerNotification('正在重新加载', '生成 A4 报告排版未成功，请使用浏览器快捷键 Ctrl+P 进行备份。');
    }
  };

  const wrapperClass = isLight 
    ? "bg-white border-[#E5E7EB] text-[#111827]" 
    : "bg-[#1E293B]/70 border-[#334155] text-slate-100";

  const boxStyles = isLight 
    ? "bg-slate-50 border-[#E5E7EB]" 
    : "bg-white/[0.02] border-white/5";

  return (
    <div className="space-y-6 font-sans">
      
      {/* Top action status bar */}
      <div className={`p-4 rounded-xl border flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center ${wrapperClass}`}>
        <div className="space-y-0.5">
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-slate-400 font-mono font-bold uppercase tracking-wider block">当前审计目标</span>
            <span className="w-1.5 h-1.5 rounded-full bg-[#2563EB] animate-ping"></span>
          </div>
          <h2 className="text-base font-black">{company.name}</h2>
        </div>

        <div className="flex items-center gap-3">
          {settings.deepseekApiKey === 'DEMO_MODE' && (
            <span className={`text-[10px] font-bold px-2.5 py-1.5 rounded border ${
              isLight ? 'bg-amber-50 border-amber-100 text-amber-800' : 'bg-amber-500/10 border-amber-500/20 text-amber-400'
            }`}>
              模拟诊断模式 (本地计算代理)
            </span>
          )}

          <button
            type="button"
            onClick={handleStartAnalysis}
            disabled={loading}
            className={`px-4 py-2 bg-[#2563EB] hover:bg-[#1D4ED8] active:scale-95 text-white text-xs font-bold rounded-lg cursor-pointer transition-all flex items-center gap-1.5 shadow-md shadow-blue-500/10 ${
              loading ? 'bg-blue-800 text-blue-105 cursor-wait opacity-85' : ''
            }`}
          >
            <Sparkles className="w-4 h-4 animate-bounce" /> 
            {loading ? '正在分析专利资产...请稍候' : '开始智能评估'}
          </button>
        </div>
      </div>

      {/* Progress placeholder loader screen with exact user wording */}
      {loading && (
        <div className={`p-12 rounded-xl text-center space-y-4 border ${wrapperClass}`}>
          <div className="relative w-20 h-20 mx-auto">
            <div className="w-full h-full rounded-full border border-blue-500/20 animate-spin border-t-[#2563EB]"></div>
            <div className="absolute inset-0 flex items-center justify-center text-xs font-mono font-black text-[#2563EB]">
              {loadingProgress}%
            </div>
          </div>
          <div className="space-y-2">
            <h3 className="text-sm font-black">正在读取知产资产...请稍候</h3>
            <p className="text-xs text-slate-400 max-w-sm mx-auto font-medium">
              系统算法正在调拨主进程多项专利数据库和软著检索扇区，进行侵权卡位智能扫描。
            </p>
          </div>
        </div>
      )}

      {/* Main Analysis Document PDF Container */}
      {!loading && !analysis ? (
        <div className={`p-12 rounded-xl border-2 border-dashed text-center space-y-4 ${
          isLight ? 'bg-white border-[#E5E7EB] text-[#4B5563]' : 'bg-slate-900 border-white/10'
        }`}>
          <Layers className="w-12 h-12 text-[#2563EB] mx-auto opacity-30 animate-pulse" />
          <div className="space-y-1">
            <h3 className="text-sm font-black">尚未生成此公司的智能诊断分析</h3>
            <p className="text-xs text-slate-400">请选择上方「开始智能评估」按键，利用核心专家模型一键挖掘企业漏洞。</p>
          </div>
        </div>
      ) : !loading && analysis && (
        <div className={isLight ? 'bg-white text-[#111827]' : 'bg-[#0f172a] text-slate-100'}>
          
          {/* Printable page layout inside custom premium responsive document border */}
          <div 
            ref={reportRef}
            className={`p-8 rounded-xl border space-y-8 relative overflow-hidden ${
              isLight ? 'bg-white border-[#E5E7EB]' : 'bg-[#1E293B]/70 border-[#334155]'
            }`}
          >
            {/* Watermark header decor */}
            <div className="absolute top-0 right-0 p-8 flex flex-col items-end pointer-events-none opacity-40">
              <span className="text-[10px] font-mono tracking-widest text-slate-400 font-bold">LUMBYTE IP SENTRY</span>
              <span className="text-[9px] font-mono text-blue-600 font-bold mt-1">PRO // CONFIDENTIAL</span>
            </div>

            {/* Document title info with exact user requested layout */}
            <div className={`border-b pb-6 ${isLight ? 'border-slate-100' : 'border-white/10'}`}>
              <div className="flex items-center gap-2 mb-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#2563EB]"></span>
                <span className="text-[10px] text-[#2563EB] font-sans font-extrabold uppercase tracking-widest">LumByte智能桌面拓展审计系统</span>
              </div>
              <h1 className="text-2xl font-black tracking-tight text-slate-900 dark:text-slate-100">
                LumByte专利漏洞评估报告_{company.name}
              </h1>
              
              <div className="flex flex-wrap gap-4 mt-3 text-[11px] text-slate-500 font-bold">
                <span>所属板块: <b className={isLight ? "text-slate-800" : "text-slate-200"}>
                  {company.industry === 'technology' ? '高端制造创新区' :
                   company.industry === 'new_energy' ? '新能源赛道' :
                   company.industry === 'biomedicine' ? '生命技术医药' :
                   company.industry === 'consumer' ? '核心快消品牌' : '高新互联网'}
                </b></span>
                <span>评估日期: <b className={isLight ? "text-slate-800" : "text-slate-200"}>{analysis.analysisTime}</b></span>
                <span>分析内核: <b className="text-blue-600">DeepSeek AI 专家大脑</b></span>
              </div>
            </div>

            {/* High Impact statistics grid */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
              
              {/* Score Circular dial */}
              <div className={`p-6 rounded-xl border flex flex-col items-center justify-center ${boxStyles} md:col-span-4`}>
                <span className="text-[11px] text-slate-450 uppercase tracking-widest font-extrabold mb-4 text-center block">知识产权布局漏洞评分</span>
                
                <div className="relative w-36 h-36">
                  <svg className="w-full h-full transform -rotate-90">
                    <circle cx="72" cy="72" r="64" stroke={isLight ? "#E5E7EB" : "rgba(255,255,255,0.03)"} strokeWidth="6" fill="transparent" />
                    <circle 
                      cx="72" 
                      cy="72" 
                      r="64" 
                      stroke="#2563EB" 
                      strokeWidth="8" 
                      fill="transparent" 
                      strokeDasharray="402.1" 
                      strokeDashoffset={(402.1 - (402.1 * (analysis.score || 75)) / 100).toFixed(1)}
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-4xl font-black font-mono text-[#2563EB]">{analysis.score || 72}</span>
                    <span className="text-[10px] text-slate-400 font-bold">需求紧迫度</span>
                  </div>
                </div>

                <div className="mt-4 text-center">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-bold block border ${
                    analysis.score >= 90 ? 'bg-red-50 text-red-700 border-red-100' : 
                    analysis.score >= 80 ? 'bg-amber-50 text-amber-700 border-amber-100' : 'bg-blue-50 text-blue-700 border-blue-100'
                  }`}>
                    {analysis.score >= 90 ? '急需全谱漏洞修补' : 
                     analysis.score >= 80 ? '存在高危维权威胁' : '基本护城河合格'}
                  </span>
                </div>
              </div>

              {/* Radar chart spider polygon representation */}
              <div className={`p-6 rounded-xl border flex flex-col items-center justify-center ${boxStyles} md:col-span-4`}>
                <span className="text-[11px] text-slate-455 uppercase tracking-widest font-extrabold mb-1 block">企业知产多维扫描雷达</span>
                <span className="text-[9px] text-slate-400 font-bold mb-3 block">
                  {isLight ? '蓝线: 目标客户评估指数 / 灰线: 行业推荐水平' : '亮绿: 目标客户评估指数 / 灰线: 行业推荐水平'}
                </span>
                
                <div className="relative w-40 h-40">
                  <svg width="150" height="150" viewBox="0 0 150 150" className="mx-auto overflow-visible">
                    <circle cx="75" cy="75" r="55" stroke={isLight ? "#E5E7EB" : "rgba(255,255,255,0.06)"} strokeWidth="0.5" fill="none" />
                    <circle cx="75" cy="75" r="41.25" stroke={isLight ? "#E5E7EB" : "rgba(255,255,255,0.06)"} strokeWidth="0.5" fill="none" />
                    <circle cx="75" cy="75" r="27.5" stroke={isLight ? "#E5E7EB" : "rgba(255,255,255,0.06)"} strokeWidth="0.5" fill="none" />
                    <circle cx="75" cy="75" r="13.75" stroke={isLight ? "#E5E7EB" : "rgba(255,255,255,0.06)"} strokeWidth="0.5" fill="none" />
                    
                    {[0,1,2,3,4,5].map((idx) => {
                      const angle = idx * (Math.PI / 3) - Math.PI / 2;
                      const x2 = 75 + 55 * Math.cos(angle);
                      const y2 = 75 + 55 * Math.sin(angle);
                      return <line key={idx} x1="75" y1="75" x2={x2} y2={y2} stroke={isLight ? "#E5E7EB" : "rgba(255,255,255,0.1)"} strokeWidth="0.5" />;
                    })}

                    {/* Benchmark default polygon */}
                    <polygon points={radarPoints.benchmarkPoints} fill="none" stroke={isLight ? "#D1D5DB" : "rgba(255,255,255,0.15)"} strokeWidth="1" strokeDasharray="3 3" />

                    {/* Target company polygon */}
                    <polygon points={radarPoints.pointsStr} fill={isLight ? "rgba(37,99,235,0.08)" : "rgba(16,185,129,0.12)"} stroke={isLight ? "#2563EB" : "#10B981"} strokeWidth="1.5" />

                    {radarPoints.pointsStr.split(' ').map((pts, i) => {
                      const [x, y] = pts.split(',');
                      return <circle key={i} cx={x} cy={y} r="2.5" fill={isLight ? "#2563EB" : "#10B981"} />;
                    })}

                    {/* Anchor Labels text colors */}
                    <text x="75" y="8" fontSize="8" fill={isLight ? "#111827" : "#94a3b8"} textAnchor="middle" fontWeight="bold">技术保护</text>
                    <text x="135" y="44" fontSize="8" fill={isLight ? "#111827" : "#94a3b8"} textAnchor="start" fontWeight="bold">品牌抢注</text>
                    <text x="135" y="112" fontSize="8" fill={isLight ? "#111827" : "#94a3b8"} textAnchor="start" fontWeight="bold">软件著作</text>
                    <text x="75" y="146" fontSize="8" fill={isLight ? "#111827" : "#94a3b8"} textAnchor="middle" fontWeight="bold">工业设计</text>
                    <text x="13" y="112" fontSize="8" fill={isLight ? "#111827" : "#94a3b8"} textAnchor="end" fontWeight="bold">海外布局</text>
                    <text x="13" y="44" fontSize="8" fill={isLight ? "#111827" : "#94a3b8"} textAnchor="end" fontWeight="bold">维权攻防</text>
                  </svg>
                </div>
              </div>

              {/* Assets panel profiles */}
              <div className={`p-6 rounded-xl border flex flex-col justify-between ${boxStyles} md:col-span-4`}>
                <div>
                  <span className="text-[11px] text-slate-455 uppercase tracking-widest font-extrabold mb-3 block">目标公开资产账本</span>
                  <div className="space-y-2.5 text-xs font-semibold">
                    <div className={`flex justify-between items-center p-2 rounded border ${isLight ? 'bg-white border-[#E5E7EB]' : 'bg-[#0f172a]/20 border-white/5'}`}>
                      <span className="text-slate-400 font-bold">体量定位估算</span>
                      <span className="font-extrabold">{company.revenueEst}</span>
                    </div>
                    <div className={`flex justify-between items-center p-2 rounded border ${isLight ? 'bg-white border-[#E5E7EB]' : 'bg-[#0f172a]/20 border-white/5'}`}>
                      <span className="text-slate-400 font-bold">公开专利总量</span>
                      <span className="font-mono text-[#2563EB] font-black">{company.patentCount.toLocaleString()} 件</span>
                    </div>
                    <div className={`flex justify-between items-center p-2 rounded border ${isLight ? 'bg-white border-[#E5E7EB]' : 'bg-[#0f172a]/20 border-white/5'}`}>
                      <span className="text-slate-400 font-bold">软件著作储备</span>
                      <span className="font-mono text-blue-600 font-black">{company.softwareCopyrightCount.toLocaleString()} 件</span>
                    </div>
                    <div className={`flex justify-between items-center p-2 rounded border ${isLight ? 'bg-white border-[#E5E7EB]' : 'bg-[#0f172a]/20 border-white/5'}`}>
                      <span className="text-slate-400 font-bold">防御商标总量</span>
                      <span className="font-mono text-purple-600 font-black">{company.trademarkCount.toLocaleString()} 件</span>
                    </div>
                  </div>
                </div>

                <div className={`pt-2 border-t mt-3 ${isLight ? 'border-slate-100' : 'border-white/5'}`}>
                  <div className="flex justify-between text-[11px] text-slate-400 font-bold">
                    <span>跟进客单值估算:</span>
                    <span className="font-black text-[#2563EB]">
                      {analysis.priceEstimate === 'high' ? '高价值级 (¥15万+)' : 
                       analysis.priceEstimate === 'medium' ? '中端重点级 (¥5万-15万)' : '小快捷贯标 (¥1万-5万)'}
                    </span>
                  </div>
                </div>
              </div>

            </div>

            {/* Diagnosis Core block - Weaknesses and Threat items */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Weaknesses */}
              <div className={`p-6 rounded-xl border space-y-3 ${
                isLight ? 'bg-red-50 border-red-100 text-[#111827]' : 'bg-red-950/20 border-red-500/10 text-slate-100'
              }`}>
                <div className="flex items-center gap-2 text-red-700 font-black text-sm">
                  <BadgeAlert className="w-5 h-5 flex-shrink-0" />
                  <h3>诊断分析：企业知识产权漏洞评估</h3>
                </div>
                <ul className="space-y-2.5 text-xs list-disc list-inside font-semibold leading-relaxed text-[#4B5563]">
                  {analysis.weaknesses.map((item, id) => (
                    <li key={id} className="pl-1 leading-relaxed">
                      <span className={isLight ? 'text-slate-700 font-semibold' : 'text-slate-350'}>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Competitors warning */}
              <div className={`p-6 rounded-xl border space-y-3 ${
                isLight ? 'bg-amber-50 border-amber-100 text-[#111827]' : 'bg-amber-950/20 border-amber-500/10 text-slate-100'
              }`}>
                <div className="flex items-center gap-2 text-amber-700 font-black text-sm">
                  <AlertTriangle className="w-5 h-5 flex-shrink-0" />
                  <h3>竞品壁垒侵占警告</h3>
                </div>
                <ul className="space-y-2.5 text-xs list-disc list-inside font-semibold leading-relaxed text-slate-700">
                  {analysis.competitorWarnings.map((item, id) => (
                    <li key={id} className="pl-1 leading-relaxed">
                      <span className={isLight ? 'text-slate-700 font-semibold' : 'text-slate-355'}>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

            </div>

            {/* Strategic Recommended Solutions checklist */}
            <div className={`p-6 rounded-xl border space-y-4 ${boxStyles}`}>
              <h3 className="text-sm font-black flex items-center gap-2 text-slate-900">
                <ShieldCheck className="w-5 h-5 text-blue-600" />
                推荐的针对性知识产权攻防代理方案
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {analysis.recommendedServices.map((service, idx) => (
                  <div key={idx} className={`p-4 rounded-xl border space-y-2 flex flex-col justify-between ${
                    isLight ? 'bg-white border-slate-100' : 'bg-white/[0.01] border-white/5'
                  }`}>
                    <div>
                      <div className="flex justify-between items-start">
                        <span className="px-2.5 py-0.5 bg-blue-50 text-[#2563EB] rounded text-[10px] font-bold border border-blue-100">
                          {service.type}
                        </span>
                        <span className={`text-[9px] uppercase font-bold px-1.5 py-0.5 rounded ${
                          service.priority === 'high' ? 'bg-red-50 text-red-700' : 'bg-slate-100 text-slate-500'
                        }`}>
                          {service.priority === 'high' ? '高急迫' : '常规'}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 leading-relaxed font-bold mt-2.5">{service.reason}</p>
                    </div>

                    <div className="pt-2 border-t border-slate-100 text-[9px] text-[#9CA3AF] text-right font-bold">
                      重点跟订代理
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Priority timelines schema */}
            <div className={`p-6 rounded-xl border ${boxStyles}`}>
              <h3 className="text-sm font-black mb-4 flex items-center gap-2 text-slate-900">
                <Activity className="w-5 h-5 text-[#2563EB]" />
                大模型规划：知识产权布局优先级推进方案
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs">
                
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-red-650 font-black border-b border-red-105 pb-1.5 text-sm">
                    <span className="w-2 h-2 rounded-full bg-red-500"></span>
                    <span>1. 紧急计划 (1-30天以内)</span>
                  </div>
                  <p className="text-slate-500 font-semibold leading-relaxed text-[11px]">
                    对目前无国内同族保护的出口业务、即将上线的高热度系统完成“避险式”追加注册与审查代理，防止被抢注拦截。
                  </p>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-amber-650 font-black border-b border-amber-105 pb-1.5 text-sm">
                    <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                    <span>2. 短期巩固 (3-6个月)</span>
                  </div>
                  <p className="text-slate-500 font-semibold leading-relaxed text-[11px]">
                    启动核心技术方向专利群撰写及《知识产权管理规范》国标贯标，辅导获取高价值知产减税优势并申报国际PCT。
                  </p>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-emerald-650 font-black border-b border-emerald-105 pb-1.5 text-sm">
                    <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                    <span>3. 长期防御 (1年以上)</span>
                  </div>
                  <p className="text-slate-500 font-semibold leading-relaxed text-[11px]">
                    建立全自动化跨境山寨维权分析雷达。重点围绕供应链上游建立高防交叉授权，为防范海外非运营实体(NPE)纠缠打基础。
                  </p>
                </div>

              </div>
            </div>

            {/* Document footer signatures block with exact requested labels */}
            <div className={`border-t pt-6 flex flex-col sm:flex-row justify-between items-start sm:items-center text-[10px] text-slate-400 font-bold font-sans gap-4 ${isLight ? 'border-slate-150' : 'border-white/10'}`}>
              <div>
                <p>承办主体: LumByte知识产权智能战略顾问团 ＆ AI 智能分析中心</p>
                <p className="mt-0.5">报告指纹: SHA255_{selectedCompanyId}_IP_LUMBYTE_CONFIDENTIAL_v1.0</p>
              </div>
              
              <div className="flex gap-4 items-center">
                <button 
                  type="button"
                  onClick={handleExportPDF}
                  className="px-4 py-2 bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold rounded-lg border border-[#2563EB] cursor-pointer transition-all text-xs flex items-center gap-1.5 shadow-md shadow-blue-500/10"
                >
                  <FileDown className="w-4.5 h-4.5" />
                  生成 A4 报告
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
