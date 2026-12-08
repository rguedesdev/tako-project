import { requireAuthenticated } from "../../../services/auth/authorization";
import { AdminService } from "./service";
import { MangaChangeRequestService } from "../manga/manga-change-request-service";
import MediaService from "../media/service";

const adminResolvers = {
  Query: {
    adminDashboard: (_: unknown, __: unknown, context: any) =>
      AdminService.getDashboard(requireAuthenticated(context)),
    adminGroups: (_: unknown, __: unknown, context: any) =>
      AdminService.getGroups(requireAuthenticated(context)),
    adminMangas: (_: unknown, __: unknown, context: any) =>
      AdminService.getMangas(requireAuthenticated(context)),
    adminMangaChangeRequests: (_: unknown, __: unknown, context: any) =>
      MangaChangeRequestService.getPending(requireAuthenticated(context)),
  },
  Mutation: {
    adminUpdateGroup: (_: unknown, args: { id: string; name: string; description: string }, context: any) =>
      AdminService.updateGroup(requireAuthenticated(context), args.id, args.name, args.description),
    adminSetGroupSuspended: (_: unknown, args: { id: string; suspended: boolean }, context: any) =>
      AdminService.setGroupSuspended(requireAuthenticated(context), args.id, args.suspended),
    adminReviewMangaChangeRequest: (_: unknown, args: { id: string; approve: boolean; note?: string | null }, context: any) =>
      MangaChangeRequestService.review(requireAuthenticated(context), args.id, args.approve, args.note),
  },
  AdminManga: {
    mangaCoverMedia: (manga: any) => manga.mangaCoverID ? MediaService.getReady(manga.mangaCoverID) : null,
  },
};

export { adminResolvers };
