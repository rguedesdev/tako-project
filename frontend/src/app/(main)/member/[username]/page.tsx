"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { BiChat, BiHash, BiLike } from "react-icons/bi";
import { FiUserCheck, FiUserPlus, FiUsers } from "react-icons/fi";
import { FaFacebook, FaInstagram, FaTiktok, FaXTwitter, FaYoutube } from "react-icons/fa6";
import { HiOutlineBookOpen } from "react-icons/hi2";
import { HiOutlineMail } from "react-icons/hi";
import { IoIosGlobe } from "react-icons/io";
import { RiBlueskyLine, RiDiscordLine, RiTelegram2Line } from "react-icons/ri";

import { useUser } from "@/context/UserContext";
import { graphqlRequest } from "@/lib/graphql";
import { SHOP_ITEMS } from "@/lib/otamart";
import { useShopInventory } from "@/hooks/useShopInventory";
import { AvatarFrame, hasAvatarFrameOverlay } from "@/components/AvatarFrame/page";
import { MediaImage } from "@/components/MediaImage/page";
import { ShopTextContent } from "@/components/ShopTextContent/page";
import styles from "./member.module.css";

type PublicProfile = {
  id: string;
  name: string;
  username: string;
  profilePicture?: string | null;
  accountType: "MEMBER" | "HADES";
  subscription: { plan: "FREE" | "PREMIUM" | "VIP" };
  profileStats: { mangasRead: number; chaptersRead: number; comments: number; likes: number; followers: number };
  followedByMe: boolean;
  recentReadMangas: { id: string; title: string; mangaCover?: string | null; lastReadAt: string }[];
  socialMedias?: Record<string, string | null>;
  trackers?: Record<string, string | null>;
};

const SOCIAL_LABELS: Record<string, string> = {
  site: "Site", discord: "Discord", telegram: "Telegram", x: "X / Twitter",
  instagram: "Instagram", facebook: "Facebook", youtube: "YouTube", tiktok: "TikTok", bluesky: "Bluesky",
};
const TRACKER_LABELS: Record<string, string> = {
  myanimelist: "MyAnimeList", anilist: "AniList", animeplanet: "Anime-Planet", anidb: "AniDB",
};
const TRACKER_DOMAINS: Record<string, string[]> = {
  myanimelist: ["myanimelist.net"], anilist: ["anilist.co"],
  animeplanet: ["anime-planet.com"], anidb: ["anidb.net"],
};
const DEMO_SOCIAL_LINKS: [string, string][] = [
  ["site", "https://example.com/reader"],
  ["instagram", "https://instagram.com/reader"],
  ["discord", "https://discord.com"],
];
const DEMO_TRACKER_LINKS: [string, string][] = [
  ["myanimelist", "https://myanimelist.net"],
  ["anilist", "https://anilist.co"],
  ["animeplanet", "https://www.anime-planet.com"],
  ["anidb", "https://anidb.net"],
];
function SocialIcon({ name }: { name: string }) {
  if (name === "discord") return <RiDiscordLine />;
  if (name === "telegram") return <RiTelegram2Line />;
  if (name === "x") return <FaXTwitter />;
  if (name === "instagram") return <FaInstagram />;
  if (name === "facebook") return <FaFacebook />;
  if (name === "youtube") return <FaYoutube />;
  if (name === "tiktok") return <FaTiktok />;
  if (name === "bluesky") return <RiBlueskyLine />;
  if (name === "email") return <HiOutlineMail />;
  return <IoIosGlobe />;
}

function safeProfileUrl(value?: string | null) {
  if (!value) return false;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password;
  } catch {
    return false;
  }
}

export default function MemberPage() {
  const { username } = useParams<{ username: string }>();
  const { authToken, authenticatedUser } = useUser();
  const [profile, setProfile] = useState<PublicProfile | null>(null);
  const loadedUsername = useRef<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [followed, setFollowed] = useState(false);
  const [followers, setFollowers] = useState(0);
  const [followLoading, setFollowLoading] = useState(false);
  const [followError, setFollowError] = useState("");
  const [visibleRecentCount, setVisibleRecentCount] = useState(50);
  const [loadingMore, setLoadingMore] = useState(false);
  const [recentError, setRecentError] = useState("");
  const { inventory } = useShopInventory(profile?.id ?? authenticatedUser?.id ?? username, username);
  const equippedFrame = SHOP_ITEMS.find((item) => item.id === inventory.equipped.frame);
  const equippedFont = SHOP_ITEMS.find((item) => item.id === inventory.equipped.fontStyle);
  const equippedFontColor = SHOP_ITEMS.find((item) => item.id === inventory.equipped.fontColor);
  const equippedAnimation = SHOP_ITEMS.find((item) => item.id === inventory.equipped.animation);
  const nameColorStyle = equippedFontColor ? {
    ...(equippedFontColor.gradient ? { "--shop-text-gradient": equippedFontColor.gradient } : {}),
    ...(equippedFontColor.color ? { color: equippedFontColor.color, WebkitTextFillColor: equippedFontColor.color } : {}),
    ...(equippedFontColor.glow ? { textShadow: equippedFontColor.glow } : {}),
  } as CSSProperties : undefined;

  useEffect(() => {
    let active = true;
    const profileAlreadyLoaded = loadedUsername.current === username;
    if (!profileAlreadyLoaded) {
      setLoading(true);
      setError("");
    }
    graphqlRequest<{ user: PublicProfile | null }>(
      `query PublicReader($username: String!) {
        user(username: $username) {
          id name username profilePicture accountType subscription { plan }
          profileStats { mangasRead chaptersRead comments likes followers }
          followedByMe
          recentReadMangas(limit: 6) { id title mangaCover lastReadAt }
          socialMedias { site discord telegram x instagram facebook youtube tiktok bluesky }
          trackers { myanimelist anilist animeplanet anidb }
        }
      }`,
      { username },
      authToken,
    ).then(({ user }) => {
      if (!active) return;
      loadedUsername.current = username;
      setProfile(user);
      setVisibleRecentCount(50);
      if (user) {
        setFollowed(user.followedByMe);
        setFollowers(user.profileStats.followers);
      }
    }).catch((requestError: Error) => {
      if (active && !profileAlreadyLoaded) setError(requestError.message || "Não foi possível carregar este perfil.");
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, [username, authToken]);

  const refreshRecentMangas = useCallback(async () => {
    try {
      const { user } = await graphqlRequest<{ user: Pick<PublicProfile, "recentReadMangas" | "profileStats"> | null }>(
        `query RefreshRecentMangas($username: String!) { user(username: $username) { profileStats { mangasRead chaptersRead comments likes followers } recentReadMangas(limit: 6) { id title mangaCover lastReadAt } } }`,
        { username },
        authToken,
      );
      if (user) setProfile((current) => current ? { ...current, profileStats: user.profileStats, recentReadMangas: user.recentReadMangas } : current);
    } catch {
      // Keep the last loaded list if the profile refresh fails.
    }
  }, [authToken, username]);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | null = null;
    const scheduleRefresh = () => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => void refreshRecentMangas(), 500);
    };
    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") scheduleRefresh();
    };
    window.addEventListener("focus", scheduleRefresh);
    window.addEventListener("pageshow", scheduleRefresh);
    window.addEventListener("popstate", scheduleRefresh);
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      if (timer) clearTimeout(timer);
      window.removeEventListener("focus", scheduleRefresh);
      window.removeEventListener("pageshow", scheduleRefresh);
      window.removeEventListener("popstate", scheduleRefresh);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [refreshRecentMangas]);

  async function toggleFollow() {
    if (!authToken || !profile || followLoading) return;
    setFollowLoading(true);
    setFollowError("");
    try {
      const result = await graphqlRequest<{ toggleUserFollow: { followed: boolean; followers: number } }>(
        `mutation ToggleUserFollow($userID: ID!) { toggleUserFollow(userID: $userID) { followed followers } }`,
        { userID: profile.id },
        authToken,
      );
      setFollowed(result.toggleUserFollow.followed);
      setFollowers(result.toggleUserFollow.followers);
    } catch (requestError) {
      setFollowError(requestError instanceof Error ? requestError.message : "Não foi possível atualizar o follow.");
    } finally {
      setFollowLoading(false);
    }
  }

  async function loadMoreRecentMangas() {
    if (!profile || loadingMore) return;
    setLoadingMore(true);
    setRecentError("");
    try {
      const { user } = await graphqlRequest<{ user: Pick<PublicProfile, "recentReadMangas"> | null }>(
        `query MoreRecentMangas($username: String!, $limit: Int!) { user(username: $username) { recentReadMangas(limit: $limit) { id title mangaCover lastReadAt } } }`,
        { username, limit: Math.min(100, profile.recentReadMangas.length + 6) },
        authToken,
      );
      if (user) setProfile((current) => current ? { ...current, recentReadMangas: user.recentReadMangas } : current);
    } catch (requestError) {
      setRecentError(requestError instanceof Error ? requestError.message : "Não foi possível carregar mais mangas.");
    } finally {
      setLoadingMore(false);
    }
  }

  if (loading) return <main className={styles.page}><p>Carregando perfil…</p></main>;
  if (error || !profile) {
    return <main className={styles.page}>
      <section className={styles.card}>
        <div className={styles.publicInfo}>
          <h1>{error ? "Não foi possível abrir o perfil" : "Perfil não encontrado"}</h1>
          {error && <p>{error}</p>}
          <Link href="/" className={styles.backLink}>Voltar ao início</Link>
        </div>
      </section>
    </main>;
  }

  const plan = profile.subscription.plan === "FREE" ? "Leitor" : profile.subscription.plan;
  const recentReadMangas = profile.recentReadMangas;
  const visibleRecentMangas = recentReadMangas.slice(0, visibleRecentCount);
  const hasMoreRecentMangas = recentReadMangas.length < Math.min(profile.profileStats.mangasRead, 100);
  const actualSocialLinks = Object.entries(profile.socialMedias ?? {}).filter(([, url]) => safeProfileUrl(url)) as [string, string][];
  const actualTrackerLinks = Object.entries(profile.trackers ?? {}).filter(([name, url]) => {
    if (!safeProfileUrl(url)) return false;
    try {
      const host = new URL(url!).hostname;
      return TRACKER_DOMAINS[name]?.some((domain) => host === domain || host.endsWith(`.${domain}`)) === true;
    } catch {
      return false;
    }
  });
  const socialLinks = actualSocialLinks.length ? actualSocialLinks : DEMO_SOCIAL_LINKS;
  const trackerLinks = actualTrackerLinks.length ? actualTrackerLinks : DEMO_TRACKER_LINKS;

  return (
    <main className={styles.page}>
      <section className={styles.card} aria-labelledby="reader-name">
        <header className={styles.header}>
          {/* User supplied profile images are runtime URLs; keep them unoptimized like the edit page. */}
          <div className={styles.avatarFrame} data-frame={hasAvatarFrameOverlay(equippedFrame?.className) ? undefined : equippedFrame?.className}>
            <AvatarFrame frame={equippedFrame?.className}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className={styles.avatarPhoto} src={profile.profilePicture || "/placeholders/image-placeholder.svg"} alt={`Foto de ${profile.name}`} />
            </AvatarFrame>
          </div>
          <div className={styles.identity}>
            <div className={styles.nameLine}>
              <h1
                id="reader-name"
                data-font={equippedFont?.className}
                data-animation={equippedAnimation?.className}
                data-font-color={equippedFontColor?.gradient ? equippedFontColor.id : undefined}
                data-text={profile.name}
                aria-label={profile.name}
                style={nameColorStyle}
              >
                <ShopTextContent text={profile.name} animation={equippedAnimation?.className} />
              </h1>
              <svg className={styles.nameIcon} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <defs>
                  <linearGradient id="readerNameGradient" x1="0%" y1="0%" x2="200%" y2="0%">
                    <stop offset="0%" stopColor="#60a5fa" />
                    <stop offset="100%" stopColor="#ffc371" />
                    <animate attributeName="x1" values="0%;-100%;0%" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1" calcMode="spline" dur="4s" repeatCount="indefinite" />
                    <animate attributeName="x2" values="200%;100%;200%" keyTimes="0;0.5;1" keySplines="0.42 0 0.58 1;0.42 0 0.58 1" calcMode="spline" dur="4s" repeatCount="indefinite" />
                  </linearGradient>
                </defs>
                <path fill="url(#readerNameGradient)" d="M14 16c0 1.1046-.8954 2-2 2s-2-.8954-2-2  .8954-2 2-2 2 .8954 2 2Z" />
                <path fill="url(#readerNameGradient)" fillRule="evenodd" clipRule="evenodd" d="M22 12c0 5.5228-4.4772 10-10 10S2 17.5228 2 12 6.4772 2 12 2s10 4.4772 10 10ZM12 12c-2.2091 0-4-1.7909-4-4s1.7909-4 4-4C7.5817 4 4 7.5817 4 12s3.5817 8 8 8c2.2091 0 4-1.7909 4-4s-1.7909-4-4-4Zm2-4c0 1.1046-.8954 2-2 2s-2-.8954-2-2 .8954-2 2-2 2 .8954 2 2Z" />
              </svg>
              <span className={styles.planBadge}>{plan}</span>
            </div>
            <p>@{profile.username}</p>
            <div className={styles.aboutSection}>
              <h2>Bio</h2>
              <p>Leitor da comunidade Tako.</p>
            </div>
            <div className={styles.followRow}>
              {authToken && authenticatedUser?.id !== profile.id && <button type="button" className={`${styles.followButton} ${followed ? styles.following : ""}`} onClick={toggleFollow} disabled={followLoading}>
                {followed ? <FiUserCheck /> : <FiUserPlus />}{followed ? "Seguindo" : "Seguir"}
              </button>}
            </div>
            {followError && <small className={styles.followError}>{followError}</small>}
          </div>
        </header>
        <section className={styles.publicInfo} aria-label="Informações públicas">
          <div className={styles.statsContainer}>
            <h2 className={styles.statsTitle}>Estatísticas</h2>
            <div className={styles.stats}>
              <div className={styles.stat}><span className={styles.statIcon}><FiUsers /></span><span className={styles.statValue}>{followers.toLocaleString("pt-BR")}</span><span className={styles.statLabel}>Seguidores</span></div>
              <div className={styles.stat}><span className={styles.statIcon}><HiOutlineBookOpen /></span><span className={styles.statValue}>{profile.profileStats.mangasRead.toLocaleString("pt-BR")}</span><span className={styles.statLabel}>Mangas lidos</span></div>
              <div className={styles.stat}><span className={styles.statIcon}><BiHash /></span><span className={styles.statValue}>{profile.profileStats.chaptersRead.toLocaleString("pt-BR")}</span><span className={styles.statLabel}>Capítulos lidos</span></div>
              <div className={styles.stat}><span className={styles.statIcon}><BiChat /></span><span className={styles.statValue}>{profile.profileStats.comments.toLocaleString("pt-BR")}</span><span className={styles.statLabel}>Comentários</span></div>
              <div className={styles.stat}><span className={styles.statIcon}><BiLike /></span><span className={styles.statValue}>{profile.profileStats.likes.toLocaleString("pt-BR")}</span><span className={styles.statLabel}>Curtidas</span></div>
            </div>
          </div>
          <div className={styles.mediasContainer}>
            <h2 className={styles.statsTitle}>Links</h2>
            <div className={styles.medias}>
              {socialLinks.map(([name, url]) => <a className={styles.media} href={String(url)} key={name} target="_blank" rel="noopener noreferrer"><SocialIcon name={name} /><span>{SOCIAL_LABELS[name] ?? name}</span></a>)}
            </div>
          </div>
          <div className={styles.trackersContainer}>
            <h2 className={styles.statsTitle}>Trackers</h2>
            <div className={styles.trackers}>
              {trackerLinks.map(([name, url]) => <a className={`${styles.tracker} ${name === "myanimelist" || name === "anilist" || name === "animeplanet" || name === "anidb" ? styles.trackerIconOnly : ""} ${name === "anidb" ? styles.trackerAniDB : ""}`} href={String(url)} key={name} target="_blank" rel="noopener noreferrer" aria-label={TRACKER_LABELS[name] ?? name} title={TRACKER_LABELS[name] ?? name}>{name === "myanimelist" ? <MediaImage className={styles.myAnimeListLogo} source="/icons/myanimelist-mark.png" alt="" /> : name === "anilist" ? <MediaImage className={styles.aniListLogo} source="/icons/anilist-mark.png" alt="" /> : name === "anidb" ? <MediaImage className={styles.aniDbLogo} source="/icons/anidb-mark.png" alt="" /> : name === "animeplanet" ? <MediaImage className={styles.animePlanetLogo} source="/icons/animeplanet-mark.png" alt="" /> : TRACKER_LABELS[name] ?? name}</a>)}
            </div>
          </div>
        </section>
      </section>
      <section className={`${styles.card} ${styles.recentCard}`} aria-labelledby="recent-mangas-title">
        <div className={styles.recentSection}>
          <div className={styles.recentHeading}>
            <h2 id="recent-mangas-title" className={styles.profileLinkTitle}>Últimos mangas lidos</h2>
          </div>
          <div className={styles.recentMangas}>
            {visibleRecentMangas.map((manga, index) => {
              const content = <>
                <MediaImage className={styles.recentCover} source={manga.mangaCover} fallback="/placeholders/image-placeholder.svg" alt={`Capa de ${manga.title}`} />
                <span className={styles.recentMangaInfo}><strong>{manga.title}</strong><small>Lido em {new Date(manga.lastReadAt).toLocaleDateString("pt-BR")}</small></span>
              </>;
              return manga.id
                ? <Link href={`/title/${manga.id}`} className={styles.recentManga} key={manga.id}>{content}</Link>
                : <div className={styles.recentManga} key={`demo-${index}`}>{content}</div>;
            })}
          </div>
          {recentReadMangas.length === 0 && <p className={styles.recentEmpty}>Este leitor ainda não tem mangás lidos.</p>}
          {hasMoreRecentMangas && <button type="button" className={styles.showMoreButton} onClick={loadMoreRecentMangas} disabled={loadingMore}>
            {loadingMore ? "Carregando…" : "Ver mais"}
          </button>}
          {recentError && <p className={styles.recentError}>{recentError}</p>}
        </div>
      </section>
    </main>
  );
}
