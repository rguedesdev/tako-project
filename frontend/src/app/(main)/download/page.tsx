import Link from "next/link";
import { FaApple, FaWindows } from "react-icons/fa6";
import { LiaDownloadSolid } from "react-icons/lia";
import { SiLinux } from "react-icons/si";

import styles from "./download.module.css";

const releasesUrl = "https://github.com/rguedesdev/tako-project/releases";

const platforms = [
  {
    id: "windows",
    name: "Windows",
    icon: FaWindows,
    minimum: "Windows 10 (versão 1803) ou posterior",
    requirements: "WebView2 Runtime. O instalador poderá oferecer a instalação desse componente se necessário.",
    package: "Instalador Windows — será listado aqui quando publicado.",
  },
  {
    id: "macos",
    name: "macOS",
    icon: FaApple,
    minimum: "macOS Catalina 10.15 ou posterior",
    requirements: "A arquitetura compatível (Intel ou Apple Silicon) será indicada nos arquivos da versão.",
    package: "Imagem DMG — será listada aqui quando publicada.",
  },
  {
    id: "linux",
    name: "Linux",
    icon: SiLinux,
    minimum: "Distribuição com WebKitGTK 4.1",
    requirements: "As dependências podem variar conforme a distribuição. Consulte as notas da versão antes de instalar.",
    package: "Pacote Linux — formato e tamanho serão informados na versão publicada.",
  },
];

function DownloadPage() {
  return (
    <main className={styles.page}>
      <section className={styles.hero}>
        <span className={styles.eyebrow}>KRAKEN DESKTOP</span>
        <h1>Crie e gerencie seu grupo</h1>
        <p>Baixe o aplicativo para criar grupos, cadastrar obras, organizar capítulos e publicar com a sua scan.</p>
        <span className={styles.version}>Versão configurada: 0.1.0</span>
      </section>

      <section className={styles.downloads} aria-labelledby="downloads-title">
        <div className={styles.sectionHeading}>
          <div>
            <span className={styles.eyebrow}>ESCOLHA SEU SISTEMA</span>
            <h2 id="downloads-title">Downloads</h2>
          </div>
          <p>Os instaladores serão disponibilizados conforme as versões forem publicadas.</p>
        </div>

        <div className={styles.platformGrid}>
          {platforms.map(({ id, name, icon: Icon, minimum, requirements, package: packageInfo }) => (
            <article className={styles.platformCard} key={id}>
              <div className={styles.platformTitle}>
                <span className={styles.platformIcon}><Icon aria-hidden="true" /></span>
                <h3>{name}</h3>
              </div>
              <dl className={styles.details}>
                <div><dt>Versão mínima</dt><dd>{minimum}</dd></div>
                <div><dt>Requisitos</dt><dd>{requirements}</dd></div>
                <div><dt>Instalador</dt><dd>{packageInfo}</dd></div>
                <div><dt>Espaço em disco</dt><dd>O tamanho será exibido junto ao arquivo para download.</dd></div>
              </dl>
              <Link className={styles.downloadLink} href={releasesUrl} target="_blank" rel="noreferrer">
                <LiaDownloadSolid aria-hidden="true" /> Download para {name}
              </Link>
            </article>
          ))}
        </div>
      </section>

      <p className={styles.note}>Ainda não há instaladores publicados. Quando uma versão for disponibilizada, os arquivos e seus tamanhos aparecerão na página de versões.</p>
    </main>
  );
}

export default DownloadPage;
