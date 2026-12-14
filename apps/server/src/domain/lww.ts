/**
 * 元素级 LWW 裁决（文档 §2.4）。
 *
 * 实现已下沉到 `@whiteboard/shared`，让服务端写入与客户端重放共用同一份语义；
 * 本文件只做转出，保持服务端内部 `./lww.js` 的既有 import 不变。
 */

export {
  decideLww,
  type ExistingElementState,
  type LwwCandidate,
  type LwwReason,
  type LwwVerdict,
} from '@whiteboard/shared';
