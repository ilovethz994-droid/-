/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Company, AIAnalysisResult, SalesScript } from './types';

export const mockCompanies: Company[] = [
  {
    id: 'co-1',
    name: '华为技术',
    industry: 'technology',
    description: '全球领先的信息与通信基础设施和智能终端提供商。在5G、光通信、智能终端芯片、智能汽车部件等领域拥有深厚的专利积累。其技术保护成熟，但在物联网边缘芯片与欧洲外观设计专利方面仍有补充申报空间。',
    patentCount: 4890,
    trademarkCount: 450,
    softwareCopyrightCount: 195,
    revenueEst: '7000亿+ RMB',
    employeeSize: 207000,
    heatScore: 94,
    logoBg: 'bg-red-950 border-red-500 text-red-500',
    establishedYear: 1987,
    globalLayout: true
  },
  {
    id: 'co-2',
    name: '宁德时代',
    industry: 'new_energy',
    description: '全球领先的动力电池及储能系统研发制造企业。主要致力于新能源汽车动力电池系统、储能系统的研发、生产和销售。在锂离子电池、钠离子电池、固态蓄电池等核心化学体系及集成技术上处于主导地位。',
    patentCount: 3980,
    trademarkCount: 340,
    softwareCopyrightCount: 110,
    revenueEst: '3500亿+ RMB',
    employeeSize: 110000,
    heatScore: 92,
    logoBg: 'bg-teal-950 border-teal-500 text-teal-400',
    establishedYear: 2011,
    globalLayout: true
  },
  {
    id: 'co-3',
    name: '药明康德',
    industry: 'biomedicine',
    description: '全球领先的制药和生物科技协作平台，提供一体化的新药研发和生产服务。在小分子药物研发、细胞和基因疗法、医疗器械测试以及高通量筛选等方面具有国际领先优势。急需加强海外专利同族授权和分子实体防御性保护。',
    patentCount: 2450,
    trademarkCount: 180,
    softwareCopyrightCount: 45,
    revenueEst: '400亿+ RMB',
    employeeSize: 44000,
    heatScore: 89,
    logoBg: 'bg-indigo-950 border-indigo-500 text-indigo-400',
    establishedYear: 2000,
    globalLayout: true
  },
  {
    id: 'co-4',
    name: '字节跳动',
    industry: 'internet',
    description: '全球领先的算法推荐及数字内容平台。在视频编解码算法、智能推荐引擎、高并发分发、AI视频生成以及数字版权管理（DRM）上有海量软著和技术储备。主要风险在于国际商标抢注防御。',
    patentCount: 4120,
    trademarkCount: 490,
    softwareCopyrightCount: 185,
    revenueEst: '8000亿+ RMB',
    employeeSize: 150000,
    heatScore: 95,
    logoBg: 'bg-emerald-950 border-emerald-500 text-emerald-400',
    establishedYear: 2012,
    globalLayout: true
  },
  {
    id: 'co-5',
    name: '大疆创新',
    industry: 'technology',
    description: '全球无人飞行器及航拍影像系统的颠覆者，无人机民用市场的绝对领头羊。在多旋翼飞行控制、无刷电机、超视距数字图传、智能避障算法、手持稳定云台等细分技术链条具有超饱和专利壁垒，维权诉讼频繁，急需高精细维权监控。',
    patentCount: 3850,
    trademarkCount: 220,
    softwareCopyrightCount: 125,
    revenueEst: '300亿+ RMB',
    employeeSize: 14000,
    heatScore: 91,
    logoBg: 'bg-cyan-950 border-cyan-500 text-cyan-400',
    establishedYear: 2006,
    globalLayout: true
  },
  {
    id: 'co-6',
    name: '蔚来汽车',
    industry: 'new_energy',
    description: '高端智能电动汽车市场的先锋企业，倡导全场景换电服务与高品质用户服务模式。在新能源车载电力驱动、换电站全自动对接、高阶车载操作系统、激光雷达融合感知等关键服务模式及核心零部件开发有深度挖掘空间。',
    patentCount: 2120,
    trademarkCount: 310,
    softwareCopyrightCount: 85,
    revenueEst: '550亿+ RMB',
    employeeSize: 32000,
    heatScore: 85,
    logoBg: 'bg-blue-950 border-blue-500 text-blue-400',
    establishedYear: 2014,
    globalLayout: false
  },
  {
    id: 'co-7',
    name: '商汤科技',
    industry: 'technology',
    description: '行业知名的通用人工智能基础设施与算法工厂，大模型技术引领者。大模型体系在自然语言处理、多模态智能、自动驾驶算法领域实现全面商业部署，具有超大规模软著申请及智能计算框架防护的紧迫诉求。',
    patentCount: 1890,
    trademarkCount: 160,
    softwareCopyrightCount: 145,
    revenueEst: '40亿+ RMB',
    employeeSize: 5000,
    heatScore: 83,
    logoBg: 'bg-purple-950 border-purple-500 text-purple-400',
    establishedYear: 2014,
    globalLayout: true
  },
  {
    id: 'co-8',
    name: '华大基因',
    industry: 'biomedicine',
    description: '全球前沿的基因科技研究与临床测序平台，致力于将前沿多组学技术应用于重大疾病、生育健康等诊断服务中。拥有测序仪光学模组、生信比对流水线、肿瘤基因检测试剂盒等中外专利，需加快国家知识产权贯标与科研成果转化。',
    patentCount: 1350,
    trademarkCount: 115,
    softwareCopyrightCount: 92,
    revenueEst: '50亿 RMB',
    employeeSize: 4200,
    heatScore: 81,
    logoBg: 'bg-lime-950 border-lime-500 text-lime-400',
    establishedYear: 1999,
    globalLayout: true
  },
  {
    id: 'co-9',
    name: '阿里巴巴',
    industry: 'internet',
    description: '全球领先的开放性电子商务和云计算巨头。在分布式数据库、云端高并发架构、电商交易风控、菜鸟智能物流派送、大语言模型算法等领域拥有海量专利和软著储备，对海外多类商业商标的全面防御性审查存在持续业务需求。',
    patentCount: 4620,
    trademarkCount: 485,
    softwareCopyrightCount: 190,
    revenueEst: '9000亿+ RMB',
    employeeSize: 220000,
    heatScore: 93,
    logoBg: 'bg-orange-950 border-orange-500 text-orange-500',
    establishedYear: 1999,
    globalLayout: true
  },
  {
    id: 'co-10',
    name: '腾讯科技',
    industry: 'internet',
    description: '中国互联网产业支柱性巨头，泛娱乐数字内容、即时通讯、消费金融、云安全等领域的绝对领导者。其需在数字原创文学版权保障、游戏外观/原画专利、云安全框架防护等领域进行细密全面的服务切入。',
    patentCount: 4950,
    trademarkCount: 500,
    softwareCopyrightCount: 200,
    revenueEst: '6000亿+ RMB',
    employeeSize: 112000,
    heatScore: 95,
    logoBg: 'bg-sky-950 border-sky-500 text-sky-400',
    establishedYear: 1998,
    globalLayout: true
  },
  {
    id: 'co-11',
    name: '比亚迪',
    industry: 'new_energy',
    description: '全球领先的新能源汽车与动力电池制造商。拥有“刀片电池”、“易四方”电机、电控技术等完整产业链垂直整合能力。急需大量出口地（东南亚、欧洲、南美）专利同族发明进行高优先申报。',
    patentCount: 4750,
    trademarkCount: 390,
    softwareCopyrightCount: 155,
    revenueEst: '6000亿+ RMB',
    employeeSize: 570000,
    heatScore: 94,
    logoBg: 'bg-red-950 border-red-500 text-red-400',
    establishedYear: 1995,
    globalLayout: true
  },
  {
    id: 'co-12',
    name: '小米集团',
    industry: 'technology',
    description: '全球智能手机与消费级物联网（IoT）领先品牌，在智能座舱、物联网设备控制、米家生态链联合硬件外观保护等方面具有极其迫切的维权和多类目布局意向。',
    patentCount: 4230,
    trademarkCount: 460,
    softwareCopyrightCount: 140,
    revenueEst: '2700亿 RMB',
    employeeSize: 34000,
    heatScore: 90,
    logoBg: 'bg-amber-950 border-amber-500 text-amber-500',
    establishedYear: 2010,
    globalLayout: true
  },
  {
    id: 'co-13',
    name: '科大讯飞',
    industry: 'technology',
    description: '亚太地区知名的语音合成、自然语言处理等人工智能细分赛道领军企业。在声纹特征提取、车载智能麦克风阵列、机器翻译多语言等拥有多重专利封锁线，面临大量二次衍生软著和软件产品评估。',
    patentCount: 2650,
    trademarkCount: 195,
    softwareCopyrightCount: 175,
    revenueEst: '200亿 RMB',
    employeeSize: 15000,
    heatScore: 84,
    logoBg: 'bg-violet-950 border-violet-500 text-violet-400',
    establishedYear: 1999,
    globalLayout: false
  },
  {
    id: 'co-14',
    name: '京东方',
    industry: 'technology',
    description: '全球半导体显示产业龙头企业，液晶/OLED显示屏等关键元器件供应商。在薄膜晶体管、柔性折叠触控、超高清背光驱动算法等核心硬件上有海量专利储备，面临海外供应链专利诉讼威胁，需积极推进国际专利阻断及自主安全审查。',
    patentCount: 4900,
    trademarkCount: 280,
    softwareCopyrightCount: 95,
    revenueEst: '1700亿 RMB',
    employeeSize: 76000,
    heatScore: 88,
    logoBg: 'bg-fuchsia-950 border-fuchsia-500 text-fuchsia-400',
    establishedYear: 1993,
    globalLayout: true
  },
  {
    id: 'co-15',
    name: '隆基绿能',
    industry: 'new_energy',
    description: '全球领先的单晶硅光伏组件及绿能系统制造商。在高效单晶硅片、硅异质结电池（HJT）、HPBC等新一代高效率电池结构方面具有研发主导地位，面临海外绿色贸易条款专利壁垒阻击，亟需PCT专利出海护航。',
    patentCount: 1540,
    trademarkCount: 120,
    softwareCopyrightCount: 45,
    revenueEst: '1200亿 RMB',
    employeeSize: 60000,
    heatScore: 87,
    logoBg: 'bg-pink-950 border-pink-500 text-pink-400',
    establishedYear: 2000,
    globalLayout: true
  }
];

export const presetAnalyses: Record<string, AIAnalysisResult> = {
  'co-1': {
    score: 94,
    weaknesses: [
      '物联网边缘芯片专利防护深度不足，存在竞争对手抢先占位风险。',
      '海外同族外观设计专利覆盖点不够细密，可能在欧洲市场被对手规避设计。',
      '部分衍生云服务软件版本没有及时申请软件著作权，有合规隐患。'
    ],
    competitorWarnings: [
      '爱立信（Ericsson）近期在欧洲和北美频繁追加5G射频增强专利，可能针对现有射频方案形成交叉卡位。',
      '中兴通讯在车载路侧协同计算设备专利申报量单季增长55%，与华为边缘计算方案有高度重合区域。'
    ],
    recommendedServices: [
      { type: '发明专利布局', reason: '针对射频边缘芯片和AI图像压缩算法追加3-5件深层次PCT国际发明专利申请，加高壁垒。', priority: 'high' },
      { type: '侵权风险监测', reason: '对美高森美和瑞萨在北美销售的IoT芯片进行定向侵权取证，以便在必要时启动防御性许可谈判。', priority: 'medium' },
      { type: '软著登记', reason: '对HarmonyOS 5.0 针对电网、煤矿等工业定制底座版本组件快速补交12件专项软件著作权备案。', priority: 'high' }
    ],
    priceEstimate: 'high',
    analysisTime: '2026-06-02 10:15:30'
  },
  'co-14': {
    score: 88,
    weaknesses: [
      '柔性折叠屏底层弯折应力分流结构专利防护深度略有不足，面临海外核心面板厂商专利交叉封锁。',
      '在车载柔性异性模组贴合算法软著登记缺失，存在部分定制化算法流失风险。',
      '部分重要出口港口对于柔性显示驱动IC外观设计的极精细保护覆盖不全。'
    ],
    competitorWarnings: [
      '三星显示（Samsung Display）近期在车载折叠屏贴合铰链方向追加超90项PCT国际发明。',
      'LG Display针对微型显示驱动编解码器申请了专项防御链，对京东方车载柔性线产生技术施压。'
    ],
    recommendedServices: [
      { type: '外观设计保护', reason: '针对第四季度柔性折叠面板和车载曲面贴合面板申请中、欧、美外观设计保护。', priority: 'high' },
      { type: '软著登记', reason: '对自主研发的车载交互触控优化底层算法组件，极速申请软件著作权登记。', priority: 'high' },
      { type: '侵权风险监测', reason: '针对海外参展的主流柔性模组竞品启动定期侵权诉讼倾向监控，避免遭遇出海扣押诉讼。', priority: 'high' },
      { type: '贯标认证辅导', reason: '推进集团核心产线《企业知识产权管理规范》国家标准认证复审，获取高成长级产业奖补。', priority: 'medium' }
    ],
    priceEstimate: 'medium',
    analysisTime: '2026-06-02 12:44:00'
  },
  'co-2': {
    score: 92,
    weaknesses: [
      '固态蓄电池底层材料（硅碳负极/电解质颗粒）在美非欧洲布局落后于日韩竞争对手。',
      '在多电池组热失控智能排气管道的外观结构上，全球缺乏定向覆盖，极易在出关遭遇审查质疑。'
    ],
    competitorWarnings: [
      'LG新能源在美专利组合围绕高镍三元材料搭建出超过400个防线。',
      '丰田汽车在全固态电极烧结结构上单月公布了72项世界PCT专利。'
    ],
    recommendedServices: [
      { type: '发明专利布局', reason: '急速申请高电导率固态电解质混配机制PCT高能发明专利3项。', priority: 'high' },
      { type: '实用新型申请', reason: '开发带定向减压安全膜的集卡级换电模块盒体，申请快速实用新型保护。', priority: 'medium' }
    ],
    priceEstimate: 'high',
    analysisTime: '2026-06-01 16:20:00'
  }
};

export const presetScripts: Record<string, SalesScript> = {
  'co-1': {
    id: 'sc-1',
    companyName: '华为技术',
    openings: {
      phone: '“您好！我是政企知识产权高级顾问李经理。注意到贵公司近期在物联网与边缘芯片方面的持续技术研发。我们在海外同族专利布局与芯片防交叉卡位上有专门的研究。想跟您的知产权专家团队建立非正式沟通，提供相关规避案例分析……”',
      wechat: '“您好！此前曾拜读贵公司5G射频增强领域的卓越成果。结合目前爱立信和中兴在北美车载路侧算力设备的侵权专利封锁趋势，我们整理了一份《车载高可靠IoT组件欧洲海关合规分析报告》。不知道您本周是否有时间，可以为您做一个15分钟的简要分享？”',
      meeting: '“王总您好，我是LumByte的知识产权顾问。了解到贵公司在物联网领域持续投入研发，我们建议对核心技术进行全球专利布局，既能保护研发成果，也能在融资或招标时提升技术壁垒。不知道您本周是否有时间，我可以为您做一个15分钟的简要分享？”'
    },
    painPoints: [
      '5G射频方案与北美特定老牌巨头（如爱立信）专利底座容易产生碰撞，限制车载套件出口。',
      '欧洲对于物联网组件微调外观外观专利的注册非常严厉，存在代工后遭临时禁止出口诉讼风险。',
      '智能车载电控架构研发链跨学科程度大，高校技术转承过程中极易泄秘或被恶意二次篡改申请。'
    ],
    valuePropositions: [
      '提供顶尖海关黑名单及竞争专利阻击哨兵，24小时扫描全球500多个IoT竞品最新答复。',
      '专家团队具有15年5G核心底层专利撰写经验，可以为企业提供最高抗辩性的专利答辩文档。',
      '资深中英美德多国联检代理，保证PCT出关极高授权率，打通海外商业落地绿卡。'
    ],
    objections: [
      {
        objection: '我们已经有法务团队了',
        response: '“专业分工，协同增效。正因为贵公司团队极度专业，处理全局商务法理事务比较繁重。我们将作为您内部精锐体系的第三方特种侦察，提供更深度定向的外观和竞品专利多角度漏洞追踪。”'
      },
      {
        objection: '预算暂时有限',
        response: '“分步实施，优先布局。我们完全可以针对最核心、最紧急的1-2款芯片外壳设计，采取最经济的小套组实用模型和快速软著抢位，将当期开支降到最少，然后再依业务增量补缴其他部分。”'
      },
      {
        objection: '目前没有这个需求',
        response: '“前瞻布局，防患未然。对于物联网开源微处理器，虽然软件安全，但物理层极易因边缘接口、感应贴片被对手注册而面临强制出货禁令，在立项之初做好隔离能避免后续招致高额索赔风险。”'
      }
    ],
    nextSteps: [
      '下周二前提供《5G边缘硬件车载算力全球专利防御哨兵建议》（演示版本）。',
      '约见内部车载事业群的预研工程师，进行半小时的技术沟通。'
    ]
  },
  'co-14': {
    id: 'sc-14',
    companyName: '京东方',
    openings: {
      phone: '“林总您好，我是专注于半导体柔性显示专利防卫与技术规避的顾问李经理。注意到贵司最新发布的折叠触控车载中控屏，由于三星在折叠贴合边缘频繁追加PCT防御。希望跟贵司法理负责人沟通……”',
      wechat: '“林老师好，我是专攻车载显示IP防御的一体化规划专家王凯。近期大模型显示竞品在折叠模组抗弯折接口处新布局了30余项阻碍专利。我们准备了一份《京东方显示弯折机制北美出口海关阻断防御建议》，能否发您专家看下？”',
      meeting: '“林总您好，我是LumByte的知识产权顾问。了解到贵公司在半导体显示与柔性交互控制领域持续投入研发，我们建议对核心柔性触控技术和车载智能算法进行专利布局，既能保护研发成果，也能在融资和竞标时提升技术壁垒。不知道您本周是否有时间，我可以为您做一个15分钟的简要分享？”'
    },
    painPoints: [
      '核心弯折玻璃应力铰链设计在出口海外时，极易遭遇韩系面板巨头的多国专利侵权交叉诉讼，面临扣件风险。',
      '车载定制化手势跟踪、温控驱动算法处于技术外泄高发期，软著未完全封锁。',
      '在国际高新招揽、头部车企（如宝马、特斯拉）准入时，常面临第三方严厉的合规FTO调查关卡。'
    ],
    valuePropositions: [
      '提供顶尖半导体及柔性器件多维专利防御大盘，快速检索海外主要诉讼威胁。',
      '配合《企业知识产权管理规范》资质贯标辅导，助力获取国家和省市两级高精资质研究补贴。',
      '协助多款折叠硬核材料申请快速通道的发明代理，将传统两年的答辩期缩减近50%。'
    ],
    objections: [
      {
        objection: '我们已经有法务团队了',
        response: '“专业分工，协同增效。我们将与您的高精尖法理体系紧密协同，对竞品的技术专利答辩进行第三方模拟压力测试，协助打磨万无一失的抗辩案宗。”'
      },
      {
        objection: '预算暂时有限',
        response: '“分步实施，优先布局。液晶微改和特定外包装触片，我们建议走实用模型和快捷软著通道，成本极其低廉，却能立即获取出海的临时保护筹码。”'
      },
      {
        objection: '目前没有这个需求',
        response: '“前瞻布局，防患未然。柔性折叠是国际出海兵家必争之地。一旦产品大规模投产（如车载苏7等智能舱配装），韩系巨头将随时启动海关禁运投诉。提前两年对贴片算法做高密度软著及专利卡点，是安全生命线。”'
      }
    ],
    nextSteps: [
      '安排我们高级研究员（国家首批专利合规人）线上十分钟针对折叠屏盖板诊断。',
      '提供《车载新型显示核心IP抗撞击规避示范》精装本。'
    ]
  }
};
