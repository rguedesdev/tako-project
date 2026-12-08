const adminTypeDefs = /* GraphQL */ `
  extend type Query {
    adminDashboard: AdminDashboard!
    adminGroups: [AdminGroup!]!
    adminMangas: [AdminManga!]!
    adminMangaChangeRequests: [MangaChangeRequest!]!
  }

  extend type Mutation {
    adminUpdateGroup(id: ID!, name: String!, description: String!): AdminGroup!
    adminSetGroupSuspended(id: ID!, suspended: Boolean!): AdminGroup!
    adminReviewMangaChangeRequest(id: ID!, approve: Boolean!, note: String): MangaChangeRequest!
  }

  type AdminDashboard {
    users: Int!
    groups: Int!
    mangas: Int!
    popularShopItems: [AdminShopItemPopularity!]!
  }

  type AdminShopItemPopularity {
    itemId: String!
    buyers: Int!
  }

  type AdminGroup {
    id: ID!
    name: String!
    description: String!
    country: String!
    suspended: Boolean!
    ownerName: String!
    ownerUsername: String!
  }

  type AdminManga {
    id: ID!
    title: String!
    description: String!
    mangaka: String!
    aliases: [String!]!
    genders: [String!]!
    demographics: [String!]!
    trackers: MangaTrackers
    mangaCover: String
    mangaCoverID: ID
    mangaCoverMedia: Media
    isAdult: Boolean!
  }
`;

export { adminTypeDefs };
