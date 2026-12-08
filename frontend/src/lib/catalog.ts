import { graphqlRequest } from "./graphql";

export interface GroupStats {
  followers: number;
  mangas: number;
  chapters: number;
  views: number;
  likes: number;
}

export interface SocialMedias {
  site?: string | null;
  discord?: string | null;
  telegram?: string | null;
  x?: string | null;
  instagram?: string | null;
  facebook?: string | null;
  youtube?: string | null;
  tiktok?: string | null;
  bluesky?: string | null;
  orkut?: string | null;
  email?: string | null;
}

export interface Group {
  id: string;
  groupImage?: string | null;
  name: string;
  description: string;
  country: string;
  countryCode: string;
  countryFlag: string;
  stats: GroupStats;
  followedByMe?: boolean;
  claimableByMe?: boolean;
  claimPendingByMe?: boolean;
  supportButtonVisible?: boolean;
  owner?: GroupOwner | null;
  teamMembers?: GroupTeamMember[];
  socialMedias?: SocialMedias | null;
  mangas?: MangaCardData[];
  translations?: MangaTranslation[];
}

export interface GroupOwner {
  userID: string;
  username: string;
  name: string;
  profilePicture?: string | null;
}

export interface GroupTeamMember {
  id: string;
  userID: string;
  username: string;
  name: string;
  profilePicture?: string | null;
  role: "TRANSLATOR" | "REVIEWER" | "EDITOR" | "UPLOADER" | "REDRAWER" | "CLEANER" | "RAW_PROVIDER";
  addedAt: string;
}

export interface Trackers {
  myanimelist?: string | null;
  anilist?: string | null;
  animeplanet?: string | null;
  anidb?: string | null;
}

export interface MangaCardData {
  id: string;
  mangaCover?: string | null;
  title: string;
  mangaka: string;
  isAdult: boolean;
  genders?: string[];
  demographics?: string[];
}

export interface MangaCatalogFacets {
  genders: string[];
  demographics: string[];
}

export function splitMangakaNames(value: string) {
  const normalized = value.trim();
  if (!normalized) return [];
  if (normalized.includes(";")) return normalized.split(";").map((name) => name.trim()).filter(Boolean);

  // Legacy Jikan records flattened comma-separated author names.
  const parts = normalized.split(",").map((part) => part.trim());
  if (parts.length >= 4 && parts.length % 2 === 0) {
    return Array.from({ length: parts.length / 2 }, (_, index) => `${parts[index * 2]}, ${parts[index * 2 + 1]}`);
  }
  return [normalized];
}

export function formatMangakaName(value: string) {
  return value.replace(/\s*,\s*/g, " ");
}

export function mangaSlug(title: string) {
  return title.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "manga";
}

export function groupSlug(name: string) {
  return mangaSlug(name);
}

export function groupPath(group: Pick<Group, "id" | "name">) {
  return `/scan/${groupSlug(group.name)}`;
}

export function mangaPath(manga: Pick<MangaCardData, "id" | "title">, chapterId?: string) {
  return `/title/${mangaSlug(manga.title)}${chapterId ? `/${chapterId}` : ""}`;
}

export async function getMangaBySlug(slug: string) {
  const mangas = await getMangas();
  const match = mangas.find((manga) => mangaSlug(manga.title) === slug);
  return match ? getManga(match.id) : null;
}

export interface Manga extends MangaCardData {
  inMyLibrary?: boolean;
  description: string;
  genders: string[];
  trackers?: Trackers | null;
  stats: { chapters: number; views: number; likes: number };
  officialPublicationStatus: "ONGOING" | "COMPLETED" | "HIATUS" | "UNKNOWN";
  officialTotalChapters?: number | null;
  externalMetadata?: { malId?: number | null; lastSyncedAt?: string | null; lastSyncError?: string | null } | null;
  translations?: MangaTranslation[];
}

export interface GroupCard extends Pick<Group, "id" | "groupImage" | "name" | "description" | "country" | "countryCode" | "countryFlag"> {
  stats: Pick<GroupStats, "mangas" | "chapters">;
}

export interface MangaTranslation {
  mangaID: string;
  groupID: string;
  group: Pick<Group, "id" | "name" | "groupImage" | "country" | "countryFlag">;
  language: string;
  latestMainChapter?: number | null;
  lastMainChapterPublishedAt?: string | null;
  translationStatus: "ONGOING" | "PAUSED" | "COMPLETED";
  calculatedTranslationStatus: "ONGOING" | "PAUSED" | "COMPLETED";
  translationStatusOverride?: "ONGOING" | "PAUSED" | "COMPLETED" | null;
  overridden: boolean;
}

export interface Chapter {
  id: string;
  manga: string;
  group: string;
  chapterTitle?: string | null;
  chapterNumber: number;
  pages: string[];
  telegramPages: string[];
  views: number;
  createdAt: string;
  mangaInfo: Manga;
  groupInfo: Group;
}

export interface ChapterListItem extends Pick<Chapter, "id" | "manga" | "group" | "chapterTitle" | "chapterNumber"> {
  groupInfo: Pick<Group, "id" | "name" | "country" | "countryFlag">;
}

export interface ChapterDetail extends Pick<Chapter, "id" | "manga" | "group" | "chapterTitle" | "chapterNumber" | "pages" | "telegramPages"> {
  likeCount: number;
  dislikeCount: number;
  myReaction: "LIKE" | "DISLIKE" | null;
  groupInfo: Pick<Group, "id" | "name" | "country" | "countryFlag">;
  mangaInfo: Pick<Manga, "id" | "title">;
}

export interface LatestChapter extends Pick<Chapter, "id" | "manga" | "group" | "chapterTitle" | "chapterNumber" | "createdAt"> {
  firstChapterID?: string | null;
  groupInfo: Pick<Group, "id" | "name">;
  mangaInfo: Pick<Manga, "id" | "title" | "mangaCover" | "description" | "genders">;
}

export interface MangaReadRanking {
  manga: Pick<Manga, "id" | "title" | "mangaCover">;
  reads: number;
}

export interface ReaderRanking {
  user: { id: string; name: string; username: string; profilePicture?: string | null };
  chaptersRead: number;
}

const GROUP_FIELDS = `
  id groupImage name description country countryCode countryFlag
  claimableByMe claimPendingByMe supportButtonVisible
  owner { userID username name profilePicture }
  teamMembers { id userID username name profilePicture role addedAt }
  stats { followers mangas chapters views likes }
  socialMedias { site discord telegram x instagram facebook youtube tiktok bluesky orkut email }
`;

const GROUP_CARD_FIELDS = `
  id groupImage name description country countryCode countryFlag
  stats { mangas chapters }
`;

const MANGA_FIELDS = `
  id mangaCover title description mangaka genders demographics isAdult inMyLibrary
  trackers { myanimelist anilist animeplanet anidb }
`;

const MANGA_CARD_FIELDS = `id mangaCover title mangaka isAdult`;

const MANGA_STATUS_FIELDS = `
  officialPublicationStatus officialTotalChapters
  externalMetadata { malId lastSyncedAt lastSyncError }
  translations {
    mangaID groupID language latestMainChapter lastMainChapterPublishedAt
    translationStatus calculatedTranslationStatus translationStatusOverride overridden
    group { id name groupImage country countryFlag }
  }
`;

export async function getGroups() {
  const data = await graphqlRequest<{ groups: GroupCard[] }>(`query Groups {
    groups { ${GROUP_CARD_FIELDS} }
  }`);
  return data.groups;
}

export async function getGroupCatalogPage(limit = 30, after?: Pick<GroupCard, "id" | "name">) {
  const data = await graphqlRequest<{ groups: GroupCard[] }>(`query GroupCatalogPage($limit: Int!, $afterName: String, $afterID: ID) {
    groups(limit: $limit, afterName: $afterName, afterID: $afterID) { ${GROUP_CARD_FIELDS} }
  }`, {
    limit,
    afterName: after?.name ?? null,
    afterID: after?.id ?? null,
  });
  return data.groups;
}

export async function getGroup(id: string) {
  const data = await graphqlRequest<{ group: Group | null }>(`query Group($id: ID!) {
    group(id: $id) { ${GROUP_FIELDS} followedByMe mangas { ${MANGA_CARD_FIELDS} } translations { mangaID groupID language translationStatus calculatedTranslationStatus translationStatusOverride overridden group { id name country countryFlag } } }
  }`, { id });
  return data.group;
}

export async function getGroupBySlug(slug: string) {
  const groups = await getGroups();
  const match = groups.find((group) => groupSlug(group.name) === slug);
  return match ? getGroup(match.id) : null;
}

export async function getMangas() {
  const data = await graphqlRequest<{ mangas: MangaCardData[] }>(`query Mangas {
    mangas { ${MANGA_CARD_FIELDS} genders demographics }
  }`);
  return data.mangas;
}

export async function getMangaCatalogPage(
  limit = 40,
  after?: Pick<MangaCardData, "id" | "title">,
  filters: { search?: string; genders?: string[]; demographics?: string[] } = {},
  token?: string | null,
) {
  const data = await graphqlRequest<{ mangas: MangaCardData[] }>(`query MangaCatalogPage($limit: Int!, $afterTitle: String, $afterID: ID, $search: String, $genders: [String!], $demographics: [String!]) {
    mangas(limit: $limit, afterTitle: $afterTitle, afterID: $afterID, search: $search, genders: $genders, demographics: $demographics) {
      ${MANGA_CARD_FIELDS} genders demographics
    }
  }`, {
    limit,
    afterTitle: after?.title ?? null,
    afterID: after?.id ?? null,
    search: filters.search?.trim() || null,
    genders: filters.genders?.length ? filters.genders : null,
    demographics: filters.demographics?.length ? filters.demographics : null,
  }, token);
  return data.mangas;
}

export async function getMangaCatalogFacets(token?: string | null) {
  const data = await graphqlRequest<{ mangaCatalogFacets: MangaCatalogFacets }>(`query MangaCatalogFacets {
    mangaCatalogFacets { genders demographics }
  }`, {}, token);
  return data.mangaCatalogFacets;
}

export async function getManga(id: string) {
  const data = await graphqlRequest<{ manga: Manga | null }>(`query Manga($id: ID!) {
    manga(id: $id) { ${MANGA_FIELDS} stats { chapters views likes } ${MANGA_STATUS_FIELDS} }
  }`, { id });
  return data.manga;
}

export async function getChaptersByManga(mangaId: string) {
  const data = await graphqlRequest<{ chaptersByManga: ChapterListItem[] }>(`query Chapters($mangaId: ID!) {
    chaptersByManga(mangaId: $mangaId) {
      id manga group chapterTitle chapterNumber
      groupInfo { id name country countryFlag }
    }
  }`, { mangaId });
  return data.chaptersByManga;
}

export async function reportChapterReadingProgress(chapterID: string, pageIndex: number, token: string) {
  const data = await graphqlRequest<{ reportChapterReadingProgress: { rewarded: boolean; activeSeconds: number; requiredSeconds: number; balance: number | null } }>(
    `mutation ReportChapterReadingProgress($chapterID: ID!, $pageIndex: Int!) {
      reportChapterReadingProgress(chapterID: $chapterID, pageIndex: $pageIndex) { rewarded activeSeconds requiredSeconds balance }
    }`,
    { chapterID, pageIndex },
    token,
  );
  return data.reportChapterReadingProgress;
}

export async function reportChapterReadSession(chapterID: string, pageIndex: number, sessionID: string, token?: string | null) {
  const data = await graphqlRequest<{ reportChapterReadSession: boolean }>(
    `mutation ReportChapterReadSession($chapterID: ID!, $pageIndex: Int!, $sessionID: ID!) {
      reportChapterReadSession(chapterID: $chapterID, pageIndex: $pageIndex, sessionID: $sessionID)
    }`,
    { chapterID, pageIndex, sessionID },
    token,
  );
  return data.reportChapterReadSession;
}

export async function reportChapterPagesToReaderNode(chapterID: string, pageIndexes: number[], token: string) {
  const data = await graphqlRequest<{ reportChapterPagesToReaderNode: number }>(
    `mutation ReportChapterPagesToReaderNode($chapterID: ID!, $pageIndexes: [Int!]!) {
      reportChapterPagesToReaderNode(chapterID: $chapterID, pageIndexes: $pageIndexes)
    }`,
    { chapterID, pageIndexes },
    token,
  );
  return data.reportChapterPagesToReaderNode;
}

export async function getChapter(id: string) {
  const data = await graphqlRequest<{ chapter: ChapterDetail | null }>(`query Chapter($id: ID!) {
    chapter(id: $id) {
      id manga group chapterTitle chapterNumber pages telegramPages likeCount dislikeCount myReaction
      groupInfo { id name country countryFlag }
      mangaInfo { id title }
    }
  }`, { id });
  return data.chapter;
}

export async function getLatestChapters(limit = 40, before?: Pick<LatestChapter, "id" | "createdAt">, token?: string | null) {
  const data = await graphqlRequest<{ latestChapters: LatestChapter[] }>(`query LatestChapters($limit: Int!, $beforeCreatedAt: String, $beforeID: ID) {
    latestChapters(limit: $limit, beforeCreatedAt: $beforeCreatedAt, beforeID: $beforeID) {
      id manga group chapterTitle chapterNumber createdAt firstChapterID
      groupInfo { id name }
      mangaInfo { id title mangaCover description genders }
    }
  }`, { limit, beforeCreatedAt: before?.createdAt ?? null, beforeID: before?.id ?? null }, token);
  return data.latestChapters;
}

export async function getRankings() {
  return graphqlRequest<{ weeklyMostReadMangas: MangaReadRanking[]; fortnightlyMostReadMangas: MangaReadRanking[]; monthlyMostReadMangas: MangaReadRanking[]; yearlyMostReadMangas: MangaReadRanking[]; allTimeMostReadMangas: MangaReadRanking[]; topReaders: ReaderRanking[] }>(`query Rankings {
    weeklyMostReadMangas(limit: 500) { reads manga { id title mangaCover } }
    fortnightlyMostReadMangas: mostReadMangas(period: FORTNIGHT, limit: 500) { reads manga { id title mangaCover } }
    monthlyMostReadMangas: mostReadMangas(period: MONTH, limit: 500) { reads manga { id title mangaCover } }
    yearlyMostReadMangas: mostReadMangas(period: YEAR, limit: 500) { reads manga { id title mangaCover } }
    allTimeMostReadMangas: mostReadMangas(period: ALL_TIME, limit: 500) { reads manga { id title mangaCover } }
    topReaders(period: ALL_TIME, limit: 10) { chaptersRead user { id name username profilePicture } }
  }`);
}

export function mediaUrl(value?: string | null) {
  if (!value) return null;
  if (/^(https?:|data:|blob:|\/)/i.test(value)) return value;
  const cid = value.replace(/^ipfs:\/\//i, "").replace(/^ipfs\//i, "");
  const gateway = (process.env.NEXT_PUBLIC_IPFS_GATEWAY ?? "https://dweb.link/ipfs/")
    .replace(/\/?$/, "/");
  return `${gateway}${cid}`;
}
