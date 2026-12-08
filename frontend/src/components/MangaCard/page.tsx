"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { GiEvilBook, GiOpenBook } from "react-icons/gi";
import { HiOutlineBookOpen } from "react-icons/hi2";
import { RiQuillPenLine } from "react-icons/ri";
import { TbProgressCheck } from "react-icons/tb";
import { FiSearch } from "react-icons/fi";
import { ImMakeGroup } from "react-icons/im";
import { MdOutlineSearchOff } from "react-icons/md";

import { formatMangakaName, getMangaCatalogPage, groupPath, mangaPath, splitMangakaNames, type GroupCard, type MangaCardData, type MangaTranslation } from "@/lib/catalog";
import { useUser } from "@/context/UserContext";
import { MediaImage } from "@/components/MediaImage/page";
import styles from "./mangacard.module.css";

const CATALOG_PAGE_SIZE = 40;
const VIRTUAL_OVERSCAN_ROWS = 2;
const MANGA_CARD_INFO_HEIGHT = 71;

function normalizeSearchText(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("pt-BR")
    .trim();
}

function MangaCard({ pageTitle, mangas, groups = [], translations = [], filterable = false, initialTitleQuery = "", initialGenres = [], initialDemographics = [], showSectionHeader = true, showAdultMarker = true, onRemove, infiniteCatalog = false, initialHasMore = false, catalogGenres = [], catalogDemographics = [] }: { pageTitle: string; mangas: MangaCardData[]; groups?: GroupCard[]; translations?: MangaTranslation[]; filterable?: boolean; initialTitleQuery?: string; initialGenres?: string[]; initialDemographics?: string[]; showSectionHeader?: boolean; showAdultMarker?: boolean; onRemove?: (mangaID: string) => void; infiniteCatalog?: boolean; initialHasMore?: boolean; catalogGenres?: string[]; catalogDemographics?: string[] }) {
  const { authToken, authLoading } = useUser();
  const [titleQuery, setTitleQuery] = useState(initialTitleQuery);
  const [selectedGenres, setSelectedGenres] = useState<string[]>(initialGenres);
  const [selectedDemographics, setSelectedDemographics] = useState<string[]>(initialDemographics);
  const [catalogMangas, setCatalogMangas] = useState(mangas);
  const [catalogHasMore, setCatalogHasMore] = useState(initialHasMore);
  const [catalogLoading, setCatalogLoading] = useState(false);
  const [catalogError, setCatalogError] = useState("");
  const [catalogRetry, setCatalogRetry] = useState(0);
  const initialFilterKey = JSON.stringify([initialTitleQuery, initialGenres, initialDemographics]);
  const [loadedFilterKey, setLoadedFilterKey] = useState(initialFilterKey);
  const [viewport, setViewport] = useState({ scrollY: 0, height: 0, width: 800, columns: 4, gap: 16 });
  const searchInputRef = useRef<HTMLInputElement>(null);
  const catalogGridRef = useRef<HTMLDivElement>(null);
  const catalogSentinelRef = useRef<HTMLDivElement>(null);
  const catalogLoadingRef = useRef(false);
  const filterKey = JSON.stringify([titleQuery, selectedGenres, selectedDemographics]);
  const sourceMangas = infiniteCatalog ? catalogMangas : mangas;
  const genres = useMemo(
    () => infiniteCatalog ? catalogGenres : [...new Set(mangas.flatMap((manga) => manga.genders ?? []).filter(Boolean))]
      .sort((a, b) => a.localeCompare(b, "pt-BR")),
    [catalogGenres, infiniteCatalog, mangas],
  );
  const demographics = useMemo(
    () => infiniteCatalog ? catalogDemographics : [...new Set(mangas.flatMap((manga) => manga.demographics ?? []).filter(Boolean))]
      .sort((a, b) => a.localeCompare(b, "pt-BR")),
    [catalogDemographics, infiniteCatalog, mangas],
  );
  const filteredMangas = useMemo(() => {
    const normalizedQuery = normalizeSearchText(titleQuery);
    return sourceMangas.filter((manga) => {
      const matchesText = !normalizedQuery
        || normalizeSearchText(manga.title).includes(normalizedQuery)
        || normalizeSearchText(manga.mangaka).includes(normalizedQuery);
      const matchesGenres = !selectedGenres.length
        || (manga.genders ?? []).some((genre) => selectedGenres.includes(genre));
      const matchesDemographics = !selectedDemographics.length
        || (manga.demographics ?? []).some((demographic) => selectedDemographics.includes(demographic));
      return matchesText && matchesGenres && matchesDemographics;
    });
  }, [selectedDemographics, selectedGenres, sourceMangas, titleQuery]);
  const filteredGroups = useMemo(() => {
    const normalizedQuery = normalizeSearchText(titleQuery);
    if (!normalizedQuery) return [];
    return groups.filter((group) => normalizeSearchText(group.name).includes(normalizedQuery));
  }, [groups, titleQuery]);

  useEffect(() => {
    const measure = () => {
      const grid = catalogGridRef.current;
      const columns = grid
        ? Math.max(1, getComputedStyle(grid).gridTemplateColumns.trim().split(/\s+/).length)
        : 4;
      const gap = grid ? Number.parseFloat(getComputedStyle(grid).rowGap) || 0 : 16;
      const next = { scrollY: window.scrollY, height: window.innerHeight, width: grid?.clientWidth ?? window.innerWidth, columns, gap };
      setViewport((current) => current.scrollY === next.scrollY && current.height === next.height && current.width === next.width && current.columns === next.columns && current.gap === next.gap ? current : next);
    };
    measure();
    let frame = 0;
    const scheduleMeasure = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => { frame = 0; measure(); });
    };
    window.addEventListener("scroll", scheduleMeasure, { passive: true });
    window.addEventListener("resize", scheduleMeasure);
    const grid = catalogGridRef.current;
    const resizeObserver = grid && typeof ResizeObserver !== "undefined" ? new ResizeObserver(scheduleMeasure) : null;
    if (grid) resizeObserver?.observe(grid);
    return () => {
      window.removeEventListener("scroll", scheduleMeasure);
      window.removeEventListener("resize", scheduleMeasure);
      resizeObserver?.disconnect();
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [filteredMangas.length, filterKey, infiniteCatalog, loadedFilterKey]);

  useEffect(() => {
    if (!infiniteCatalog || loadedFilterKey === filterKey || authLoading) return;
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      setCatalogLoading(true);
      setCatalogError("");
      setCatalogHasMore(false);
      try {
        const page = await getMangaCatalogPage(CATALOG_PAGE_SIZE, undefined, {
          search: titleQuery,
          genders: selectedGenres,
          demographics: selectedDemographics,
        }, authToken);
        if (cancelled) return;
        setCatalogMangas(page);
        setCatalogHasMore(page.length === CATALOG_PAGE_SIZE);
        setLoadedFilterKey(filterKey);
        const gridTop = catalogGridRef.current?.getBoundingClientRect().top ?? 0;
        window.scrollTo({ top: Math.max(0, window.scrollY + gridTop - 24), behavior: "auto" });
      } catch (error) {
        if (!cancelled) setCatalogError(error instanceof Error ? error.message : "Não foi possível pesquisar o catálogo.");
      } finally {
        if (!cancelled) setCatalogLoading(false);
      }
    }, 250);
    return () => { cancelled = true; window.clearTimeout(timer); };
  }, [authLoading, authToken, filterKey, infiniteCatalog, loadedFilterKey, catalogRetry, selectedDemographics, selectedGenres, titleQuery]);

  const loadNextCatalogPage = useCallback(async () => {
    if (!infiniteCatalog || authLoading || loadedFilterKey !== filterKey || !catalogHasMore || catalogLoadingRef.current || catalogMangas.length === 0) return;
    catalogLoadingRef.current = true;
    setCatalogLoading(true);
    setCatalogError("");
    try {
      const after = catalogMangas[catalogMangas.length - 1];
      const page = await getMangaCatalogPage(CATALOG_PAGE_SIZE, after, {
        search: titleQuery,
        genders: selectedGenres,
        demographics: selectedDemographics,
      }, authToken);
      setCatalogMangas((current) => {
        const ids = new Set(current.map((manga) => manga.id));
        return [...current, ...page.filter((manga) => !ids.has(manga.id))];
      });
      setCatalogHasMore(page.length === CATALOG_PAGE_SIZE);
    } catch (error) {
      setCatalogError(error instanceof Error ? error.message : "Não foi possível carregar mais obras.");
    } finally {
      catalogLoadingRef.current = false;
      setCatalogLoading(false);
    }
  }, [authLoading, authToken, catalogHasMore, catalogMangas, filterKey, infiniteCatalog, loadedFilterKey, selectedDemographics, selectedGenres, titleQuery]);

  useEffect(() => {
    const sentinel = catalogSentinelRef.current;
    if (!sentinel || !infiniteCatalog || !catalogHasMore || authLoading || catalogError || loadedFilterKey !== filterKey || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) void loadNextCatalogPage();
    }, { rootMargin: "900px 0px" });
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [authLoading, catalogError, catalogHasMore, filterKey, infiniteCatalog, loadedFilterKey, loadNextCatalogPage]);

  function toggleSelection(value: string, selected: string[], update: (values: string[]) => void) {
    update(selected.includes(value)
      ? selected.filter((item) => item !== value)
      : [...selected, value]);
  }

  function clearFilters() {
    setTitleQuery("");
    setSelectedGenres([]);
    setSelectedDemographics([]);
    if (filterable && typeof window !== "undefined") {
      window.history.replaceState(null, "", window.location.pathname);
    }
  }

  const hasActiveFilters = Boolean(titleQuery || selectedGenres.length || selectedDemographics.length);
  const catalogIsStale = infiniteCatalog && loadedFilterKey !== filterKey;
  const renderMangas = catalogIsStale ? [] : filteredMangas;
  const gridColumns = infiniteCatalog ? viewport.columns : Math.max(1, viewport.columns);
  const cardWidth = Math.max(160, (viewport.width - viewport.gap * (gridColumns - 1)) / gridColumns);
  const rowHeight = cardWidth * 1.5 + MANGA_CARD_INFO_HEIGHT;
  const rowStride = rowHeight + viewport.gap;
  const totalRows = Math.ceil(renderMangas.length / gridColumns);
  const gridTop = catalogGridRef.current && typeof window !== "undefined"
    ? catalogGridRef.current.getBoundingClientRect().top + window.scrollY
    : 0;
  const rowsAboveViewport = Math.max(0, Math.floor((viewport.scrollY - gridTop) / rowStride));
  const visibleRowCount = infiniteCatalog
    ? viewport.height > 0 ? Math.ceil(viewport.height / rowStride) + VIRTUAL_OVERSCAN_ROWS * 2 + 1 : VIRTUAL_OVERSCAN_ROWS * 2 + 1
    : totalRows;
  const firstRow = infiniteCatalog
    ? Math.min(Math.max(0, totalRows - visibleRowCount), Math.max(0, rowsAboveViewport - VIRTUAL_OVERSCAN_ROWS))
    : 0;
  const endRow = infiniteCatalog ? Math.min(totalRows, firstRow + visibleRowCount) : totalRows;
  const visibleStart = firstRow * gridColumns;
  const visibleEnd = Math.min(renderMangas.length, endRow * gridColumns);
  const topSpace = infiniteCatalog && firstRow > 0 ? firstRow * rowStride - viewport.gap : 0;
  const rowsBelow = totalRows - endRow;
  const bottomSpace = infiniteCatalog && rowsBelow > 0 ? rowsBelow * rowStride - viewport.gap : 0;
  const visibleMangas = infiniteCatalog ? renderMangas.slice(visibleStart, visibleEnd) : renderMangas;

  useEffect(() => {
    if (!filterable) return;

    function focusSearch(event: KeyboardEvent) {
      const target = event.target;
      const isTyping = target instanceof HTMLElement
        && (target.isContentEditable || target.matches("input, textarea, select"));
      if (event.key === "/" && !event.altKey && !event.ctrlKey && !event.metaKey && !isTyping) {
        event.preventDefault();
        searchInputRef.current?.focus();
      }
    }

    window.addEventListener("keydown", focusSearch);
    return () => window.removeEventListener("keydown", focusSearch);
  }, [filterable]);

  return (
    <section>
      {showSectionHeader && <h2 className={styles.sectionTitleWrapper}>
        <HiOutlineBookOpen className={styles.sectionIcon} size={25} />
        <span className={styles.sectionTitle}>{pageTitle}</span>
      </h2>}
      {filterable && (
        <div className={styles.catalogFilters}>
          <label className={styles.filterField}>
            <div className={styles.searchInputWrap}>
              <FiSearch className={styles.searchIcon} aria-hidden="true" />
              <input
                ref={searchInputRef}
                type="search"
                value={titleQuery}
                onChange={(event) => setTitleQuery(event.target.value)}
                aria-label="Buscar por nome"
                placeholder="Buscar por nome da obra ou mangaka"
                aria-keyshortcuts="/"
              />
              <kbd className={styles.searchShortcut} aria-hidden="true">/</kbd>
            </div>
          </label>
          <div className={styles.filterGroups}>
            <fieldset className={styles.filterGroup}>
              <legend>Demografia{selectedDemographics.length ? ` · ${selectedDemographics.length} selecionada${selectedDemographics.length === 1 ? "" : "s"}` : ""}</legend>
              <div className={styles.filterOptions}>
                {demographics.length === 0 ? (
                  <span className={styles.filterEmpty}>Dados de demografia ainda indisponíveis.</span>
                ) : demographics.map((demographic) => {
                  const checked = selectedDemographics.includes(demographic);
                  return (
                    <label className={`${styles.filterTag} ${checked ? styles.filterTagSelected : ""}`} key={demographic}>
                      <input type="checkbox" checked={checked} onChange={() => toggleSelection(demographic, selectedDemographics, setSelectedDemographics)} />
                      <span>{demographic}</span>
                    </label>
                  );
                })}
              </div>
            </fieldset>
            <fieldset className={styles.filterGroup}>
              <legend>Gêneros{selectedGenres.length ? ` · ${selectedGenres.length} selecionado${selectedGenres.length === 1 ? "" : "s"}` : ""}</legend>
              <div className={styles.filterOptions}>
                {genres.map((genre) => {
                  const checked = selectedGenres.includes(genre);
                  return (
                    <label className={`${styles.filterTag} ${checked ? styles.filterTagSelected : ""}`} key={genre}>
                      <input type="checkbox" checked={checked} onChange={() => toggleSelection(genre, selectedGenres, setSelectedGenres)} />
                      <span>{genre}</span>
                    </label>
                  );
                })}
              </div>
            </fieldset>
          </div>
          {hasActiveFilters && (
            <button className={styles.clearFilters} type="button" onClick={clearFilters}>
              Limpar filtros
            </button>
          )}
        </div>
      )}
      {filteredGroups.length > 0 && (
        <section className={styles.groupResults}>
          <h3 className={styles.groupResultsTitle}><ImMakeGroup aria-hidden="true" />Grupos encontrados</h3>
          <div className={styles.groupResultsGrid}>
            {filteredGroups.map((group) => (
              <Link className={styles.groupResultCard} href={groupPath(group)} key={group.id}>
                <MediaImage className={styles.groupResultImage} source={group.groupImage} fallback="/placeholders/group-placeholder.svg" alt={`Imagem do grupo ${group.name}`} />
                <span className={styles.groupResultInfo}>
                  <strong>{group.name} <span title={group.country}>{group.countryFlag}</span></strong>
                  <span>{group.description}</span>
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}
      {renderMangas.length > 0 ? (
        <div className={styles.mangasGrid} ref={infiniteCatalog ? catalogGridRef : undefined}>
          {topSpace > 0 && <div className={styles.virtualSpacer} style={{ height: topSpace }} aria-hidden="true" />}
          {visibleMangas.map((manga) => {
            const translation = translations.find((item) => item.mangaID === manga.id);
            return (
              <article className={styles.mangaCard} key={manga.id}>
                <figure aria-hidden="true">
                  <div className={styles.mangaWraper}>
                    <MediaImage className={styles.mangaCover} source={manga.mangaCover} alt={`Capa de ${manga.title}`} />
                  </div>
                  <figcaption className={styles.mangaInfo}>
                    <div className={styles.mangaInfoLine}><GiEvilBook size={16} /><span>{manga.title}{showAdultMarker && manga.isAdult ? " · +18" : ""}</span></div>
                    <hr className={styles.hrFaded} />
                    <div className={styles.mangaInfoLine}><RiQuillPenLine size={16} /><span>{splitMangakaNames(manga.mangaka).map(formatMangakaName).join(" · ")}</span></div>
                    {translation && (
                      <>
                        <hr className={styles.hrFaded} />
                        <div className={styles.mangaInfoLine}>
                          <TbProgressCheck size={16} />
                          <span>{translation.translationStatus === "COMPLETED" ? "Concluído" : translation.translationStatus === "PAUSED" ? "Pausado" : "Em andamento"}</span>
                        </div>
                      </>
                    )}
                  </figcaption>
                </figure>
                <Link href={mangaPath(manga)} className={styles.cardLink} aria-label={`Abrir ${manga.title}`} />
                {onRemove && <button className={styles.removeFromLibrary} type="button" aria-label={`Remover ${manga.title} da biblioteca`} title="Remover da biblioteca" onClick={() => onRemove(manga.id)} />}
              </article>
            );
          })}
          {bottomSpace > 0 && <div className={styles.virtualSpacer} style={{ height: bottomSpace }} aria-hidden="true" />}
        </div>
      ) : catalogStale || (infiniteCatalog && catalogLoading) ? (
        <p className={styles.catalogLoading} role="status">Buscando obras…</p>
      ) : filteredGroups.length === 0 && (
        <div className={styles.emptyState} role="status">
          <span className={styles.emptyIcon} aria-hidden="true">
            {filterable ? <MdOutlineSearchOff /> : <GiOpenBook />}
          </span>
          <div className={styles.emptyCopy}>
            <h3>{!filterable
              ? pageTitle === "Mangas traduzidos" ? "Esta scan ainda não tem mangás cadastrados" : "Nenhuma obra disponível ainda"
              : sourceMangas.length === 0 && !titleQuery
                ? "Nenhuma obra cadastrada"
                : "Nenhum resultado encontrado"}</h3>
            <p>{!filterable
              ? pageTitle === "Mangas traduzidos"
                ? "Quando uma obra for vinculada a esta scan, ela aparecerá aqui."
                : "As obras com capítulos publicados aparecerão aqui."
              : sourceMangas.length === 0 && !titleQuery
                ? "As obras cadastradas aparecerão aqui."
                : "Tente ajustar os filtros ou a busca para encontrar uma obra ou grupo."}</p>
          </div>
        </div>
      )}
      {infiniteCatalog && (catalogHasMore || catalogLoading || catalogError) && <div ref={catalogSentinelRef} className={styles.catalogFeedStatus} aria-live="polite">
        {catalogError
          ? <><span>{catalogError}</span><button type="button" onClick={() => catalogStale ? setCatalogRetry((value) => value + 1) : void loadNextCatalogPage()}>Tentar novamente</button></>
          : catalogLoading ? <span>Carregando mais obras…</span> : null}
      </div>}
    </section>
  );
}

export { MangaCard };
