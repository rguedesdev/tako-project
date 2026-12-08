const chapterTypeDefs = /* GraphQL */ `
  ### ROOT TYPES ###
  extend type Query {
    chapter(id: ID!): Chapter
    latestChapters(limit: Int = 40, beforeCreatedAt: String, beforeID: ID): [Chapter!]!
    weeklyMostReadMangas(limit: Int = 10): [MangaReadRanking!]!
    mostReadMangas(period: MangaRankingPeriod!, limit: Int = 50): [MangaReadRanking!]!
    topReaders(period: RankingPeriod = ALL_TIME, limit: Int = 10): [ReaderRanking!]!
    existingChapterNumbers(mangaID: ID!, groupID: ID!): [Float!]!
    readerPinRequests(limit: Int = 20): [ReaderPinRequest!]!
  }

  extend type Mutation {
    createChapter(mangaID: ID!, groupID: ID!, data: CreateChapterInput!): Chapter!
    reportChapterReadingProgress(chapterID: ID!, pageIndex: Int!): ChapterReadingProgressResult!
    reportChapterReadSession(chapterID: ID!, pageIndex: Int!, sessionID: ID!): Boolean!
    setChapterReaction(chapterID: ID!, reaction: ChapterReaction): ChapterReactionResult!
    setReaderNodeOnline(online: Boolean!): Boolean!
    reportChapterPagesToReaderNode(chapterID: ID!, pageIndexes: [Int!]!): Int!
    acknowledgeReaderPinRequests(cids: [String!]!): Int!
  }

  ### MAIN TYPES ###
  type Chapter {
    id: ID!
    manga: ID!
    group: ID!
    chapterTitle: String
    chapterNumber: Float!
    pages: [String!]!
    telegramPages: [String!]!
    views: Int!
    likeCount: Int!
    dislikeCount: Int!
    myReaction: ChapterReaction
    chapterType: ChapterType!
    firstChapterID: ID
    mangaInfo: Manga!
    groupInfo: Group!
    createdAt: String!
  }

  ### INPUTS ###
  input CreateChapterInput {
    chapterTitle: String
    chapterNumber: Float!
    pages: [String!]! # Recebe os CIDs que já foram gerados no IPFS
    telegramPages: [String!] # URL de reserva do TG-FileStream, na mesma ordem de pages
    chapterType: ChapterType
  }

  enum ChapterType { MAIN EXTRA SPECIAL ONESHOT }

  type ChapterReadingProgressResult { rewarded: Boolean!, activeSeconds: Int!, requiredSeconds: Int!, balance: Int }

  enum ChapterReaction { LIKE DISLIKE }
  type ChapterReactionResult { likeCount: Int!, dislikeCount: Int!, myReaction: ChapterReaction }

  type ReaderPinRequest {
    cid: String!
    telegramUrl: String
  }

  enum RankingPeriod { WEEK ALL_TIME }
  enum MangaRankingPeriod { FORTNIGHT MONTH YEAR ALL_TIME }
  type MangaReadRanking { manga: Manga!, reads: Int! }
  type ReaderRanking { user: User!, chaptersRead: Int! }
`;

export { chapterTypeDefs };
