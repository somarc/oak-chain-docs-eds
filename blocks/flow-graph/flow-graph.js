/**
 * Flow Graph block.
 *
 * Renders an interactive SVG flow diagram with optional animated packet replay.
 * Ported from oak-chain-docs/.vitepress/theme/components/FlowGraph.vue.
 *
 * Authoring contract (DA):
 *   | Flow Graph |
 *   | ---------- |
 *   | two-models |
 *
 * Optional second cell may carry configuration like `height: 340`.
 */

// House palette (DIRECTION.md): ivory nodes on graphite, brass highlights.
// SVG presentation attributes need literal colours; these mirror :root tokens.
const IVORY = '#ece6d8';
const IVORY_MUTED = '#b0aca3';
const IVORY_FAINT = '#8e8b84';
const BRASS = '#c8a35a';
const BRASS_LIGHT = '#e9d3a3';
const PLATE = '#1f2124';

const NODE_TYPES = {
  USER: { icon: 'U', color: IVORY },
  WALLET: { icon: 'W', color: BRASS },
  AUTHOR: { icon: 'A', color: IVORY },
  VALIDATOR: { icon: 'V', color: IVORY },
  CONSENSUS: { icon: 'C', color: IVORY },
  OAK_STORE: { icon: 'O', color: IVORY },
  ETHEREUM: { icon: '⟠', color: BRASS },
  CONTRACT: { icon: 'SC', color: BRASS },
  BLOB: { icon: 'BL', color: IVORY },
  SEGMENT: { icon: 'S', color: IVORY_MUTED },
  CONTENT: { icon: 'D', color: IVORY },
  SIGNATURE: { icon: 'SIG', color: BRASS },
  TRANSACTION: { icon: 'TX', color: BRASS },
  AEM: { icon: 'AEM', color: IVORY },
  CDN: { icon: 'CDN', color: IVORY_MUTED },
  PASSKEY: { icon: 'PK', color: BRASS },
  EDS: { icon: 'EDS', color: IVORY },
  AZURE: { icon: 'AZ', color: IVORY_MUTED },
};

const EDGE_COLORS = {
  DATA: IVORY_MUTED,
  CONTROL: IVORY_FAINT,
  PAYMENT: BRASS,
  ASYNC: IVORY_FAINT,
};

const FLOW_WIDTHS = {
  architecture: 800,
  'binary-storage': 850,
  consensus: 700,
  'proposal-flow': 1050,
  'gc-overview': 900,
  'gc-compaction': 950,
  'gc-generations': 900,
  'gc-cleanup': 900,
  'aem-integration': 900,
  'binary-flow': 950,
  'validator-auth': 800,
  'two-models': 950,
  'json-to-jcr': 900,
};

const FLOWS = {
  'two-models': {
    nodes: [
      ['apps', 'USER', 70, 80, 'Apps and scripts', 'HTTPS API with the validator token'],
      ['validators1', 'VALIDATOR', 280, 80, 'Validators', 'Raft consensus cluster'],
      ['ethereum1', 'ETHEREUM', 480, 80, 'Ethereum', 'Payment & verification'],
      ['label1', 'CONTENT', 680, 80, 'Model 1', 'Blockchain-Native (new apps)', 20],
      ['aem', 'AEM', 70, 260, 'AEM 6.5 LTS', 'Read-only /oak-chain mount'],
      ['http', 'CONSENSUS', 280, 260, 'HTTP mount', 'HTTP segment transfer'],
      ['validators2', 'VALIDATOR', 480, 260, 'Validators', 'Same cluster, different access'],
      ['label2', 'CONTENT', 680, 260, 'Model 2', 'AEM 6.5 LTS (read-only)', 20],
      ['blobs', 'BLOB', 280, 170, 'Blob store', 'Shared directory, S3, R2 or Azure Blob; addressed by SHA-256'],
    ],
    edges: [
      ['apps', 'validators1', 'DATA', 'HTTPS API'],
      ['validators1', 'ethereum1', 'PAYMENT', 'verify'],
      ['aem', 'http', 'DATA', 'mount'],
      ['http', 'validators2', 'DATA', 'segments'],
      ['validators1', 'blobs', 'ASYNC', 'blob id'],
      ['validators2', 'blobs', 'ASYNC', 'blob id'],
    ],
    sequence: [
      [['apps', 'validators1', BRASS]],
      [['validators1', 'ethereum1', BRASS]],
      [['validators1', 'blobs', IVORY]],
      [['aem', 'http', BRASS]],
      [['http', 'validators2', BRASS]],
      [['validators2', 'blobs', IVORY]],
    ],
  },
  'aem-integration': {
    nodes: [
      ['aem', 'AEM', 70, 180, 'AEM 6.5 LTS', 'Read-only /oak-chain mount'],
      ['composite', 'OAK_STORE', 220, 180, 'Composite Mount', 'Oak CompositeNodeStore'],
      ['local', 'SEGMENT', 220, 80, '/content (local)', 'Read-write local content'],
      ['http', 'CONSENSUS', 400, 180, 'HTTP mount', 'HTTP persistence layer'],
      ['validators', 'VALIDATOR', 580, 180, 'Validators', 'Raft consensus cluster'],
      ['oakchain', 'OAK_STORE', 580, 80, '/oak-chain (remote)', 'Read-only blockchain content'],
      ['ethereum', 'ETHEREUM', 750, 180, 'Ethereum', 'Settlement (local/sepolia mode)'],
    ],
    edges: [
      ['aem', 'composite', 'DATA', 'JCR API'],
      ['composite', 'local', 'DATA', 'read/write'],
      ['composite', 'http', 'ASYNC', 'read-only'],
      ['http', 'validators', 'DATA', 'segments'],
      ['validators', 'oakchain', 'DATA', 'serve'],
      ['validators', 'ethereum', 'PAYMENT', 'verify'],
    ],
    sequence: [
      [['aem', 'composite', BRASS]],
      [['composite', 'local', BRASS]],
      [['composite', 'http', IVORY]],
      [['http', 'validators', BRASS]],
      [['validators', 'oakchain', BRASS_LIGHT]],
      [['validators', 'ethereum', BRASS]],
    ],
  },
  write: {
    nodes: [
      ['author', 'AUTHOR', 70, 200, 'Author', 'Content editor (validator API or SDK)'],
      ['wallet', 'WALLET', 200, 100, 'Author Wallet', 'Signs content with secp256k1 key'],
      ['proposal', 'SIGNATURE', 200, 300, 'Write Proposal', 'Signed content change request'],
      ['leader', 'VALIDATOR', 380, 200, 'Raft Leader', 'Receives and validates proposals'],
      ['consensus', 'CONSENSUS', 520, 100, 'Log Replication', 'Proposal replicated to followers'],
      ['followers', 'VALIDATOR', 520, 300, 'Followers', 'Replicate and acknowledge'],
      ['commit', 'TRANSACTION', 660, 200, 'Commit', 'Ordered in the Raft log'],
      ['oak', 'OAK_STORE', 780, 200, 'Oak Stores', 'Every validator applies the write'],
    ],
    edges: [
      ['author', 'wallet', 'DATA', 'content'],
      ['author', 'proposal', 'DATA', 'changes'],
      ['wallet', 'proposal', 'CONTROL', 'sign'],
      ['proposal', 'leader', 'DATA', 'submit'],
      ['leader', 'consensus', 'CONTROL', 'append'],
      ['leader', 'followers', 'DATA', 'replicate'],
      ['consensus', 'commit', 'CONTROL', 'majority'],
      ['followers', 'commit', 'ASYNC', 'ack'],
      ['commit', 'oak', 'DATA', 'apply'],
    ],
    sequence: [
      [['author', 'wallet', BRASS]],
      [['author', 'proposal', BRASS]],
      [['wallet', 'proposal', BRASS_LIGHT]],
      [['proposal', 'leader', BRASS]],
      [['leader', 'consensus', BRASS_LIGHT], ['leader', 'followers', BRASS]],
      [['consensus', 'commit', BRASS_LIGHT], ['followers', 'commit', IVORY]],
      [['commit', 'oak', BRASS]],
    ],
  },
  payment: {
    nodes: [
      ['user', 'USER', 70, 180, 'Author', 'Signs the write (EIP-712)'],
      ['metamask', 'WALLET', 200, 180, 'Wallet', 'Sends the settlement transaction'],
      ['contract', 'CONTRACT', 360, 180, 'ValidatorPaymentV5', 'settleWrite or settleDelete for the proposal id'],
      ['event', 'ETHEREUM', 520, 100, 'ProposalSettledV5', 'Chain-backed modes only; mock mode simulates it'],
      ['validators', 'VALIDATOR', 650, 100, 'Validators', 'Read the settlement event'],
      ['authorize', 'SIGNATURE', 770, 230, 'Write admitted', 'Settlement matches the proposal id'],
    ],
    edges: [
      ['user', 'metamask', 'CONTROL', 'sign'],
      ['metamask', 'contract', 'PAYMENT', 'ETH'],
      ['contract', 'event', 'DATA', 'emit'],
      ['event', 'validators', 'DATA', 'read'],
      ['validators', 'authorize', 'CONTROL', 'admit'],
    ],
    sequence: [
      [['user', 'metamask', BRASS_LIGHT]],
      [['metamask', 'contract', BRASS]],
      [['contract', 'event', BRASS]],
      [['event', 'validators', BRASS]],
      [['validators', 'authorize', BRASS_LIGHT]],
    ],
  },
  'binary-storage': {
    nodes: [
      ['author', 'AUTHOR', 70, 180, 'Author', 'Signs the write; the file is attached'],
      ['leader', 'VALIDATOR', 240, 180, 'Leader', 'Checks the file against its signed SHA-256'],
      ['blobs', 'BLOB', 420, 90, 'Blob store', 'Shared directory, S3, R2 or Azure Blob'],
      ['consensus', 'CONSENSUS', 420, 270, 'Consensus', 'Orders the write with its blob id'],
      ['members', 'VALIDATOR', 600, 270, 'Every validator', 'Writes the record with an nt:file child, file'],
      ['reader', 'USER', 760, 180, 'Reader', '/api/blob/{id} with the token, or a signed URL'],
    ],
    edges: [
      ['author', 'leader', 'DATA', 'write + file'],
      ['leader', 'blobs', 'DATA', 'store file'],
      ['leader', 'consensus', 'CONTROL', 'propose'],
      ['consensus', 'members', 'CONTROL', 'replicate'],
      ['members', 'reader', 'ASYNC', 'blob id'],
      ['blobs', 'reader', 'DATA', 'download'],
    ],
    sequence: [
      [['author', 'leader', BRASS]],
      [['leader', 'blobs', BRASS_LIGHT]],
      [['leader', 'consensus', BRASS]],
      [['consensus', 'members', BRASS_LIGHT]],
      [['members', 'reader', IVORY], ['blobs', 'reader', BRASS]],
    ],
  },
  consensus: {
    nodes: [
      ['follower', 'VALIDATOR', 120, 140, 'Follower', 'Initial state, receives heartbeats'],
      ['candidate', 'CONSENSUS', 350, 80, 'Candidate', 'Election timeout, requests votes'],
      ['leader', 'VALIDATOR', 580, 140, 'Leader', 'Sends heartbeats, handles writes'],
      ['heartbeat', 'SIGNATURE', 350, 260, 'Heartbeat', 'AppendEntries RPC (empty)'],
      ['election', 'TRANSACTION', 120, 320, 'Election', 'RequestVote RPC to all nodes'],
    ],
    edges: [
      ['follower', 'candidate', 'CONTROL', 'timeout'],
      ['candidate', 'leader', 'CONTROL', 'majority votes'],
      ['candidate', 'follower', 'ASYNC', 'higher term'],
      ['leader', 'follower', 'ASYNC', 'higher term'],
      ['leader', 'heartbeat', 'DATA', 'send'],
      ['heartbeat', 'follower', 'DATA', 'reset timer'],
      ['follower', 'election', 'CONTROL', 'no heartbeat'],
      ['election', 'candidate', 'DATA', 'start'],
    ],
    sequence: [
      [['follower', 'election', BRASS_LIGHT]],
      [['election', 'candidate', BRASS]],
      [['follower', 'candidate', BRASS_LIGHT]],
      [['candidate', 'leader', BRASS_LIGHT]],
      [['leader', 'heartbeat', BRASS]],
      [['heartbeat', 'follower', BRASS]],
    ],
  },
  architecture: {
    nodes: [
      ['sling', 'AUTHOR', 110, 70, 'Author', 'Validator API or Oak Chain SDK'],
      ['ethereum', 'ETHEREUM', 470, 70, 'Ethereum', 'Settlement event in local or sepolia mode; not yet validated'],
      ['metamask', 'WALLET', 650, 70, 'MetaMask', 'Wallet for signing & payment'],
      ['validator2', 'VALIDATOR', 110, 310, 'Validator 2', 'Raft consensus node (Follower)'],
      ['validator1', 'VALIDATOR', 290, 190, 'Validator 1', 'Raft consensus node (Leader): stores binaries, verifies payment in its queue, orders the log'],
      ['validator3', 'VALIDATOR', 470, 190, 'Validator 3', 'Raft consensus node (Follower)'],
      ['blobs', 'BLOB', 470, 310, 'Blob store', 'Binary stored by the leader before the write is ordered'],
      ['readers', 'USER', 650, 190, 'Readers', 'Validator API with the token, or the AEM /oak-chain mount'],
    ],
    edges: [
      ['sling', 'validator1', 'DATA', 'write'],
      ['validator1', 'blobs', 'DATA', 'store binary'],
      ['metamask', 'ethereum', 'PAYMENT', 'pay'],
      ['ethereum', 'validator1', 'ASYNC', 'verify'],
      ['validator1', 'validator2', 'CONTROL', 'replicate'],
      ['validator1', 'validator3', 'CONTROL', 'replicate'],
      ['validator3', 'readers', 'DATA', 'read'],
    ],
    sequence: [
      [['sling', 'validator1', BRASS]],
      [['validator1', 'blobs', IVORY]],
      [['metamask', 'ethereum', BRASS]],
      [['ethereum', 'validator1', IVORY]],
      [['validator1', 'validator2', BRASS_LIGHT], ['validator1', 'validator3', BRASS_LIGHT]],
      [['validator3', 'readers', BRASS]],
    ],
  },
  'proposal-flow': {
    nodes: [
      ['author', 'AUTHOR', 70, 170, 'Author / Client', 'Submits write or delete proposal'],
      ['wallet', 'WALLET', 210, 86, 'Wallet + Signature', 'Signs proposal payload'],
      ['payment', 'CONTRACT', 380, 281, 'Settlement', 'On-chain settlement of the proposal id; mock mode simulates it'],
      ['ingress', 'VALIDATOR', 380, 170, 'Leader Ingress', 'Checks token, registration, signature and envelope; answers 202'],
      ['unverified', 'SEGMENT', 540, 60, 'Unverified Queue', 'Raw accepted proposals awaiting verifier pass'],
      ['verifier', 'CONSENSUS', 540, 170, 'Verifier Agents', 'Signature and settlement checks plus queue bookkeeping'],
      ['buffer', 'SEGMENT', 540, 281, 'Adaptive Buffer', 'Verified proposals await capacity-governed release'],
      ['packer', 'CONSENSUS', 710, 170, 'Adaptive Packer', 'Forms bounded message batches from ready work'],
      ['backpressure', 'VALIDATOR', 860, 86, 'Backpressure Gate', 'Caps in-flight sends and re-queues on timeout'],
      ['aeron', 'CONSENSUS', 860, 256, 'Aeron + Raft Log', 'Replicates batches to all validators'],
      ['commit', 'TRANSACTION', 980, 170, 'Deterministic Apply', 'Commit to Oak store + proposal persistence'],
    ],
    edges: [
      ['author', 'wallet', 'CONTROL', 'sign'],
      ['author', 'payment', 'PAYMENT', 'settle'],
      ['wallet', 'ingress', 'DATA', 'proposal'],
      ['payment', 'verifier', 'CONTROL', 'settlement'],
      ['ingress', 'unverified', 'DATA', 'enqueue'],
      ['unverified', 'verifier', 'CONTROL', 'dequeue'],
      ['verifier', 'buffer', 'DATA', 'stage verified work'],
      ['buffer', 'packer', 'CONTROL', 'capacity available'],
      ['packer', 'backpressure', 'CONTROL', 'batch send request'],
      ['backpressure', 'aeron', 'ASYNC', 'offer / retry'],
      ['aeron', 'commit', 'DATA', 'quorum commit'],
      ['commit', 'ingress', 'ASYNC', 'counters + status'],
    ],
    sequence: [
      [['author', 'wallet', BRASS_LIGHT], ['author', 'payment', BRASS]],
      [['wallet', 'ingress', BRASS]],
      [['ingress', 'unverified', BRASS]],
      [['unverified', 'verifier', BRASS_LIGHT], ['payment', 'verifier', IVORY]],
      [['verifier', 'buffer', BRASS]],
      [['buffer', 'packer', BRASS_LIGHT]],
      [['packer', 'backpressure', BRASS]],
      [['backpressure', 'aeron', IVORY]],
      [['aeron', 'commit', BRASS]],
      [['commit', 'ingress', BRASS_LIGHT]],
    ],
  },
  'gc-overview': {
    nodes: [
      ['trigger', 'CONSENSUS', 70, 220, 'GC Trigger', 'Leader observes the configured reclaim threshold'],
      ['leader', 'VALIDATOR', 210, 120, 'Raft Leader', 'Only leader can propose GC'],
      ['gc_proposal', 'SIGNATURE', 210, 320, 'GC Proposal', 'Signed compaction proposal'],
      ['raft', 'CONSENSUS', 400, 220, 'Raft Consensus', 'Proposal replicated to all validators'],
      ['deterministic', 'VALIDATOR', 400, 90, 'Deterministic', 'All nodes apply same GC'],
      ['local_gc', 'OAK_STORE', 400, 350, 'Local Compaction', 'Each validator compacts locally'],
      ['commit', 'TRANSACTION', 590, 220, 'Raft Commit', 'GC committed to consensus log'],
      ['reclaimed', 'CONTENT', 750, 220, 'Space Reclaimed', 'All validators reclaim same space'],
    ],
    edges: [
      ['trigger', 'leader', 'CONTROL', 'evaluate'],
      ['trigger', 'gc_proposal', 'DATA', 'store revision'],
      ['leader', 'gc_proposal', 'CONTROL', 'create'],
      ['gc_proposal', 'raft', 'DATA', 'broadcast'],
      ['raft', 'deterministic', 'CONTROL', 'replicate'],
      ['raft', 'local_gc', 'DATA', 'apply'],
      ['deterministic', 'commit', 'ASYNC', 'verify'],
      ['local_gc', 'commit', 'DATA', 'complete'],
      ['commit', 'reclaimed', 'DATA', 'finalize'],
    ],
    sequence: [
      [['trigger', 'leader', BRASS_LIGHT], ['trigger', 'gc_proposal', BRASS]],
      [['leader', 'gc_proposal', BRASS_LIGHT]],
      [['gc_proposal', 'raft', BRASS]],
      [['raft', 'deterministic', BRASS_LIGHT], ['raft', 'local_gc', BRASS]],
      [['deterministic', 'commit', IVORY], ['local_gc', 'commit', BRASS]],
      [['commit', 'reclaimed', BRASS]],
    ],
  },
  'gc-compaction': {
    nodes: [
      ['journal', 'CONTENT', 70, 240, 'Journal Head', 'Current repository state reference'],
      ['traverse', 'CONSENSUS', 200, 140, 'Tree Traversal', 'Walk content tree from root'],
      ['checkpoints', 'SIGNATURE', 200, 340, 'Checkpoints', 'Async indexing save points'],
      ['old_gen', 'SEGMENT', 370, 90, 'Old Generation', 'Segments in previous generation'],
      ['reachable', 'VALIDATOR', 370, 240, 'Reachability Check', 'Is segment referenced?'],
      ['garbage', 'TRANSACTION', 370, 390, 'Garbage', 'Unreachable segments (70-90%)'],
      ['copy', 'OAK_STORE', 540, 160, 'Copy Live Data', 'Write to new generation segments'],
      ['new_gen', 'SEGMENT', 700, 160, 'New Generation', 'Compacted segments (10-30%)'],
      ['new_journal', 'CONTENT', 700, 320, 'New Journal', 'Updated head reference'],
    ],
    edges: [
      ['journal', 'traverse', 'DATA', 'root'],
      ['journal', 'checkpoints', 'DATA', 'refs'],
      ['traverse', 'old_gen', 'CONTROL', 'read'],
      ['checkpoints', 'reachable', 'DATA', 'mark'],
      ['old_gen', 'reachable', 'DATA', 'check'],
      ['reachable', 'garbage', 'ASYNC', 'unreachable'],
      ['reachable', 'copy', 'DATA', 'live'],
      ['copy', 'new_gen', 'DATA', 'write'],
      ['new_gen', 'new_journal', 'CONTROL', 'commit'],
      ['traverse', 'copy', 'CONTROL', 'compact'],
    ],
    sequence: [
      [['journal', 'traverse', BRASS], ['journal', 'checkpoints', BRASS]],
      [['traverse', 'old_gen', BRASS_LIGHT]],
      [['checkpoints', 'reachable', BRASS], ['old_gen', 'reachable', BRASS]],
      [['reachable', 'garbage', IVORY_FAINT]],
      [['reachable', 'copy', BRASS], ['traverse', 'copy', BRASS_LIGHT]],
      [['copy', 'new_gen', BRASS]],
      [['new_gen', 'new_journal', BRASS_LIGHT]],
    ],
  },
  'gc-generations': {
    nodes: [
      ['gen1', 'SEGMENT', 90, 130, 'Generation 1', 'Oldest generation (to be deleted)'],
      ['gen2', 'SEGMENT', 90, 320, 'Generation 2', 'Previous generation (retained)'],
      ['gen3', 'OAK_STORE', 280, 225, 'Generation 3', 'Current generation (active)'],
      ['gc_cycle', 'CONSENSUS', 470, 130, 'GC Cycle', 'Compaction creates new generation'],
      ['gen4', 'OAK_STORE', 660, 225, 'Generation 4', 'New generation after GC'],
      ['delete', 'TRANSACTION', 470, 320, 'Delete Gen 1', 'Oldest generation removed'],
      ['retain', 'VALIDATOR', 660, 370, 'Retain 2 Gens', 'Safety buffer for readers'],
    ],
    edges: [
      ['gen1', 'gc_cycle', 'ASYNC', 'mark old'],
      ['gen2', 'gen3', 'DATA', 'refs'],
      ['gen3', 'gc_cycle', 'DATA', 'compact'],
      ['gc_cycle', 'gen4', 'DATA', 'create'],
      ['gc_cycle', 'delete', 'CONTROL', 'cleanup'],
      ['delete', 'gen1', 'CONTROL', 'remove'],
      ['gen2', 'retain', 'ASYNC', 'keep'],
      ['gen4', 'retain', 'DATA', 'new current'],
    ],
    sequence: [
      [['gen1', 'gc_cycle', IVORY]],
      [['gen2', 'gen3', BRASS]],
      [['gen3', 'gc_cycle', BRASS]],
      [['gc_cycle', 'gen4', BRASS]],
      [['gc_cycle', 'delete', BRASS_LIGHT]],
      [['delete', 'gen1', IVORY_FAINT]],
      [['gen2', 'retain', IVORY], ['gen4', 'retain', BRASS]],
    ],
  },
  'gc-cleanup': {
    nodes: [
      ['tar_files', 'SEGMENT', 70, 205, 'TAR Files', 'Segment archive files on disk'],
      ['scan', 'CONSENSUS', 210, 110, 'Scan TAR', 'Check each segment in TAR'],
      ['live_segs', 'OAK_STORE', 210, 300, 'Live Segments', 'Still referenced by current gen'],
      ['dead_segs', 'TRANSACTION', 390, 205, 'Dead Segments', 'Not referenced, reclaimable'],
      ['rewrite', 'VALIDATOR', 390, 350, 'Rewrite TAR', 'Copy live segments to new TAR'],
      ['mark', 'SIGNATURE', 560, 110, 'Mark Deletable', 'TAR file marked for removal'],
      ['reaper', 'CONSENSUS', 560, 300, 'File Reaper', 'Background deletion thread'],
      ['deleted', 'CONTENT', 730, 205, 'Files Deleted', 'Disk space reclaimed'],
    ],
    edges: [
      ['tar_files', 'scan', 'DATA', 'iterate'],
      ['tar_files', 'live_segs', 'DATA', 'check refs'],
      ['scan', 'dead_segs', 'CONTROL', 'unreachable'],
      ['live_segs', 'rewrite', 'DATA', 'if partial'],
      ['dead_segs', 'mark', 'CONTROL', 'empty TAR'],
      ['rewrite', 'mark', 'ASYNC', 'old TAR'],
      ['mark', 'reaper', 'CONTROL', 'queue'],
      ['reaper', 'deleted', 'DATA', 'unlink'],
    ],
    sequence: [
      [['tar_files', 'scan', BRASS], ['tar_files', 'live_segs', BRASS]],
      [['scan', 'dead_segs', BRASS_LIGHT]],
      [['live_segs', 'rewrite', BRASS]],
      [['dead_segs', 'mark', BRASS_LIGHT], ['rewrite', 'mark', IVORY]],
      [['mark', 'reaper', BRASS_LIGHT]],
      [['reaper', 'deleted', BRASS]],
    ],
  },
  'binary-flow': {
    nodes: [
      ['oakchain', 'OAK_STORE', 70, 200, 'Oak Chain', 'The record\'s file child references the blob'],
      ['blobid', 'SIGNATURE', 220, 110, 'Blob id', 'SHA-256 of the file, plus its length'],
      ['blobs', 'BLOB', 220, 290, 'Blob store', 'Shared directory, S3, R2 or Azure Blob'],
      ['binary', 'CONTENT', 400, 200, 'Binary', 'The file the wallet signed'],
      ['api', 'VALIDATOR', 580, 200, '/api/blob/{id}', 'Validator token or signed URL'],
      ['user', 'USER', 750, 200, 'Reader', 'Downloads the file'],
      ['verify', 'SIGNATURE', 750, 100, 'Verify', 'SHA-256 of the file = blob id?'],
    ],
    edges: [
      ['oakchain', 'blobid', 'DATA', 'records'],
      ['oakchain', 'blobs', 'ASYNC', 'references'],
      ['blobs', 'binary', 'DATA', 'stores'],
      ['blobid', 'binary', 'CONTROL', 'addresses'],
      ['binary', 'api', 'DATA', 'serve'],
      ['api', 'user', 'DATA', 'download'],
      ['user', 'verify', 'CONTROL', 'hash'],
      ['blobid', 'verify', 'ASYNC', 'compare'],
    ],
    sequence: [
      [['oakchain', 'blobid', BRASS_LIGHT]],
      [['oakchain', 'blobs', IVORY]],
      [['blobs', 'binary', BRASS]],
      [['blobid', 'binary', BRASS_LIGHT]],
      [['binary', 'api', BRASS]],
      [['api', 'user', IVORY]],
      [['user', 'verify', BRASS_LIGHT]],
      [['blobid', 'verify', IVORY]],
    ],
  },
  'validator-auth': {
    nodes: [
      ['operator', 'USER', 70, 180, 'Operator', 'Holds the validator token'],
      ['token', 'SIGNATURE', 220, 180, 'Validator token', 'auth.token, the same on every validator'],
      ['header', 'SIGNATURE', 400, 100, 'Authorization', 'Raw token or Bearer <token>'],
      ['api', 'VALIDATOR', 700, 100, 'API routes', 'Every route except /health and /health/local'],
      ['login', 'VALIDATOR', 400, 260, '/login', 'Browser sign-in with the token'],
      ['cookie', 'SIGNATURE', 560, 260, 'Session cookie', 'HMAC-signed, HttpOnly, SameSite=Strict'],
      ['validatorUi', 'CONTENT', 700, 180, 'Validator UI', 'Dashboard, /explorer, /console'],
    ],
    edges: [
      ['operator', 'token', 'CONTROL', 'holds'],
      ['token', 'header', 'DATA', 'send'],
      ['header', 'api', 'CONTROL', 'admits'],
      ['token', 'login', 'DATA', 'sign in'],
      ['login', 'cookie', 'CONTROL', 'sets'],
      ['cookie', 'validatorUi', 'DATA', 'opens'],
    ],
    sequence: [
      [['operator', 'token', BRASS_LIGHT]],
      [['token', 'header', BRASS], ['token', 'login', BRASS]],
      [['header', 'api', BRASS_LIGHT], ['login', 'cookie', BRASS_LIGHT]],
      [['cookie', 'validatorUi', IVORY]],
    ],
  },
  'json-to-jcr': {
    nodes: [
      ['json', 'CONTENT', 70, 110, 'message JSON', '{"title": ..., "payload": {...}}'],
      ['parser', 'SEGMENT', 220, 110, 'JSON Parser', 'Parse; check names and declared types'],
      ['mapper', 'CONTENT', 370, 110, 'Mapping Rules', 'Shape types first; objects → nodes'],
      ['jcr', 'OAK_STORE', 520, 110, 'Record', 'nt:unstructured, with jcr:title'],
      ['props', 'CONTENT', 700, 60, 'Properties', 'Typed scalars + one-type arrays', 22],
      ['children', 'CONTENT', 700, 160, 'Child Nodes', 'Nested objects, 3 levels below the record', 22],
      ['wallet', 'WALLET', 70, 300, 'Wallet', '0x...'],
      ['org', 'AUTHOR', 220, 300, 'Organization', 'Brand scope'],
      ['ctype', 'CONTENT', 370, 300, 'Content Type', 'Its genesis shape picks the collection'],
      ['time', 'TRANSACTION', 520, 300, 'Record Name', '{contentType}-{createdAt}-{id8}'],
      ['path', 'SEGMENT', 670, 300, 'Path Builder', 'Shard + wallet + org + collection'],
      ['pathOut', 'OAK_STORE', 820, 300, 'Content Path', '/oak-chain/.../content/{collection}/*', 24],
    ],
    edges: [
      ['json', 'parser', 'DATA', 'parse'],
      ['parser', 'mapper', 'CONTROL', 'apply rules'],
      ['mapper', 'jcr', 'DATA', 'materialize'],
      ['jcr', 'props', 'DATA', 'scalars'],
      ['jcr', 'children', 'DATA', 'objects'],
      ['wallet', 'path', 'CONTROL', 'wallet'],
      ['org', 'path', 'CONTROL', 'org'],
      ['ctype', 'path', 'CONTROL', 'type'],
      ['time', 'path', 'CONTROL', 'time'],
      ['path', 'pathOut', 'DATA', 'derive'],
      ['pathOut', 'jcr', 'ASYNC', 'location'],
    ],
    sequence: [
      [['json', 'parser', BRASS]],
      [['parser', 'mapper', BRASS_LIGHT]],
      [['mapper', 'jcr', BRASS]],
      [['jcr', 'props', IVORY], ['jcr', 'children', IVORY]],
      [['wallet', 'path', BRASS], ['org', 'path', BRASS_LIGHT]],
      [['ctype', 'path', BRASS], ['time', 'path', BRASS_LIGHT]],
      [['path', 'pathOut', BRASS]],
      [['pathOut', 'jcr', IVORY]],
    ],
  },
};

const SVG_NS = 'http://www.w3.org/2000/svg';
const DEFAULT_RADIUS = 28;

function buildNode(spec) {
  const [id, type, x, y, label, description, radius] = spec;
  const t = NODE_TYPES[type] || NODE_TYPES.CONTENT;
  return {
    id,
    type,
    x,
    y,
    label,
    description,
    icon: t.icon,
    color: t.color,
    radius: radius || DEFAULT_RADIUS,
  };
}

function buildEdge(spec) {
  const [from, to, type, label] = spec;
  return {
    from, to, type, label, color: EDGE_COLORS[type] || EDGE_COLORS.DATA,
  };
}

function edgeGeometry(edge, nodes) {
  const a = nodes.find((n) => n.id === edge.from);
  const b = nodes.find((n) => n.id === edge.to);
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const dist = Math.sqrt(dx * dx + dy * dy) || 1;
  const offA = a.radius + 8;
  const offB = b.radius + 8;
  const sx = a.x + (dx / dist) * offA;
  const sy = a.y + (dy / dist) * offA;
  const ex = b.x - (dx / dist) * offB;
  const ey = b.y - (dy / dist) * offB;
  const mx = (sx + ex) / 2;
  const my = (sy + ey) / 2;
  const cv = 0.2;
  const cx = mx - dy * cv;
  const cy = my + dx * cv;
  return {
    sx, sy, ex, ey, cx, cy, mx: cx, my: cy - 12,
  };
}

function dasharray(type) {
  if (type === 'CONTROL') return '8 4';
  if (type === 'ASYNC') return '4 4';
  return 'none';
}

function svgEl(name, attrs = {}, text = null) {
  const el = document.createElementNS(SVG_NS, name);
  Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
  if (text != null) el.textContent = text;
  return el;
}

// Former flow names that pages may still author; they render the flow that replaced them.
const FLOW_ALIASES = { ipfs: 'binary-storage' };

function renderFlow(container, authoredName) {
  const flowName = FLOW_ALIASES[authoredName] || authoredName;
  const flow = FLOWS[flowName];
  if (!flow) {
    container.textContent = `Unknown flow: ${flowName}`;
    return null;
  }
  const nodes = flow.nodes.map(buildNode);
  const edges = flow.edges.map(buildEdge);
  const width = FLOW_WIDTHS[flowName] || 850;
  const height = 360;

  const svg = svgEl('svg', {
    viewBox: `0 0 ${width} ${height}`,
    class: 'flow-graph-svg',
    role: 'img',
    'aria-label': `Flow diagram: ${flowName.replaceAll('-', ' ')}`,
  });

  // defs
  const defs = svgEl('defs');
  const marker = svgEl('marker', {
    id: `flow-arrow-${flowName}`, markerWidth: 10, markerHeight: 7, refX: 9, refY: 3.5, orient: 'auto',
  });
  marker.appendChild(svgEl('polygon', { points: '0 0, 10 3.5, 0 7', fill: IVORY_MUTED }));
  defs.appendChild(marker);
  svg.appendChild(defs);

  // edges
  const edgeGroup = svgEl('g', { class: 'flow-graph-edges' });
  edges.forEach((edge) => {
    const g = edgeGeometry(edge, nodes);
    edgeGroup.appendChild(svgEl('path', {
      d: `M ${g.sx} ${g.sy} Q ${g.cx} ${g.cy} ${g.ex} ${g.ey}`,
      fill: 'none',
      stroke: edge.color,
      'stroke-width': 2,
      'stroke-dasharray': dasharray(edge.type),
      'marker-end': `url(#flow-arrow-${flowName})`,
      class: 'flow-graph-edge',
    }));
    if (edge.label) {
      edgeGroup.appendChild(svgEl('text', {
        x: g.mx, y: g.my, 'text-anchor': 'middle', class: 'flow-graph-edge-label',
      }, edge.label));
    }
  });
  svg.appendChild(edgeGroup);

  // nodes
  const nodeGroup = svgEl('g', { class: 'flow-graph-nodes' });
  nodes.forEach((node) => {
    const g = svgEl('g', {
      transform: `translate(${node.x}, ${node.y})`,
      class: 'flow-graph-node',
      'data-node-id': node.id,
      tabindex: '0',
      role: 'img',
      'aria-label': `${node.label}. ${node.description}`,
    });
    g.appendChild(svgEl('circle', {
      r: node.radius + 8, fill: 'none', stroke: node.color, 'stroke-width': 1, class: 'flow-graph-node-glow',
    }));
    g.appendChild(svgEl('circle', {
      r: node.radius, fill: PLATE, stroke: node.color, 'stroke-width': 2, class: 'flow-graph-node-circle',
    }));
    g.appendChild(svgEl('text', {
      'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-size': 18, class: 'flow-graph-node-icon',
    }, node.icon));
    g.appendChild(svgEl('text', {
      'text-anchor': 'middle', y: node.radius + 18, class: 'flow-graph-node-label',
    }, node.label));
    nodeGroup.appendChild(g);
  });
  svg.appendChild(nodeGroup);

  // packets layer
  const packetGroup = svgEl('g', { class: 'flow-graph-packets' });
  svg.appendChild(packetGroup);

  // info panel
  const info = document.createElement('div');
  info.className = 'flow-graph-info';
  info.hidden = true;

  function showInfo(node) {
    info.innerHTML = `
      <div class="flow-graph-info-header">
        <span class="flow-graph-info-icon">${node.icon}</span>
        <span class="flow-graph-info-title">${node.label}</span>
      </div>
      ${node.description ? `<p class="flow-graph-info-desc">${node.description}</p>` : ''}
    `;
    info.hidden = false;
  }

  function hideInfo() { info.hidden = true; }

  nodeGroup.querySelectorAll('.flow-graph-node').forEach((g) => {
    const id = g.getAttribute('data-node-id');
    const node = nodes.find((n) => n.id === id);
    g.addEventListener('mouseenter', () => showInfo(node));
    g.addEventListener('focus', () => showInfo(node));
    g.addEventListener('mouseleave', hideInfo);
    g.addEventListener('blur', hideInfo);
  });

  container.appendChild(svg);
  container.appendChild(info);

  return {
    svg, packetGroup, nodes, flow,
  };
}

function animateFlow({ packetGroup, nodes, flow }) {
  const seq = flow.sequence || [];
  const stepDuration = 600;
  const stepGap = 200;

  function packet(fromId, toId, color) {
    return new Promise((resolve) => {
      const a = nodes.find((n) => n.id === fromId);
      const b = nodes.find((n) => n.id === toId);
      if (!a || !b) { resolve(); return; }
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const dist = Math.sqrt(dx * dx + dy * dy) || 1;
      const offA = a.radius + 8;
      const offB = b.radius + 8;
      const sx = a.x + (dx / dist) * offA;
      const sy = a.y + (dy / dist) * offA;
      const ex = b.x - (dx / dist) * offB;
      const ey = b.y - (dy / dist) * offB;
      const cv = 0.2;
      const cx = (sx + ex) / 2 - dy * cv;
      const cy = (sy + ey) / 2 + dx * cv;

      const dot = svgEl('circle', {
        cx: sx, cy: sy, r: 6, fill: color, class: 'flow-graph-packet',
      });
      packetGroup.appendChild(dot);
      const start = performance.now();
      function step(now) {
        const t = Math.min((now - start) / stepDuration, 1);
        const u = 1 - t;
        const x = u * u * sx + 2 * u * t * cx + t * t * ex;
        const y = u * u * sy + 2 * u * t * cy + t * t * ey;
        dot.setAttribute('cx', x);
        dot.setAttribute('cy', y);
        if (t < 1) {
          requestAnimationFrame(step);
        } else {
          dot.remove();
          resolve();
        }
      }
      requestAnimationFrame(step);
    });
  }

  const wait = (ms) => new Promise((r) => { setTimeout(r, ms); });
  return seq.reduce(
    (chain, step) => chain
      .then(() => Promise.all(step.map(([from, to, color]) => packet(from, to, color))))
      .then(() => wait(stepGap)),
    Promise.resolve(),
  );
}

export default function decorate(block) {
  // Extract flow name from first cell.
  const cells = block.querySelectorAll(':scope > div > div');
  const flowName = (cells[0]?.textContent || 'two-models').trim();

  block.textContent = '';
  block.classList.add(`flow-graph-${flowName}`);

  const wrapper = document.createElement('div');
  wrapper.className = 'flow-graph-wrapper';

  const controls = document.createElement('div');
  controls.className = 'flow-graph-controls';
  const playBtn = document.createElement('button');
  playBtn.type = 'button';
  playBtn.className = 'flow-graph-play';
  playBtn.innerHTML = '<span aria-hidden="true">▶</span><span>Play animation</span>';
  controls.appendChild(playBtn);

  const stage = document.createElement('div');
  stage.className = 'flow-graph-stage';

  wrapper.append(controls, stage);
  block.appendChild(wrapper);

  const ctx = renderFlow(stage, flowName);
  if (!ctx) {
    playBtn.disabled = true;
    return;
  }

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    controls.hidden = true;
    return;
  }

  let running = false;
  playBtn.addEventListener('click', async () => {
    if (running) return;
    running = true;
    playBtn.disabled = true;
    playBtn.querySelector('span:last-child').textContent = 'Playing…';
    try {
      await animateFlow(ctx);
    } finally {
      running = false;
      playBtn.disabled = false;
      playBtn.querySelector('span:last-child').textContent = 'Play animation';
    }
  });
}
