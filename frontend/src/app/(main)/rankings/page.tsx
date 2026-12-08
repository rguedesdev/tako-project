import { Fragment } from "react";
import Link from "next/link";
import { MdOutlinePeopleAlt } from "react-icons/md";
import { PiRanking } from "react-icons/pi";
import { HiOutlineBookOpen } from "react-icons/hi2";

import { MediaImage } from "@/components/MediaImage/page";
import { TopReaders } from "@/components/TopReaders/page";
import { getRankings, mangaPath } from "@/lib/catalog";
import styles from "./rankings.module.css";

async function RankingsPage() {
  const rankings = await getRankings().catch((error) => {
    console.error("Falha ao carregar rankings:", error);
    return null;
  });

  return (
    <main className={styles.page}>
      <header className={styles.hero}>
        <span className={styles.heroIcon}><PiRanking aria-hidden="true" /></span>
        <div>
          <span className={styles.eyebrow}>DESTAQUES DA COMUNIDADE</span>
          <h1>Rankings</h1>
          <p>Descubra as obras mais lidas e os leitores mais ativos do Tako.</p>
        </div>
      </header>

      {!rankings ? (
        <p className={styles.error} role="alert">Não foi possível carregar os rankings agora.</p>
      ) : (
        <div className={styles.columns}>
          {([
            { id: "weekly-manga-ranking", title: "Mais lidos da semana", subtitle: "Últimos 7 dias", mangas: rankings.weeklyMostReadMangas },
            { id: "fortnightly-manga-ranking", title: "Mais lidos da quinzena", subtitle: "Últimos 15 dias", mangas: rankings.fortnightlyMostReadMangas },
            { id: "monthly-manga-ranking", title: "Mais lidos do mês", subtitle: "Mês atual", mangas: rankings.monthlyMostReadMangas },
            { id: "yearly-manga-ranking", title: "Mais lidos do ano", subtitle: "Ano atual", mangas: rankings.yearlyMostReadMangas },
            { id: "all-time-manga-ranking", title: "Mais lidos de todos os tempos", subtitle: "Desde o início", mangas: rankings.allTimeMostReadMangas },
          ] as const).map(({ id, title, subtitle, mangas }) => (
            <section className={styles.panel} aria-labelledby={id} key={id}>
              <div className={styles.panelHeading}>
                <span className={styles.panelIcon}><HiOutlineBookOpen aria-hidden="true" /></span>
                <div><h2 id={id}>{title}</h2><p>{subtitle}</p></div>
              </div>
              {mangas.length ? (
                <>
                  <ol className={styles.list}>
                    {mangas.slice(0, 10).map(({ manga, reads }, index) => (
                      <Fragment key={manga.id}>
                        <li className={styles.entry}>
                          <span className={`${styles.position} ${index < 3 ? styles.topPosition : ""}`}>{index + 1}</span>
                          <Link className={styles.mangaLink} href={mangaPath(manga)}>
                            <MediaImage className={styles.mangaCover} source={manga.mangaCover} alt={`Capa de ${manga.title}`} fallback="/placeholders/image-placeholder.svg" />
                            <span className={styles.entryName}>{manga.title}</span>
                          </Link>
                          <span className={styles.metric}>{reads.toLocaleString("pt-BR")}<small>{reads === 1 ? "leitura" : "leituras"}</small></span>
                        </li>
                        {index < Math.min(mangas.length, 10) - 1 && <hr className={styles.hrFaded} />}
                      </Fragment>
                    ))}
                  </ol>
                  {mangas.length > 10 && (
                    <details className={styles.more}>
                      <summary>Ver todos</summary>
                      <ol className={styles.list} start={11}>
                        {mangas.slice(10).map(({ manga, reads }, index) => (
                          <Fragment key={manga.id}>
                            <li className={styles.entry}>
                              <span className={styles.position}>{index + 11}</span>
                              <Link className={styles.mangaLink} href={mangaPath(manga)}>
                                <MediaImage className={styles.mangaCover} source={manga.mangaCover} alt={`Capa de ${manga.title}`} fallback="/placeholders/image-placeholder.svg" />
                                <span className={styles.entryName}>{manga.title}</span>
                              </Link>
                              <span className={styles.metric}>{reads.toLocaleString("pt-BR")}<small>{reads === 1 ? "leitura" : "leituras"}</small></span>
                            </li>
                            {index < mangas.length - 11 && <hr className={styles.hrFaded} />}
                          </Fragment>
                        ))}
                      </ol>
                    </details>
                  )}
                </>
              ) : <p className={styles.empty}>As obras aparecerão aqui conforme forem lidas.</p>}
            </section>
          ))}

          <section className={styles.panel} aria-labelledby="reader-ranking">
            <div className={styles.panelHeading}>
              <span className={styles.panelIcon}><MdOutlinePeopleAlt aria-hidden="true" /></span>
              <div><h2 id="reader-ranking">Maiores leitores</h2><p>Capítulos lidos no total</p></div>
            </div>
            {rankings.topReaders.length ? <TopReaders readers={rankings.topReaders} /> : (
              <p className={styles.empty}>Os leitores aparecerão aqui conforme forem lendo capítulos.</p>
            )}
          </section>
        </div>
      )}
    </main>
  );
}

export default RankingsPage;
