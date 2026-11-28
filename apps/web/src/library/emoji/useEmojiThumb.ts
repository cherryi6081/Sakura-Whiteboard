import { useEffect, useRef, useState } from "react";
import { cachedThumbUrl, originalUrlOf, thumbUrlOf } from "./assets";
import type { EmojiAsset } from "./types";

/**
 * 缩略图懒加载：进入视口附近才生成/读取，避免打开 200 张主题时一次性解码。
 * eager=true 用于搜索列表、整包预览这类小批量场景。
 */
export function useEmojiThumb(asset: EmojiAsset, eager = false) {
  const [url, setUrl] = useState<string | null>(() => cachedThumbUrl(asset.id));
  const holderRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    if (url) return;
    let alive = true;
    const load = () => {
      void thumbUrlOf(asset)
        .then((next) => {
          if (alive) setUrl(next);
        })
        .catch((err) => console.warn("[emoji] 缩略图加载失败", asset.id, err));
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
  }, [asset, eager, url]);

  return { url, holderRef };
}

/** 详情大图：GIF 直接播放原动图 */
export function useEmojiOriginal(asset: EmojiAsset) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    let alive = true;
    void originalUrlOf(asset)
      .then((next) => {
        if (alive) setUrl(next);
      })
      .catch((err) => console.warn("[emoji] 原图加载失败", asset.id, err));
    return () => {
      alive = false;
    };
  }, [asset]);
  return url;
}
