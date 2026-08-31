import type { Post } from '../types';

export function filterPostsBySearch(posts: Post[], query: string): Post[] {
  const q = query.trim().toLowerCase();
  if (!q) return posts;

  return posts.filter(
    (post) =>
      post.title.toLowerCase().includes(q) ||
      post.content.toLowerCase().includes(q) ||
      post.tags.some((tag) => tag.toLowerCase().includes(q)) ||
      post.company?.toLowerCase().includes(q) ||
      post.author.toLowerCase().includes(q),
  );
}

export function filterPostsByEmotionLabel(posts: Post[], label: string | null): Post[] {
  if (!label) return posts;
  return posts.filter((post) => post.tags.includes(label));
}

export function filterPostsByType(posts: Post[], type: Post['type']): Post[] {
  return posts.filter((post) => post.type === type);
}

/** 吐槽广场话题筛选 */
export function filterRantPostsByTopic(posts: Post[], topic: string): Post[] {
  switch (topic) {
    case 'hot':
      return [...posts].sort((a, b) => b.likes - a.likes);
    case 'absurd':
      return posts.filter((p) => p.tags.includes('面试很离谱'));
    case 'wise':
      return posts.filter((p) => p.tags.includes('人间清醒') || p.type === 'guide');
    case 'numb':
      return posts.filter((p) => p.tags.includes('已经麻了'));
    default:
      return posts;
  }
}
