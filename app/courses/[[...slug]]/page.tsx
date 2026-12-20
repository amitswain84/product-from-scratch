import fs from 'node:fs';
import path from 'node:path';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { createRelativeLink } from 'fumadocs-ui/mdx';
import { ImageZoom } from 'fumadocs-ui/components/image-zoom';
import {
  DocsBody,
  DocsDescription,
  DocsPage,
  DocsTitle,
} from 'fumadocs-ui/layouts/docs/page';
import { coursesSource } from '@/lib/source';
import { getAdjacentLessons, loadCurriculum, loadLessonAssets } from '@/lib/curriculum';
import { getMDXComponents } from '@/components/mdx';
import { InteractiveFlowCanvas } from '@/components/lesson/InteractiveFlowCanvas';
import { QuizRunner } from '@/components/lesson/QuizRunner';
import { CheatsheetCard } from '@/components/lesson/CheatsheetCard';
import { ArtifactCard } from '@/components/lesson/ArtifactCard';
import { CaseStudyCard } from '@/components/lesson/CaseStudyCard';
import { CapstoneCard } from '@/components/lesson/CapstoneCard';
import { LessonProgressBar } from '@/components/lesson/LessonProgressBar';
import { LessonCompleteCard } from '@/components/lesson/LessonCompleteCard';
import { LessonSectionTabs } from '@/components/lesson/LessonSectionTabs';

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
                  <h2 className="text-lg font-semibold tracking-tight">{course.title}</h2>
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
  const { previous, next } = getAdjacentLessons(page.data.id);

  const showVisual = Boolean(
    assets.diagramUrl &&
      (!assets.simConfig ||
        assets.assetPlan?.visual_type === 'editorial' ||
        assets.assetPlan?.visual_type === 'napkin' ||
        assets.assetPlan?.visual_type === 'poster')
  );

  const mdxSectionTitles = toc
    .filter((item) => item.depth === 2 && typeof item.title === 'string')
    .map((item) => String(item.title));

  const enhancedToc = [
    ...toc,
    ...(showVisual ? [{ title: 'Visual Overview', url: '#visual', depth: 2 }] : []),
    ...(assets.simConfig ? [{ title: 'Interactive Lab', url: '#interactive-lab', depth: 2 }] : []),
    ...(assets.quiz ? [{ title: 'Scenario Quiz', url: '#quiz', depth: 2 }] : []),
    ...(assets.cheatsheet ? [{ title: 'Cheatsheet', url: '#cheatsheet', depth: 2 }] : []),
    ...(assets.artifact ? [{ title: 'Ship Artifact', url: '#artifact', depth: 2 }] : []),
    ...(assets.caseStudy ? [{ title: 'Case Study', url: '#case-study', depth: 2 }] : []),
    ...(assets.capstone ? [{ title: 'Capstone Project', url: '#capstone', depth: 2 }] : []),
  ];

  const topicTags = [
    ...(page.data.role_tags ?? []),
    ...(page.data.tags ?? []),
  ];

  return (
    <DocsPage toc={enhancedToc} full={page.data.full} footer={{ enabled: false }}>
      <LessonProgressBar slug={page.data.slug} />

      <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] font-medium uppercase tracking-wider text-fd-muted-foreground">
        {page.data.difficulty && (
          <span className="rounded border border-fd-border px-2 py-0.5">
            {page.data.difficulty}
          </span>
        )}
        {page.data.estimated_minutes && (
          <span className="rounded border border-fd-border px-2 py-0.5">
            {page.data.estimated_minutes} min
          </span>
        )}
        {topicTags.map((tag) => (
          <span key={tag} className="rounded border border-fd-border px-2 py-0.5">
            {tag}
          </span>
        ))}
      </div>

      <DocsTitle className="text-2xl font-bold tracking-tight sm:text-3xl">
        {page.data.title}
      </DocsTitle>
      <DocsDescription className="text-sm leading-relaxed sm:text-[15px]">
        {page.data.summary ?? page.data.description}
      </DocsDescription>

      {showVisual && assets.diagramUrl && (
        <figure
          id="visual"
          className="mt-3 mb-5 w-full scroll-mt-20 overflow-hidden rounded-xl border border-fd-border bg-zinc-950"
        >
          <div className="pfs-visual-frame relative aspect-video w-full overflow-hidden">
            <ImageZoom
              src={assets.diagramUrl}
              alt={`${page.data.title} visual`}
              width={1280}
              height={720}
              className="block h-full w-full object-cover object-center"
            />
          </div>
          <figcaption className="flex items-center justify-between border-t border-zinc-800 px-4 py-2 font-mono text-[11px] font-medium uppercase tracking-wider text-zinc-400">
            <span>Visual Overview</span>
            <span>{page.data.slug}</span>
          </figcaption>
        </figure>
      )}

      <DocsBody className="text-sm leading-relaxed sm:text-[15px]">
        <LessonSectionTabs sectionTitles={mdxSectionTitles}>
          <MDX
            components={getMDXComponents({
              h1: () => null,
              a: createRelativeLink(coursesSource, page),
            })}
          />
        </LessonSectionTabs>
      </DocsBody>

      {(assets.simConfig ||
        assets.quiz ||
        assets.cheatsheet ||
        assets.artifact ||
        assets.caseStudy ||
        assets.capstone) && (
        <div className="mt-8 space-y-6 border-t border-fd-border pt-6">
          {assets.simConfig && (
            <div id="interactive-lab" className="scroll-mt-20">
              <InteractiveFlowCanvas config={assets.simConfig} />
            </div>
          )}

          {assets.quiz && (
            <div id="quiz" className="scroll-mt-20">
              <QuizRunner quiz={assets.quiz} />
            </div>
          )}

          {assets.cheatsheet && (
            <div id="cheatsheet" className="scroll-mt-20">
              <CheatsheetCard markdown={assets.cheatsheet} slug={page.data.slug} />
            </div>
          )}

          {assets.artifact && (
            <div id="artifact" className="scroll-mt-20">
              <ArtifactCard markdown={assets.artifact} slug={page.data.slug} />
            </div>
          )}

          {assets.caseStudy && (
            <div id="case-study" className="scroll-mt-20">
              <CaseStudyCard markdown={assets.caseStudy} slug={page.data.slug} />
            </div>
          )}

          {assets.capstone && (
            <div id="capstone" className="scroll-mt-20">
              <CapstoneCard markdown={assets.capstone} slug={page.data.slug} />
            </div>
          )}
        </div>
      )}

      <LessonCompleteCard slug={page.data.slug} lessonId={page.data.id} />

      {(previous || next) && (
        <nav
          aria-label="Lesson pagination"
          className="mt-10 grid grid-cols-1 gap-3 border-t border-fd-border pt-6 sm:grid-cols-2"
        >
          {previous ? (
            previous.isLive ? (
              <Link
                href={previous.href}
                className="rounded-lg border border-fd-border bg-fd-card p-4 transition hover:border-fd-foreground"
              >
                <div className="font-mono text-[11px] uppercase tracking-wider text-fd-muted-foreground">
                  ← Previous
                </div>
                <div className="mt-1 text-sm font-medium">{previous.title}</div>
              </Link>
            ) : (
              <div className="rounded-lg border border-fd-border bg-fd-card/50 p-4 opacity-60">
                <div className="font-mono text-[11px] uppercase tracking-wider text-fd-muted-foreground">
                  ← Previous · Coming Soon
                </div>
                <div className="mt-1 text-sm font-medium text-fd-muted-foreground">
                  {previous.title}
                </div>
              </div>
            )
          ) : (
            <div />
          )}

          {next ? (
            next.isLive ? (
              <Link
                href={next.href}
                className="rounded-lg border border-fd-border bg-fd-card p-4 text-right transition hover:border-fd-foreground"
              >
                <div className="font-mono text-[11px] uppercase tracking-wider text-fd-muted-foreground">
                  Next →
                </div>
                <div className="mt-1 text-sm font-medium">{next.title}</div>
              </Link>
            ) : (
              <div className="rounded-lg border border-fd-border bg-fd-card/50 p-4 text-right opacity-60">
                <div className="font-mono text-[11px] uppercase tracking-wider text-fd-muted-foreground">
                  Next · Coming Soon →
                </div>
                <div className="mt-1 text-sm font-medium text-fd-muted-foreground">
                  {next.title}
                </div>
              </div>
            )
          ) : null}
        </nav>
      )}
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
