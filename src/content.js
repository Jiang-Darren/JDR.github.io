export const stations = [
  {
    id: 'motion', index: '01', title: '影像工坊', short: '动态叙事', category: 'MOTION STUDIES',
    x: -17, z: -10, shape: 'orbit',
    summary: '让时间、人物与事件，成为可以观看的画面。',
  },
  {
    id: 'worlds', index: '02', title: '造物实验', short: '程序化世界', category: 'PROCEDURAL WORLDS',
    x: 14, z: -15, shape: 'poly',
    summary: '用几何、材质与运动规则，生成可以进入的空间。',
  },
  {
    id: 'maps', index: '03', title: '数据地形', short: '地图与信息', category: 'SPATIAL STORIES',
    x: -13, z: 17, shape: 'frame',
    summary: '让数据在地图上发生，让变化在镜头里被理解。',
  },
  {
    id: 'notes', index: '04', title: '研究档案', short: '观察与笔记', category: 'FIELD NOTES',
    x: 17, z: 13, shape: 'knot',
    summary: '从原始材料出发，追问信息如何组织、叙事如何成立。',
  },
];

export const panels = {
  motion: {
    kicker: '01 / MOTION STUDIES',
    overline: 'IMAGE · TIME · NARRATIVE',
    title: '让时间，成为画面。',
    intro: '从历史人物、事件与诗歌出发，把资料、节奏和情绪转化为镜头。这里收录代码动画、三维影像与仍在生长的视觉实验。',
    items: [
      ['历史题材代码动画', '用地图、时间线、空间调度与镜头运动，讲述人物和事件。'],
      ['诗歌与音乐影像', '让文字、声音与三维空间发生联系，不把歌词简单翻译成画面。'],
      ['镜头实验库', '拆解成熟作品的叙事节奏、转场和视觉机制，沉淀可复用的镜头。'],
    ],
    tags: ['THREE.JS', 'BLENDER', 'HYPERFRAMES', 'MOTION DESIGN'],
  },
  worlds: {
    kicker: '02 / PROCEDURAL WORLDS',
    overline: 'GEOMETRY · SHADER · INTERACTION',
    title: '让规则，长成世界。',
    intro: '把数学函数、程序化建模和实时渲染当作创作材料。关注的不只是模型本身，而是空间如何回应人的行动。',
    items: [
      ['实时场景', '用 Three.js 构建可在浏览器中运行的三维空间与交互体验。'],
      ['程序化建模', '探索 Blender Python、Geometry Nodes 与参数化几何的组合。'],
      ['Shader 研究', '从等高线、噪声场、粒子到非真实感渲染，寻找独立的视觉语言。'],
    ],
    tags: ['WEBGL 2', 'GLSL', 'THREE.JS', 'BLENDER'],
  },
  maps: {
    kicker: '03 / SPATIAL STORIES',
    overline: 'MAP · DATA · CHANGE',
    title: '让变化，在地图上显形。',
    intro: '一条线路如何从孤立片段连成网络？一座城市如何沿着河流扩展？把空间位置与时间序列放在一起，数字才有了可以理解的形状。',
    items: [
      ['交通与基础设施', '观察铁路、城市轨道与港口网络的形成、连接和扩张。'],
      ['区域与产业变化', '将能源、工业和人口等数据放回真实的地理空间。'],
      ['地图驱动的叙事', '让观众跟随镜头移动，理解变化发生在哪里、为何重要。'],
    ],
    tags: ['MAP DATA', 'D3', 'THREE.JS', 'DATA STORYTELLING'],
  },
  notes: {
    kicker: '04 / FIELD NOTES',
    overline: 'RESEARCH · SOURCES · IDEAS',
    title: '先看见材料，再形成观点。',
    intro: '这里保存研究过程中的问题、证据和判断。比起堆叠结论，更在意一条观点从哪里来、经过了哪些验证，以及它还有什么边界。',
    items: [
      ['历史与日常', '从制度、地理、生活细节和人物行动逻辑进入历史叙事。'],
      ['信息与证据', '区分原始材料、整理信息、推断与尚未证实的假设。'],
      ['创作方法', '记录工具、工作流和实验结果，让有效的方法可以再次使用。'],
    ],
    tags: ['RESEARCH', 'ARCHIVE', 'METHOD', 'PROCESS'],
  },
  index: {
    kicker: 'INDEX / 00—04',
    overline: 'A MAP OF ONGOING WORK',
    title: '从这里，选择一条路径。',
    intro: '这张地图由四个相互连接的工作区域组成。它们不是固定的栏目，而是正在持续积累的创作方向。',
    items: [
      ['01 · 影像工坊', '历史题材动画、诗歌影像与镜头实验。'],
      ['02 · 造物实验', '程序化建模、实时渲染与交互空间。'],
      ['03 · 数据地形', '地图、时间序列与空间叙事。'],
      ['04 · 研究档案', '原始材料、研究方法与创作笔记。'],
    ],
    tags: ['EXPLORE', 'DISCOVER', 'MAKE'],
  },
  about: {
    kicker: 'ABOUT / JDR',
    overline: 'A PERSON BEHIND THE ATLAS',
    title: '你好，我是 JDR。',
    intro: '我关注如何把复杂的信息变成可以观看、探索和理解的体验。这里记录我在代码动画、程序化三维、历史叙事与数据可视化上的持续尝试。',
    items: [
      ['关注的问题', '技术如何成为表达方式，而不只是实现功能的工具。'],
      ['常用材料', '代码、几何、影像、地图、史料与声音。'],
      ['工作方式', '从原始材料和真实实验出发，保留过程，也允许推翻初稿。'],
    ],
    tags: ['CURIOUS BY DEFAULT', 'BUILD IN PUBLIC', 'STAY IN MOTION'],
  },
  contact: {
    kicker: 'CONTACT / OPEN CHANNEL',
    overline: 'LEAVE A SIGNAL',
    title: '让下一次相遇，有迹可循。',
    intro: '如果你对某个作品、实验或研究方向感兴趣，可以从 GitHub 找到我。新的项目和记录会逐步放进这张地图。',
    items: [
      ['GitHub', '查看公开代码、实验项目与后续更新。'],
      ['协作方向', '交互体验、程序化视觉、地图叙事与创作工具。'],
    ],
    tags: ['OPEN SOURCE', 'CREATIVE CODE', 'COLLABORATION'],
    link: { label: '访问 GitHub', href: 'https://github.com/Jiang-Darren' },
  },
  core: {
    kicker: 'CORE / UNLOCKED',
    overline: 'THE HIDDEN COORDINATE',
    title: '地图之外，还有地图。',
    intro: '你已经记录了四处信标。它们看似分散，实际上指向同一个问题：如何让信息拥有空间，让技术拥有表达，让探索本身成为内容。',
    items: [
      ['继续生长', '这不是一个已经完成的世界。新的作品、实验和研究会不断改变它的地形。'],
      ['留下路径', '每一次点击、每一次抵达，都是这张个人地图的一部分。'],
    ],
    tags: ['NO FINAL FORM', 'ALWAYS IN PROGRESS'],
  },
};
