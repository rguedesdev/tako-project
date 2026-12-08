"use client";

import { FiShoppingBag } from "react-icons/fi";
import { IoWalletOutline } from "react-icons/io5";
import { RiCopperCoinLine } from "react-icons/ri";

import { useUser } from "@/context/UserContext";
import { useShopInventory } from "@/hooks/useShopInventory";
import styles from "./wallet.module.css";

function WalletPage() {
  const { authenticatedUser } = useUser();
  const accountKey = authenticatedUser?.id ?? authenticatedUser?.username ?? "demo";
  const { inventory, ready } = useShopInventory(accountKey, authenticatedUser?.username);
  const transactions = inventory.transactions.slice(0, 10);

  return (
    <main className={styles.page}>
      <header className={styles.hero}>
        <span className={styles.heroIcon}><IoWalletOutline aria-hidden="true" /></span>
        <div><h1>Wallet</h1></div>
      </header>

      <section className={styles.balanceCard} aria-label="Saldo atual">
        <span className={styles.balanceLabel}>Saldo em pontos</span>
        <strong><RiCopperCoinLine /> {ready ? inventory.balance.toLocaleString("pt-BR") : "…"} <small>Otaku pts</small></strong>
        <span className={styles.balanceNote}>Pontos disponíveis para usar na loja.</span>
      </section>

      <section className={styles.transactions} aria-labelledby="transactions-title">
        <div className={styles.sectionHeading}>
          <div><h2 id="transactions-title">Últimas atividades</h2></div>
          {transactions.length > 0 && <span className={styles.count}>{transactions.length} {transactions.length === 1 ? "transação" : "transações"}</span>}
        </div>
        {!ready ? <p className={styles.empty}>Carregando seu histórico…</p> : transactions.length === 0 ? (
          <div className={styles.emptyState}>
            <strong>Nenhuma transação disponível</strong>
          </div>
        ) : (
          <div className={styles.transactionTableWrap}>
            <table className={styles.transactionTable}>
              <thead><tr><th scope="col">Item</th><th scope="col">Data</th><th scope="col">Valor</th></tr></thead>
              <tbody>{transactions.map((transaction) => (
                <tr key={transaction.id}>
                  <td><span className={styles.transactionItem}><span className={styles.transactionIcon}><FiShoppingBag /></span><span className={styles.transactionDescription}><strong>{transaction.itemName}</strong><small>{transaction.type === "CHAPTER_REWARD" ? "Leitura de capítulo" : "Compra na loja"}</small></span></span></td>
                  <td><time dateTime={transaction.createdAt}>{new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeZone: "America/Sao_Paulo" }).format(new Date(transaction.createdAt))}</time></td>
                  <td className={styles.amountCell}><strong className={transaction.amount > 0 ? styles.transactionCredit : styles.transactionAmount}>{transaction.amount > 0 ? "+" : "−"}{Math.abs(transaction.amount).toLocaleString("pt-BR")} pts</strong></td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}

export default WalletPage;
