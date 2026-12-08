"use client";

import { Fragment, useEffect, useState, type CSSProperties } from "react";
import Link from "next/link";

import { AvatarFrame, hasAvatarFrameOverlay } from "@/components/AvatarFrame/page";
import { MediaImage } from "@/components/MediaImage/page";
import { ShopTextContent } from "@/components/ShopTextContent/page";
import type { ReaderRanking } from "@/lib/catalog";
import { graphqlRequest } from "@/lib/graphql";
import { SHOP_ITEMS } from "@/lib/otamart";
import styles from "@/app/(main)/rankings/rankings.module.css";

type PublicStyle = { frame?: string | null; fontStyle?: string | null; fontColor?: string | null; animation?: string | null };

function EquippedReader({ reader, position, chaptersRead, publicStyle }: { reader: ReaderRanking["user"]; position: number; chaptersRead: number; publicStyle?: PublicStyle }) {
  const frame = SHOP_ITEMS.find((item) => item.id === publicStyle?.frame);
  const font = SHOP_ITEMS.find((item) => item.id === publicStyle?.fontStyle);
  const fontColor = SHOP_ITEMS.find((item) => item.id === publicStyle?.fontColor);
  const animation = SHOP_ITEMS.find((item) => item.id === publicStyle?.animation);
  const nameColorStyle = fontColor ? {
    ...(fontColor.gradient ? { "--shop-text-gradient": fontColor.gradient } : {}),
    ...(fontColor.color ? { color: fontColor.color, WebkitTextFillColor: fontColor.color } : {}),
    ...(fontColor.glow ? { textShadow: fontColor.glow } : {}),
  } as CSSProperties : undefined;
  const frameStyle = frame?.gradient && !hasAvatarFrameOverlay(frame.className)
    ? { "--shop-frame-gradient": frame.gradient } as CSSProperties
    : undefined;

  return (
    <li className={styles.entry}>
      <span className={`${styles.position} ${position < 3 ? styles.topPosition : ""}`}>{position + 1}</span>
      <Link className={styles.readerLink} href={`/member/${encodeURIComponent(reader.username)}`}>
        <span className={styles.avatarFrame} data-frame={hasAvatarFrameOverlay(frame?.className) ? undefined : frame?.className} style={frameStyle}>
          <AvatarFrame frame={frame?.className}>
            {reader.profilePicture ? <MediaImage className={styles.avatar} source={reader.profilePicture} alt="" fallback="/placeholders/image-placeholder.svg" /> : <span className={styles.avatarFallback}>{reader.name.slice(0, 1).toUpperCase()}</span>}
          </AvatarFrame>
        </span>
        <span className={styles.readerName}>
          <strong className={styles.readerDisplayName} data-font={font?.className} data-animation={animation?.className} data-font-color={fontColor?.gradient ? fontColor.id : undefined} data-text={reader.name} aria-label={reader.name} style={nameColorStyle}>
            <ShopTextContent text={reader.name} animation={animation?.className} />
          </strong>
          <small>@{reader.username}</small>
        </span>
      </Link>
      <span className={styles.metric}>{chaptersRead.toLocaleString("pt-BR")} <small>{chaptersRead === 1 ? "capítulo" : "capítulos"}</small></span>
    </li>
  );
}

export function TopReaders({ readers }: { readers: ReaderRanking[] }) {
  const userIDs = [...new Set(readers.map(({ user }) => user.id))];
  const userIDsKey = userIDs.join(",");
  const [stylesByUser, setStylesByUser] = useState<Record<string, PublicStyle>>({});

  useEffect(() => {
    const ids = userIDsKey ? userIDsKey.split(",") : [];
    if (!ids.length) return;
    let active = true;
    const variables = Object.fromEntries(ids.map((id, index) => [`userID${index}`, id]));
    const definitions = ids.map((_, index) => `$userID${index}: ID!`).join(", ");
    const fields = ids.map((_, index) => `style${index}: publicShopStyle(userID: $userID${index}) { equipped { frame fontStyle fontColor animation } }`).join(" ");

    graphqlRequest<Record<string, { equipped?: PublicStyle }>>(`query PublicReaderStyles(${definitions}) { ${fields} }`, variables)
      .then((result) => {
        if (!active) return;
        setStylesByUser(Object.fromEntries(ids.map((id, index) => [id, result[`style${index}`]?.equipped ?? {}])));
      })
      .catch(() => { if (active) setStylesByUser({}); });

    return () => { active = false; };
  }, [userIDsKey]);

  return <ol className={styles.list}>
    {readers.map(({ user, chaptersRead }, index) => <Fragment key={user.id}>
      <EquippedReader reader={user} position={index} chaptersRead={chaptersRead} publicStyle={stylesByUser[user.id]} />
      {index < readers.length - 1 && <hr className={styles.hrFaded} />}
    </Fragment>)}
  </ol>;
}
