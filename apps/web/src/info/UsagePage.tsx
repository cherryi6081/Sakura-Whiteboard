import { useEffect } from "react";
import { InfoLayout } from "./InfoLayout";

const STEPS = [
  {
    n: "01",
    title: "直接开始",
    body: "不登录也能先进来试。大家共用一块公共板，先试试手感；试完再决定要不要留下。",
    meta: "免登录 · 公共板",
  },
  {
    n: "02",
    title: "存成自己的板",
    body: "登录后点「保存到我的白板」，眼前这块板会另存一份到你名下，成为只属于你的板。公共板还是原来那块，别人也看不到你的副本。",
    meta: "另存一份 · 公共板不变",
  },
  {
    n: "03",
    title: "插模板",
    body: "打开左侧素材库，挑模板或元件，拖进来就能改。插进来的东西和手画的一样，能拆、能删、能重排。",
    meta: "模板 · 元件 · 拖进来就能改",
  },
  {
    n: "04",
    title: "分享与权限",
    body: "生成链接时选只读或可编辑，还能设一个有效期。发错了就收回：链接立刻失效，正在查看的人也会断开。",
    meta: "只读 / 可编辑 · 随时收回",
  },
  {
    n: "05",
    title: "导出带走",
    body: "画完可以带走：存成图片或文档，白底或透明都行。文件名会自动带上板名和时间，不用自己命名。",
    meta: "图片 / 文档 · 自动命名",
  },
];

export function UsagePage() {
  useEffect(() => {
    const prev = document.title;
    document.title = "使用方式 · SakuraWhiteboard";
    return () => {
      document.title = prev;
    };
  }, []);

  return (
    <InfoLayout active="usage">
      <p className="wb-info__eyebrow">从空白到交付</p>
      <h1 className="wb-info__title wb-info__title--sm">五步，<em>不绕路。</em></h1>
      <p className="wb-info__lead">从游客试用，到把板交出去。不需要先建账号，也不需要在最后一步被锁住。</p>

      <div className="wb-info__cols">
        <ol className="wb-info__steps">
          {STEPS.map((step) => (
            <li key={step.n}>
              <span className="wb-info__step-n" aria-hidden>{step.n}</span>
              <div>
                <h2>{step.title}</h2>
                <p>{step.body}</p>
                <div className="wb-info__meta">{step.meta}</div>
              </div>
            </li>
          ))}
        </ol>

        <aside className="wb-info__side" aria-label="分享、权限与导出的样子">
          <div className="wb-info__panel">
            <div className="wb-info__panel-t"><strong>分享</strong><span>SHARE LINK</span></div>
            <div className="wb-info__seg"><span className="is-on">可编辑</span><span>只读</span></div>
            <div className="wb-info__field">sakura.app/b/8f2a4c…<span>链接</span></div>
            <div className="wb-info__field">有效期 · 7 天<span className="wb-info__caret" aria-hidden="true" /></div>
            <span className="wb-info__btn">复制链接</span>
            <div className="wb-info__revoke"><b>收回此链接</b> · 立刻失效，正在看的人也会断开</div>
          </div>

          <div className="wb-info__panel">
            <div className="wb-info__panel-t"><strong>权限</strong><span>PERMISSION</span></div>
            <table className="wb-info__matrix">
              <thead>
                <tr><th scope="col">链接</th><th scope="col">查看</th><th scope="col">编辑</th></tr>
              </thead>
              <tbody>
                <tr><td>只读</td><td className="is-yes">✓</td><td className="is-no">–</td></tr>
                <tr><td>可编辑</td><td className="is-yes">✓</td><td className="is-yes">✓</td></tr>
                <tr><td>已吊销</td><td className="is-no">–</td><td className="is-no">–</td></tr>
              </tbody>
            </table>
          </div>

          <div className="wb-info__panel">
            <div className="wb-info__panel-t"><strong>导出</strong><span>EXPORT</span></div>
            <div className="wb-info__chips"><span>图片</span><span>文档</span><span>透明底</span></div>
            <div className="wb-info__chips-note">自动命名 · 板名 + 时间</div>
          </div>
        </aside>
      </div>
    </InfoLayout>
  );
}
