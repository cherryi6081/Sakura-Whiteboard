/** 教育与公共：课程体系 / 教学实施 / 政务服务 */
import { Pen, type Skeleton } from "../draw";
import type { Palette } from "../spec";

/** 课程体系图：两个学期 + 六门课程，正交折线连接 */
export function curriculum(p: Palette): Skeleton[] {
  const d = new Pen("sakura.edu.curriculum", p);
  const terms = [
    { y: 18, name: "第一学期", courses: ["程序设计基础", "数据结构", "离散数学"] },
    { y: 190, name: "第二学期", courses: ["操作系统", "数据库原理", "计算机网络"] },
  ];

  terms.forEach((term, i) => {
    d.box(0, term.y, 102, 142, { fill: "wash", text: term.name, size: 10, color: "muted" });
    term.courses.forEach((course, j) => {
      const y = term.y + 18 + j * 42;
      d.line([[102, term.y + 24 + j * 42], [130, term.y + 24 + j * 42]], { sw: 1.5, stroke: "muted" });
      d.box(130, y, 132, 38, { round: true, fill: "head", text: course, size: 9.5 });
      d.text(276, y + 19, `${(3 - j) * 2} 学分`, { size: 9, color: "muted", align: "left" });
    });
  });

  d.arrow([[51, 160], [51, 190]], { head: "arrow", sw: 1.5, stroke: "muted" });

  d.box(330, 44, 270, 128, {
    dash: true,
    sw: 1,
    stroke: "faint",
    text: "培养目标\n\n具备工程实践能力\n与持续学习能力",
    size: 10,
    color: "muted",
  });
  d.box(330, 210, 270, 104, {
    dash: true,
    sw: 1,
    stroke: "faint",
    text: "毕业要求\n\n6 门核心课 + 毕业设计\n总学分 ≥ 160",
    size: 10,
    color: "muted",
  });

  d.text(0, 300, "课程卡按先修关系排序；学期条只做分组，不参与连线。", { size: 9, color: "faint", align: "left" });

  return d.els;
}

/** 教学实施流程：四个阶段 + 阶段任务 + 产出物 */
export function teaching(p: Palette): Skeleton[] {
  const d = new Pen("sakura.edu.teaching", p);
  const stages = ["课堂导入", "新知讲授", "练习巩固", "总结提升"];
  const tasks = ["情境提问", "讲解示范", "分组练习", "反馈总结"];
  const W = 120;
  const GAP = 28;

  const ids = stages.map((stage, i) =>
    d.box(20 + i * (W + GAP), 22, W, 50, { round: true, fill: "head", text: stage, size: 10 }),
  );
  for (let i = 0; i < ids.length - 1; i += 1) {
    const x0 = 20 + i * (W + GAP) + W;
    d.arrow([[x0, 47], [x0 + GAP, 47]], { start: ids[i], end: ids[i + 1], head: "arrow" });
  }

  tasks.forEach((task, i) => {
    d.box(20 + i * (W + GAP), 120, W, 44, { fill: "wash", text: task, size: 9, color: "muted" });
    d.line([[20 + i * (W + GAP) + W / 2, 72], [20 + i * (W + GAP) + W / 2, 120]], {
      dash: true,
      sw: 1,
      stroke: "faint",
    });
  });

  d.box(240, 216, 132, 48, { dash: true, sw: 1, stroke: "muted", text: "产出物：课堂练习\n+ 学习单", size: 9 });
  d.arrow([[572, 164], [572, 240], [372, 240]], { dash: true, sw: 1, stroke: "muted", head: "arrow" });

  d.text(20, 292, "每个阶段对应一个可观测的学习行为，产出物用于下一次备课。", { size: 9, color: "faint", align: "left" });

  return d.els;
}

/** 政务服务流程：受理窗口 / 审批后台两条泳道 + 时限 */
export function govservice(p: Palette): Skeleton[] {
  const d = new Pen("sakura.edu.govservice", p);
  d.box(0, 0, 88, 128, { fill: "wash", text: "受理窗口", size: 9.5, color: "muted" });
  d.box(0, 148, 88, 168, { fill: "wash", text: "审批后台", size: 9.5, color: "muted" });

  d.unit(() => {
    d.box(106, 24, 104, 54, { fill: "head" });
    d.box(106, 24, 104, 20, { fill: "wash", text: "综合窗口", size: 9 });
    d.text(158, 62, "一窗受理", { size: 9 });
  });

  const check = d.box(246, 26, 120, 50, { round: true, fill: "head", text: "材料核验", size: 10 });
  const receipt = d.box(402, 26, 120, 50, { round: true, fill: "head", text: "出具回执", size: 10 });
  d.arrow([[210, 51], [246, 51]], { head: "arrow" });
  d.arrow([[366, 51], [402, 51]], { start: check, end: receipt, head: "arrow" });

  const first = d.box(106, 186, 120, 50, { round: true, fill: "head", text: "后台初审", size: 10 });
  const approve = d.box(262, 186, 120, 50, { round: true, fill: "head", text: "审批决定", size: 10 });
  const issue = d.box(418, 186, 120, 50, { round: true, fill: "accent", text: "制证出件", size: 10 });
  d.arrow([[462, 76], [462, 110], [166, 110], [166, 186]], { start: receipt, end: first, head: "arrow", sw: 1.5 });
  d.arrow([[226, 211], [262, 211]], { start: first, end: approve, head: "arrow" });
  d.arrow([[382, 211], [418, 211]], { start: approve, end: issue, head: "arrow" });

  d.box(106, 262, 74, 24, { round: true, fill: "wash", text: "≤1 工作日", size: 8.5, color: "muted" });
  d.box(262, 262, 74, 24, { round: true, fill: "wash", text: "≤3 工作日", size: 8.5, color: "muted" });
  d.box(366, 286, 74, 24, { round: true, fill: "wash", text: "≤1 小时", size: 8.5, color: "muted" });

  d.text(106, 326, "同一事项只跑一次；超时预警推送到窗口负责人。", { size: 9, color: "faint", align: "left" });

  return d.els;
}
