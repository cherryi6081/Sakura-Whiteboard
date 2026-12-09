import { useEffect, useRef, useState } from "react";
import { fetchMe, logout, type AuthUser } from "../auth/authApi";
import { AccountSettingsDialog } from "../auth/AccountSettingsDialog";
import { publishLogout } from "../auth/authEvents";
import { useCreateBoard } from "../boards/useCreateBoard";
import { NewBoardDialog } from "../boards/NewBoardDialog";
import { GUEST_OWNER, setActiveOwner, userOwner } from "../boards/recentBoards";
import { FujiScene } from "./FujiScene";
import { useAutoPeriod } from "../theme/ThemeClock";
import { UserMark } from "../ui/UserMark";

/**
 * 导航账号区。`pending` 是 `/api/auth/me` 返回前的唯一状态：
 * 只占位、不写字，避免先闪「登录」再跳用户名（或反过来）。
 */
type AccountState =
  | { status: "pending" }
  | { status: "anon" }
  | { status: "authed"; user: AuthUser; methods: string[] };

/** 首页：富士山场景中的实时协作入口。 */
export function HomePage() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [account, setAccount] = useState<AccountState>({ status: "pending" });
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [accountSettingsOpen, setAccountSettingsOpen] = useState(false);
  const [newBoardOpen, setNewBoardOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const accountRef = useRef<HTMLDivElement | null>(null);
  const userButtonRef = useRef<HTMLButtonElement | null>(null);
  const period = useAutoPeriod();
  // 首页建板也要按身份记本机最近列表：登录时记进账号那份，未登录记游客那份
  const owner = account.status === "authed" ? userOwner(account.user.id) : GUEST_OWNER;
  const { busy, slow, error, start } = useCreateBoard({ owner });

  /** 登录用户先选模板；未登录时「新建」仍是打开那块固定草稿板 */
  const openNewBoard = () => {
    if (account.status === "authed") {
      setNewBoardOpen(true);
      return;
    }
    void start();
  };

  // 会话是 HttpOnly cookie，只能问服务端；判定就是 GET /api/auth/me
  useEffect(() => {
    let alive = true;
    void fetchMe().then((result) => {
      if (!alive) return;
      setAccount(
        result.ok
          ? { status: "authed", user: result.data.user, methods: result.data.methods }
          : { status: "anon" },
      );
    });
    return () => {
      alive = false;
    };
  }, []);

  // 菜单打开期间的全局退出路径：点外部或 Esc；Esc 只把焦点还给按钮，不抢别处的焦点
  useEffect(() => {
    if (!userMenuOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!accountRef.current?.contains(event.target as Node)) setUserMenuOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      const hadFocusInside = accountRef.current?.contains(document.activeElement) ?? false;
      setUserMenuOpen(false);
      if (hadFocusInside) userButtonRef.current?.focus();
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [userMenuOpen]);

  const handleLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    const result = await logout();
    setLoggingOut(false);
    if (result.ok) {
      setAccount({ status: "anon" });
      setUserMenuOpen(false);
      // 本页立刻回到游客归属；其它标签页收到广播后同样切到游客临时板
      setActiveOwner(GUEST_OWNER);
      publishLogout();
    }
  };

  /** 销号成功：服务端已作废会话，本页切回游客并广播，其它标签页同步登出。 */
  const handleAccountDeleted = () => {
    setAccountSettingsOpen(false);
    setUserMenuOpen(false);
    setAccount({ status: "anon" });
    setActiveOwner(GUEST_OWNER);
    publishLogout();
  };

  return (
    <div className="wb-home" data-period={period}>
      <FujiScene period={period} />
      <div className="wb-home__tint" aria-hidden />
      <div className="wb-home__grain" aria-hidden />

      <span className="wb-home__inscription wb-home__inscription--left" aria-hidden>富士山下　桜落つ</span>
      <span className="wb-home__inscription wb-home__inscription--right" aria-hidden>白板に　心を描く</span>

      <header className="wb-home__nav">
        <a className="wb-home__wordmark" href="/" aria-label="SakuraWhiteboard 首页">
          <span className="wb-home__wordmark-mark" aria-hidden>白</span>
          <span>SakuraWhiteboard</span>
        </a>
        <nav className={`wb-home__links${menuOpen ? " is-open" : ""}`} aria-label="主导航">
          <a href="/philosophy">产品理念</a>
          <a href="/usage">使用方式</a>
          <a href="/boards">我的白板</a>
          {account.status === "authed" ? (
            <div
              className="wb-home__account"
              ref={accountRef}
              onPointerEnter={(event) => {
                // 触屏 tap 结束会补发 mouseleave，会把刚打开的菜单立刻关掉；只认真鼠标
                if (event.pointerType === "mouse") setUserMenuOpen(true);
              }}
              onPointerLeave={(event) => {
                if (event.pointerType === "mouse") setUserMenuOpen(false);
              }}
              onFocus={() => setUserMenuOpen(true)}
              onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setUserMenuOpen(false);
              }}
            >
              <button
                ref={userButtonRef}
                type="button"
                className="wb-home__user"
                aria-haspopup="menu"
                aria-expanded={userMenuOpen}
                title={account.user.displayName}
                data-testid="home-user"
                onClick={() => setUserMenuOpen(true)}
              >
                <UserMark />
                <span className="wb-home__user-name">{account.user.displayName}</span>
              </button>
              {userMenuOpen ? (
                <div className="wb-home__user-menu" role="menu" aria-label="账号">
                  <button
                    type="button"
                    role="menuitem"
                    className="wb-home__user-menu-item"
                    onClick={() => {
                      setUserMenuOpen(false);
                      setAccountSettingsOpen(true);
                    }}
                    data-testid="home-account-settings"
                  >
                    账号设置
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    className="wb-home__user-menu-item"
                    onClick={() => void handleLogout()}
                    disabled={loggingOut}
                    data-testid="home-logout"
                  >
                    {loggingOut ? "正在退出…" : "退出登录"}
                  </button>
                </div>
              ) : null}
            </div>
          ) : account.status === "anon" ? (
            <a href="/login?next=%2Fboards" data-testid="home-login">登录</a>
          ) : (
            <span className="wb-home__account-pending" aria-hidden data-testid="home-auth-pending" />
          )}
        </nav>
        <button className="wb-home__menu" type="button" aria-label="打开菜单" aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)}>
          <span /><span /><span />
        </button>
      </header>

      <main className="wb-home__content">
        <div className="wb-home__brand" aria-label="SakuraWhiteboard SHIRO">
          <span className="wb-home__brand-name">桜花白板</span>
          <span className="wb-home__brand-en">SHIRO</span>
          <span className="wb-home__brand-eyebrow">REAL-TIME COLLABORATIVE CANVAS</span>
        </div>

        <section className="wb-home__hero" id="concept">
          <div className="wb-home__copy">
            <h1>让想法，<em>一起发生。</em></h1>
            <p className="wb-home__intro">一张为团队而生的白板。随手记录、自由发散，<br />让每一次灵感都能被看见、被接住。</p>
            <div className="wb-home__actions">
              <div className="wb-home__action-row">
                <button className="wb-home__cta" type="button" onClick={openNewBoard} disabled={busy}>
                  {busy ? (slow ? "还在连接…" : "正在准备…") : "开始一块新白板"}<span aria-hidden>↗</span>
                </button>
                <a className="wb-home__secondary" href="/boards">浏览我的白板 <span aria-hidden>→</span></a>
              </div>
              {error ? <p className="wb-home__error" role="alert">{error.message}</p> : null}
            </div>
          </div>
        </section>

        <section className="wb-home__features" id="how-to" aria-label="产品特点">
          <article><span>01</span><strong>随时共创</strong><p>同一张画布，同步思考。</p></article>
          <article><span>02</span><strong>自由表达</strong><p>想到就画，灵感不掉线。</p></article>
          <article><span>03</span><strong>安心保存</strong><p>每一次改变都被记住。</p></article>
        </section>
      </main>

      <footer className="wb-home__foot">
        <span className="wb-home__seal" aria-label="白板之印"><span>白</span><span>板</span></span>
        <span aria-hidden>·</span><span>画布渲染基于 Excalidraw</span>
        <span className="wb-home__foot-note">富士山下，樱花落时。</span>
      </footer>

      {accountSettingsOpen && account.status === "authed" ? (
        <AccountSettingsDialog
          user={account.user}
          methods={account.methods}
          onMethodsChange={(methods) =>
            setAccount((current) => (current.status === "authed" ? { ...current, methods } : current))
          }
          onClose={() => setAccountSettingsOpen(false)}
          onUserChange={(user) =>
            setAccount((current) => (current.status === "authed" ? { ...current, user } : current))
          }
          onDeleted={handleAccountDeleted}
        />
      ) : null}

      {newBoardOpen && account.status === "authed" ? (
        <NewBoardDialog
          open
          owner={userOwner(account.user.id)}
          onClose={() => setNewBoardOpen(false)}
          onPick={(choice) => {
            setNewBoardOpen(false);
            void start(choice);
          }}
        />
      ) : null}
    </div>
  );
}
