const HTML_TAG_REGEX = /<[^>]*>/g;
const CONTROL_CHAR_REGEX = /[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g;

export const LIMITS = {
  titleMax: 100,
  contentMax: 2000,
  commentMax: 500,
  tagMax: 20,
} as const;

export function sanitizeText(input: string): string {
  return input.replace(HTML_TAG_REGEX, '').replace(CONTROL_CHAR_REGEX, '').trim();
}

export interface ValidationResult {
  valid: boolean;
  error?: string;
}

export function validatePostInput(title: string, content: string): ValidationResult {
  const sanitizedTitle = sanitizeText(title);
  const sanitizedContent = sanitizeText(content);

  if (!sanitizedTitle) {
    return { valid: false, error: '标题不能为空' };
  }
  if (sanitizedTitle.length > LIMITS.titleMax) {
    return { valid: false, error: `标题不能超过 ${LIMITS.titleMax} 字` };
  }
  if (!sanitizedContent) {
    return { valid: false, error: '内容不能为空' };
  }
  if (sanitizedContent.length > LIMITS.contentMax) {
    return { valid: false, error: `内容不能超过 ${LIMITS.contentMax} 字` };
  }

  return { valid: true };
}

export function validateCommentInput(content: string): ValidationResult {
  const sanitized = sanitizeText(content);

  if (!sanitized) {
    return { valid: false, error: '评论不能为空' };
  }
  if (sanitized.length > LIMITS.commentMax) {
    return { valid: false, error: `评论不能超过 ${LIMITS.commentMax} 字` };
  }

  return { valid: true };
}
