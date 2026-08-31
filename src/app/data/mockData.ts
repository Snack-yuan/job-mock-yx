// 所有 mock 数据已移除，改用后端 API
// 保留 UI 展示用的常量数据

import type { EmotionTag } from '../types';

export const emotionTags: EmotionTag[] = [
  { emoji: '😤', label: '被 HR 气到了', tag: 'hr' },
  { emoji: '😮', label: '面试很离谱', tag: 'interview' },
  { emoji: '🥲', label: '已读不回', tag: 'ghosting' },
  { emoji: '😶', label: '薪资不符', tag: 'salary' },
  { emoji: '🧊', label: '已经麻了', tag: 'numb' },
];

export const hotTopics = [
  { emoji: '🔥', label: '最近都在骂', tag: 'hot' },
  { emoji: '😤', label: '离谱合集', tag: 'absurd' },
  { emoji: '🧠', label: '人间清醒', tag: 'wise' },
  { emoji: '🧊', label: '已经麻了', tag: 'numb' },
];

export const quickReplies = [
  '我也是',
  '太真实了',
  '这也能发生？',
  '抱抱你',
  '已避雷',
];