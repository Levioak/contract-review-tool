import * as mammoth from 'mammoth';
import { getDocument, GlobalWorkerOptions } from 'pdfjs-dist';
import Tesseract from 'tesseract.js';

// PDF.js worker 代码从 CDN 加载（仅库代码，PDF 数据仍在本地处理）
GlobalWorkerOptions.workerSrc = '/pdfjs/pdf.worker.min.mjs';

/** OCR 进度信息 */
export interface OcrProgress {
  /** 当前处理的页码 */
  page: number;
  /** 总页数 */
  total: number;
  /** 当前页面 OCR 进度 (0-1) */
  pageProgress: number;
  /** 总体进度描述 */
  label: string;
}

/** OCR 结果 */
export interface OcrResult {
  text: string;
  /** 是否通过 OCR 识别 */
  usedOcr: boolean;
}

/**
 * 解析上传的文件，提取文本内容
 * @param file 上传的文件对象
 */
export async function parseFile(
  file: File,
): Promise<{ text: string; fileName: string }> {
  const fileName = file.name;
  const ext = fileName.split('.').pop()?.toLowerCase() || '';

  switch (ext) {
    case 'txt':
      return { text: await parseTxt(file), fileName };
    case 'docx':
      return { text: await parseDocx(file), fileName };
    case 'pdf':
      return { text: await parsePdf(file), fileName };
    default:
      throw new Error(
        `不支持的文件格式: .${ext}。支持 .txt、.docx、.pdf。`,
      );
  }
}

async function parseTxt(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => resolve((e.target?.result as string) || '');
    reader.onerror = () => reject(new Error('文件读取失败'));
    reader.readAsText(file, 'UTF-8');
  });
}

async function parseDocx(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer();
  const result = await mammoth.extractRawText({ arrayBuffer });
  return result.value;
}

async function parsePdf(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await getDocument({ data: arrayBuffer }).promise;
  let fullText = '';
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    const pageText = content.items
      .map((item: any) => ('str' in item ? item.str : ''))
      .join(' ');
    fullText += pageText + '\n\n';
  }
  return fullText.trim();
}

/**
 * 判断 PDF 是否为扫描件（文字提取内容极少且有多页）
 * @param text 已提取的文字
 * @param numPages PDF 页数
 */
export function isLikelyScannedPdf(text: string, numPages: number): boolean {
  if (numPages <= 0) return false;
  // 多页 PDF 但提取文字很少 => 很大概率是扫描件
  const avgCharsPerPage = text.length / numPages;
  return numPages > 1 && avgCharsPerPage < 20;
}

/**
 * 对扫描版 PDF 进行 OCR 识别（使用 PaddleOCR.js）
 * @param file PDF 文件
 * @param onProgress 进度回调
 */
export async function parsePdfWithOcr(
  file: File,
  onProgress?: (progress: OcrProgress) => void,
): Promise<OcrResult> {
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await getDocument({ data: arrayBuffer }).promise;
  const totalPages = pdf.numPages;
  const scale = 2.0;
  let fullText = '';

  onProgress?.({ page: 0, total: totalPages, pageProgress: 0, label: '正在解析 PDF...' });

  for (let i = 1; i <= totalPages; i++) {
    const page = await pdf.getPage(i);
    const viewport = page.getViewport({ scale });

    const canvas = document.createElement('canvas');
    canvas.width = viewport.width;
    canvas.height = viewport.height;
    const ctx = canvas.getContext('2d')!;
    await page.render({ canvasContext: ctx, viewport, canvas } as any).promise;

    // 图像预处理：灰度化 + 对比度增强
    preprocessCanvas(canvas);

    onProgress?.({ page: i, total: totalPages, pageProgress: 0.05, label: `正在 OCR 识别第 ${i}/${totalPages} 页...` });

    // Tesseract OCR
    const { data } = await Tesseract.recognize(canvas.toDataURL('image/png'), 'chi_sim+eng', {
      logger: (m: any) => {
        if (m.status === 'recognizing text') {
          const pct = typeof m.progress === 'number' ? m.progress : 0;
          onProgress?.({ page: i, total: totalPages, pageProgress: 0.05 + pct * 0.9, label: `OCR 识别第 ${i}/${totalPages} 页 (${Math.round(pct * 100)}%)` });
        }
      },
    });

    const cleaned = cleanupOcrText(data.text);
    fullText += cleaned + '\n\n';
    onProgress?.({ page: i, total: totalPages, pageProgress: 1, label: `第 ${i}/${totalPages} 页完成` });

    canvas.width = 0;
    canvas.height = 0;
  }

  return { text: fullText.trim(), usedOcr: true };
}

/** 图像预处理：灰度化 + 对比度拉伸，提升 OCR 准确率 */
function preprocessCanvas(canvas: HTMLCanvasElement): void {
  const ctx = canvas.getContext('2d')!;
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const pixels = imageData.data;

  let min = 255, max = 0;
  const gray = new Uint8Array(pixels.length / 4);
  for (let i = 0; i < pixels.length; i += 4) {
    const g = Math.round(pixels[i] * 0.299 + pixels[i + 1] * 0.587 + pixels[i + 2] * 0.114);
    gray[i / 4] = g;
    if (g < min) min = g;
    if (g > max) max = g;
  }

  const range = max - min;
  for (let i = 0; i < gray.length; i++) {
    let g = gray[i];
    if (range > 10) g = ((g - min) / range) * 255;
    const idx = i * 4;
    pixels[idx] = g;
    pixels[idx + 1] = g;
    pixels[idx + 2] = g;
  }

  ctx.putImageData(imageData, 0, 0);
}

/**
 * OCR 文本后处理：修复排版乱的问题
 */
function cleanupOcrText(text: string): string {
  return text
    // 1. 移除孤立的单个字符行（通常是噪声）
    .split('\n')
    .filter(line => {
      const trimmed = line.trim();
      // 保留空行作为段落分隔
      if (!trimmed) return true;
      // 过滤掉单字符行（噪声）
      if (trimmed.length <= 1 && /[a-zA-Z0-9]/.test(trimmed)) return false;
      return true;
    })
    .join('\n')
    // 2. 修复中文和英文之间的空格问题
    .replace(/([a-zA-Z])\s+([\u4e00-\u9fff])/g, '$1$2')
    .replace(/([\u4e00-\u9fff])\s+([a-zA-Z])/g, '$1$2')
    .replace(/\n{4,}/g, '\n\n\n')
    .split('\n')
    .map(l => l.trim())
    .join('\n');
}
