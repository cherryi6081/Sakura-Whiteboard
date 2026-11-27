import type { ReactNode } from "react";

type InfoKey = "philosophy" | "usage";

const LINKS = [
  { href: "/", label: "首页", key: "home" },
  { href: "/philosophy", label: "产品理念", key: "philosophy" },
  { href: "/usage", label: "使用方式", key: "usage" },
  { href: "/boards", label: "我的白板", key: "boards" },
] as const;

/**
 * 两个说明页共用的外框：顶栏（含当前页高亮）与页脚（含返回首页）。
 * 只负责导航与语义结构，不承载页面内容，避免两页各写一套导航。
 */
export function InfoLayout({ active, children }: { active: InfoKey; children: ReactNode }) {
  return (
    <div className="wb-info">
      <header className="wb-info__nav">
        <a className="wb-info__wordmark" href="/" aria-label="SakuraWhiteboard 首页">
          <span className="wb-info__seal" aria-hidden>白</span>
          <span>SakuraWhiteboard</span>
        </a>
        <nav className="wb-info__links" aria-label="主导航">
          {LINKS.map((item) => (
            <a
              key={item.key}
              href={item.href}
              className={item.key === active ? "is-active" : undefined}
              aria-current={item.key === active ? "page" : undefined}
            >
              {item.label}
            </a>
          ))}
        </nav>
      </header>

      <main className="wb-info__main">{children}</main>

      <footer className="wb-info__foot">
        <span className="wb-info__foot-seal" aria-label="白板之印"><span>白</span><span>板</span></span>
        <span className="wb-info__foot-tagline">各执一笔，同绘一山。</span>
        <span className="wb-info__foot-note">富士山下，樱花落时。</span>
      </footer>
    </div>
  );
}
