import { useEffect } from "react";
import { InfoLayout } from "./InfoLayout";

const CARDS = [
  {
    k: "01",
    title: "协作是默认，不是插件",
    body: "同一块板上，谁在画、画到哪儿，彼此都看得见。人再多也是同一张纸，不会各画各的、最后拼不起来。",
    meta: "多人同板 · 光标可见 · 一起改",
    icon: (
      <>
        <circle cx="9" cy="8" r="3.2" />
        <circle cx="16.5" cy="10.5" r="2.6" />
        <path d="M3.5 19c.6-3.2 2.7-5 5.5-5s4.9 1.8 5.5 5" />
        <path d="M15 14.6c2.3.2 4 1.7 4.5 4.4" />
      </>
    ),
  },
  {
    k: "02",
    title: "内容归你",
    body: "板上没有「平台专属」的格式：写下的内容随时能另存成自己的板，也能整张带走，不被锁在某一个工具里。",
    meta: "另存一份给自己 · 随时带走",
    icon: (
      <>
        <path d="M12 3v11" />
        <path d="m7.5 10.5 4.5 4 4.5-4" />
        <path d="M4 17v2.5h16V17" />
      </>
    ),
  },
  {
    k: "03",
    title: "分享要能收回",
    body: "发出去的链接，随时能收回；谁能看、谁能改，由你决定。过期了、发错了，一点就失效。",
    meta: "只读 / 可编辑 · 随时收回",
    icon: (
      <>
        <path d="M10 13.5a3.5 3.5 0 0 0 5 0l3-3a3.5 3.5 0 0 0-5-5l-1.2 1.2" />
        <path d="M14 10.5a3.5 3.5 0 0 0-5 0l-3 3a3.5 3.5 0 0 0 5 5l1.2-1.2" />
      </>
    ),
  },
  {
    k: "04",
    title: "素材是开放的",
    body: "模板和元件随手取用，拖进来就能改。不必每一页都从空白开始，也不用先学会怎么画。",
    meta: "模板 · 元件 · 拖进来就能改",
    icon: (
      <>
        <rect x="3.5" y="3.5" width="7" height="7" rx="1.5" />
        <rect x="13.5" y="3.5" width="7" height="7" rx="1.5" />
        <rect x="3.5" y="13.5" width="7" height="7" rx="1.5" />
        <path d="M13.5 17h7M17 13.5v7" />
      </>
    ),
  },
];

export function PhilosophyPage() {
  useEffect(() => {
    const prev = document.title;
    document.title = "产品理念 · SakuraWhiteboard";
    return () => {
      document.title = prev;
    };
  }, []);

  return (
    <InfoLayout active="philosophy">
      <section className="wb-info__hero">
        <div className="wb-info__hero-copy">
          <p className="wb-info__eyebrow">为什么是这块板</p>
          <h1 className="wb-info__title">各执一笔，<br /><em>同绘一山。</em></h1>
          <p className="wb-info__lead">
            不是再做一个画图工具，而是把「随手记、一起改、随时带走」这三件事做顺。打开就是一块空板，写下的每一笔都算数，也都带得走。
          </p>
        </div>

        <div className="wb-info__art" aria-hidden="true">
          <svg viewBox="0 0 430 300" role="presentation">
            <defs>
              <linearGradient id="wb-info-sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" className="wb-info__sky-0" />
                <stop offset=".58" className="wb-info__sky-1" />
                <stop offset="1" className="wb-info__sky-2" />
              </linearGradient>
              <clipPath id="wb-info-clip"><rect width="430" height="300" rx="20" /></clipPath>
            </defs>
            <g clipPath="url(#wb-info-clip)">
              <rect width="430" height="300" fill="url(#wb-info-sky)" />
              <circle cx="336" cy="64" r="20" className="wb-info__sun" />
              <path d="M0 232 L84 168 L132 204 L186 146 L246 208 L318 158 L430 236 L430 262 L0 262 Z" className="wb-info__rock-deep" opacity=".38" />
              <path d="M86 300 L228 120 L372 300 Z" className="wb-info__rock" />
              <path d="M228 120 L196 176 L214 172 L204 194 L222 188 L214 212 L232 200 L246 214 L250 192 L268 198 L260 176 L278 180 Z" className="wb-info__snow" />
              <path d="M228 120 L372 300 L300 300 Z" className="wb-info__rock-deep" opacity=".28" />
              <rect y="262" width="430" height="38" className="wb-info__lake" />
              <g className="wb-info__petals">
                <circle cx="62" cy="88" r="3" />
                <circle cx="96" cy="60" r="2.4" />
                <circle cx="132" cy="96" r="2" />
                <circle cx="360" cy="140" r="2.6" />
                <circle cx="392" cy="112" r="2" />
              </g>
            </g>
          </svg>
        </div>
      </section>

      <section className="wb-info__grid" aria-label="四个产品原则">
        {CARDS.map((card) => (
          <article className="wb-info__card" key={card.k}>
            <div className="wb-info__card-top">
              <svg className="wb-info__card-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                {card.icon}
              </svg>
              <span className="wb-info__card-k">{card.k}</span>
            </div>
            <h2>{card.title}</h2>
            <p>{card.body}</p>
            <div className="wb-info__meta">{card.meta}</div>
          </article>
        ))}
      </section>
    </InfoLayout>
  );
}
