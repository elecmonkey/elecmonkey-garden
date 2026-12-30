import { useEffect, useRef } from 'react';
import Link from '@/components/Link';
import { prefetchArticleBySlug } from '@/lib/client-prefetch';
import { type Locale, postHref } from '@/lib/i18n';
import { getTagPath } from '@/lib/tag-url';

const HOVER_PREFETCH_DELAY_MS = 100;

export interface PostCardProps {
  post: {
    locale?: Locale;
    id: string;
    title: string;
    date: string;
    description: string;
    tags: string[];
    author?: string;
    pinned?: boolean | string;
  };
}

export default function PostCard({ post }: PostCardProps) {
  const locale = post.locale ?? 'zh';
  const pinned = post.pinned === true || post.pinned === 'true';
  const hasDescription = Boolean(post.description?.trim());
  const hasTags = post.tags.length > 0;
  const articleRef = useRef<HTMLElement>(null);
  const hoverTimerRef = useRef<number | null>(null);

  const prefetchPostOnIntent = () => {
    prefetchArticleBySlug(locale, post.id, 'intent');
  };

  const cancelHoverPrefetch = () => {
    if (hoverTimerRef.current !== null) {
      window.clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
  };

  const prefetchPostAfterHoverDwell = () => {
    if (hoverTimerRef.current !== null) return;

    hoverTimerRef.current = window.setTimeout(() => {
      hoverTimerRef.current = null;
      prefetchPostOnIntent();
    }, HOVER_PREFETCH_DELAY_MS);
  };

  const prefetchPostOnFocus = () => {
    cancelHoverPrefetch();
    prefetchPostOnIntent();
  };

  useEffect(
    () => () => {
      cancelHoverPrefetch();
    },
    [locale, post.id],
  );

  useEffect(() => {
    const element = articleRef.current;
    if (!element || typeof IntersectionObserver === 'undefined') {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer.disconnect();
          prefetchArticleBySlug(locale, post.id, 'viewport');
        }
      },
      { rootMargin: '200px 0px' },
    );

    observer.observe(element);

    return () => {
      observer.disconnect();
    };
  }, [locale, post.id]);

  return (
    <article
      ref={articleRef}
      className="relative group"
      onFocusCapture={prefetchPostOnFocus}
      onPointerEnter={prefetchPostAfterHoverDwell}
      onPointerLeave={cancelHoverPrefetch}
    >
      {/* 底层卡片 - 灰色背景，向右下偏移 */}
      <div
        className={
          pinned
            ? 'absolute inset-0 translate-x-1.5 translate-y-1.5 bg-primary/20 group-hover:bg-primary/30 border border-primary/40 transition-colors duration-200'
            : 'absolute inset-0 translate-x-1.5 translate-y-1.5 bg-muted/40 group-hover:bg-muted/50 border border-border transition-colors duration-200'
        }
      ></div>

      {/* 上层卡片 - 白色/主题背景 */}
      <div
        className={`relative p-4 bg-card hover:bg-card/90 border transition-all duration-200 group-hover:-translate-y-1 ${
          pinned ? 'border-primary/40' : 'border-border'
        }`}
      >
        {pinned && (
          <div className="absolute -top-px right-4 flex items-center gap-1 bg-primary text-primary-foreground px-2.5 pt-1 pb-1.5 text-xs font-medium tracking-wide [clip-path:polygon(0_0,100%_0,100%_100%,50%_82%,0_100%)]">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-4 w-4 rotate-45"
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M16 3a1 1 0 0 1 .7 1.7L15.4 6l1.8 5.4 1.5 1.5a1 1 0 0 1-.7 1.7H13v5.5a1 1 0 1 1-2 0v-5.5H6a1 1 0 0 1-.7-1.7l1.5-1.5L8.6 6 7.3 4.7A1 1 0 0 1 8 3h8Z" />
            </svg>
            {locale === 'en' ? 'Pinned' : '置顶'}
          </div>
        )}
        <Link href={postHref(locale, post.id)}>
          <h3
            className={`text-xl font-semibold mb-3 text-card-foreground group-hover:text-primary transition-colors ${pinned ? 'pr-16' : ''}`}
          >
            {post.title}
          </h3>
        </Link>

        <p
          className={`text-muted-foreground text-sm flex items-center gap-4 ${
            hasDescription || hasTags ? 'mb-3' : ''
          }`}
        >
          <span className="flex items-center gap-1">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
            {new Date(post.date).toLocaleDateString('zh-CN', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })}
          </span>
          {post.author && (
            <span className="flex items-center gap-1">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                />
              </svg>
              {post.author}
            </span>
          )}
        </p>

        {hasDescription && (
          <p
            className={`text-card-foreground/80 line-clamp-2 ${
              hasTags ? 'mb-4' : ''
            }`}
          >
            {post.description}
          </p>
        )}

        {hasTags && (
          <div className="flex flex-wrap gap-2">
            {post.tags.map((tag: string) => (
              <Link
                key={tag}
                href={getTagPath(tag, locale)}
                className="bg-muted/50 hover:bg-primary/10 text-muted-foreground hover:text-primary px-2.5 py-1 rounded text-xs transition-all"
                target="_blank"
                rel="noopener noreferrer"
              >
                {tag}
              </Link>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}
