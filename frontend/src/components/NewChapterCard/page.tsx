"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { BiHash } from "react-icons/bi";
import { ImMakeGroup } from "react-icons/im";
import { MdAccessTime } from "react-icons/md";

import { useUser } from "@/context/UserContext";
import { MediaImage } from "@/components/MediaImage/page";
import { getLatestChapters, groupPath, mangaPath, type LatestChapter } from "@/lib/catalog";
import styles from "./newchapter.module.css";

const PAGE_SIZE = 40;
const CARD_HEIGHT = 191;
const ROW_GAP = 16;
const ROW_STRIDE = CARD_HEIGHT + ROW_GAP;
const OVERSCAN_ROWS = 2;

function timeAgo(value: string) {
  const seconds = Math.max(0, Math.floor((Date.now() - new Date(value).getTime()) / 1000));
  if (seconds < 60) return "agora";
  if (seconds < 3600) return `há ${Math.floor(seconds / 60)} min`;
  if (seconds < 86400) return `há ${Math.floor(seconds / 3600)} h`;
  return `há ${Math.floor(seconds / 86400)} dias`;
}

function groupReleases(chapters: LatestChapter[]) {
  const grouped = new Map<string, LatestChapter[]>();
  for (const chapter of chapters) {
    const release = grouped.get(chapter.manga) ?? [];
    if (release.length < 4) release.push(chapter);
    grouped.set(chapter.manga, release);
  }
  return [...grouped.values()];
}

function NewChapterCard({ chapters: initialChapters, hasMore: initialHasMore = false }: { chapters: LatestChapter[]; hasMore?: boolean }) {
  const { authToken, authLoading } = useUser();
  const [chapters, setChapters] = useState(initialChapters);
  const [hasMore, setHasMore] = useState(initialHasMore);
  const [loadingMore, setLoadingMore] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [viewport, setViewport] = useState({ scrollY: 0, height: 0, columns: 3 });
  const loadingRef = useRef(false);
  const gridRef = useRef<HTMLElement>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const releases = useMemo(() => groupReleases(chapters), [chapters]);

  useEffect(() => {
    const updateViewport = () => setViewport({
      scrollY: window.scrollY,
      height: window.innerHeight,
      columns: window.matchMedia("(max-width: 600px)").matches ? 1 : 3,
    });
    updateViewport();
    let frame = 0;
    const scheduleUpdate = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        updateViewport();
      });
    };
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);
    return () => {
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  const loadNextPage = useCallback(async () => {
    if (authLoading || !hasMore || loadingRef.current || chapters.length === 0) return;
    loadingRef.current = true;
    setLoadingMore(true);
    setLoadError("");
    try {
      const lastChapter = chapters[chapters.length - 1];
      const nextPage = await getLatestChapters(PAGE_SIZE, lastChapter, authToken);
      setChapters((current) => {
        const knownIDs = new Set(current.map((chapter) => chapter.id));
        return [...current, ...nextPage.filter((chapter) => !knownIDs.has(chapter.id))];
      });
      setHasMore(nextPage.length === PAGE_SIZE);
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : "Não foi possível carregar mais lançamentos.");
    } finally {
      loadingRef.current = false;
      setLoadingMore(false);
    }
  }, [authLoading, authToken, chapters, hasMore]);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || !hasMore || authLoading || loadError || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) void loadNextPage();
    }, { rootMargin: "900px 0px" });
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [authLoading, hasMore, loadError, loadNextPage]);

  if (releases.length === 0) return <p>Nenhum capítulo publicado até o momento.</p>;

  const columns = viewport.columns;
  const totalRows = Math.ceil(releases.length / columns);
  const gridTop = gridRef.current && typeof window !== "undefined"
    ? gridRef.current.getBoundingClientRect().top + window.scrollY
    : 0;
  const rowsAboveViewport = Math.max(0, Math.floor((viewport.scrollY - gridTop) / ROW_STRIDE));
  const firstRow = Math.max(0, rowsAboveViewport - OVERSCAN_ROWS);
  const visibleRowCount = Math.ceil(viewport.height / ROW_STRIDE) + OVERSCAN_ROWS * 2 + 1;
  const endRow = Math.min(totalRows, firstRow + visibleRowCount);
  const visibleStart = firstRow * columns;
  const visibleEnd = Math.min(releases.length, endRow * columns);
  const topSpace = firstRow > 0 ? firstRow * ROW_STRIDE - ROW_GAP : 0;
  const rowsBelow = totalRows - endRow;
  const bottomSpace = rowsBelow > 0 ? rowsBelow * ROW_STRIDE - ROW_GAP : 0;

  return (
    <>
      <section className={styles.cardsGrid} ref={gridRef} aria-label="Lançamentos recentes">
        {topSpace > 0 && <div className={styles.virtualSpacer} style={{ height: topSpace }} aria-hidden="true" />}
        {releases.slice(visibleStart, visibleEnd).map((release) => {
          const first = release[0];
          return (
            <article key={first.manga} className={styles.newChapterCard}>
              <figure className={styles.releaseContent}>
                <div className={styles.coverWrapper}>
                  <MediaImage className={styles.mangaCover} source={first.mangaInfo.mangaCover} alt={`Capa de ${first.mangaInfo.title}`} />
                </div>
                <figcaption className={styles.capList}>
                  <div className={styles.chaptersWrapper}>
                    <h2 className={styles.mangaTitle}><Link href={mangaPath({ id: first.manga, title: first.mangaInfo.title })}>{first.mangaInfo.title}</Link></h2>
                    {release.map((chapter) => (
                      <div key={chapter.id} className={styles.capLi}>
                        <div className={styles.capInfo}><BiHash size={18} /><Link className={styles.capLink} href={mangaPath({ id: chapter.manga, title: chapter.mangaInfo.title }, chapter.id)}>Capítulo {chapter.chapterNumber}</Link></div>
                        <div className={styles.capTime}><MdAccessTime size={16} /><span>{timeAgo(chapter.createdAt)}</span></div>
                      </div>
                    ))}
                  </div>
                  <hr className={styles.hrFaded} />
                  <h3 className={styles.scanWrapper}>
                    <ImMakeGroup size={13} />
                    {[...new Map(release.map((chapter) => [chapter.group, chapter.groupInfo])).values()].map((group, index) => (
                      <span key={group.id}>
                        {index > 0 ? " | " : ""}
                        <Link className={styles.scanName} href={groupPath(group)}>{group.name}</Link>
                      </span>
                    ))}
                  </h3>
                </figcaption>
              </figure>
            </article>
          );
        })}
        {bottomSpace > 0 && <div className={styles.virtualSpacer} style={{ height: bottomSpace }} aria-hidden="true" />}
      </section>
      {hasMore && <div ref={sentinelRef} className={styles.feedStatus} aria-live="polite">
        {loadError
          ? <><span>{loadError}</span><button type="button" onClick={() => void loadNextPage()}>Tentar novamente</button></>
          : loadingMore ? <span>Carregando mais lançamentos…</span> : null}
      </div>}
    </>
  );
}

export { NewChapterCard };
