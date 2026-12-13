// ---------------------------------------------------------------------------
// Project detail pages (/projects/:slug). One entry per project in profile.ts.
// Every section is optional: leave a field out and its section is hidden.
// Content follows each project's repository (README and SQL), which is newer than the
// write-ups. Lines marked TODO are inferences: check them.
// ---------------------------------------------------------------------------
import type { ImageMetadata } from 'astro';
import pipelineOverview from '../assets/images/dashboard/pipeline_overview.png';
import slaCompliance from '../assets/images/dashboard/sla_complience.png';
import deadLetterQueue from '../assets/images/dashboard/dead_letter_queue.png';
import alertImg from '../assets/images/dashboard/alert.png';

export type Variant = 'platform' | 'application' | 'notebook';
export type LayerColor = 'bronze' | 'silver' | 'gold' | 'neutral';

export interface DocMetric {
  icon?: string;
  value: string;
  label: string;
  context: string;
}

/** JSON-driven pipeline diagram (see components/doc/PipelineDiagram.astro). */
export interface DiagramSpec {
  columns: { id: string; label: string; layer: LayerColor }[];
  /** Lanes top to bottom. `control` lanes are dashed and muted. */
  lanes: { id: string; label: string; kind: 'control' | 'data' }[];
  nodes: {
    id: string;
    col: string;
    lane: string; // lane id, or 'error' for the error row under the data lane
    row?: number; // vertical slot inside the lane (fractions allowed)
    label: string;
    sub?: string;
    icon?: string;
    layer: LayerColor;
    tip?: string; // one-line hover tooltip
    card?: string; // id of the §03 layer card this node scrolls to
  }[];
  edges: { from: string; to: string; kind?: 'data' | 'control' | 'error'; paths?: string[] }[];
  /** Translucent horizontal band across columns, e.g. row-level security. */
  bands?: { label: string; fromCol: string; toCol: string; link?: string }[];
  /** Optional path toggle, e.g. All | Batch | Stream. */
  paths?: { id: string; label: string }[];
}

export interface ProjectDoc {
  slug: string;
  variant: Variant;
  type: 'PERSONAL BUILD' | 'WORK' | 'ACADEMIC' | 'ANALYSIS';
  dataTag?: string; // e.g. 'SYNTHETIC DATA'
  statusTag?: 'LIVE' | 'ARCHIVED';
  title: string;
  subtitle: string;
  domains: string[];
  date: string; // human format, e.g. 'Jan 2026'
  role: string;
  duration?: string;
  repo?: string;
  relatedPost?: string; // blog post id

  snapshot: DocMetric[]; // exactly 4
  runSummary: { k: string; v: string }[];
  techCategories: { name: string; items: string[] }[];
  diagram?: DiagramSpec;

  problem?: { context: string; failures: { label: string; impact: string }[] };
  solution?: { text: string; steps: { label: string; detail: string; nodes?: string[] }[] };
  layers?: {
    id: string;
    name: string;
    layer: LayerColor;
    what: string;
    objects: { name: string; type: string; purpose: string }[];
    tech: string[];
  }[];
  tenantDemo?: { columns: string[]; rows: { tenant: string; cells: string[] }[]; tenants: string[] };
  decisions?: { title: string; area: string; decision: string; why: string; tradeoff: string; rejected: string }[];
  code?: { file: string; lang: string; code: string; notes?: { line: number; text: string }[] }[];
  checks?: {
    counters: { value: string; label: string }[];
    rows: { name: string; layer: string; type: string; count?: string; status: 'pass' | 'warn' | 'fail' }[];
    ciLane?: string[]; // steps; the one named 'gate' is drawn gold
  };
  screenshots?: { src: ImageMetadata; caption: string; alt: string }[];
  beforeAfter?: { label: string; before: number; after: number; unit: string; context: string }[];
  results?: DocMetric[];
  lessons?: { title: string; items: string[] }[];

  // Variant B (application)
  screens?: { src: ImageMetadata; caption: string; alt: string }[];
  modelPipeline?: { label: string; io: string }[];
  // Variant C (notebook)
  dataset?: { facts: { k: string; v: string }[]; schema: { name: string; type: string; nulls: number }[] };
  questions?: string[];
  cleaning?: { examples: { column: string; raw: string; clean: string }[]; nulls: { column: string; pct: number }[] };
  method?: string[];
  findings?: { src: ImageMetadata; title: string; takeaway: string; alt: string }[];
  takeaways?: string[];
}

// ---------------------------------------------------------------------------

const dataVelocity: ProjectDoc = {
  slug: 'datavelocity',
  variant: 'platform',
  type: 'PERSONAL BUILD',
  dataTag: 'SYNTHETIC DATA',
  title: 'DataVelocity',
  subtitle: 'Metadata-driven Lambda architecture that runs batch files and Kafka events through the same Snowflake procedures.',
  domains: ['Data Engineering', 'Streaming'],
  date: 'Jan 2026',
  role: 'Solo · design & build',
  duration: '3 months',
  repo: 'https://github.com/Pathakdarshan12/DataVelocity-metadata-driven-lambda-platform',
  relatedPost: 'datavelocity',

  snapshot: [
    { icon: 'zap', value: '< 15 s', label: 'Streaming latency', context: 'Kafka → Gold, with DQ and SCD2' },
    { icon: 'activity', value: '5.3 s', label: 'Median latency', context: 'p95 11.4 s · 3 min run at 17.5 events/s' },
    { icon: 'shield', value: '8 / 8', label: 'Recovery tests pass', context: 'replay, late events, worker crash' },
    { icon: 'layers', value: '10+', label: 'Entities', context: 'synthetic food-delivery domain' },
  ],
  runSummary: [
    { k: 'architecture', v: 'Lambda (unified)' },
    { k: 'ingestion', v: 'CSV batch · Kafka stream' },
    { k: 'layers', v: 'Bronze · Silver · Gold · Marts' },
    { k: 'checks', v: '4 validation types' },
    { k: 'entities', v: '10+' },
    { k: 'orchestration', v: 'Snowflake Tasks + Streams' },
    { k: 'status', v: 'Personal build' },
  ],
  techCategories: [
    { name: 'Ingestion', items: ['Apache Kafka', 'Kafka Connect', 'Snowpipe Streaming', 'Docker Compose'] },
    { name: 'Warehouse', items: ['Snowflake', 'Streams (CDC)', 'Tasks'] },
    { name: 'Transformation', items: ['SQL stored procedures', 'MERGE', 'SHA2 hashing'] },
    { name: 'Quality & ops', items: ['DQ_CONFIG rules', 'SLA checks', 'Dead-letter queue', 'PII masking policies'] },
    { name: 'Serving', items: ['20 mart views', 'Streamlit', 'Python'] },
  ],

  diagram: {
    columns: [
      { id: 'sources', label: 'Sources', layer: 'bronze' },
      { id: 'ingest', label: 'Ingest', layer: 'bronze' },
      { id: 'bronze', label: 'Bronze', layer: 'bronze' },
      { id: 'silver', label: 'Silver', layer: 'silver' },
      { id: 'gold', label: 'Gold', layer: 'gold' },
      { id: 'serve', label: 'Serve', layer: 'gold' },
    ],
    lanes: [
      { id: 'control', label: 'Control plane', kind: 'control' },
      { id: 'data', label: 'Data plane', kind: 'data' },
    ],
    nodes: [
      { id: 'cfg', col: 'ingest', lane: 'control', label: 'Metadata config', sub: 'COMMON.* tables', icon: 'table', layer: 'neutral', tip: 'File formats, column mappings and DQ rules live in config tables', card: 'control' },
      { id: 'orch', col: 'silver', lane: 'control', label: 'SP_ETL_MASTER', sub: 'orchestrator', icon: 'workflow', layer: 'neutral', tip: 'Runs Bronze → Silver → Gold; each phase only if the last one succeeded', card: 'control' },
      { id: 'sla', col: 'serve', lane: 'control', label: 'SLA monitor', sub: 'alerts', icon: 'activity', layer: 'neutral', tip: 'Latency, quality and availability SLAs checked every 10 minutes', card: 'control' },

      { id: 'csv', col: 'sources', lane: 'data', row: 0, label: 'CSV files', sub: 'batch', icon: 'file', layer: 'bronze', tip: 'One folder of CSV files per entity', card: 'ingest' },
      { id: 'kafka', col: 'sources', lane: 'data', row: 1, label: 'Kafka events', sub: 'order lifecycle', icon: 'workflow', layer: 'bronze', tip: 'Real-time order, delivery and status events', card: 'ingest' },
      { id: 'stage', col: 'ingest', lane: 'data', row: 0, label: 'Snowflake stage', sub: 'COPY INTO', icon: 'database', layer: 'bronze', tip: 'Batch path: files uploaded to BRONZE.CSV_STG', card: 'ingest' },
      { id: 'landing', col: 'ingest', lane: 'data', row: 1, label: 'Landing tables', sub: 'Snowpipe → CDC', icon: 'zap', layer: 'bronze', tip: 'Speed path: Snowpipe Streaming into *_STREAM tables, read by Streams', card: 'ingest' },
      { id: 'bronze', col: 'bronze', lane: 'data', row: 0.5, label: 'Bronze tables', sub: 'typed + *_RAW', icon: 'database', layer: 'bronze', tip: 'Both paths converge here; raw values kept for replay', card: 'bronze' },
      { id: 'dq', col: 'silver', lane: 'data', row: 0.5, label: 'DQ engine', sub: 'MERGE → Silver', icon: 'shield', layer: 'silver', tip: 'Rules from DQ_CONFIG; valid rows MERGE into Silver', card: 'silver' },
      { id: 'err', col: 'silver', lane: 'error', label: 'Error tables', sub: '*_LOAD_ERROR', icon: 'close', layer: 'neutral', tip: 'Failed rows logged with rule, field and original value', card: 'silver' },
      { id: 'dims', col: 'gold', lane: 'data', row: 0, label: 'SCD2 dims', sub: 'hash-based', icon: 'layers', layer: 'gold', tip: 'One SHA2 comparison per row instead of 10+ column checks', card: 'gold' },
      { id: 'facts', col: 'gold', lane: 'data', row: 1, label: 'Facts + history', sub: 'status audit', icon: 'table', layer: 'gold', tip: 'Current status plus every transition, batch or stream', card: 'gold' },
      { id: 'marts', col: 'serve', lane: 'data', row: 0, label: '20 marts', sub: 'analytics', icon: 'chart', layer: 'gold', tip: 'Customer, restaurant, order and delivery marts', card: 'serve' },
      { id: 'dash', col: 'serve', lane: 'data', row: 1, label: 'Streamlit', sub: 'dashboards', icon: 'box', layer: 'gold', tip: 'Pipeline monitoring and business analytics pages', card: 'serve' },
    ],
    edges: [
      { from: 'csv', to: 'stage', paths: ['batch'] },
      { from: 'kafka', to: 'landing', paths: ['stream'] },
      { from: 'stage', to: 'bronze', paths: ['batch'] },
      { from: 'landing', to: 'bronze', paths: ['stream'] },
      { from: 'bronze', to: 'dq' },
      { from: 'dq', to: 'dims' },
      { from: 'dq', to: 'facts' },
      { from: 'dims', to: 'marts' },
      { from: 'facts', to: 'marts' },
      { from: 'marts', to: 'dash' },
      { from: 'dq', to: 'err', kind: 'error' },
      { from: 'cfg', to: 'stage', kind: 'control' },
      { from: 'orch', to: 'dq', kind: 'control' },
      { from: 'sla', to: 'marts', kind: 'control' },
    ],
    paths: [
      { id: 'all', label: 'All' },
      { id: 'batch', label: 'Batch' },
      { id: 'stream', label: 'Stream' },
    ],
  },

  problem: {
    context:
      'Most data platforms force a choice between batch and streaming. Build both and you maintain two codebases: a delivery-status change from Kafka needs exactly the same validation as a CSV upload, but most teams implement it twice and watch the two drift apart.',
    failures: [
      { label: 'logic drift', impact: 'Batch procedures and streaming queries diverge within months' },
      { label: 'inconsistent DQ', impact: 'Quality checks differ between ingestion modes' },
      { label: 'lost replay', impact: "Kafka's 30-day retention expires before failures are debugged" },
      { label: 'slow SCD2', impact: 'Column-by-column change detection breaks at streaming speeds' },
      { label: '2 AM failures', impact: 'Transient errors need manual intervention' },
    ],
  },

  solution: {
    text: 'Both paths land separately and converge at Bronze. From Bronze onwards, batch and streaming run the exact same stored procedures, driven by metadata tables, with the same validation rules and the same SCD Type 2 logic.',
    steps: [
      { label: 'Land', detail: 'Files via COPY INTO; events via Snowpipe Streaming', nodes: ['csv', 'kafka', 'stage', 'landing'] },
      { label: 'Converge', detail: 'Streams (CDC) feed the same Bronze tables', nodes: ['bronze'] },
      { label: 'Validate', detail: 'Metadata rules; failures go to error tables', nodes: ['dq', 'err'] },
      { label: 'Historize', detail: 'Hash-based SCD2 dims and status history', nodes: ['dims', 'facts'] },
      { label: 'Serve', detail: '20 marts and Streamlit dashboards', nodes: ['marts', 'dash'] },
      { label: 'Operate', detail: 'Orchestrator, SLA checks, retries', nodes: ['cfg', 'orch', 'sla'] },
    ],
  },

  layers: [
    {
      id: 'ingest',
      name: 'Ingest · batch + speed',
      layer: 'bronze',
      what: 'Batch: CSV files → Snowflake stage → Bronze. Speed: Kafka → Snowpipe Streaming → landing tables → Streams (CDC) → Bronze. Landing tables decouple Kafka payloads from business logic.',
      objects: [
        { name: 'BRONZE.ORDERS_STREAM', type: 'table', purpose: 'Landing table: Kafka metadata + raw payload' },
        { name: 'STREAM_ORDERS_CHANGES', type: 'stream', purpose: 'CDC over the landing table' },
        { name: 'TASK_ORDERS_STREAM_TO_GOLD', type: 'task', purpose: 'Triggered when the stream has data, at most every 10 s' },
      ],
      tech: ['Kafka', 'Snowpipe Streaming', 'COPY INTO', 'Streams'],
    },
    {
      id: 'bronze',
      name: 'Bronze · raw, immutable',
      layer: 'bronze',
      what: 'Type casting only. Original values kept in *_RAW columns, audit columns on every row, explicit transactions. Retained indefinitely so any layer can be replayed.',
      objects: [
        { name: 'BRONZE.ORDER_BRZ', type: 'table', purpose: 'Typed values + *_RAW originals' },
        { name: 'INGEST_RUN_ID', type: 'column', purpose: 'Batch lineage for every record' },
        { name: 'SOURCE_EVENT_ID', type: 'column', purpose: 'Kafka topic/partition/offset, or file and row' },
      ],
      tech: ['Snowflake', 'SQL'],
    },
    {
      id: 'silver',
      name: 'Silver · business logic + quality',
      layer: 'silver',
      what: 'MERGE-based upserts on business keys. A single validation procedure reads rules from DQ_CONFIG; invalid rows are flagged and logged, only valid rows continue.',
      objects: [
        { name: 'COMMON.DQ_CONFIG', type: 'table', purpose: 'Validation rules as rows' },
        { name: 'SP_EXECUTE_DATA_QUALITY_VALIDATION', type: 'procedure', purpose: 'Same validation for batch and stream' },
        { name: 'BRONZE.ORDER_LOAD_ERROR', type: 'table', purpose: 'Field, rule, message and original value' },
      ],
      tech: ['SQL', 'MERGE'],
    },
    {
      id: 'gold',
      name: 'Gold · dimensional model',
      layer: 'gold',
      what: 'SCD Type 2 dimensions and facts. Change detection compares one SHA2 hash, and a single MERGE expires the old version and inserts the new one, so a key is never left without an active row.',
      objects: [
        { name: 'GOLD.DIM_CUSTOMER', type: 'table', purpose: 'SCD2 with EFF_START_DT / EFF_END_DT' },
        { name: 'GOLD.FACT_ORDER', type: 'table', purpose: 'One version per status change' },
        { name: 'GOLD.FACT_ORDER_STATUS_HISTORY', type: 'view', purpose: 'Every transition, derived from the versions' },
      ],
      tech: ['SHA2_HEX', 'SCD2'],
    },
    {
      id: 'serve',
      name: 'Serve · marts + dashboards',
      layer: 'gold',
      what: '20 mart views across customer, restaurant, order and delivery analytics, feeding a Streamlit dashboard for pipeline monitoring and business analytics.',
      objects: [
        { name: 'MART_ORDER_SUMMARY', type: 'view', purpose: 'Daily / hourly order metrics' },
        { name: 'MART_RESTAURANT_PERFORMANCE', type: 'view', purpose: 'Revenue, orders, cancellations' },
        { name: 'MART_DELIVERY_TIME_ANALYSIS', type: 'view', purpose: 'On-time delivery rates' },
      ],
      tech: ['Streamlit', 'Python'],
    },
    {
      id: 'control',
      name: 'Control plane · metadata, orchestration, ops',
      layer: 'neutral',
      what: 'Adding an entity means inserting configuration rows; generic procedures generate COPY, MERGE, SCD2 and DQ SQL. SP_ETL_MASTER coordinates the layers; SLA checks, retries and a dead-letter queue handle failures.',
      objects: [
        { name: 'COMMON.FILE_COLUMN_MAPPING', type: 'table', purpose: 'Source → target mappings' },
        { name: 'COMMON.SLA_CONFIG', type: 'table', purpose: 'Latency, quality, availability thresholds' },
        { name: 'COMMON.DEAD_LETTER_QUEUE', type: 'table', purpose: 'Failed runs, replayed from Bronze with backoff' },
      ],
      tech: ['Tasks', 'Dynamic SQL'],
    },
  ],

  decisions: [
    {
      title: 'Converge batch and stream at Bronze',
      area: 'architecture',
      decision: 'Kafka lands in lightweight landing tables, Streams (CDC) move it into the same Bronze tables as batch; one procedure set from there on.',
      why: 'No duplicated transformation logic: batch and streaming cannot drift apart.',
      tradeoff: 'Every event waits for a micro-batch: 5.3 s at the median, up to 15 s.',
      rejected: 'Transforming Kafka payloads directly in a separate streaming path.',
    },
    {
      title: 'Hash-based SCD Type 2',
      area: 'performance',
      decision: 'Compute SHA2_HEX over the tracked columns, compare one hash, then expire and insert in a single MERGE.',
      why: 'The change is atomic and takes one statement instead of staging, expire and insert: about 1.5 s less per micro-batch.',
      tradeoff: 'The MERGE source lists each changed key twice, which is harder to read than two plain statements.', // TODO: my inference
      rejected: 'Column-by-column comparison (10+ predicates per row).',
    },
    {
      title: 'Validate rows, halt on bad batches',
      area: 'quality',
      decision: 'Rules live in COMMON.DQ_CONFIG; failing rows go to *_LOAD_ERROR while valid rows continue. If too many fail (5% for orders), the run halts before Silver.',
      why: 'A new rule is one INSERT: no code change, no deployment, picked up by batch and stream.',
      tradeoff: 'Rules are data, so they need their own review and versioning.', // TODO: my inference
      rejected: 'Hard-coded checks inside each stored procedure.', // TODO: my inference
    },
    {
      title: 'Snowflake-native orchestration',
      area: 'orchestration',
      decision: 'Snowflake Tasks + Streams instead of Airflow or another external scheduler.',
      why: 'Zero data movement, no scheduler infrastructure, transactional coupling between CDC, transforms and retries.',
      tradeoff: 'No cross-warehouse portability; orchestration is not vendor-neutral.',
      rejected: 'Airflow (portable, but another system to run).',
    },
  ],

  code: [
    {
      file: 'stream_task.sql',
      lang: 'sql',
      code: `-- Triggered task: no schedule, runs as soon as the stream has data
CREATE OR REPLACE TASK BRONZE.TASK_ORDERS_STREAM_TO_GOLD
    WAREHOUSE = ADHOC_WH
    USER_TASK_MINIMUM_TRIGGER_INTERVAL_IN_SECONDS = 10
    WHEN SYSTEM$STREAM_HAS_DATA('BRONZE.STREAM_ORDERS_CHANGES')
AS
CALL COMMON.SP_ETL_MASTER('ORDER_STREAM', NULL);

-- Batch runs the same engine with a file name
CALL COMMON.SP_ETL_MASTER('ORDER_BATCH', 'order_brz.csv');`,
      notes: [
        { line: 4, text: 'At most one run every 10 seconds, so events are grouped into micro-batches.' },
        { line: 5, text: 'Only fires when the stream has new rows, so idle periods cost nothing.' },
        { line: 7, text: 'Same procedure as the batch call below; only the source name differs.' },
      ],
    },
    {
      file: 'dq_rules.sql',
      lang: 'sql',
      code: `-- A rule is a row
INSERT INTO COMMON.DQ_CONFIG (VALIDATE_TABLE, PRIMARY_KEY_COLUMN,
    ERROR_TABLE, VALIDATION_NAME, VALIDATION_TYPE, VALIDATE_COLUMN,
    VALIDATION_QUERY, VALIDATION_ERROR_MSG, STATUS)
VALUES ('BRONZE.ORDER_BRZ', 'ORDER_ID',
    'BRONZE.ORDER_LOAD_ERROR', 'DQ_O_MAN_ORDER_ID',
    'MANDATORY_CHECK', 'ORDER_ID',
    'ORDER_ID IS NOT NULL AND TRIM(ORDER_ID) != ''''',
    'ORDER_ID is mandatory', TRUE);

-- Halt the run when too many rows are invalid
INSERT INTO COMMON.DQ_THRESHOLD_CONFIG
    (VALIDATE_TABLE, MAX_INVALID_PCT, MIN_ROWS_FOR_CHECK)
VALUES ('ALL', 20.00, 1),
       ('BRONZE.ORDER_BRZ', 5.00, 1),
       ('BRONZE.ORDER_ITEM_BRZ', 5.00, 1);`,
      notes: [
        { line: 2, text: 'Adding a rule needs no code change or deployment.' },
        { line: 7, text: 'One of four types: mandatory, value, lookup, duplicate.' },
        { line: 15, text: 'Orders must pass at 95% or nothing reaches Silver.' },
      ],
    },
    {
      file: 'scd2_merge.sql',
      lang: 'sql',
      code: `-- Simplified from COMMON.V_GOLD_SCD2_SQL, which generates this per entity
MERGE INTO GOLD.DIM_CUSTOMER TGT
USING (
    -- changed keys, once with a key: expires the active version
    SELECT S_CHG.*, S_CHG.CUSTOMER_ID AS MERGE_KEY
    FROM S_CHG WHERE SCD_ACTION = 'UPDATE'
    UNION ALL
    -- new and changed keys, once without: inserts the new version
    SELECT S_CHG.*, NULL AS MERGE_KEY FROM S_CHG
) SRC
ON TGT.CUSTOMER_ID = SRC.MERGE_KEY AND TGT.STATUS = 'ACTIVE'
WHEN MATCHED THEN UPDATE SET
    STATUS = 'INACTIVE', EFF_END_DT = CURRENT_TIMESTAMP()
WHEN NOT MATCHED THEN INSERT
    (CUSTOMER_ID, CUSTOMER_NAME, STATUS, EFF_START_DT, EFF_END_DT)
VALUES (SRC.CUSTOMER_ID, SRC.CUSTOMER_NAME, 'ACTIVE',
    CURRENT_TIMESTAMP(), '9999-12-31 23:59:59');`,
      notes: [
        { line: 6, text: 'S_CHG holds only rows whose SHA2 hash differs from the active version.' },
        { line: 9, text: 'A NULL key never matches, so the row falls through to the insert.' },
        { line: 13, text: 'Expire and insert share one timestamp: no gap between versions.' },
      ],
    },
    {
      file: 'sla_config.sql',
      lang: 'sql',
      code: `INSERT INTO COMMON.SLA_CONFIG (PIPELINE_NAME, METRIC_TYPE,
    THRESHOLD_VALUE, THRESHOLD_OPERATOR, MEASUREMENT_UNIT, SEVERITY)
VALUES
('CUSTOMER_BATCH', 'LATENCY',      300, '>', 'SECONDS',    'WARNING'),
('CUSTOMER_BATCH', 'LATENCY',      600, '>', 'SECONDS',    'CRITICAL'),
('CUSTOMER_BATCH', 'QUALITY',       95, '<', 'PERCENTAGE', 'WARNING'),
('ORDER_STREAM',   'LATENCY',       30, '>', 'SECONDS',    'CRITICAL'),
('ALL',            'AVAILABILITY',  99, '<', 'PERCENTAGE', 'CRITICAL');`,
      notes: [
        { line: 4, text: 'The same metric can warn first and turn critical later.' },
        { line: 7, text: 'Breaches are written to COMMON.PIPELINE_ALERTS and shown on the dashboard.' },
      ],
    },
  ],

  checks: {
    counters: [
      { value: '4', label: 'validation types' },
      { value: '8 / 8', label: 'recovery scenarios pass' },
      { value: '5%', label: 'max invalid rows (orders)' },
    ],
    rows: [
      { name: 'Older run replayed after a newer one', layer: 'Silver + Gold', type: 'ordering', status: 'pass' },
      { name: 'Late event arrives after a newer one', layer: 'Silver + Gold', type: 'ordering', status: 'pass' },
      { name: 'Same run replayed twice', layer: 'Gold', type: 'idempotency', status: 'pass' },
      { name: 'Four retry workers on one failed run', layer: 'Control plane', type: 'concurrency', status: 'pass' },
      { name: 'Worker crashes mid-replay', layer: 'Control plane', type: 'recovery', status: 'pass' },
    ],
  },

  screenshots: [
    { src: pipelineOverview, caption: 'monitoring / pipeline_overview', alt: 'Streamlit pipeline overview dashboard' },
    { src: slaCompliance, caption: 'monitoring / sla_compliance', alt: 'SLA compliance dashboard' },
    { src: deadLetterQueue, caption: 'monitoring / dead_letter_queue', alt: 'Error analysis and dead-letter queue dashboard' },
    { src: alertImg, caption: 'monitoring / alerts', alt: 'Pipeline alerts view' },
  ],

  beforeAfter: [
    { label: 'Time to add a new entity', before: 240, after: 15, unit: 'min', context: 'estimate: 4+ hours of procedure writing → config rows only' },
    { label: 'Change-detection comparisons per row', before: 10, after: 1, unit: '', context: 'column-by-column → one SHA2 hash' },
    { label: 'Median stream latency', before: 15, after: 5.3, unit: 's', context: 'before: 15 to 20 s with the default 30 s connector flush lag; now 1 s lag and a lean micro-batch' },
  ],

  results: [
    { value: '100%', label: 'Events under 15 s', context: '87% under 10 s, same run' },
    { value: 'X-Small', label: 'Warehouse', context: 'single cluster, 60 s auto-suspend' },
    { value: '100%', label: 'Traceability', context: 'INGEST_RUN_ID and Kafka offset' },
    { value: '20', label: 'Mart views', context: '4 analytics domains' },
  ],

  lessons: [
    {
      title: 'What I learned',
      items: [
        "Lambda isn't about two pipelines: it's one set of transformations that works on micro- and macro-batches.",
        'SCD2 at streaming speed needs hash-based change detection and one atomic MERGE.',
        'Data quality has to be built in from day one: metadata-driven, shared, centrally logged.',
        'Observability is non-negotiable: lineage IDs, audit trails, error visibility, timings.',
      ],
    },
    {
      title: 'What I would do next',
      items: [
        'Model the marts in dbt for tests and documentation.',
        'Send alerts to Slack or PagerDuty; today they are only stored and shown.',
        'Use Kafka Connect source connectors (CDC) instead of batch files.',
        'Run entities in parallel with an external orchestrator.',
      ],
    },
  ],
};

const isoMetrics: ProjectDoc = {
  slug: 'isometrics',
  variant: 'platform',
  type: 'PERSONAL BUILD',
  dataTag: 'SYNTHETIC DATA',
  title: 'IsoMetrics Healthcare',
  subtitle: 'Multi-tenant healthcare analytics on dbt and Snowflake, with hospital isolation enforced by the database.',
  domains: ['Analytics Engineering', 'Governance'],
  date: 'Jan 2026',
  role: 'Solo · design & build',
  repo: 'https://github.com/Pathakdarshan12/Isometrics-Healthcare-Multi-Tenant-SaaS-Analytics-Platform',
  relatedPost: 'dbt-healthcare-row-level-security-snowflake',

  snapshot: [
    { icon: 'users', value: '100', label: 'Hospital tenants', context: 'synthetic, one shared schema' },
    { icon: 'layers', value: '50', label: 'dbt models', context: '21 staging · 12 intermediate · 17 marts' },
    { icon: 'check', value: '320+', label: 'dbt tests', context: '0 errors in the latest CI run' },
    { icon: 'database', value: '3M', label: 'Encounters', context: '104M rows across 21 source tables' },
  ],
  runSummary: [
    { k: 'architecture', v: 'Medallion (dbt)' },
    { k: 'tenancy', v: 'Shared schema + RLS' },
    { k: 'models', v: '50 + 3 snapshots' },
    { k: 'checks', v: '320+ dbt tests' },
    { k: 'schedule', v: 'every 3 h (off by default)' },
    { k: 'serving', v: 'Streamlit · FastAPI' },
    { k: 'status', v: 'Personal build' },
  ],
  techCategories: [
    { name: 'Modeling', items: ['dbt', 'SQL', 'Jinja macros', 'Snapshots (SCD2)'] },
    { name: 'Warehouse', items: ['Snowflake', 'Row access policies', 'Secure views'] },
    { name: 'Data generation', items: ['Python', 'NumPy', 'PyArrow', 'Parquet'] },
    { name: 'Delivery', items: ['GitHub Actions', 'Per-PR schemas', 'dbt tests'] },
    { name: 'Serving', items: ['Streamlit', 'FastAPI'] },
  ],

  diagram: {
    columns: [
      { id: 'sources', label: 'Sources', layer: 'bronze' },
      { id: 'raw', label: 'Raw (PHI)', layer: 'bronze' },
      { id: 'staging', label: 'Staging', layer: 'silver' },
      { id: 'gold', label: 'Marts', layer: 'gold' },
      { id: 'serve', label: 'Serve', layer: 'gold' },
    ],
    lanes: [
      { id: 'control', label: 'Access control', kind: 'control' },
      { id: 'data', label: 'Data plane', kind: 'data' },
    ],
    nodes: [
      { id: 'map', col: 'staging', lane: 'control', label: 'user → hospital', sub: 'mapping table', icon: 'users', layer: 'neutral', tip: 'AUDIT.user_hospital_mapping: which hospitals a user may see, with start and end dates', card: 'security' },
      { id: 'ta', col: 'sources', lane: 'data', row: 0, label: 'Hospital A', sub: 'tenant', icon: 'users', layer: 'bronze', tip: 'Synthetic clinical and billing data', card: 'raw' },
      { id: 'tb', col: 'sources', lane: 'data', row: 1, label: 'Hospital B', sub: 'tenant', icon: 'users', layer: 'bronze', tip: 'Synthetic clinical and billing data', card: 'raw' },
      { id: 'tc', col: 'sources', lane: 'data', row: 2, label: '… 98 more', sub: 'tenants', icon: 'users', layer: 'bronze', tip: 'All hospitals share the same tables', card: 'raw' },
      { id: 'raw', col: 'raw', lane: 'data', row: 1, label: '21 raw tables', sub: 'hospital_id', icon: 'database', layer: 'bronze', tip: 'RAW_PHI: the only layer that holds identifiable data', card: 'raw' },
      { id: 'stg', col: 'staging', lane: 'data', row: 1, label: 'dbt models', sub: 'de-identified', icon: 'shield', layer: 'silver', tip: 'Secure staging views, then ephemeral intermediate models', card: 'staging' },
      { id: 'clin', col: 'gold', lane: 'data', row: 0, label: 'Clinical', sub: '8 models', icon: 'activity', layer: 'gold', tip: 'Readmissions, early warning scores, CMS measures', card: 'marts' },
      { id: 'fin', col: 'gold', lane: 'data', row: 1, label: 'Core + finance', sub: '4 models', icon: 'table', layer: 'gold', tip: 'Encounters, billing, A/R, prior authorizations', card: 'marts' },
      { id: 'ops', col: 'gold', lane: 'data', row: 2, label: 'Operations', sub: '5 models', icon: 'gear', layer: 'gold', tip: 'Capacity, care coordination, SLA, cost and HIPAA audit trail', card: 'marts' },
      { id: 'dash', col: 'serve', lane: 'data', row: 0.5, label: 'Streamlit', sub: 'dashboard', icon: 'chart', layer: 'gold', tip: 'SLA, audit, quality and hospital comparison views', card: 'serve' },
      { id: 'api', col: 'serve', lane: 'data', row: 1.5, label: 'FastAPI', sub: 'role per key', icon: 'code', layer: 'gold', tip: 'Each API key maps to one Snowflake role, so RLS decides the rows', card: 'serve' },
    ],
    edges: [
      { from: 'ta', to: 'raw' },
      { from: 'tb', to: 'raw' },
      { from: 'tc', to: 'raw' },
      { from: 'raw', to: 'stg' },
      { from: 'stg', to: 'clin' },
      { from: 'stg', to: 'fin' },
      { from: 'stg', to: 'ops' },
      { from: 'clin', to: 'dash' },
      { from: 'fin', to: 'dash' },
      { from: 'ops', to: 'dash' },
      { from: 'clin', to: 'api' },
      { from: 'fin', to: 'api' },
      { from: 'ops', to: 'api' },
    ],
    bands: [{ label: 'ROW ACCESS POLICY · database-enforced', fromCol: 'raw', toCol: 'gold', link: 'map' }],
  },

  problem: {
    context:
      "In a multi-tenant platform every hospital's rows sit in the same tables. The usual isolation is a WHERE hospital_id = … filter in each model and dashboard. That works until one of 50 models misses it, and in healthcare one missing filter is a privacy breach, not a bug ticket.",
    failures: [
      { label: 'missed filter', impact: 'One model without the WHERE clause shows every hospital to every user' },
      { label: 'policy drift', impact: 'Recreating a table or view drops its policy, and nothing fails' },
      { label: 'cross-tenant joins', impact: 'A join on patient_id alone can pull in rows from another hospital' },
      { label: 'PHI in analytics', impact: 'Names, birth dates and ZIP codes flow into reports that do not need them' },
      { label: 'silent empties', impact: 'Filtering on CURRENT_ROLE() inside a model returns zero rows under another role' },
    ],
  },

  solution: {
    text: 'Every row carries a hospital_id. A Snowflake row access policy compares it with the role or user running the query, and a dbt post-hook attaches that policy to every tenant-scoped staging and mart model. Isolation holds whichever tool runs the query, and CI fails if any model is missing the policy.',
    steps: [
      { label: 'Generate', detail: 'Synthetic, tenant-consistent data for 100 hospitals', nodes: ['ta', 'tb', 'tc'] },
      { label: 'Load', detail: '21 shared raw tables, loaded from Parquet', nodes: ['raw'] },
      { label: 'De-identify', detail: 'HIPAA Safe Harbor rules in secure staging views', nodes: ['stg'] },
      { label: 'Model', detail: 'Clinical, financial and operational marts in dbt', nodes: ['clin', 'fin', 'ops'] },
      { label: 'Secure', detail: 'Row access policy attached by post-hook', nodes: ['map'] },
      { label: 'Serve', detail: 'Streamlit and an API on the same protected marts', nodes: ['dash', 'api'] },
    ],
  },

  layers: [
    {
      id: 'raw',
      name: 'Raw · protected health information',
      layer: 'bronze',
      what: '21 tables covering encounters, vitals, orders, results, medication, billing and reference data. This is the only layer with identifiable data.',
      objects: [
        { name: 'RAW_PHI.raw_encounters', type: 'table', purpose: 'Patient visits and admissions' },
        { name: 'RAW_PHI.raw_patients', type: 'table', purpose: 'Demographics (PHI)' },
        { name: 'RAW_PHI.raw_billing_transactions', type: 'table', purpose: 'Charges, payments, adjustments' },
      ],
      tech: ['Snowflake', 'Parquet', 'COPY INTO'],
    },
    {
      id: 'staging',
      name: 'Staging + intermediate · de-identified logic',
      layer: 'silver',
      what: 'Secure staging views apply HIPAA Safe Harbor: names and record numbers are not selected, birth date becomes a year, ages over 89 are grouped, ZIP codes keep three digits. Intermediate models are ephemeral, so they leave no extra objects to protect.',
      objects: [
        { name: 'stg_healthcare__patients', type: 'secure view', purpose: 'Demographics without identifiers' },
        { name: 'int_patient__journey', type: 'ephemeral', purpose: '30-day readmissions and risk' },
        { name: 'int_clinical__vitals_enriched', type: 'ephemeral', purpose: 'NEWS early-warning score' },
        { name: 'snap_providers', type: 'snapshot', purpose: 'SCD2 history of provider changes' },
      ],
      tech: ['dbt', 'Secure views', 'Snapshots'],
    },
    {
      id: 'marts',
      name: 'Marts · clinical, financial, operational',
      layer: 'gold',
      what: 'Small aggregates are rebuilt on every run. The large row-level tables are incremental and clustered by hospital_id and date, each with the strategy that fits how its rows change.',
      objects: [
        { name: 'fct_encounters', type: 'delete+insert', purpose: 'Late or corrected visits replace the old row' },
        { name: 'fct_billing_transactions', type: 'merge', purpose: 'Payment status changes over time' },
        { name: 'fct_hipaa_audit_trail', type: 'append', purpose: 'Immutable log of PHI access' },
        { name: 'fct_cost_attribution', type: 'table', purpose: 'Warehouse credits per hospital' },
      ],
      tech: ['dbt', 'Incremental models', 'Clustering'],
    },
    {
      id: 'security',
      name: 'Access control · policies and mapping',
      layer: 'neutral',
      what: 'Two policies: one isolates hospitals, one restricts raw PHI. Their bodies live in macros, so each deploy updates them in place without detaching them from tables.',
      objects: [
        { name: 'HOSPITAL_ISOLATION_POLICY', type: 'row policy', purpose: 'Compares hospital_id with the role or user' },
        { name: 'PHI_ACCESS_POLICY', type: 'row policy', purpose: 'Explicitly authorized roles only' },
        { name: 'AUDIT.user_hospital_mapping', type: 'table', purpose: 'Grants with start and end dates' },
      ],
      tech: ['Row access policies', 'dbt macros'],
    },
    {
      id: 'serve',
      name: 'Serve · dashboard and API',
      layer: 'gold',
      what: 'The API has no isolation logic of its own. Each key is bound to one Snowflake role, every request switches to that role, and the policy decides which rows come back.',
      objects: [
        { name: 'monitoring_dashboard/', type: 'Streamlit', purpose: 'SLA, audit, lineage, hospital comparison' },
        { name: 'GET /v1/datasets/{name}', type: 'endpoint', purpose: 'Read-only access to 10 aggregate marts' },
      ],
      tech: ['Streamlit', 'FastAPI'],
    },
  ],

  tenantDemo: {
    tenants: ['HOSP_0001', 'HOSP_0002', 'HOSP_0003'],
    columns: ['hospital_id', 'visit_date', 'department', 'visits', 'revenue'],
    rows: [
      { tenant: 'HOSP_0001', cells: ['HOSP_0001', '2025-09-01', 'cardiology', '128', '41,200'] },
      { tenant: 'HOSP_0001', cells: ['HOSP_0001', '2025-09-01', 'radiology', '96', '33,950'] },
      { tenant: 'HOSP_0002', cells: ['HOSP_0002', '2025-09-01', 'pediatrics', '210', '27,300'] },
      { tenant: 'HOSP_0002', cells: ['HOSP_0002', '2025-09-01', 'orthopedics', '74', '38,100'] },
      { tenant: 'HOSP_0003', cells: ['HOSP_0003', '2025-09-01', 'oncology', '52', '61,800'] },
      { tenant: 'HOSP_0003', cells: ['HOSP_0003', '2025-09-01', 'emergency', '315', '45,600'] },
    ],
  },

  decisions: [
    {
      title: 'Isolate in the database, not in models',
      area: 'security',
      decision: 'A Snowflake row access policy on every tenant-scoped object. Models may not filter on CURRENT_ROLE().',
      why: 'One policy covers dbt, the dashboard, the API and ad-hoc SQL. A forgotten filter can no longer leak data.',
      tradeoff: 'Isolation depends on role and mapping grants being right, and is tied to Snowflake.', // TODO: my inference
      rejected: 'WHERE hospital_id = … in each model and dashboard.',
    },
    {
      title: 'Attach policies with a post-hook',
      area: 'automation',
      decision: 'apply_rls_policy runs after each model, checks what is attached and adds the policy only if it is missing.',
      why: 'Incremental tables persist between runs, so a blind second attach would fail the build.',
      tradeoff: 'One extra metadata query per model on every run.',
      rejected: 'Attaching policies by hand after each deploy.',
    },
    {
      title: 'One incremental strategy per table',
      area: 'performance',
      decision: 'delete+insert for encounters, merge for billing, append for the audit trail.',
      why: 'Each matches how its rows change: whole-row corrections, status updates, or never.',
      tradeoff: 'Backfilling an older stay can change a later readmission flag, so backfills need a full refresh.',
      rejected: 'One default strategy for every table.',
    },
    {
      title: 'A full environment per pull request',
      area: 'delivery',
      decision: 'CI builds every model in its own schema, with the policies attached, then drops it.',
      why: 'Leak tests run against real Snowflake policies before a deploy, not after it.',
      tradeoff: 'Each PR costs warehouse time and cleanup logic.', // TODO: my inference
      rejected: 'Testing in a shared dev schema.', // TODO: my inference
    },
  ],

  code: [
    {
      file: 'setup_rls_policies.sql',
      lang: 'sql',
      code: `-- Excerpt: body of HOSPITAL_ISOLATION_POLICY (hospital_id VARCHAR)
CASE
  -- dedicated role per hospital, e.g. HOSPITAL_HOSP_0001_ANALYST
  WHEN CURRENT_ROLE() LIKE 'HOSPITAL_%_ANALYST'
   AND CURRENT_ROLE() NOT LIKE '%_PHI_ANALYST' THEN
    hospital_id = REGEXP_REPLACE(
      CURRENT_ROLE(), 'HOSPITAL_(.*)_ANALYST', '\\\\1')

  -- shared role: look the user up in the mapping table
  WHEN CURRENT_ROLE() = 'HOSPITAL_ANALYST' THEN
    hospital_id IN (
      SELECT m.hospital_id
      FROM AUDIT.user_hospital_mapping m
      WHERE m.user_name = CURRENT_USER()
        AND CURRENT_DATE() BETWEEN m.access_start_date
                               AND m.access_end_date
    )
  ELSE FALSE
END`,
      notes: [
        { line: 6, text: 'The hospital comes from the role name, so there is no lookup to get wrong.' },
        { line: 15, text: 'Grants expire on their own.' },
        { line: 18, text: 'Fail closed: an unknown role sees nothing.' },
      ],
    },
    {
      file: 'apply_rls_policy.sql',
      lang: 'sql',
      code: `-- Excerpt: dbt post-hook on tenant-scoped staging and mart models
{% set existing = run_query(existing_sql).columns[0].values() %}

{% if existing | length == 0 %}
  {% do run_query(
      'alter ' ~ object_kind ~ ' ' ~ relation_name
      ~ ' add row access policy ' ~ policy_fqn
      ~ ' on (' ~ column_name ~ ')'
  ) %}
{% elif (existing[0] | upper) == policy_fqn %}
  {% do log("RLS policy already attached, skipping", info=True) %}
{% else %}
  {% do exceptions.raise_compiler_error(
      relation_name ~ " has unexpected row access policy " ~ existing[0]
  ) %}
{% endif %}`,
      notes: [
        { line: 2, text: 'Reads INFORMATION_SCHEMA, which is live; ACCOUNT_USAGE can lag by up to two hours.' },
        { line: 10, text: 'Safe to run again on incremental tables.' },
        { line: 13, text: 'A different policy on the table stops the build.' },
      ],
    },
    {
      file: 'fct_encounters.sql',
      lang: 'sql',
      code: `-- Shortened: the model lists its columns
{{ config(
    materialized='incremental',
    unique_key='encounter_id',
    incremental_strategy='delete+insert',
    cluster_by=['hospital_id', 'admission_date_day'],
    on_schema_change='fail',
    post_hook=["{{ apply_rls_policy() }}"]
) }}

select * from {{ ref('int_encounters__enriched') }}

{% if is_incremental() %}
where loaded_at_timestamp > (
    select coalesce(max(loaded_at_timestamp), '1900-01-01'::timestamp_ntz)
    from {{ this }}
)
{% endif %}`,
      notes: [
        { line: 5, text: 'A corrected encounter replaces the old row with the same key.' },
        { line: 8, text: 'The policy is part of the model, not a separate step.' },
        { line: 14, text: 'Filters on load time, not admission date, so late data is still picked up.' },
      ],
    },
    {
      file: 'leak_test.sql',
      lang: 'sql',
      code: `-- tests/singular/assert_no_cross_hospital_encounters.sql
-- Expected: zero rows
select
    e.encounter_id,
    e.hospital_id as encounter_hospital,
    p.hospital_id as patient_hospital
from {{ ref('stg_healthcare__encounters') }} e
join {{ ref('stg_healthcare__patients') }} p
    on e.patient_id = p.patient_id
where e.hospital_id != p.hospital_id`,
      notes: [{ line: 10, text: 'Any row here is a tenant leak and blocks the deploy.' }],
    },
  ],

  checks: {
    counters: [
      { value: '320+', label: 'dbt tests' },
      { value: '15', label: 'singular tests' },
      { value: '0', label: 'cross-tenant references' },
    ],
    rows: [
      { name: 'assert_rls_policy_applied', layer: 'Staging + marts', type: 'security', status: 'pass' },
      { name: 'assert_no_cross_hospital_data_leakage', layer: 'Staging', type: 'security', status: 'pass' },
      { name: 'assert_no_role_filters_in_models', layer: 'All models', type: 'static', status: 'pass' },
      { name: 'assert_readmission_logic_valid', layer: 'Marts', type: 'clinical', status: 'pass' },
      { name: 'assert_financial_consistency', layer: 'Marts', type: 'business', status: 'pass' },
    ],
    ciLane: ['PR', 'own schema', 'dbt tests', 'gate', 'deploy'],
  },

  results: [
    { value: '5 min', label: 'To generate 104M rows', context: '343k rows/s, 462 MB peak memory' },
    { value: '0', label: 'Orphaned child rows', context: 'integrity check on the 3M-encounter set' },
    { value: '4 h', label: 'Freshness SLA', context: 'warns at 4 h, fails at 6 h' },
    { value: '8', label: 'Clinical scores', context: 'NEWS2, SOFA, Charlson and others' },
  ],

  lessons: [
    {
      title: 'What I learned',
      items: [
        'Security has to be applied by the pipeline, not remembered by the developer.',
        'A policy you do not test is an assumption: check the attachment, not only the SQL.',
        'CURRENT_DATABASE() inside a policy is the database of the protected table, not of the session.',
        'Incremental filters belong on load time, so late data is not lost.',
      ],
    },
    {
      title: 'What I would do next',
      items: [
        'Filter the billing merge incrementally; today it reprocesses the full history.',
        'Tag queries per tenant so cost attribution does not depend on parsing SQL text.',
        'Turn on the 3-hour production schedule.',
      ],
    },
  ],
};

export const projectDocs: Record<string, ProjectDoc> = {
  [dataVelocity.slug]: dataVelocity,
  [isoMetrics.slug]: isoMetrics,
};
