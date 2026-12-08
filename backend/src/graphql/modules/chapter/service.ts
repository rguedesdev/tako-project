import { ChapterModel } from "./model";
import { MangaModel } from "../manga/model"; // Ajuste o caminho do model de manga
import { UserModel } from "../user/model";
import { ChapterValidation } from "./validation";
import { graphQLError } from "../../errors";
import { UserChapterReadModel } from "./read-model";
import { Types } from "mongoose";
import { ChapterReadingProgressModel } from "./reading-progress-model";
import { ChapterReadSessionModel } from "./read-session-model";
import { WalletService } from "../wallet/service";

class ChapterService {
  static async reportReadingProgress(chapterID: string, userID: string, pageIndex: number) {
    const chapter = await ChapterModel.findById(chapterID).select("pages chapterNumber chapterTitle").lean();
    if (!chapter) throw graphQLError("Capítulo não encontrado.", "NOT_FOUND");
    const pageCount = chapter.pages?.length ?? 0;
    if (!pageCount || !Number.isInteger(pageIndex) || pageIndex < 0 || pageIndex >= pageCount) {
      throw graphQLError("Página inválida para este capítulo.", "BAD_USER_INPUT");
    }
    const localDate = new Intl.DateTimeFormat("en-CA", {
      timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit", day: "2-digit",
    }).format(new Date());
    const user = new Types.ObjectId(userID);
    const chapterObjectID = new Types.ObjectId(chapterID);
    let progress = await ChapterReadingProgressModel.findOne({ user, chapter: chapterObjectID, dayKey: localDate }).lean();
    if (!progress) {
      try {
        progress = await ChapterReadingProgressModel.create({
          user, chapter: chapterObjectID, dayKey: localDate,
          pageSeconds: Array(pageCount).fill(0), activePage: 0, maxPage: 0,
          activeSeconds: 0, lastActivityAt: new Date(), revision: 0,
          expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        }).then((created) => created.toObject());
      } catch (error: any) {
        if (error?.code !== 11000) throw error;
        progress = await ChapterReadingProgressModel.findOne({ user, chapter: chapterObjectID, dayKey: localDate }).lean();
      }
    }
    if (!progress) throw new Error("Não foi possível iniciar o acompanhamento da leitura.");

    for (let attempt = 0; attempt < 8; attempt += 1) {
      const now = new Date();
      const elapsedMs = now.getTime() - new Date(progress.lastActivityAt).getTime();
      const elapsedSeconds = !progress.rewardedAt && elapsedMs > 0 && elapsedMs <= 45_000 ? Math.min(20, Math.floor(elapsedMs / 1000)) : 0;
      const pageSeconds = [...progress.pageSeconds];
      pageSeconds[progress.activePage] = (pageSeconds[progress.activePage] ?? 0) + elapsedSeconds;
      const activeSeconds = progress.activeSeconds + elapsedSeconds;
      const activePage = pageIndex;
      const maxPage = Math.max(progress.maxPage, pageIndex);

      const result = await ChapterReadingProgressModel.updateOne(
        { _id: progress._id, revision: progress.revision, ...(progress.rewardedAt ? {} : { rewardedAt: null }) },
        { $set: { pageSeconds, activeSeconds, activePage, maxPage, lastActivityAt: now, expiresAt: new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000) }, $inc: { revision: 1 } },
      );
      if (!result.modifiedCount) {
        progress = await ChapterReadingProgressModel.findById(progress._id).lean();
        if (!progress) throw new Error("O acompanhamento da leitura não foi encontrado.");
        continue;
      }

      const requiredSeconds = pageCount * 30;
      const complete = pageIndex === pageCount - 1 && maxPage === pageCount - 1
        && activeSeconds >= requiredSeconds;
      if (!complete) return { rewarded: false, activeSeconds, requiredSeconds, balance: null };

      if (progress.rewardedAt) return { rewarded: false, activeSeconds, requiredSeconds, balance: null };

      const rewardDescription = `Capítulo ${chapter.chapterNumber}${chapter.chapterTitle ? ` — ${chapter.chapterTitle}` : ""}`;
      const reward = await WalletService.rewardChapter(userID, chapterID, localDate, rewardDescription);
      await ChapterReadingProgressModel.updateOne({ _id: progress._id, rewardedAt: null }, { $set: { rewardedAt: now } });
      return { rewarded: reward.granted, activeSeconds, requiredSeconds, balance: reward.balance };
    }
    throw graphQLError("A leitura está sendo atualizada. Aguarde um instante e continue.", "CONFLICT");
  }

  static async getFirstChaptersByManga(mangaIDs: string[], showAdultContent = false) {
    const ids = [...new Set(mangaIDs.filter((id) => Types.ObjectId.isValid(id)))].map((id) => new Types.ObjectId(id));
    if (!ids.length) return [];
    const adultMangaIDs = showAdultContent ? [] : await MangaModel.distinct("_id", { _id: { $in: ids }, isAdult: true });
    const excludedIDs = new Set(adultMangaIDs.map(String));
    const visibleIDs = ids.filter((id) => !excludedIDs.has(String(id)));
    if (!visibleIDs.length) return [];
    const chapters = await ChapterModel.aggregate([
      { $match: { manga: { $in: visibleIDs } } },
      { $sort: { createdAt: 1, _id: 1 } },
      { $group: { _id: "$manga", chapterID: { $first: "$_id" } } },
    ]);
    return chapters.map((chapter) => ({ mangaID: String(chapter._id), chapterID: String(chapter.chapterID) }));
  }

  static async getWeeklyMostReadMangas(limit = 10, showAdultContent = false) {
    const safeLimit = Math.min(Math.max(Math.trunc(limit || 10), 1), 50);
    const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const reads = await ChapterReadSessionModel.aggregate([
      { $match: { completedAt: { $gte: since } } },
      { $lookup: { from: ChapterModel.collection.name, localField: "chapter", foreignField: "_id", as: "chapterInfo" } },
      { $unwind: "$chapterInfo" },
      { $group: { _id: "$chapterInfo.manga", reads: { $sum: 1 } } },
      { $sort: { reads: -1, _id: 1 } },
      { $limit: safeLimit },
    ]);
    if (!reads.length) return [];
    const mangaIDs = reads.map((row: any) => row._id);
    const mangas = await MangaModel.find({
      _id: { $in: mangaIDs },
      ...(showAdultContent ? {} : { isAdult: { $ne: true } }),
    }).select("title mangaCover mangaCoverID").lean();
    const byID = new Map(mangas.map((manga: any) => [String(manga._id), manga]));
    return reads.flatMap((row: any) => {
      const manga = byID.get(String(row._id));
      return manga ? [{ manga, reads: row.reads }] : [];
    });
  }

  static async getMostReadMangas(period: "FORTNIGHT" | "MONTH" | "YEAR" | "ALL_TIME" = "ALL_TIME", limit = 50, showAdultContent = false) {
    const safeLimit = Math.min(Math.max(Math.trunc(limit || 50), 1), 500);
    let since: Date | null = null;
    let until: Date | null = null;
    if (period === "FORTNIGHT") {
      since = new Date(Date.now() - 15 * 24 * 60 * 60 * 1000);
    } else if (period === "MONTH" || period === "YEAR") {
      const parts = new Intl.DateTimeFormat("en-CA", {
        timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit",
      }).formatToParts(new Date());
      const year = Number(parts.find((part) => part.type === "year")?.value);
      const month = Number(parts.find((part) => part.type === "month")?.value);
      const startMonth = period === "MONTH" ? month : 1;
      since = new Date(Date.UTC(year, startMonth - 1, 1) + 3 * 60 * 60 * 1000);
      until = new Date(Date.UTC(year, startMonth - 1 + (period === "MONTH" ? 1 : 12), 1) + 3 * 60 * 60 * 1000);
    }
    const reads = await ChapterReadSessionModel.aggregate([
      { $match: { completedAt: { $ne: null, ...(since ? { $gte: since } : {}), ...(until ? { $lt: until } : {}) } } },
      { $lookup: { from: ChapterModel.collection.name, localField: "chapter", foreignField: "_id", as: "chapterInfo" } },
      { $unwind: "$chapterInfo" },
      { $group: { _id: "$chapterInfo.manga", reads: { $sum: 1 } } },
      { $sort: { reads: -1, _id: 1 } },
      { $limit: safeLimit },
    ]);
    if (!reads.length) return [];
    const mangas = await MangaModel.find({
      _id: { $in: reads.map((row: any) => row._id) },
      ...(showAdultContent ? {} : { isAdult: { $ne: true } }),
    }).select("title mangaCover mangaCoverID").lean();
    const byID = new Map(mangas.map((manga: any) => [String(manga._id), manga]));
    return reads.flatMap((row: any) => {
      const manga = byID.get(String(row._id));
      return manga ? [{ manga, reads: row.reads }] : [];
    });
  }

  static async getTopReaders(period: "WEEK" | "ALL_TIME" = "ALL_TIME", limit = 10) {
    const safeLimit = Math.min(Math.max(Math.trunc(limit || 10), 1), 50);
    const since = period === "WEEK" ? new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) : null;
    const [completedSessions, legacyReads] = await Promise.all([
      ChapterReadSessionModel.aggregate([
        { $match: { user: { $ne: null }, completedAt: { $ne: null, ...(since ? { $gte: since } : {}) } } },
        { $group: { _id: "$user", chaptersRead: { $sum: 1 } } },
      ]),
      UserChapterReadModel.aggregate([
        { $match: { ...(since ? { createdAt: { $gte: since } } : {}) } },
        { $lookup: {
          from: ChapterReadSessionModel.collection.name,
          let: { userID: "$user", chapterID: "$chapter" },
          pipeline: [{ $match: { $expr: { $and: [
            { $eq: ["$user", "$$userID"] },
            { $eq: ["$chapter", "$$chapterID"] },
            { $ne: ["$completedAt", null] },
          ] } } }],
          as: "completedSessions",
        } },
        { $match: { "completedSessions.0": { $exists: false } } },
        { $group: { _id: "$user", chaptersRead: { $sum: 1 } } },
      ]),
    ]);
    const readCounts = new Map<string, { _id: Types.ObjectId; chaptersRead: number }>();
    for (const row of completedSessions) readCounts.set(String(row._id), { _id: row._id, chaptersRead: row.chaptersRead });
    for (const row of legacyReads) {
      const key = String(row._id);
      const current = readCounts.get(key);
      if (current) current.chaptersRead += row.chaptersRead;
      else readCounts.set(key, { _id: row._id, chaptersRead: row.chaptersRead });
    }
    const reads = [...readCounts.values()]
      .sort((a, b) => b.chaptersRead - a.chaptersRead || String(a._id).localeCompare(String(b._id)))
      .slice(0, safeLimit);
    if (!reads.length) return [];
    const users = await UserModel.find({ _id: { $in: reads.map((row: any) => row._id) } })
      .select("name username profilePicture profilePictureID")
      .lean();
    const byID = new Map(users.map((user: any) => [String(user._id), user]));
    return reads.flatMap((row: any) => {
      const user = byID.get(String(row._id));
      return user ? [{ user, chaptersRead: row.chaptersRead }] : [];
    });
  }

  static serialize(chapter: any) {
    return {
      ...chapter,
      id: chapter._id.toString(),
      manga: chapter.manga.toString(),
      group: chapter.group.toString(),
      views: Number(chapter.views ?? 0),
      createdAt: chapter.createdAt.toISOString(),
    };
  }

  static async getChapter(id: string) {
    const chapter = await ChapterModel.findById(id).lean();
    if (!chapter) return null;
    return ChapterService.serialize(chapter);
  }

  static async recordRead(chapterID: string, userID: string) {
    const chapter = await ChapterModel.findById(chapterID).select("manga").lean();
    if (!chapter) return false;
    try {
      const result = await UserChapterReadModel.updateOne(
        { user: userID, chapter: chapter._id },
        { $set: { lastReadAt: new Date() }, $setOnInsert: { user: userID, chapter: chapter._id, manga: chapter.manga } },
        { upsert: true },
      );
      return result.upsertedCount > 0;
    } catch (error: any) {
      if (error?.code === 11000) return false;
      throw error;
    }
  }

  static async reportReadSessionProgress(chapterID: string, userID: string | null, pageIndex: number, sessionID: string) {
    const chapter = await ChapterModel.findById(chapterID).select("pages").lean();
    if (!chapter) throw graphQLError("Capítulo não encontrado.", "NOT_FOUND");
    const pageCount = chapter.pages?.length ?? 0;
    if (!pageCount || !Number.isInteger(pageIndex) || pageIndex < 0 || pageIndex >= pageCount || !/^[\w-]{16,80}$/.test(sessionID)) {
      throw graphQLError("Página ou sessão inválida para este capítulo.", "BAD_USER_INPUT");
    }

    const userObjectID = userID ? new Types.ObjectId(userID) : null;
    const chapterObjectID = new Types.ObjectId(chapterID);
    const session = await ChapterReadSessionModel.findOneAndUpdate(
      { user: userObjectID, chapter: chapterObjectID, sessionID },
      { $max: { maxPage: pageIndex }, $setOnInsert: { user: userObjectID, chapter: chapterObjectID, sessionID } },
      { upsert: true, new: true, setDefaultsOnInsert: false },
    ).lean();
    if (!session) return false;
    if (session.maxPage !== pageCount - 1) return true;

    const completed = await ChapterReadSessionModel.updateOne(
      { _id: session._id, completedAt: null },
      { $set: { completedAt: new Date() } },
    );
    if (!completed.modifiedCount) return true;

    if (userID) await ChapterService.recordRead(chapterID, userID);
    await ChapterService.recordView(chapterID);
    return true;
  }

  static async getLatestChapters(
    limit = 40,
    showAdultContent = false,
    options: { includePages?: boolean; includeMangaInfo?: boolean; includeGroupInfo?: boolean } = {},
    before?: { createdAt: string; id: string },
  ) {
    const { includePages = false, includeMangaInfo = true, includeGroupInfo = true } = options;
    const safeLimit = Math.min(Math.max(limit, 1), 100);
    const adultMangaIDs = showAdultContent ? [] : await MangaModel.distinct("_id", { isAdult: true });
    const filter: Record<string, unknown> = showAdultContent ? {} : { manga: { $nin: adultMangaIDs } };
    if (before) {
      const beforeDate = new Date(before.createdAt);
      if (!Number.isFinite(beforeDate.getTime()) || !Types.ObjectId.isValid(before.id)) {
        throw graphQLError("Cursor de lançamentos inválido.", "BAD_USER_INPUT");
      }
      filter.$or = [
        { createdAt: { $lt: beforeDate } },
        { createdAt: beforeDate, _id: { $lt: new Types.ObjectId(before.id) } },
      ];
    }
    const query = ChapterModel.find(filter).sort({ createdAt: -1, _id: -1 }).limit(safeLimit);
    if (includeMangaInfo) query.populate("manga");
    if (includeGroupInfo) query.populate("group");
    if (!includePages) query.select("-pages");
    const chapters = await query.lean();
    const latest = chapters.map((chapter: any) => {
      const mangaInfo = chapter.manga && typeof chapter.manga === "object" && "title" in chapter.manga
        ? chapter.manga
        : undefined;
      const groupInfo = chapter.group && typeof chapter.group === "object" && "name" in chapter.group
        ? chapter.group
        : undefined;
      return {
        ...ChapterService.serialize({
          ...chapter,
          manga: mangaInfo?._id ?? chapter.manga,
          group: groupInfo?._id ?? chapter.group,
        }),
        mangaInfo,
        groupInfo,
      };
    });
    const mangaIDs = [...new Set(latest.map((chapter: any) => String(chapter.manga)))];
    const firstChapters = await ChapterService.getFirstChaptersByManga(mangaIDs, showAdultContent);
    const firstChapterIDs = new Map(firstChapters.map((chapter) => [chapter.mangaID, chapter.chapterID]));
    return latest.map((chapter: any) => ({ ...chapter, firstChapterID: firstChapterIDs.get(String(chapter.manga)) ?? null }));
  }

  static getExistingNumbers(mangaID: string, groupID: string) {
    return ChapterModel.distinct("chapterNumber", { manga: mangaID, group: groupID });
  }

  static async createChapter(data: any, userID: string) {
    // 1. Valida se o número e as páginas estão corretos
    data = ChapterValidation.createChapter(data);

    // 2. Valida se o manga do parâmetro realmente existe no banco
    const mangaExist = await MangaModel.findById(data.manga);
    if (!mangaExist) {
      throw new Error("O manga especificado não existe!");
    }

    // 3. Valida se esse grupo já postou esse número de capítulo para evitar duplicados
    const chapterExist = await ChapterModel.findOne({
      manga: data.manga,
      group: data.group,
      chapterNumber: data.chapterNumber,
    });

    if (chapterExist) {
      throw graphQLError(`O seu grupo já cadastrou o Capítulo ${data.chapterNumber}!`, "CONFLICT");
    }

    // 4. Salva com segurança
    try {
      return await ChapterModel.create(data);
    } catch (error: any) {
      if (error?.code === 11000) {
        throw graphQLError(`O seu grupo já cadastrou o Capítulo ${data.chapterNumber}!`, "CONFLICT");
      }
      throw error;
    }
  }

  private static async recordView(chapterID: string) {
    const chapter = await ChapterModel.findByIdAndUpdate(
      chapterID,
      { $inc: { views: 1 } },
      { returnDocument: "after" },
    ).select("views").lean();
    if (!chapter) return null;
    return { chapterID: chapter._id.toString(), views: Number(chapter.views ?? 0) };
  }
}

export default ChapterService;
