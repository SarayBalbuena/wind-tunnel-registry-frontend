import { useState } from 'react';
import { ConfirmDialog } from '@components/ui/confirm-dialog.tsx';
import { toaster } from '@components/ui/toaster.tsx';
import { useDashboardData } from '@hooks/useDashboard/useDashboard.ts';
import {
  type CreatePurchasePayload,
  type Purchase,
  type UpdatePurchasePayload,
} from '@services/purchasesService/purchases.service.types.ts';
import { PurchaseCard } from './PurchaseCard/PurchaseCard.tsx';
import { PurchaseFormDialog } from './PurchaseFormDialog/PurchaseFormDialog.tsx';
import styles from './Purchases.module.css';

/** Packs and bundles bought, and how much of each flights have used. */
export const Purchases = () => {
  const {
    purchases,
    isPurchasesLoading,
    purchasesError,
    refetchPurchases,
    createPurchase,
    updatePurchase,
    deletePurchase,
    isSavingPurchase,
    isDeletingPurchase,
  } = useDashboardData();

  // `undefined` is closed, `null` creates a purchase, a purchase edits it
  const [editing, setEditing] = useState<Purchase | null | undefined>(
    undefined,
  );
  const [deleting, setDeleting] = useState<Purchase | null>(null);

  const handleSubmit = async (
    payload: CreatePurchasePayload | UpdatePurchasePayload,
  ) => {
    try {
      if (editing) {
        await updatePurchase({ id: editing.id, payload });
      } else {
        await createPurchase(payload as CreatePurchasePayload);
      }
      setEditing(undefined);
      toaster.create({
        type: 'success',
        title: 'Purchase saved',
        description: 'Flights that were not paid are covered again.',
        closable: true,
      });
    } catch {
      toaster.create({
        type: 'error',
        title: 'Could not save the purchase',
        closable: true,
      });
    }
  };

  const handleDelete = async () => {
    if (!deleting) return;
    try {
      await deletePurchase(deleting.id);
      setDeleting(null);
    } catch {
      toaster.create({
        type: 'error',
        title: 'Could not delete the purchase',
        closable: true,
      });
    }
  };

  const renderList = () => {
    if (!purchases && !purchasesError) {
      return <p className={styles.purchasesMuted}>Loading purchases…</p>;
    }

    if (purchasesError || !purchases) {
      return (
        <div className={styles.purchasesEmpty}>
          <p className={styles.purchasesMuted}>
            Purchases are unavailable right now.
          </p>
          <button
            type="button"
            className={styles.purchasesLink}
            onClick={() => refetchPurchases()}
          >
            Try again
          </button>
        </div>
      );
    }

    if (purchases.length === 0) {
      return (
        <p className={styles.purchasesMuted}>
          No purchases yet. Add a pack or a bundle and your unpaid flights are
          covered automatically.
        </p>
      );
    }

    return (
      <div className={styles.purchasesList}>
        {purchases.map((purchase) => (
          <PurchaseCard
            key={purchase.id}
            purchase={purchase}
            onEdit={() => setEditing(purchase)}
            onDelete={() => setDeleting(purchase)}
          />
        ))}
      </div>
    );
  };

  return (
    <section
      className={styles.purchasesSection}
      aria-labelledby="purchases-title"
    >
      <div className={styles.purchasesHeader}>
        <h2 id="purchases-title" className={styles.purchasesTitle}>
          Purchases
        </h2>
        <button
          type="button"
          className={styles.purchasesPrimary}
          disabled={isPurchasesLoading}
          onClick={() => setEditing(null)}
        >
          New purchase
        </button>
      </div>

      {renderList()}

      <PurchaseFormDialog
        open={editing !== undefined}
        purchase={editing ?? null}
        isLoading={isSavingPurchase}
        onSubmit={handleSubmit}
        onOpenChange={(details) => {
          if (!details.open) setEditing(undefined);
        }}
      />

      <ConfirmDialog
        open={deleting !== null}
        title="Delete purchase?"
        description="Flights it covered become unpaid again unless another purchase covers them."
        confirmText="Delete"
        isLoading={isDeletingPurchase}
        onConfirm={handleDelete}
        onCancel={() => setDeleting(null)}
        onOpenChange={(details) => {
          if (!details.open) setDeleting(null);
        }}
      />
    </section>
  );
};
