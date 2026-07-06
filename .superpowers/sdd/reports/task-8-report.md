# Task 8: i18n Keys - Report

**Status:** Completed

## Summary

Added 14 new `extract.*` internationalization keys to both the `zh` and `en` dictionaries in `src/i18n.tsx`. The `app.originalText` key was already present in both dictionaries and did not need to be added again.

### Keys added to `zh` dictionary
- `extract.title`, `extract.partyA`, `extract.partyB`, `extract.totalAmount`, `extract.currency`, `extract.paymentTerm`, `extract.advanceRate`, `extract.retentionRate`, `extract.warrantyPeriod`, `extract.acceptancePeriod`, `extract.contractTerm`, `extract.jurisdiction`, `extract.governingLaw`

### Keys added to `en` dictionary
- Same set of keys with English translations

## Verification

- `npx tsc --noEmit` passed with no errors.

## Files Modified

- `d:\Claude\test\contract-review-tool\src\i18n.tsx`
