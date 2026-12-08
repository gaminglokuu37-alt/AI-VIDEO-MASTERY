import type { Metadata } from 'next';
import { getRepository } from '@/lib/db/repository';
import { assetPath } from '@/lib/assets';

export const metadata: Metadata = {
  title: 'Blog',
  description: 'Creator strategy, prompt engineering breakdowns, and AI video advertising insights.',
};

export default async function BlogPage() {
  const repo = getRepository();
  const posts = await repo.listBlogPosts();

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <div className="max-w-2xl">
        <p className="text-xs font-bold uppercase tracking-wider text-violet-400">Editorial</p>
        <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">AI Video Mastery Blog</h1>
        <p className="mt-3 text-sm text-[var(--text-secondary)]">
          Insights on mobile creator workflows, viral retention hooks, and commercial video production.
        </p>
      </div>

      <div className="mt-10 grid gap-6 md:grid-cols-2">
        {posts.map((post) => (
          <article key={post.id} className="avm-surface overflow-hidden rounded-3xl">
            <img src={assetPath(post.coverImage)} alt={post.title} className="h-52 w-full object-cover" />
            <div className="p-6">
              <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
                <span className="rounded-full bg-blue-500/15 px-3 py-1 font-semibold text-blue-300">
                  {post.category}
                </span>
                <span>{post.readTime}</span>
              </div>
              <h2 className="mt-3 text-xl font-bold">{post.title}</h2>
              <p className="mt-2 text-sm text-[var(--text-secondary)]">{post.excerpt}</p>
              <p className="mt-4 border-t border-[var(--border-subtle)] pt-4 text-sm leading-relaxed text-[var(--text-secondary)]">
                {post.content}
              </p>
              <p className="mt-4 text-xs text-[var(--text-muted)]">By {post.authorName}</p>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
