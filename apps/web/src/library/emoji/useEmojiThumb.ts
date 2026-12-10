import { useEffect, useRef, useState } from "react";
import { cachedThumbUrl, originalUrlOf, thumbUrlOf } from "./assets";
import { gifPlayback, type PlaybackHandle } from "./playback";
import type { EmojiAsset } from "./types";

/**
 * 素材预览图：
 * - 静态图只取 128px 缩略图（进入视口附近才生成/读取）；
 * - 动图在可视区域播放原始 GIF，滚出视口、页面隐藏或面板关闭时立刻卸下 src，
 *   停止逐帧解码；同时播放的张数由 gifPlayback 限流。
 *
 * 动图播放前先显示缩略图（首帧）当占位，拿到原图后再换成 GIF，避免白块闪动。
 */
export function useEmojiThumb(asset: EmojiAsset, eager = false) {
  // 缓存URL必须和素材绑定：同一实例换成另一张素材时，如果继续用旧 state，
  // 浏览器会在新图解码前一直显示上一张素材的缩略图（表现为“闪出别的包/别的图”）。
  const assetKey = `${asset.id}:${asset.hash}`;
  const [thumb, setThumb] = useState<{ key: string; url: string | null }>(() => ({
    key: assetKey,
    url: cachedThumbUrl(asset),
  }));
  const [live, setLive] = useState<{ key: string; url: string | null }>({ key: assetKey, url: null });
  const holderRef = useRef<HTMLSpanElement | null>(null);
  const assetRef = useRef(asset);
  assetRef.current = asset;
  const assetId = asset.id;
  const animated = asset.animated;
  const thumbUrl = thumb.key === assetKey ? thumb.url : cachedThumbUrl(asset);
  const liveUrl = live.key === assetKey ? live.url : null;

  useEffect(() => {
    if (thumbUrl) return undefined;
    let alive = true;
    const load = () => {
      void thumbUrlOf(assetRef.current)
        .then((next) => {
          if (alive) setThumb({ key: assetKey, url: next });
        })
        .catch((err) => console.warn("[emoji] 缩略图加载失败", assetId, err));
    };

    if (eager || typeof IntersectionObserver === "undefined") {
      load();
      return () => {
        alive = false;
      };
    }
    const node = holderRef.current;
    if (!node) {
      load();
      return () => {
        alive = false;
      };
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer.disconnect();
          load();
        }
      },
      { rootMargin: "180px" },
    );
    observer.observe(node);
    return () => {
      alive = false;
      observer.disconnect();
    };
  }, [assetKey, eager, thumbUrl]);

  useEffect(() => {
    if (!animated) {
      setLive({ key: assetKey, url: null });
      return undefined;
    }
    const node = holderRef.current;
    let dead = false;
    let intersecting = typeof IntersectionObserver === "undefined";
    let handle: PlaybackHandle | null = null;
    let loading = false;

    const stop = () => {
      if (handle) {
        handle.release();
        handle = null;
      }
      loading = false;
      setLive({ key: assetKey, url: null });
    };

    const start = () => {
      if (dead || handle || loading) return;
      if (!intersecting || document.visibilityState === "hidden") return;
      loading = true;
      // request 可能同步启动，handle 在回调里可能还没赋值，故用可选链
      handle = gifPlayback.request(() => {
        void originalUrlOf(assetRef.current)
          .then((next) => {
            if (dead || !handle) return;
            if (!intersecting || document.visibilityState === "hidden") {
              handle.release();
              handle = null;
              setLive({ key: assetKey, url: null });
              return;
            }
            setLive({ key: assetKey, url: next });
          })
          .catch((err) => {
            console.warn("[emoji] 动图预览加载失败", assetRef.current.id, err);
            handle?.release();
            handle = null;
            setLive({ key: assetKey, url: null });
          })
          .finally(() => {
            loading = false;
          });
      }, eager ? "high" : "normal");
    };

    const onVisibility = () => {
      if (document.visibilityState === "hidden") stop();
      else start();
    };

    let observer: IntersectionObserver | null = null;
    if (node && typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[entries.length - 1];
          if (!entry) return;
          intersecting = entry.isIntersecting;
          if (intersecting) start();
          else stop();
        },
        { rootMargin: "96px" },
      );
      observer.observe(node);
    } else {
      intersecting = true;
      start();
    }
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      dead = true;
      observer?.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      if (handle) {
        handle.release();
        handle = null;
      }
    };
  }, [assetKey, animated, eager]);

  // 动图原图也要和素材对齐，避免切换素材时先显示上一张 GIF
  return { url: liveUrl ?? thumbUrl, holderRef };
}

/** 详情大图：GIF 直接播放原动图；页面隐藏时卸下 src，避免后台继续解码 */
export function useEmojiOriginal(asset: EmojiAsset) {
  // 同样按素材 key 绑定时原图，素材切换时旧图立即失效，不等新图解码
  const assetKey = `${asset.id}:${asset.hash}`;
  const [state, setState] = useState<{ key: string; url: string | null }>({ key: assetKey, url: null });
  const assetRef = useRef(asset);
  assetRef.current = asset;
  const assetId = asset.id;
  const animated = asset.animated;
  const url = state.key === assetKey ? state.url : null;

  useEffect(() => {
    let alive = true;
    const load = () => {
      void originalUrlOf(assetRef.current)
        .then((next) => {
          if (alive) setState({ key: assetKey, url: next });
        })
        .catch((err) => console.warn("[emoji] 原图加载失败", assetId, err));
    };

    if (!animated) {
      load();
      return () => {
        alive = false;
      };
    }

    const onVisibility = () => {
      if (document.visibilityState === "hidden") {
        setState({ key: assetKey, url: null });
        return;
      }
      load();
    };
    onVisibility();
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      alive = false;
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [assetKey, animated]);

  return url;
}
