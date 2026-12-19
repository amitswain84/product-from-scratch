import fs from 'node:fs';
import path from 'node:path';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { createRelativeLink } from 'fumadocs-ui/mdx';
import {
  DocsBody,
  DocsDescription,
  DocsPage,
  DocsTitle,
} from 'fumadocs-ui/layouts/docs/page';
import { coursesSource } from '@/lib/source';
import { loadCurriculum, loadLessonAssets } from '@/lib/curriculum';
import { getMDXComponents } from '@/components/mdx';

function resolveCoursePage(slug?: string[]) {
  if (!slug || slug.length === 0) return null;
  return coursesSource.getPage(slug) ?? coursesSource.getPage([...slug, 'lesson']);
}

export default async function Page(props: PageProps<'/courses/[[...slug]]'>) {
  const params = await props.params;

  // Index route: /courses
  if (!params.slug || params.slug.length === 0) {
    const curriculum = loadCurriculum();
    return (
      <DocsPage>
        <DocsTitle>Courses &amp; Product Labs</DocsTitle>
        <DocsDescription>
          Failure-First micro-learning curriculum from fundamentals to AI-native building.
        </DocsDescription>
        <DocsBody>
          <div className="space-y-8 not-prose">
            {curriculum.courses.map((course) => (
              <section
                key={course.id}
                className="rounded-lg border border-fd-border bg-fd-card p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-fd-border pb-4">
                  <div>
                    <h2 className="text-lg font-semibold tracking-tight">{course.title}</h2>
                    <p className="font-mono text-xs text-fd-muted-foreground">{course.id}</p>
                  </div>
                  <div className="flex gap-1.5">
                    {course.role_tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded border border-fd-border px-2 py-0.5 font-mono text-[11px] uppercase text-fd-muted-foreground"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-4 space-y-5">
                  {course.chapters.map((chapter) => (
                    <div key={chapter.id}>
                      <h3 className="mb-2 text-sm font-medium text-fd-muted-foreground">
                        {chapter.title}
                      </h3>
                      <div className="divide-y divide-fd-border rounded-md border border-fd-border">
                        {chapter.lessons.map((lesson) => {
                          const isLive = fs.existsSync(
                            path.join(process.cwd(), lesson.target_path, 'lesson.mdx')
                          );
                          const href = `/courses/${course.slug}/${chapter.id}/${lesson.slug}`;
                          return (
                            <div
                              key={lesson.id}
                              className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
                            >
                              <div className="space-y-0.5">
                                <div className="flex items-center gap-2">
                                  <span className="font-mono text-xs text-fd-muted-foreground">
                                    {lesson.id}
                                  </span>
                                  {isLive ? (
                                    <Link
                                      href={href}
                                      className="text-sm font-medium underline-offset-4 hover:underline"
                                    >
                                      {lesson.title}
                                    </Link>
                                  ) : (
                                    <span className="text-sm font-medium text-fd-muted-foreground">
                                      {lesson.title}
                                    </span>
                                  )}
                                </div>
                              </div>
                              <div className="flex items-center gap-2 font-mono text-[11px]">
                                <span className="rounded border border-fd-border px-2 py-0.5 text-fd-muted-foreground">
                                  {lesson.difficulty}
                                </span>
                                <span className="text-fd-muted-foreground">
                                  {lesson.estimated_minutes} min
                                </span>
                                <span
                                  className={
                                    isLive
                                      ? 'rounded border border-emerald-500/40 bg-emerald-500/10 px-2 py-0.5 text-emerald-500'
                                      : 'rounded border border-fd-border px-2 py-0.5 text-fd-muted-foreground'
                                  }
                                >
                                  {isLive ? 'live' : lesson.status}
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </DocsBody>
      </DocsPage>
    );
  }

  const page = resolveCoursePage(params.slug);
  if (!page) notFound();

  const { body: MDX, toc } = await page.data.load();
  const lessonFolder = path.join('content', 'courses', path.dirname(page.path));
  const assets = loadLessonAssets(lessonFolder, page.data.slug);

  return (
    <DocsPage toc={toc} full={page.data.full}>
      <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-fd-muted-foreground">
        <span className="rounded border border-fd-border px-2 py-0.5">{page.data.id}</span>
        {page.data.difficulty && (
          <span className="rounded border border-fd-border px-2 py-0.5 uppercase">
            {page.data.difficulty}
          </span>
        )}
        {page.data.estimated_minutes && (
          <span className="rounded border border-fd-border px-2 py-0.5">
            {page.data.estimated_minutes} min
          </span>
        )}
        {page.data.role_tags?.map((tag) => (
          <span key={tag} className="rounded border border-fd-border px-2 py-0.5 uppercase">
            {tag}
          </span>
        ))}
      </div>

      <DocsTitle>{page.data.title}</DocsTitle>
      <DocsDescription>{page.data.summary ?? page.data.description}</DocsDescription>

      {assets.diagramUrl && (
        <div className="my-4 overflow-hidden rounded-lg border border-fd-border bg-[#09090B] p-4">
          <div className="mb-2 font-mono text-[11px] uppercase tracking-wider text-zinc-400">
            System Diagram · {page.data.slug}
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={assets.diagramUrl}
            alt={`${page.data.title} diagram`}
            className="mx-auto max-h-[380px] w-full object-contain"
          />
        </div>
      )}

      <DocsBody>
        <MDX
          components={getMDXComponents({
            a: createRelativeLink(coursesSource, page),
          })}
        />
      </DocsBody>

      <section className="mt-8 space-y-3 border-t border-fd-border pt-6">
        <h2 className="font-mono text-xs uppercase tracking-wider text-fd-muted-foreground">
          Lesson Companion Assets
        </h2>

        {assets.simConfig && (
          <details className="rounded-md border border-fd-border bg-fd-card p-4">
            <summary className="cursor-pointer font-mono text-xs font-medium">
              sim-config.json ({assets.simConfig.steps.length} steps · {assets.simConfig.mode})
            </summary>
            <pre className="mt-3 max-h-72 overflow-auto text-xs">
              {JSON.stringify(assets.simConfig, null, 2)}
            </pre>
          </details>
        )}

        {assets.quiz && (
          <details className="rounded-md border border-fd-border bg-fd-card p-4">
            <summary className="cursor-pointer font-mono text-xs font-medium">
              quiz.json ({assets.quiz.questions.length} scenario questions)
            </summary>
            <pre className="mt-3 max-h-72 overflow-auto text-xs">
              {JSON.stringify(assets.quiz, null, 2)}
            </pre>
          </details>
        )}

        {assets.cheatsheet && (
          <details className="rounded-md border border-fd-border bg-fd-card p-4">
            <summary className="cursor-pointer font-mono text-xs font-medium">
              cheatsheet.md
            </summary>
            <pre className="mt-3 max-h-72 overflow-auto whitespace-pre-wrap text-xs">
              {assets.cheatsheet}
            </pre>
          </details>
        )}

        {assets.artifact && (
          <details className="rounded-md border border-fd-border bg-fd-card p-4">
            <summary className="cursor-pointer font-mono text-xs font-medium">
              artifact.md
            </summary>
            <pre className="mt-3 max-h-72 overflow-auto whitespace-pre-wrap text-xs">
              {assets.artifact}
            </pre>
          </details>
        )}
      </section>
    </DocsPage>
  );
}

export async function generateStaticParams() {
  const params = coursesSource.generateParams();
  const cleanSlugs = params
    .filter((p) => p.slug.at(-1) === 'lesson')
    .map((p) => ({ slug: p.slug.slice(0, -1) }));

  return [{ slug: [] }, ...params, ...cleanSlugs];
}

export async function generateMetadata(
  props: PageProps<'/courses/[[...slug]]'>
): Promise<Metadata> {
  const params = await props.params;
  if (!params.slug || params.slug.length === 0) {
    return {
      title: 'Courses — Product From Scratch',
      description: 'Failure-First Product Management & Product Design curriculum.',
    };
  }

  const page = resolveCoursePage(params.slug);
  if (!page) notFound();

  return {
    title: page.data.title,
    description: page.data.summary ?? page.data.description,
  };
}
