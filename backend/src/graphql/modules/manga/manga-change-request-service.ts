import { z } from "zod";

import { graphQLError } from "../../errors";
import { parseObjectID } from "../../validation";
import MediaService from "../media/service";
import { GroupModel } from "../group/model";
import { UserModel } from "../user/model";
import { GroupMangaModel } from "./group-manga-model";
import MangaService from "./service";
import { MangaModel } from "./model";
import { MangaChangeRequestModel } from "./manga-change-request-model";
import { MangaValidation } from "./validation";

const requestChangesSchema = z.object({
  aliases: z.array(z.string().trim().min(1).max(180)).max(30).optional(),
  description: z.string().trim().min(120).max(600).optional(),
  mangaka: z.string().trim().min(1).max(180).optional(),
  genders: z.array(z.string().trim().min(1).max(60)).min(1).max(30).optional(),
  demographics: z.array(z.string().trim().min(1).max(60)).max(20).optional(),
  trackers: z.object({
    myanimelist: z.string().trim().max(500).nullable().optional(),
    anilist: z.string().trim().max(500).nullable().optional(),
    animeplanet: z.string().trim().max(500).nullable().optional(),
    anidb: z.string().trim().max(500).nullable().optional(),
  }).strict().optional(),
  isAdult: z.boolean().optional(),
  mangaCoverID: z.string().regex(/^[a-f\d]{24}$/i, "Capa inválida.").optional(),
  removeCover: z.boolean().optional(),
}).strict().refine((changes) => Object.keys(changes).length > 0, "Informe ao menos uma alteração.");

const reviewNoteSchema = z.string().trim().max(1000).nullable().optional();

function serializeRequest(request: any) {
  const manga = request.manga && typeof request.manga === "object" ? request.manga : null;
  const group = request.group && typeof request.group === "object" ? request.group : null;
  const requester = request.requester && typeof request.requester === "object" ? request.requester : null;
  return {
    id: String(request._id ?? request.id),
    mangaID: String(manga?._id ?? request.manga),
    mangaTitle: manga?.title ?? "Manga removido",
    groupID: String(group?._id ?? request.group),
    groupName: group?.name ?? "Scan removida",
    requesterName: requester?.name ?? "Usuário desconhecido",
    requesterUsername: requester?.username ?? "",
    requesterID: String(requester?._id ?? request.requester),
    changes: {
      ...(request.changes ?? {}),
      trackerFields: Object.keys(request.changes?.trackers ?? {}),
    },
    reason: request.reason ?? null,
    status: request.status,
    createdAt: (() => {
      const date = request.createdAt ? new Date(request.createdAt) : null;
      if (date && !Number.isNaN(date.getTime())) return date.toISOString();
      const idDate = request._id?.getTimestamp?.();
      return idDate instanceof Date ? idDate.toISOString() : null;
    })(),
    reviewNote: request.reviewNote ?? null,
  };
}

async function requireHades(userID: string) {
  const user = await UserModel.findById(userID).select("accountType").lean();
  if (user?.accountType !== "HADES") throw graphQLError("Apenas administradores podem revisar pedidos de alteração.", "FORBIDDEN");
}

class MangaChangeRequestService {
  static async create(userID: string, rawGroupID: string, rawMangaID: string, rawChanges: unknown) {
    const groupID = parseObjectID(rawGroupID, "Grupo");
    const mangaID = parseObjectID(rawMangaID, "Manga");
    const parsedChanges = requestChangesSchema.safeParse(rawChanges);
    if (!parsedChanges.success) throw graphQLError(parsedChanges.error.issues[0]?.message ?? "Alterações inválidas.", "BAD_USER_INPUT");
    const [group, manga, relation] = await Promise.all([
      GroupModel.findOne({ _id: groupID, ownerID: userID, suspended: { $ne: true } }).select("name").lean(),
      MangaModel.findById(mangaID).lean(),
      GroupMangaModel.exists({ group: groupID, manga: mangaID }),
    ]);
    if (!group || !relation) throw graphQLError("Vincule o manga a uma scan sua antes de solicitar alterações.", "FORBIDDEN");
    if (!manga) throw graphQLError("Manga não encontrado.", "NOT_FOUND");

    const changes = MangaValidation.updateManga(parsedChanges.data);
    const effectiveChanges: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(changes)) {
      if (key === "mangaCoverID") {
        if (String(value ?? "") !== String(manga.mangaCoverID ?? "")) effectiveChanges[key] = value;
        continue;
      }
      if (key === "removeCover") {
        if (value === true && Boolean(manga.mangaCoverID || manga.mangaCover)) effectiveChanges[key] = value;
        continue;
      }
      if (key === "aliases" || key === "demographics") {
        if (JSON.stringify(value ?? []) !== JSON.stringify((manga as any)[key] ?? [])) effectiveChanges[key] = value;
        continue;
      }
      if (key === "trackers") {
        const currentTrackers = (manga as any).trackers ?? {};
        const trackerChanges = Object.fromEntries(Object.entries(value as Record<string, unknown>)
          .filter(([field, trackerValue]) => JSON.stringify(trackerValue ?? null) !== JSON.stringify(currentTrackers[field] ?? null)));
        if (Object.keys(trackerChanges).length) effectiveChanges[key] = trackerChanges;
        continue;
      }
      if (JSON.stringify(value) !== JSON.stringify((manga as any)[key])) effectiveChanges[key] = value;
    }
    if (!Object.keys(effectiveChanges).length) throw graphQLError("O pedido não contém alterações em relação ao registro atual.", "BAD_USER_INPUT");
    if (effectiveChanges.mangaCoverID) await MediaService.requireAttachable(effectiveChanges.mangaCoverID, userID, "MANGA_COVER");

    try {
      const created = await MangaChangeRequestModel.create({ manga: mangaID, group: groupID, requester: userID, changes: effectiveChanges });
      const populated = await MangaChangeRequestModel.findById(created._id)
        .populate("manga", "title")
        .populate("group", "name")
        .populate("requester", "name username")
        .lean();
      return serializeRequest(populated);
    } catch (error: any) {
      if (error?.code === 11000) throw graphQLError("Já existe um pedido pendente para este manga nesta scan.", "CONFLICT");
      throw error;
    }
  }

  static async getPending(userID: string) {
    await requireHades(userID);
    const requests = await MangaChangeRequestModel.find({ status: "PENDING" })
      .sort({ createdAt: 1 })
      .populate("manga", "title")
      .populate("group", "name")
      .populate("requester", "name username")
      .lean();
    return requests.map(serializeRequest);
  }

  static async review(userID: string, rawID: string, approve: boolean, rawNote?: string | null) {
    await requireHades(userID);
    const id = parseObjectID(rawID, "Pedido");
    const noteResult = reviewNoteSchema.safeParse(rawNote ?? null);
    if (!noteResult.success) throw graphQLError(noteResult.error.issues[0]?.message ?? "Nota inválida.", "BAD_USER_INPUT");
    const note = noteResult.data || null;
    const request = await MangaChangeRequestModel.findOne({ _id: id, status: "PENDING" }).lean();
    if (!request) throw graphQLError("Pedido não encontrado ou já revisado.", "NOT_FOUND");
    if (approve) {
      const reserved = await MangaChangeRequestModel.findOneAndUpdate(
        { _id: id, status: "PENDING" },
        { $set: { status: "PROCESSING", reviewedBy: userID, reviewedAt: new Date(), reviewNote: note } },
        { new: true },
      ).lean();
      if (!reserved) throw graphQLError("O pedido está sendo revisado em outra sessão.", "CONFLICT");
      try {
        await MangaService.updateManga(String(request.manga), request.changes, userID, String(request.requester));
      } catch (error) {
        await MangaChangeRequestModel.updateOne({ _id: id, status: "PROCESSING" }, { $set: { status: "PENDING", reviewedBy: null, reviewedAt: null, reviewNote: null } });
        throw error;
      }
      const updated = await MangaChangeRequestModel.findOneAndUpdate(
        { _id: id, status: "PROCESSING", reviewedBy: userID },
        { $set: { status: "APPROVED" } },
        { new: true },
      ).populate("manga", "title").populate("group", "name").populate("requester", "name username").lean();
      if (!updated) throw graphQLError("O pedido foi alterado durante a revisão.", "CONFLICT");
      return serializeRequest(updated);
    }

    const updated = await MangaChangeRequestModel.findOneAndUpdate(
      { _id: id, status: "PENDING" },
      { $set: { status: "REJECTED", reviewedBy: userID, reviewedAt: new Date(), reviewNote: note } },
      { new: true },
    ).populate("manga", "title").populate("group", "name").populate("requester", "name username").lean();
    if (!updated) throw graphQLError("O pedido foi revisado em outra sessão.", "CONFLICT");
    return serializeRequest(updated);
  }
}

export { MangaChangeRequestService };
