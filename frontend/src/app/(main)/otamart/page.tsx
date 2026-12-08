"use client";

import { useEffect, useMemo, useState } from "react";
import type { CSSProperties } from "react";
import { FiShoppingBag } from "react-icons/fi";
import { RiCopperCoinLine } from "react-icons/ri";

import { useToast } from "@/context/ToastContext";
import { useUser } from "@/context/UserContext";
import { useShopInventory } from "@/hooks/useShopInventory";
import { SHOP_ITEMS, type ShopItemType } from "@/lib/otamart";
import { graphqlRequest } from "@/lib/graphql";
import { AvatarFrame, hasAvatarFrameOverlay } from "@/components/AvatarFrame/page";
import { ShopTextContent } from "@/components/ShopTextContent/page";
import styles from "./otamart.module.css";

function OtaMartPage() {
  const { authenticatedUser, authToken } = useUser();
  const { showToast } = useToast();
  const accountKey = authenticatedUser?.id ?? authenticatedUser?.username ?? "demo";
  const { inventory, ready, buyItem, equipItem } = useShopInventory(accountKey, authenticatedUser?.username);
  const [pendingItem, setPendingItem] = useState<string | null>(null);
  const [confirmationItem, setConfirmationItem] = useState<(typeof SHOP_ITEMS)[number] | null>(null);
  const [purchaseAvatarPicture, setPurchaseAvatarPicture] = useState<string | null | undefined>(undefined);
  const [activeCategory, setActiveCategory] = useState<"all" | ShopItemType>("all");
  const visibleItems = useMemo(() => activeCategory === "all" ? SHOP_ITEMS : SHOP_ITEMS.filter((item) => item.type === activeCategory), [activeCategory]);

  useEffect(() => {
    if (!confirmationItem || confirmationItem.type !== "frame" || !authToken) {
      setPurchaseAvatarPicture(undefined);
      return;
    }

    let active = true;
    setPurchaseAvatarPicture(undefined);
    graphqlRequest<{ me: { profilePicture?: string | null } }>(
      "query PurchasePreviewAvatar { me { profilePicture } }",
      {},
      authToken,
    ).then(({ me }) => {
      if (active) setPurchaseAvatarPicture(me.profilePicture ?? null);
    }).catch(() => {
      if (active) setPurchaseAvatarPicture(null);
    });

    return () => { active = false; };
  }, [confirmationItem, authToken]);

  async function handleItem(item: (typeof SHOP_ITEMS)[number]): Promise<boolean> {
    if (pendingItem) return false;
    setPendingItem(item.id);
    try {
      const owned = inventory.ownedItemIds.includes(item.id);
      const equipped = inventory.equipped[item.type] === item.id;
      if (owned) {
        if (equipped) return true;
        if (!await equipItem(item.id, item.type)) {
          const message = "Não foi possível aplicar o item. Tente novamente.";
          showToast(message, "error");
          return false;
        }
        const message = `${item.name} aplicado ao seu perfil.`;
        showToast(message, "success");
        return true;
      }

      if (!authenticatedUser) {
        const message = "Entre na sua conta para comprar itens.";
        showToast(message, "error");
        return false;
      }
      if (!await buyItem(item)) {
        const message = inventory.balance < item.price ? `Saldo insuficiente para comprar ${item.name}.` : "Não foi possível concluir a compra. Tente novamente.";
        showToast(message, "error");
        return false;
      }

      const message = `${item.name} comprado. Você já pode aplicar quando quiser.`;
      showToast(message, "success");
      return true;
    } finally {
      setPendingItem(null);
    }
  }

  function selectItemAction(item: (typeof SHOP_ITEMS)[number]) {
    const owned = inventory.ownedItemIds.includes(item.id);
    if (owned) {
      void handleItem(item);
      return;
    }
    if (!authenticatedUser) {
      showToast("Entre na sua conta para comprar itens.", "error");
      return;
    }
    setConfirmationItem(item);
  }

  async function confirmPurchase() {
    if (!confirmationItem) return;
    if (await handleItem(confirmationItem)) setConfirmationItem(null);
  }

  return (
    <main className={styles.page}>
      <section className={styles.hero}>
        <span className={`${styles.eyebrow} ${styles.heroEyebrow}`}><FiShoppingBag /> LOJA DA COMUNIDADE</span>
        <div className={styles.heroCopy}>
          <h1>Ota<span>Mart</span></h1>
          <p>Personalize seu perfil com itens que você conquista lendo.</p>
        </div>
        <div className={styles.wallet} id="wallet">
          <span className={styles.walletLabel}>Saldo em pontos</span>
          <strong><RiCopperCoinLine /> {ready ? inventory.balance.toLocaleString("pt-BR") : "…"} <small>Otaku pts</small></strong>
          <span className={styles.walletNote}>Pontos ganhos com suas leituras</span>
        </div>
      </section>

      <section className={styles.shelf} id="vitrine" aria-labelledby="shelf-title">
        <div className={styles.sectionHeading}>
          <div><h2 id="shelf-title">Vitrine</h2></div>
        </div>
        <div className={styles.filters} aria-label="Categorias">
          <button type="button" className={activeCategory === "all" ? styles.filterActive : ""} aria-pressed={activeCategory === "all"} onClick={() => setActiveCategory("all")}>Todos</button>
          <button type="button" className={activeCategory === "fontStyle" ? styles.filterActive : ""} aria-pressed={activeCategory === "fontStyle"} onClick={() => setActiveCategory("fontStyle")}>Estilo de fonte</button>
          <button type="button" className={activeCategory === "fontColor" ? styles.filterActive : ""} aria-pressed={activeCategory === "fontColor"} onClick={() => setActiveCategory("fontColor")}>Cor de fonte</button>
          <button type="button" className={activeCategory === "animation" ? styles.filterActive : ""} aria-pressed={activeCategory === "animation"} onClick={() => setActiveCategory("animation")}>Animação</button>
          <button type="button" className={activeCategory === "frame" ? styles.filterActive : ""} aria-pressed={activeCategory === "frame"} onClick={() => setActiveCategory("frame")}>Molduras</button>
        </div>
        <div className={styles.products}>
          {visibleItems.map((product) => {
            const owned = inventory.ownedItemIds.includes(product.id);
            const equipped = inventory.equipped[product.type] === product.id;
            return <article className={styles.product} key={product.id}>
              <div className={`${styles.productArt} ${styles[product.className] ?? ""}`}>
                {product.type === "fontStyle" ? (
                  <span className={`${styles.namePreview} ${styles[product.className] ?? ""}`} data-font={product.className} data-text={product.preview}>{product.preview}</span>
                ) : product.type === "fontColor" ? (
                  <span className={styles.colorPreview} data-font-color={product.id} style={{ backgroundImage: product.gradient, color: product.color, WebkitTextFillColor: product.color, textShadow: product.glow }}>{product.preview}</span>
                ) : product.type === "animation" ? (
                  <span className={styles.namePreview} data-animation={product.className} data-text={product.preview} aria-label={product.preview}><ShopTextContent text={product.preview} animation={product.className} /></span>
                ) : (
                  <AvatarFrame frame={product.className}>
                    <span className={styles.avatarPreview} data-frame={hasAvatarFrameOverlay(product.className) ? undefined : product.className} style={product.gradient && !hasAvatarFrameOverlay(product.className) ? { "--shop-frame-gradient": product.gradient } as CSSProperties : undefined}>{product.preview}</span>
                  </AvatarFrame>
                )}
              </div>
              <div className={styles.productInfo}>
                <div><h3>{product.name}</h3><p>{product.typeLabel}</p></div>
                <div className={styles.productBottom}>
                  <strong className={styles.productPrice}>
                    <RiCopperCoinLine aria-hidden="true" />
                    <span>{product.price.toLocaleString("pt-BR")}</span>
                    <small>Otaku pts</small>
                  </strong>
                  <button type="button" disabled={!ready || equipped || pendingItem !== null || (!authenticatedUser && !owned)} onClick={() => selectItemAction(product)}>
                    {pendingItem === product.id ? "Processando…" : equipped ? "Aplicado" : owned ? "Aplicar agora" : authenticatedUser ? "Comprar" : "Entre para comprar"}
                  </button>
                </div>
              </div>
            </article>
          })}
        </div>
      </section>
      {confirmationItem && authenticatedUser && (
        <div className={styles.purchaseBackdrop} onMouseDown={(event) => { if (event.target === event.currentTarget && pendingItem === null) setConfirmationItem(null); }}>
          <section className={styles.purchaseModal} role="dialog" aria-modal="true" aria-labelledby="purchase-title" aria-describedby="purchase-description" onKeyDown={(event) => { if (event.key === "Escape" && pendingItem === null) setConfirmationItem(null); }}>
            <h2 id="purchase-title">Confirmar compra</h2>
            <p id="purchase-description">Você está prestes a comprar <strong>{confirmationItem.name}</strong> por {confirmationItem.price.toLocaleString("pt-BR")} Otaku Point{confirmationItem.price === 1 ? "" : "s"}. Veja como ficará no seu perfil:</p>
            {confirmationItem.type === "animation" && (
              <div className={styles.animationCompatibility} role="note" aria-label="Compatibilidade da animação">
                <p><strong>Fonte:</strong> {confirmationItem.animationFontBehavior === "own" ? "a fonte equipada não altera este efeito." : "respeita a fonte equipada no perfil."}</p>
                <span className={styles.animationCompatibilitySeparator} aria-hidden="true">|</span>
                <p><strong>Cor:</strong> {confirmationItem.animationColorBehavior === "own" ? "a cor equipada não altera este efeito." : confirmationItem.animationColorBehavior === "combined" ? "combina a cor equipada com brilhos ou sombras próprios." : "respeita a cor equipada no perfil."}</p>
              </div>
            )}
            <div className={`${styles.purchasePreview} ${confirmationItem.type === "fontStyle" ? styles[confirmationItem.className] ?? "" : ""}`}>
              {confirmationItem.type === "fontStyle" ? (
                <span className={`${styles.namePreview} ${styles[confirmationItem.className] ?? ""}`} data-font={confirmationItem.className} data-text={authenticatedUser.name}>{authenticatedUser.name}</span>
              ) : confirmationItem.type === "fontColor" ? (
                <span className={styles.colorPreview} data-font-color={confirmationItem.id} style={{ backgroundImage: confirmationItem.gradient, color: confirmationItem.color, WebkitTextFillColor: confirmationItem.color, textShadow: confirmationItem.glow }}>{authenticatedUser.name}</span>
              ) : confirmationItem.type === "animation" ? (
                <span className={styles.namePreview} data-animation={confirmationItem.className} data-text={authenticatedUser.name} aria-label={authenticatedUser.name}><ShopTextContent text={authenticatedUser.name} animation={confirmationItem.className} /></span>
              ) : (
                <AvatarFrame frame={confirmationItem.className}>
                  {purchaseAvatarPicture === undefined ? (
                    <span className={styles.purchaseAvatarFallback} aria-hidden="true">O</span>
                  ) : purchaseAvatarPicture ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img className={styles.purchaseAvatarPhoto} data-frame={hasAvatarFrameOverlay(confirmationItem.className) ? undefined : confirmationItem.className} style={confirmationItem.gradient && !hasAvatarFrameOverlay(confirmationItem.className) ? { "--shop-frame-gradient": confirmationItem.gradient } as CSSProperties : undefined} src={purchaseAvatarPicture} alt={`Prévia da foto de ${authenticatedUser.name}`} />
                  ) : (
                    <span className={styles.purchaseAvatarFallback} data-frame={hasAvatarFrameOverlay(confirmationItem.className) ? undefined : confirmationItem.className} style={confirmationItem.gradient && !hasAvatarFrameOverlay(confirmationItem.className) ? { "--shop-frame-gradient": confirmationItem.gradient } as CSSProperties : undefined} aria-hidden="true">O</span>
                  )}
                </AvatarFrame>
              )}
            </div>
            <div className={styles.purchaseActions}>
              <button type="button" disabled={pendingItem !== null} onClick={() => setConfirmationItem(null)} autoFocus>Cancelar</button>
              <button type="button" className={styles.confirmPurchase} disabled={pendingItem !== null} onClick={() => void confirmPurchase()}>
                {pendingItem === confirmationItem.id ? "Comprando…" : "Confirmar compra"}
              </button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}

export default OtaMartPage;
