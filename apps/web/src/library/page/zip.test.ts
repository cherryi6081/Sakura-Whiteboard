import { describe, expect, it } from "vitest";
import { createZip, type ZipEntry } from "./zip";

const encoder = new TextEncoder();
const decoder = new TextDecoder();

async function bytesOf(blob: Blob): Promise<Uint8Array> {
  return new Uint8Array(await blob.arrayBuffer());
}

function readCentralNames(buffer: Uint8Array): string[] {
  const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  let eocd = -1;
  for (let i = buffer.length - 22; i >= 0; i -= 1) {
    if (view.getUint32(i, true) === 0x06054b50) {
      eocd = i;
      break;
    }
  }
  expect(eocd).toBeGreaterThanOrEqual(0);
  const count = view.getUint16(eocd + 10, true);
  let offset = view.getUint32(eocd + 16, true);
  const names: string[] = [];
  for (let index = 0; index < count; index += 1) {
    expect(view.getUint32(offset, true)).toBe(0x02014b50);
    const nameLength = view.getUint16(offset + 28, true);
    const extraLength = view.getUint16(offset + 30, true);
    const commentLength = view.getUint16(offset + 32, true);
    names.push(decoder.decode(buffer.slice(offset + 46, offset + 46 + nameLength)));
    offset += 46 + nameLength + extraLength + commentLength;
  }
  return names;
}

describe("createZip", () => {
  it("生成可解析的 ZIP，条目数与文件名一致（含中文）", async () => {
    const entries: ZipEntry[] = [
      { name: "日常情绪-001-打招呼.png", data: encoder.encode("a") },
      { name: "日常情绪-002-晚安.gif", data: encoder.encode("bc") },
      { name: "README.txt", data: encoder.encode("hello") },
    ];
    const buffer = await bytesOf(createZip(entries, new Date("2026-12-01T10:00:00")));
    const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);

    expect(view.getUint32(0, true)).toBe(0x04034b50);
    expect(view.getUint16(6, true) & 0x0800).toBe(0x0800);
    // 第一个条目 "a" 的 CRC32
    expect(view.getUint32(14, true)).toBe(0xe8b7be43);
    expect(readCentralNames(buffer)).toEqual(entries.map((entry) => entry.name));

    let eocd = -1;
    for (let i = buffer.length - 22; i >= 0; i -= 1) {
      if (view.getUint32(i, true) === 0x06054b50) {
        eocd = i;
        break;
      }
    }
    expect(view.getUint16(eocd + 8, true)).toBe(entries.length);
    expect(view.getUint16(eocd + 10, true)).toBe(entries.length);
  });

  it("空包也生成合法 EOCD", async () => {
    const buffer = await bytesOf(createZip([], new Date("2026-12-01T10:00:00")));
    const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    expect(view.getUint32(0, true)).toBe(0x06054b50);
    expect(view.getUint16(8, true)).toBe(0);
  });
});
