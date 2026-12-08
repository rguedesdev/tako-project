// Style Sheet CSS
import styles from "./title.module.css";

// Componentes
import { MangaInfo } from "@/components/MangaInfo/page";
import { Chapters } from "@/components/Chapters/page";
import { getChaptersByManga, getMangaBySlug } from "@/lib/catalog";
import { notFound } from "next/navigation";

async function TitlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const manga = await getMangaBySlug(slug);
  if (!manga) notFound();
  const chapters = await getChaptersByManga(manga.id);
  const firstChapter = [...chapters].sort((a, b) => a.chapterNumber - b.chapterNumber)[0];

  return (
    <div className={styles.page}>
      <main className={styles.titleContainer}>
        <MangaInfo manga={manga} firstChapterId={firstChapter?.id} />
        <Chapters mangaId={manga.id} mangaTitle={manga.title} chapters={chapters} />
      </main>
    </div>
  );
}

export default TitlePage;
