// Style Sheet CSS
import styles from "./mangas.module.css";

import { MangaCard } from "@/components/MangaCard/page";
import { getGroups, getMangaCatalogFacets, getMangaCatalogPage } from "@/lib/catalog";

async function MangasPage({ searchParams }: { searchParams: Promise<{ genero?: string; demografia?: string; mangaka?: string }> }) {
  const { genero, demografia, mangaka } = await searchParams;
  const initialGenres = genero ? [genero] : [];
  const initialDemographics = demografia ? [demografia] : [];
  const [mangas, groups, facets] = await Promise.all([
    getMangaCatalogPage(40, undefined, { search: mangaka, genders: initialGenres, demographics: initialDemographics }).catch((error) => {
      console.error("Falha ao carregar mangas:", error);
      return [];
    }),
    getGroups().catch((error) => {
      console.error("Falha ao carregar grupos:", error);
      return [];
    }),
    getMangaCatalogFacets().catch((error) => {
      console.error("Falha ao carregar filtros do catálogo:", error);
      return { genders: [], demographics: [] };
    }),
  ]);
  return (
    <div className={styles.page}>
      <main className={styles.mangasContainer}>
        <MangaCard
          pageTitle="Catalogo de Mangas"
          mangas={mangas}
          groups={groups}
          infiniteCatalog
          initialHasMore={mangas.length === 40}
          catalogGenres={facets.genders}
          catalogDemographics={facets.demographics}
          filterable
          showAdultMarker={false}
          initialTitleQuery={mangaka ?? ""}
          initialGenres={genero ? [genero] : []}
          initialDemographics={demografia ? [demografia] : []}
        />
      </main>
    </div>
  );
}

export default MangasPage;
