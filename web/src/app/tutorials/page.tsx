import type { Metadata } from 'next';
import Link from 'next/link';
import { BookOpen, Clock, Lock } from 'lucide-react';
import { getRepository } from '@/lib/db/repository';
import { assetPath } from '@/lib/assets';

export const metadata: Metadata = {
  title: 'Tutorials',
  description: 'Step-by-step AI video prompt engineering and commercial production guides.',
};

export default async function TutorialsPage() {
  const repo = getRepository();
  const tutorials = await repo.listTutorials();

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
      <div className="max-w-2xl">
        <p className="text-xs font-bold uppercase tracking-wider text-blue-400">Learning Hub</p>
        <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">AI Video Creation Tutorials</h1>
        <p className="mt-3 text-sm text-[var(--text-secondary)]">
          Practical guides on Google Flow / Veo camera control, 15-second commercial structures, and consistent storytelling.
        </p>
      </div>

      <div className="mt-10 grid gap-6 md:grid-cols-3">
        {tutorials.map((tut) => (
          <article key={tut.id} className="avm-surface flex flex-col overflow-hidden rounded-3xl">
            <img src={assetPath(tut.coverImage)} alt={tut.title} className="h-44 w-full object-cover" />
            <div className="flex flex-1 flex-col p-6">
              <div className="flex items-center justify-between text-xs">
                <span className="rounded-full bg-violet-500/15 px-2.5 py-1 font-semibold text-violet-300">
                  {tut.category}
                </span>
                <span className="inline-flex items-center gap-1 text-[var(--text-muted)]">
                  <Clock className="h-3.5 w-3.5" />
                  {tut.duration}
                </span>
              </div>
              <h2 className="mt-3 text-lg font-bold">{tut.title}</h2>
              <p className="mt-2 text-sm text-[var(--text-secondary)]">{tut.summary}</p>
              <div className="mt-4 rounded-2xl bg-black/20 p-3 text-xs leading-relaxed text-[var(--text-secondary)]">
                {tut.isAppOnly ? (
                  <div className="flex items-center gap-2 text-violet-300">
                    <Lock className="h-4 w-4 shrink-0" />
                    <span>Full interactive walkthrough available inside the Android App.</span>
                  </div>
                ) : (
                  <p>{tut.content}</p>
                )}
              </div>
              <div className="mt-auto flex items-center justify-between pt-4 text-xs text-[var(--text-muted)]">
                <span className="inline-flex items-center gap-1">
                  <BookOpen className="h-3.5 w-3.5" />
                  {tut.difficulty}
                </span>
                {tut.isAppOnly && (
                  <Link href="/download-app" className="font-semibold text-blue-400 hover:underline">
                    Open in App
                  </Link>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
