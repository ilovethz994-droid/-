/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { useStore } from '../store';
import { SalesScript } from '../types';
import { presetScripts } from '../data';
import { 
  Sparkles, Phone, MessageSquare, Users, Copy, 
  CalendarRange, FileSignature, Award, Lightbulb, ClipboardCheck
} from 'lucide-react';

export default function SalesToolkit() {
  const { settings, companies, selectedCompanyId, triggerNotification } = useStore();
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const isLight = settings.theme === 'light';

  // Active Company
  const company = useMemo(() => {
    return companies.find(c => c.id === selectedCompanyId) || companies[0];
  }, [companies, selectedCompanyId]);

  // Fallback / Generator for sales talking scripts
  const salesScript = useMemo((): SalesScript => {
    // If we have a predefined script, match it
    if (presetScripts[company.id]) {
      return presetScripts[company.id];
    }

    // Otherwise, generate structured custom script tailored to company details
    const name = company.name;
    const pat = company.patentCount;

    let phoneText = `“您好！我是政企知识产权高级战略顾问李经理，注意到贵司近期在行业内表现抢眼。分析发现贵司拥有 ${pat} 件核心专利，但在相关竞品快速卡点和高新政策合规上面有一些防御性布局空间，期望与贵司法务专家沟通……”`;
    let wechatText = `“【高新企业核心IP战略哨兵】老师您好，我们在对 ${name} 做大模型行业比对时，发现竞品在您所在的 ${company.industry === 'consumer' ? '泛快消零食' : '战略科技领域'} 加紧了技术防御线。准备了一份快速评估方案，可发您参考下吗？”`;
    let meetingText = `“今天很荣幸拜会，我们针对 ${name} 专门做了行业竞品侵权分析。当前全行业竞争激烈，如何低成本地使用‘专利实用新型+快速软件版权著作’完成360度防火墙，获得高精度的政府补贴扶持，是我们首期可以落地的重点……”`;

    let pains = [
      `处于技术扩张高速跑道，相关配套的核心商标已被上下游及海外代理零零碎碎拼凑抢注册。`,
      `专利结构中实用新型多，发明专利占比不高，在与行业龙头企业竞合时缺乏主动抗辩权（Counter-claim）。`,
      `研发体系流转快，与第三方定制合作方就底层系统与前端接口的所有权未彻底割裂隔离。`
    ];

    let props = [
      `提供高品质一站式‘国内发明加速通道+多国审查意见极熟练代理答辩’。`,
      `通过自主研发的跨境商标防御大盘，快速检索并对海外流失或恶意盲抢的商标启动打击。`,
      `协助申报省市两级高新研发专项资助，将部分昂贵的申报成本压缩50%以上。`
    ];

    let objs = [
      {
        objection: '我们现在的专利数量已经足够了，没有必要再申请。',
        response: '“老师，专利不但需要‘量’，更在于‘网’。我们关注到竞争对手在对您主要硬件的外壳折叠处、感应接口进行微改并申请‘实用侵入专利’。这种微改良卡住，可能在出货时面临高达百万的追款。”'
      },
      {
        objection: 'We are predominantly focused domestic, trademarks are secured here.',
        response: '“虽然目前主打国内，但这几年由于跨境网商平台（如Temu、TikTok等）全球打通，国内二线工厂极易直接带图在海外售卖。一旦他人把该牌牌在海外申请下来，海关极易直接限制您的集装箱报关。”'
      }
    ];

    if (company.industry === 'biomedicine') {
      phoneText = `“您好，是药企IP管理组林主任吗？我是专注新药晶型及方法发明加速代理的李经理。注意到贵司最新的在研辅料管线，我们提供基于大分子合成方法规避和FTO自由审查服务，有很多同行代表案例……”`;
      pains = [
        `临床二期化合物修饰纯化工艺疏于同族保护，容易被外部生物外包商截留恶意先报。`,
        `国外知名市场对于多晶型等防御申请极高核查率，答辩周期长。`
      ];
      props = [
        `拥有多名药学、生物学海归博士级资深分析人，亲自撰写答辩抗辩函。`,
        `提供最严格的FTO（自由实施分析），出具符合纳斯达克或港股IPO审计要求的专家报告。`
      ];
    }

    return {
      id: `sc-gen-${company.id}`,
      companyName: name,
      openings: {
        phone: phoneText,
        wechat: wechatText,
        meeting: meetingText
      },
      painPoints: pains,
      valuePropositions: props,
      objections: objs,
      nextSteps: [
        `安排我们合伙人（前国家专利局高级审查员）与贵司法务部一二位老师，在线做一轮十分钟的诊断沙龙。`,
        `提供大中华区《同行技术雷达防御对比报告》定制体验样张。`
      ]
    };
  }, [company]);

  // AI Recommended Strategy - 3 core paths
  const strategyDirections = useMemo(() => {
    let d1 = 'PCT国际同族专利申请';
    let r1 = '大模型预测此行业近期出海热度达94%，竞品在印度和印尼的抢注非常积极。必须建立高优先PCT通道保障安全。';
    let v1 = '高意向签约 ¥15万-30万';

    let d2 = '实用新型＆外观急速修补';
    let r2 = '结合该企业主营终端的外形改良、包装扣合机制，加设3-5件微改进防御体系，低成本快速阻断山寨白模。';
    let v2 = '稳健落单 ¥3万-8万';

    let d3 = '商标多类全项防御性急抢申报';
    let r3 = '目前其核心IP在35类、42类存在少量真空，极易被渠道商或者黑心抢注机构围猎。需快速一键套组申请。';
    let v3 = '起步小单 ¥1万-2.5万';

    if (company.industry === 'biomedicine') {
      d1 = '化合物晶型/纯化方法发明深拓';
      r1 = '大分子改性配方极容易被同行二创卡位，需要深挖3件同族发明代理。';
      v1 = '核心大单 ¥25万-50万';
      
      d2 = '新药 IPO 级全局 FTO 自由实施调查';
      r2 = '融资或授权出海前夕（License-out）， FTO 规避报告是刚性筹码。';
      v2 = '高溢价服务 ¥18万+';

      d3 = '国家知识产权优势企业标准体系贯标';
      r3 = '引导入库认证，协助获取研发奖补。';
      v3 = '高粘性 ¥4万-8万';
    }

    return [
      { title: d1, reason: r1, value: v1, icon: <Award className="w-5 h-5 text-red-650" /> },
      { title: d2, reason: r2, value: v2, icon: <Lightbulb className="w-5 h-5 text-amber-650" /> },
      { title: d3, reason: r3, value: v3, icon: <FileSignature className="w-5 h-5 text-blue-650" /> }
    ];
  }, [company]);

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    triggerNotification('话术复制成功', '已成功复制该话术，请针对客户实际需求调整后发送');
    setTimeout(() => setCopiedId(null), 2000);
  };

  const currentBoxClass = isLight 
    ? "bg-white border-[#E5E7EB] text-[#111827] shadow-sm" 
    : "bg-[#1E293B]/70 border-[#334155] text-slate-100";

  return (
    <div className="space-y-6 font-sans">
      
      {/* Upper info cards */}
      <div id="strategy-intro" className={`p-4 rounded-xl border flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center ${currentBoxClass}`}>
        <div>
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">销售辅导方案企业</span>
          <h2 className="text-base font-black">{company.name} 「IP 攻守专家策略本」</h2>
        </div>
        <div className="flex items-center gap-2 text-xs text-slate-500 font-bold">
          <CalendarRange className="w-4 h-4 text-[#2563EB]" />
          <span>最佳接触窗口: <b>核心业务立项申报期 (建议本月中下旬)</b></span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Module Four: AI Recommended Strategy */}
        <div id="ai-strategies-panel" className="space-y-6">
          <div className={`p-5 rounded-xl border ${currentBoxClass}`}>
            <h3 className="text-sm font-black flex items-center gap-2 mb-1">
              <Sparkles className="w-5 h-5 text-amber-500 animate-pulse" />
              AI推荐拓客路线
            </h3>
            <p className="text-xs text-slate-400 mb-5 font-semibold">结合实体底盘资产缺陷，大语言专家终端为您规划的优先签单推荐</p>

            <div className="space-y-4">
              {strategyDirections.map((dir, idx) => (
                <div key={idx} className={`p-4 rounded-xl border flex gap-4 transition-colors ${
                  isLight ? 'bg-slate-50 border-slate-200' : 'bg-white/[0.01] border-white/5'
                }`}>
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 border ${
                    isLight ? 'bg-white border-slate-200' : 'bg-slate-900 border-white/5'
                  }`}>
                    {dir.icon}
                  </div>
                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="text-xs font-black truncate">{dir.title}</h4>
                      <span className={`text-[10px] font-bold font-mono whitespace-nowrap px-2 py-0.5 rounded border ${
                        isLight ? 'bg-blue-50 text-[#2563EB] border-blue-100' : 'bg-blue-500/[0.08] text-[#2563EB] border-blue-800'
                      }`}>{dir.value}</span>
                    </div>
                    <p className="text-[11px] text-slate-450 leading-relaxed font-semibold">{dir.reason}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className={`p-5 rounded-xl border ${currentBoxClass}`}>
            <h3 className="text-sm font-black flex items-center gap-2 mb-3">
              <Award className="w-5 h-5 text-purple-600 animate-bounce" />
              行业成功签约案例（销售背景参考）
            </h3>

            <div className={`p-4 rounded-xl border text-xs space-y-2 ${
              isLight ? 'bg-purple-50/50 border-purple-100 text-slate-800' : 'bg-purple-950/10 border-purple-500/10 text-slate-300'
            }`}>
              <div className="flex justify-between font-black text-purple-800">
                <span>厦门智控新研科技（高成长硬科技组）</span>
                <span className="font-mono text-emerald-700 font-bold">客单价: ¥24w签约</span>
              </div>
              <p className="text-slate-500 font-semibold leading-relaxed text-[11px]">
                <b>业务痛点:</b> 出口中东及北非的三类医疗硬件遭遇同行在沙特阿拉伯抢注商标，出海海关险被扣件纠纷限制。
              </p>
              <p className="text-slate-500 font-semibold leading-relaxed text-[11px]">
                <b>破局手段:</b> 全局评估，一揽子解决16项PCT申报流程。成功帮他们打通了沙特总代理商的清关担保，获取了客户极高的粘性与复购率！
              </p>
            </div>
          </div>
        </div>

        {/* Module Five: Sales talking pitch helper */}
        <div id="sales-pitch-panel" className={`p-5 rounded-xl border space-y-5 ${currentBoxClass}`}>
          <div>
            <h3 className="text-sm font-black flex items-center gap-2 mb-1">
              <MessageSquare className="w-5 h-5 text-blue-600" />
              精准销售话术
            </h3>
            <p className="text-xs text-slate-400 font-bold">大模型提炼的三极段多通路沟通情景，一键复制快速引导</p>
          </div>

          {/* Opening Scripts */}
          <div className="space-y-4 font-semibold text-slate-700">
            {/* Phone */}
            <div className="space-y-1.5 animate-fade-in">
              <div className="flex justify-between items-center text-xs font-bold text-slate-400">
                <span className="flex items-center gap-1"><Phone className="w-3.5 h-3.5 text-rose-500 animate-pulse" /> 1. 电话首联 (电销直呼，引发兴趣)</span>
                <button 
                  type="button"
                  onClick={() => handleCopy(salesScript.openings.phone, 'phone')}
                  className="text-blue-600 hover:text-blue-800 flex items-center gap-1 text-[10px] cursor-pointer font-bold"
                >
                  {copiedId === 'phone' ? <ClipboardCheck className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                  {copiedId === 'phone' ? '已复制' : '一键复制'}
                </button>
              </div>
              <div className={`p-3 rounded-lg text-xs leading-relaxed italic border font-semibold ${
                isLight ? 'bg-slate-50 border-slate-100 text-slate-800' : 'bg-white/[0.01] border-white/5 text-slate-350'
              }`}>
                {salesScript.openings.phone}
              </div>
            </div>

            {/* WeChat */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center text-xs font-bold text-slate-400">
                <span className="flex items-center gap-1"><MessageSquare className="w-3.5 h-3.5 text-emerald-500" /> 2. 微信破冰 (传递资料，建立信任)</span>
                <button 
                  type="button"
                  onClick={() => handleCopy(salesScript.openings.wechat, 'wechat')}
                  className="text-blue-600 hover:text-blue-800 flex items-center gap-1 text-[10px] cursor-pointer font-bold"
                >
                  {copiedId === 'wechat' ? <ClipboardCheck className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                  {copiedId === 'wechat' ? '已复制' : '一键复制'}
                </button>
              </div>
              <div className={`p-3 rounded-lg text-xs leading-relaxed italic border font-semibold ${
                isLight ? 'bg-slate-50 border-slate-100 text-slate-800' : 'bg-white/[0.01] border-white/5 text-slate-350'
              }`}>
                {salesScript.openings.wechat}
              </div>
            </div>

            {/* Face to Face */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center text-xs font-bold text-slate-400">
                <span className="flex items-center gap-1"><Users className="w-3.5 h-3.5 text-blue-600" /> 3. 方案呈递 (面对面或视频方案详析)</span>
                <button 
                  type="button"
                  onClick={() => handleCopy(salesScript.openings.meeting, 'meeting')}
                  className="text-blue-600 hover:text-blue-800 flex items-center gap-1 text-[10px] cursor-pointer font-bold"
                >
                  {copiedId === 'meeting' ? <ClipboardCheck className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                  {copiedId === 'meeting' ? '已复制' : '一键复制'}
                </button>
              </div>
              <div className={`p-3 rounded-lg text-xs leading-relaxed italic border font-semibold ${
                isLight ? 'bg-slate-50 border-slate-100 text-slate-800' : 'bg-white/[0.01] border-white/5 text-slate-350'
              }`}>
                {salesScript.openings.meeting}
              </div>
            </div>
          </div>

          {/* Pain points match */}
          <div className={`pt-3 border-t space-y-2.5 ${isLight ? 'border-slate-100' : 'border-white/5'}`}>
            <h4 className="text-xs font-bold text-[#111827]">🚨 客户痛点同频卡位 (如何勾起客户焦虑)：</h4>
            <div className="space-y-2 text-xs">
              {salesScript.painPoints.map((pain, pidx) => (
                <div key={pidx} className={`flex gap-2.5 items-start p-2.5 rounded border ${
                  isLight ? 'bg-red-50 border-red-100 text-red-950 font-semibold' : 'bg-red-950/10 border-red-500/10 text-slate-300'
                }`}>
                  <span className="w-4 h-4 rounded-full bg-red-100 text-red-700 flex items-center justify-center font-mono text-[10px] font-bold flex-shrink-0 font-bold">!</span>
                  <p className="leading-snug text-[11px] font-semibold">{pain}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Objections solver drawers */}
          <div className="space-y-2.5">
            <h4 className="text-xs font-bold text-[#111827]">💡 常见负面异议应对：</h4>
            <div className="space-y-2">
              {salesScript.objections.map((obj, oidx) => (
                <div key={oidx} className={`p-3 rounded-xl border space-y-1.5 ${
                  isLight ? 'bg-slate-50 border-slate-200' : 'bg-white/[0.01] border-white/5'
                }`}>
                  <div className="text-[11px] font-black text-slate-800">
                    问: “{obj.objection}”
                  </div>
                  <div className={`text-xs pl-2.5 border-l-2 border-[#2563EB] leading-relaxed font-semibold ${
                    isLight ? 'text-slate-600' : 'text-slate-450'
                  }`}>
                    应对: {obj.response}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
