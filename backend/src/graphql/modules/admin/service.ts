import { UserModel } from "../user/model";
import { GroupModel } from "../group/model";
import { MangaModel } from "../manga/model";
import { UserWalletModel } from "../wallet/model";
import { graphQLError } from "../../errors";
import { Types } from "mongoose";
import { GroupValidation } from "../group/validation";

async function requireAdmin(userID: string) {
  const admin = await UserModel.findById(userID).select("accountType").lean();
  if (admin?.accountType !== "HADES") {
    throw graphQLError("Apenas administradores podem acessar o painel.", "FORBIDDEN");
  }
}

function serializeGroup(group: any) {
  const owner = group.ownerID && typeof group.ownerID === "object" ? group.ownerID : null;
  return {
    id: String(group._id),
    name: group.name,
    description: group.description,
    country: group.country,
    suspended: group.suspended === true,
    ownerName: owner?.name ?? "Proprietário desconhecido",
    ownerUsername: owner?.username ?? "",
  };
}

class AdminService {
  static async getDashboard(userID: string) {
    await requireAdmin(userID);

    const [users, groups, mangas, popularShopItems] = await Promise.all([
      UserModel.countDocuments(),
      GroupModel.countDocuments(),
      MangaModel.countDocuments(),
      UserWalletModel.aggregate<{ _id: string; buyers: number }>([
        { $unwind: "$ownedItemIds" },
        { $group: { _id: "$ownedItemIds", buyers: { $sum: 1 } } },
        { $sort: { buyers: -1, _id: 1 } },
        { $limit: 10 },
      ]),
    ]);

    return {
      users,
      groups,
      mangas,
      popularShopItems: popularShopItems.map(({ _id, buyers }) => ({ itemId: _id, buyers })),
    };
  }

  static async getGroups(userID: string) {
    await requireAdmin(userID);
    const groups = await GroupModel.find().sort({ name: 1 }).populate("ownerID", "name username").lean();
    return groups.map(serializeGroup);
  }

  static async getMangas(userID: string) {
    await requireAdmin(userID);
    const mangas = await MangaModel.find().select("title description mangaka aliases genders demographics trackers mangaCover mangaCoverID isAdult").sort({ title: 1 }).lean();
    return mangas.map((manga) => ({
      id: String(manga._id), title: manga.title, description: manga.description,
      mangaka: manga.mangaka, aliases: manga.aliases ?? [], genders: manga.genders ?? [],
      demographics: manga.demographics ?? [], trackers: manga.trackers ?? {}, mangaCover: manga.mangaCover ?? "",
      mangaCoverID: manga.mangaCoverID ? String(manga.mangaCoverID) : null, isAdult: manga.isAdult === true,
    }));
  }

  static async updateGroup(userID: string, rawID: string, name: string, description: string) {
    await requireAdmin(userID);
    if (!Types.ObjectId.isValid(rawID)) throw graphQLError("Grupo inválido.", "BAD_USER_INPUT");
    const data = GroupValidation.updateGroup({ name, description });
    const group = await GroupModel.findByIdAndUpdate(rawID, { $set: data }, { new: true, runValidators: true }).populate("ownerID", "name username").lean();
    if (!group) throw graphQLError("Grupo não encontrado.", "NOT_FOUND");
    return serializeGroup(group);
  }

  static async setGroupSuspended(userID: string, rawID: string, suspended: boolean) {
    await requireAdmin(userID);
    if (!Types.ObjectId.isValid(rawID)) throw graphQLError("Grupo inválido.", "BAD_USER_INPUT");
    const group = await GroupModel.findByIdAndUpdate(rawID, { $set: { suspended } }, { new: true }).populate("ownerID", "name username").lean();
    if (!group) throw graphQLError("Grupo não encontrado.", "NOT_FOUND");
    return serializeGroup(group);
  }
}

export { AdminService };
