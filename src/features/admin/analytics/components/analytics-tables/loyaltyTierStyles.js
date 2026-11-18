/**
 * Loyalty-tier badge styling shared by the Top Customers table. Kept as a pure
 * helper so the table component stays a thin renderer.
 * @param {string} loyaltyTier
 * @returns {{ backgroundColor: string, color: string }}
 */
export function getLoyaltyTierStyle(loyaltyTier) {
  return {
    backgroundColor:
      loyaltyTier === 'ذهبي' || loyaltyTier === 'Gold' ? 'rgba(var(--color-accent-rgb), 0.15)' :
        loyaltyTier === 'بلاتيني' || loyaltyTier === 'Platinum' ? 'rgba(229, 228, 226, 0.3)' :
          loyaltyTier === 'فضي' || loyaltyTier === 'Silver' ? 'rgba(192, 192, 192, 0.2)' : 'rgba(205, 127, 50, 0.15)',
    color:
      loyaltyTier === 'ذهبي' || loyaltyTier === 'Gold' ? 'var(--color-primary)' :
        loyaltyTier === 'بلاتيني' || loyaltyTier === 'Platinum' ? 'var(--tier-gold, #735c00)' :
          loyaltyTier === 'فضي' || loyaltyTier === 'Silver' ? 'var(--tier-silver, #524438)' : 'var(--tier-bronze, #7f7663)'
  }
}
