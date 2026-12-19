# Oak Chain Docs live-release gate

**Status:** OPEN (2026-10-30, owner decision) · code and content  
**Applies to:** `oak-chain-docs-eds` DA content, code, generated index/sitemap state, and live route ownership  
**Decision source:** *Oak Chain × x402 Decision Memo*, Revision 3 — paid-action centering, 2026-07-18

**2026-10-30, owner decisions:** first, code changes may merge to `main` (which updates live code). Later the same day, after the docs audit, consolidation (29 to 21 pages) and the technical-manual redesign were reviewed on preview, the owner approved publishing the amended content to live, rebuilding the index and sitemap, and unpublishing the retired and orphan routes.

**2026-11-02, owner approvals:** publish the rewritten `/guide/aem-integration` as the official AEM 6.5 LTS path (read-only `/oak-chain` mount from `oak-chain-connector/mount`), then its validator-GC and maintenance update; publish the matching AEM corrections on `/faq`, `/how-it-works`, `/architecture`, `/guide/consensus`, `/guide/content-consumption`, `/status`, `/`, `/guide/`, `/thesis` and `/nav`; and correct the flow-graph labels that named the AEM Connector as a write path.

**2026-12-18, owner approval:** publish the docs-audit corrections on 21 pages (`/`, `/how-it-works`, `/architecture`, `/status`, `/faq`, `/thesis`, `/guide/`, `/guide/quickstart`, `/guide/api`, `/guide/auth`, `/guide/testnet`, `/guide/smart-contract`, `/guide/paths`, `/guide/aem-integration`, `/guide/binaries`, `/guide/content-consumption`, `/guide/consensus`, `/operators/`, `/operators/write-pipeline`, `/operators/segment-gc`, `/operators/reports/2026-02-07-overnight-finalization-gap`), checked against jackrabbit-oak trunk `45e8688709` (IPFS removed, validator token required, EIP-712 admission envelope, OSGi `.cfg.json` configuration), and merge PR #9 (flow graphs and system map) with them.

**2026-12-19, owner approval:** publish the new `/clusters` page (Clusters of Clusters: shard routes, federation, cross-cluster reads, the mount tokens, measured runs) with its link on `/nav`, pointers and evidence on `/architecture`, `/status` and `/operators/`, and on `/operators/segment-gc` the token note plus corrected TAR-suffix and generation rules, once jackrabbit-oak #53 (shard and federation mount tokens, journal fix) was on trunk. Published after it merged as `2982fe800c`; the query index and sitemap picked up `/clusters` on publish.

**2026-12-19, owner approval ("publish live. full trust"):** publish the genesis 2.4.0 record-storage corrections on 14 pages (`/architecture`, `/faq`, `/how-it-works`, `/status`, `/guide/aem-integration`, `/guide/auth`, `/guide/binaries`, `/guide/consensus`, `/guide/content-consumption`, `/guide/paths`, `/guide/quickstart`, `/guide/smart-contract`, `/operators/`, `/operators/write-pipeline`), checked against jackrabbit-oak trunk `95c88f6f87` (PR #52, unchanged in these files at `2982fe800c`), and merge the flow-graph label fix (record bytes in an `nt:file` child, no `jcr:blobId`) with them.

**2026-12-19, owner approval ("Publish after the genesis 2.4.1 fix lands"):** publish the genesis 2.4.1 follow-up on `/guide/binaries`, `/guide/content-consumption`, `/guide/paths` and `/operators/` (blob id read from `jcr:data` on a record's `file/jcr:content` node and percent-encoded in URLs, inline ids answered by `download-url`, `2.4.1` on trunk), checked against jackrabbit-oak trunk `009762d9f9` after the live check on the local three-validator cluster passed 64 of 64.

**2026-12-19, under the same owner approvals:** publish the inline-blob-id correction on `/guide/binaries` and `/guide/content-consumption`: an id starting with `0x` is the content itself and is decoded rather than requested, because near 4 KB it no longer fits in a URL (`414 URI Too Long`, found live on trunk `009762d9f9`); inline limits are the data stores' defaults (4,096 bytes for `file`, 16 KB for S3, R2 and Azure).

The x402 evidence list below no longer gates publication; it remains the bar for any page that claims paid actions over HTTP 402 are implemented. `/status` is where demonstrated versus not-yet-validated work is stated.

**Recorded drift:** on 2026-10-24 between 14:55 and 14:57 GMT, 16 pages and `/nav` were republished to live while this gate was closed (admin status `live.lastModified`). Their live content is identical to preview; the operator is unknown.

## Allowed while the gate is closed

- Change DA source through the governed local `da-cli`.
- Preview changed pages on a feature code branch (`*.aem.page`).
- Run read-only audits, freshness checks, route classification, visual review, and tests.
- Prepare code and content pull requests.

## Prohibited while the gate is closed

- `da publish`
- `da deploy`
- live query-index or sitemap rebuilds
- live route cleanup/unpublish operations
- any other operation that changes `*.aem.live`

The existing live site must remain unchanged. In particular, stale live-only routes may be classified and documented but not cleaned until this gate opens.

## x402 implementation evidence required to open the gate

The Oak Chain implementation must satisfy the decision memo rather than merely return HTTP status 402. Required evidence includes:

1. `OakActionV1`, canonical encoding, and network-independent `operationId`.
2. x402 V2 `PAYMENT-REQUIRED`, `PAYMENT-SIGNATURE`, and `PAYMENT-RESPONSE` handling at the HTTP action-admission boundary.
3. Exact binding between the payment quote/identifier and the normalized Oak action.
4. Durable payment/action ledger and outbox with replay-safe uniqueness constraints.
5. Independent settlement verification and an explicit inclusion/finality policy.
6. Exactly-once recovery across timeout, restart, duplicate request, and leader failover.
7. Test-cluster proof that one settled payment admits one canonical write or delete and that all validators converge.
8. An Oak receipt correlating settlement evidence, `operationId`, consensus state, and durable Oak head.
9. Reconciliation/refund or credit behavior for paid actions that cannot be fulfilled.
10. A reviewed production settlement profile and bounded canary/rollback plan.

## Final release checks after x402 implementation

- Reconcile DA copy with the verified implementation and remove temporary “not deployed” or “reference path” wording only where evidence permits.
- Run full feature-branch page, block, metadata, accessibility, link, freshness, sitemap, index, and route-ownership audits.
- Review the feature preview visually.
- Obtain explicit human approval for live publication and orphan-route cleanup.

No item in this file authorizes live publication by itself.
