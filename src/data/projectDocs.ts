// ---------------------------------------------------------------------------
// Project detail pages (/projects/:slug). One entry per project in profile.ts.
// Every section is optional: leave a field out and its section is hidden.
// DataVelocity content is taken from the DataVelocity write-up (blog/datavelocity).
// Lines marked TODO are placeholders or my inferences: check them.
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
    { icon: 'zap', value: '< 15 s', label: 'Streaming latency', context: 'Kafka → Gold, with full DQ checks' },
    { icon: 'shield', value: '95%+', label: 'Validation pass rate', context: 'same rules for batch and stream' },
    { icon: 'activity', value: '~95%', label: 'Transient failures self-heal', context: 'retries with exponential backoff' },
    { icon: 'layers', value: '10+', label: 'Entities', context: 'synthetic food-delivery domain' },
  ],
  runSummary: [
    { k: 'architecture', v: 'Lambda (unified)' },
    { k: 'ingestion', v: 'S3 batch · Kafka stream' },
    { k: 'layers', v: 'Bronze · Silver · Gold · Marts' },
    { k: 'checks', v: '5 validation types' },
    { k: 'entities', v: '10+' },
    { k: 'orchestration', v: 'Snowflake Tasks + Streams' },
    { k: 'status', v: 'Personal build' },
  ],
  techCategories: [
    { name: 'Ingestion', items: ['Apache Kafka 3.x', 'Snowpipe Streaming', 'Amazon S3', 'Docker Compose'] },
    { name: 'Warehouse', items: ['Snowflake', 'Streams (CDC)', 'Tasks'] },
    { name: 'Transformation', items: ['SQL stored procedures', 'MERGE', 'SHA2 hashing'] },
    { name: 'Quality & ops', items: ['DQ_CONFIG rules', 'SLA monitor', 'Dead-letter queue'] },
    { name: 'Serving', items: ['20+ mart views', 'Streamlit', 'Python'] },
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
      { id: 'orch', col: 'silver', lane: 'control', label: 'SP_ETL_MASTER', sub: 'orchestrator', icon: 'workflow', layer: 'neutral', tip: 'Runs Bronze → Silver → Gold with explicit transactions', card: 'control' },
      { id: 'sla', col: 'serve', lane: 'control', label: 'SLA monitor', sub: 'alerts', icon: 'activity', layer: 'neutral', tip: 'Latency, quality and availability SLAs checked every 5 minutes', card: 'control' },

      { id: 'csv', col: 'sources', lane: 'data', row: 0, label: 'CSV files', sub: 'S3', icon: 'file', layer: 'bronze', tip: 'Batch files land in S3', card: 'ingest' },
      { id: 'kafka', col: 'sources', lane: 'data', row: 1, label: 'Kafka events', sub: 'order lifecycle', icon: 'workflow', layer: 'bronze', tip: 'Real-time order, delivery and status events', card: 'ingest' },
      { id: 'stage', col: 'ingest', lane: 'data', row: 0, label: 'External stage', sub: 'COPY INTO', icon: 'database', layer: 'bronze', tip: 'Batch path: S3 → Snowflake stage', card: 'ingest' },
      { id: 'landing', col: 'ingest', lane: 'data', row: 1, label: 'Landing tables', sub: 'Snowpipe → CDC', icon: 'zap', layer: 'bronze', tip: 'Speed path: Snowpipe Streaming into *_STREAM tables, read by Streams', card: 'ingest' },
      { id: 'bronze', col: 'bronze', lane: 'data', row: 0.5, label: 'Bronze tables', sub: 'typed + *_RAW', icon: 'database', layer: 'bronze', tip: 'Both paths converge here; raw values kept for replay', card: 'bronze' },
      { id: 'dq', col: 'silver', lane: 'data', row: 0.5, label: 'DQ engine', sub: 'MERGE → Silver', icon: 'shield', layer: 'silver', tip: 'Rules from DQ_CONFIG; valid rows MERGE into Silver', card: 'silver' },
      { id: 'err', col: 'silver', lane: 'error', label: 'Error tables', sub: '*_LOAD_ERROR', icon: 'close', layer: 'neutral', tip: 'Failed rows logged with rule, field and original value', card: 'silver' },
      { id: 'dims', col: 'gold', lane: 'data', row: 0, label: 'SCD2 dims', sub: 'hash-based', icon: 'layers', layer: 'gold', tip: 'One SHA2 comparison per row instead of 10+ column checks', card: 'gold' },
      { id: 'facts', col: 'gold', lane: 'data', row: 1, label: 'Facts + history', sub: 'status audit', icon: 'table', layer: 'gold', tip: 'Current status plus every transition, batch or stream', card: 'gold' },
      { id: 'marts', col: 'serve', lane: 'data', row: 0, label: '20+ marts', sub: 'analytics', icon: 'chart', layer: 'gold', tip: 'Customer, restaurant, order and delivery marts', card: 'serve' },
      { id: 'dash', col: 'serve', lane: 'data', row: 1, label: 'Streamlit', sub: 'dashboards', icon: 'box', layer: 'gold', tip: 'Six dashboard pages, refreshed every 5 minutes', card: 'serve' },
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
      { label: 'Serve', detail: '20+ marts and Streamlit dashboards', nodes: ['marts', 'dash'] },
      { label: 'Operate', detail: 'Orchestrator, SLA checks, retries', nodes: ['cfg', 'orch', 'sla'] },
    ],
  },

  layers: [
    {
      id: 'ingest',
      name: 'Ingest · batch + speed',
      layer: 'bronze',
      what: 'Batch: CSV files → S3 → Snowflake stage → Bronze. Speed: Kafka → Snowpipe Streaming → landing tables → Streams (CDC) → Bronze. Landing tables decouple Kafka payloads from business logic.',
      objects: [
        { name: 'BRONZE.ORDERS_STREAM', type: 'table', purpose: 'Landing table: Kafka metadata + raw payload' },
        { name: 'STREAM_ORDERS_CHANGES', type: 'stream', purpose: 'CDC over the landing table' },
        { name: 'TASK_ORDERS_STREAM_TO_GOLD', type: 'task', purpose: 'Runs the pipeline every 2 min when the stream has data' },
      ],
      tech: ['Kafka', 'Snowpipe Streaming', 'S3', 'Streams'],
    },
    {
      id: 'bronze',
      name: 'Bronze · raw, immutable',
      layer: 'bronze',
      what: 'Type casting only. Original values kept in *_RAW columns, audit columns on every row, explicit transactions. Retained indefinitely so any layer can be replayed.',
      objects: [
        { name: 'BRONZE.ORDER_BRZ', type: 'table', purpose: 'Typed values + *_RAW originals' },
        { name: 'INGEST_RUN_ID', type: 'column', purpose: 'Batch lineage for every record' },
        { name: 'BATCH_ID', type: 'column', purpose: 'Stream lineage with Kafka offset' },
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
      what: 'SCD Type 2 dimensions using hash-based change detection with an explicit staging step. Fact tables keep current status plus a full transition history.',
      objects: [
        { name: 'GOLD.DIM_CUSTOMER', type: 'table', purpose: 'SCD2 with EFF_START_DT / EFF_END_DT' },
        { name: 'GOLD.FACT_ORDER', type: 'table', purpose: 'Current and initial status' },
        { name: 'GOLD.FACT_ORDER_STATUS_HISTORY', type: 'table', purpose: 'Every transition, batch or stream' },
      ],
      tech: ['SHA2_HEX', 'SCD2'],
    },
    {
      id: 'serve',
      name: 'Serve · marts + dashboards',
      layer: 'gold',
      what: '20+ denormalized mart views across customer, restaurant, order and delivery analytics, feeding a six-page Streamlit dashboard.',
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
        { name: 'COMMON.PIPELINE_SLA', type: 'table', purpose: 'Latency, quality, availability thresholds' },
        { name: 'COMMON.PIPELINE_DLQ', type: 'table', purpose: 'Irrecoverable failures, preserved for review' },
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
      tradeoff: 'A few seconds of extra latency (~5 s → ~15 s end-to-end).',
      rejected: 'Transforming Kafka payloads directly in a separate streaming path.',
    },
    {
      title: 'Hash-based SCD Type 2',
      area: 'performance',
      decision: 'Compute SHA2_HEX over tracked columns once, compare one hash, stage changes explicitly before expiring and inserting.',
      why: '~10× faster than multi-column comparison in internal benchmarks; tested at 10k+ updates per micro-batch.',
      tradeoff: 'An extra staging step and a hash to maintain when tracked columns change.', // TODO: confirm wording
      rejected: 'Column-by-column comparison (10+ predicates per row).',
    },
    {
      title: 'Validate without failing the pipeline',
      area: 'quality',
      decision: 'Rules live in COMMON.DQ_CONFIG; failing rows go to *_LOAD_ERROR with rule, field and original value while valid rows continue.',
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
      code: `-- Streaming uses the SAME procedure as batch
CREATE TASK TASK_ORDERS_STREAM_TO_GOLD
WAREHOUSE = ADHOC_WH
SCHEDULE = '2 MINUTE'
WHEN SYSTEM$STREAM_HAS_DATA('STREAM_ORDERS_CHANGES')
AS CALL SP_ETL_MASTER('ORDER_PIPELINE_STREAM', NULL);`,
      notes: [
        { line: 4, text: 'Micro-batch cadence: the task wakes every 2 minutes.' },
        { line: 5, text: 'Only runs when the CDC stream actually has new rows, so idle periods cost nothing.' },
        { line: 6, text: 'Same orchestrator the batch path calls; only the pipeline name differs.' },
      ],
    },
    {
      file: 'dq_rules.sql',
      lang: 'sql',
      code: `-- Define validation rules once
INSERT INTO COMMON.DQ_CONFIG VALUES (
    'DQ_ORDER_MAN_ORDER_ID',      -- Rule name
    'BRONZE.ORDER_BRZ',           -- Table to validate
    'MANDATORY_CHECK',            -- Validation type
    'ORDER_ID',                   -- Column to check
    'ORDER_ID IS NOT NULL',       -- Validation logic
    'Order ID is mandatory'       -- Error message
);

-- Single procedure validates both batch and streaming
CALL SP_EXECUTE_DATA_QUALITY_VALIDATION(
    'STG_ORDER_DQ',               -- Staging table
    'BRONZE.ORDER_BRZ',           -- Source table
    'BRONZE.ORDER_LOAD_ERROR',    -- Error log table
    12345                         -- Run ID
);`,
      notes: [
        { line: 2, text: 'A rule is a row: adding one needs no code change or deployment.' },
        { line: 5, text: 'One of five validation types the engine understands.' },
        { line: 12, text: 'The same call runs for CSV and Kafka data.' },
        { line: 15, text: 'Failures are logged with rule, field, message and original value.' },
      ],
    },
    {
      file: 'scd2_merge.sql',
      lang: 'sql',
      code: `-- Step 1: Detect changes in staging
CREATE TEMP TABLE staging AS
SELECT src.*,
    CASE
        WHEN tgt.id IS NULL THEN 'INSERT'
        WHEN src_hash != tgt_hash THEN 'UPDATE'
        ELSE 'UNCHANGED'
    END AS SCD_ACTION
FROM silver.customer src
LEFT JOIN gold.dim_customer tgt
    ON src.id = tgt.id AND tgt.status = 'ACTIVE';

-- Step 2: Expire old versions
UPDATE gold.dim_customer
SET status = 'INACTIVE', eff_end_dt = CURRENT_TIMESTAMP()
WHERE id IN (SELECT id FROM staging WHERE SCD_ACTION = 'UPDATE');

-- Step 3: Insert new versions
INSERT INTO gold.dim_customer
SELECT * FROM staging WHERE SCD_ACTION IN ('INSERT', 'UPDATE');`,
      notes: [
        { line: 6, text: 'One hash comparison replaces 10+ column predicates.' },
        { line: 11, text: 'Join only to the active version of each key.' },
        { line: 15, text: 'Close the old version instead of overwriting it.' },
        { line: 20, text: 'New keys and changed keys both get a fresh current row.' },
      ],
    },
    {
      file: 'pipeline_sla.sql',
      lang: 'sql',
      code: `CREATE TABLE COMMON.PIPELINE_SLA (
    pipeline_name VARCHAR(100),
    sla_type VARCHAR(50),        -- LATENCY, QUALITY, AVAILABILITY
    threshold_value NUMBER,
    threshold_unit VARCHAR(20),  -- SECONDS, PERCENT, COUNT
    severity VARCHAR(20),        -- CRITICAL, WARNING, INFO
    alert_channel VARCHAR(50)    -- SLACK, PAGERDUTY, EMAIL
);

INSERT INTO COMMON.PIPELINE_SLA VALUES
('ORDER_PIPELINE_STREAM', 'LATENCY', 60, 'SECONDS', 'CRITICAL', 'PAGERDUTY'),
('ORDER_PIPELINE_STREAM', 'QUALITY', 95, 'PERCENT', 'WARNING', 'SLACK'),
('CUSTOMER_PIPELINE', 'AVAILABILITY', 99.9, 'PERCENT', 'CRITICAL', 'PAGERDUTY');`,
      notes: [
        { line: 3, text: 'Three SLA dimensions: speed, accuracy, uptime.' },
        { line: 11, text: 'Stream latency over 60 s pages someone.' },
        { line: 12, text: 'Quality under 95% is a warning, not an outage.' },
      ],
    },
  ],

  checks: {
    counters: [
      { value: '5', label: 'validation types' },
      { value: '3', label: 'SLA dimensions' },
      { value: '50+', label: 'failure-injection test runs' },
    ],
    rows: [
      { name: 'MANDATORY_CHECK', layer: 'Bronze → Silver', type: 'schema', status: 'pass' },
      { name: 'VALUE_CHECK', layer: 'Bronze → Silver', type: 'business', status: 'pass' },
      { name: 'Duplicate-load prevention', layer: 'Bronze', type: 'referential', count: '50+ runs', status: 'pass' },
      { name: 'Streaming latency SLA (60 s)', layer: 'Serve', type: 'operational', status: 'pass' },
      { name: 'Quality SLA (≥ 95%)', layer: 'Silver', type: 'business', status: 'pass' },
    ],
  },

  screenshots: [
    { src: pipelineOverview, caption: 'monitoring / pipeline_overview', alt: 'Streamlit pipeline overview dashboard' },
    { src: slaCompliance, caption: 'monitoring / sla_compliance', alt: 'SLA compliance dashboard' },
    { src: deadLetterQueue, caption: 'monitoring / dead_letter_queue', alt: 'Error analysis and dead-letter queue dashboard' },
    { src: alertImg, caption: 'monitoring / alerts', alt: 'Pipeline alerts view' },
  ],

  beforeAfter: [
    { label: 'Time to add a new entity', before: 240, after: 15, unit: 'min', context: '4+ hours of procedure writing → config rows only' },
    { label: 'Change-detection comparisons per row', before: 10, after: 1, unit: '', context: 'column-by-column → one SHA2 hash' },
    { label: 'Transient failures needing a human', before: 100, after: 5, unit: '%', context: '~95% now auto-recover within 5 minutes' },
  ],

  results: [
    { value: '~2 s', label: 'Batch through 3 layers', context: '5,000 records' },
    { value: '100%', label: 'Traceability', context: 'INGEST_RUN_ID or Kafka offset' },
    { value: '20+', label: 'Mart views', context: '4 analytics domains' },
    { value: '0', label: 'Observed data loss', context: '100+ batch files processed' },
  ],

  lessons: [
    {
      title: 'What I learned',
      items: [
        "Lambda isn't about two pipelines: it's one set of transformations that works on micro- and macro-batches.",
        'SCD2 at streaming speed needs hash-based change detection and explicit staging.',
        'Data quality has to be built in from day one: metadata-driven, shared, centrally logged.',
        'Observability is non-negotiable: lineage IDs, audit trails, error visibility, timings.',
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
  subtitle: 'Multi-tenant healthcare analytics on dbt and Snowflake, with row-level security enforced in the database.',
  domains: ['Analytics Engineering', 'Governance'],
  date: 'Oct 2025', // TODO
  role: 'Solo · design & build',
  repo: undefined, // TODO: add the repo URL to show the Repo button
  snapshot: [
    { icon: 'users', value: '3', label: 'Tenants', context: 'synthetic tenants A, B, C' }, // TODO
    { icon: 'layers', value: '50+', label: 'dbt models', context: 'staging, snapshots and marts' }, // TODO: confirm count
    { icon: 'shield', value: 'RLS', label: 'Isolation', context: 'database-enforced at every layer' },
    { icon: 'check', value: 'CI', label: 'Deploy gate', context: 'dbt tests block merges' },
  ],
  runSummary: [
    { k: 'architecture', v: 'Medallion (dbt)' },
    { k: 'tenancy', v: 'Shared schema + RLS' },
    { k: 'history', v: 'SCD2 snapshots' },
    { k: 'checks', v: 'dbt tests in CI' },
    { k: 'serving', v: 'Power BI' },
    { k: 'status', v: 'Personal build' },
  ],
  techCategories: [
    { name: 'Modeling', items: ['dbt', 'SQL', 'Snapshots (SCD2)'] },
    { name: 'Warehouse', items: ['Snowflake', 'Row access policies'] },
    { name: 'Delivery', items: ['CI/CD', 'dbt tests'] },
    { name: 'Serving', items: ['Power BI'] },
  ],
  diagram: {
    columns: [
      { id: 'sources', label: 'Sources', layer: 'bronze' },
      { id: 'bronze', label: 'Bronze', layer: 'bronze' },
      { id: 'silver', label: 'Silver', layer: 'silver' },
      { id: 'gold', label: 'Gold', layer: 'gold' },
      { id: 'serve', label: 'Serve', layer: 'gold' },
    ],
    lanes: [
      { id: 'control', label: 'Access control', kind: 'control' },
      { id: 'data', label: 'Data plane', kind: 'data' },
    ],
    nodes: [
      { id: 'map', col: 'silver', lane: 'control', label: 'user → tenant', sub: 'mapping table', icon: 'users', layer: 'neutral', tip: 'Maps each user to the tenants they may see' },
      { id: 'ta', col: 'sources', lane: 'data', row: 0, label: 'Tenant A', sub: 'source', icon: 'users', layer: 'bronze' },
      { id: 'tb', col: 'sources', lane: 'data', row: 1, label: 'Tenant B', sub: 'source', icon: 'users', layer: 'bronze' },
      { id: 'tc', col: 'sources', lane: 'data', row: 2, label: 'Tenant C', sub: 'source', icon: 'users', layer: 'bronze' },
      { id: 'raw', col: 'bronze', lane: 'data', row: 1, label: 'Raw', sub: 'tenant_id per row', icon: 'database', layer: 'bronze', tip: 'All tenants share tables; tenant_id carried through' },
      { id: 'stg', col: 'silver', lane: 'data', row: 1, label: 'Staging models', sub: 'dbt + snapshots', icon: 'layers', layer: 'silver', tip: 'Cleaned models with SCD2 snapshots' },
      { id: 'clin', col: 'gold', lane: 'data', row: 0, label: 'Clinical mart', sub: 'gold', icon: 'chart', layer: 'gold' },
      { id: 'rev', col: 'gold', lane: 'data', row: 1, label: 'Revenue mart', sub: 'gold', icon: 'chart', layer: 'gold' },
      { id: 'ops', col: 'gold', lane: 'data', row: 2, label: 'Operations mart', sub: 'gold', icon: 'chart', layer: 'gold' },
      { id: 'bi', col: 'serve', lane: 'data', row: 1, label: 'Power BI', sub: 'per-tenant views', icon: 'chart', layer: 'gold' },
    ],
    edges: [
      { from: 'ta', to: 'raw' },
      { from: 'tb', to: 'raw' },
      { from: 'tc', to: 'raw' },
      { from: 'raw', to: 'stg' },
      { from: 'stg', to: 'clin' },
      { from: 'stg', to: 'rev' },
      { from: 'stg', to: 'ops' },
      { from: 'clin', to: 'bi' },
      { from: 'rev', to: 'bi' },
      { from: 'ops', to: 'bi' },
    ],
    bands: [{ label: 'ROW-LEVEL SECURITY · database-enforced', fromCol: 'bronze', toCol: 'gold', link: 'map' }],
  },
  solution: {
    text: 'Every row carries a tenant_id, and Snowflake row access policies filter it against a user → tenant mapping at query time, so isolation holds no matter which tool runs the query.',
    steps: [
      { label: 'Ingest', detail: 'Tenant sources into shared raw tables', nodes: ['ta', 'tb', 'tc', 'raw'] },
      { label: 'Model', detail: 'dbt staging models + SCD2 snapshots', nodes: ['stg'] },
      { label: 'Publish', detail: 'Clinical, revenue and operations marts', nodes: ['clin', 'rev', 'ops'] },
      { label: 'Secure', detail: 'RLS policy reads the user → tenant map', nodes: ['map'] },
      { label: 'Serve', detail: 'Power BI sees only permitted rows', nodes: ['bi'] },
    ],
  },
  tenantDemo: {
    tenants: ['Tenant A', 'Tenant B', 'Tenant C'],
    columns: ['tenant_id', 'visit_date', 'department', 'visits', 'revenue'],
    rows: [
      { tenant: 'Tenant A', cells: ['A', '2025-09-01', 'cardiology', '128', '41,200'] },
      { tenant: 'Tenant A', cells: ['A', '2025-09-01', 'radiology', '96', '33,950'] },
      { tenant: 'Tenant B', cells: ['B', '2025-09-01', 'pediatrics', '210', '27,300'] },
      { tenant: 'Tenant B', cells: ['B', '2025-09-01', 'orthopedics', '74', '38,100'] },
      { tenant: 'Tenant C', cells: ['C', '2025-09-01', 'oncology', '52', '61,800'] },
      { tenant: 'Tenant C', cells: ['C', '2025-09-01', 'emergency', '315', '45,600'] },
    ],
  },
  checks: {
    counters: [],
    rows: [],
    ciLane: ['PR', 'isolated schema', 'dbt tests', 'gate', 'deploy'],
  },
};

export const projectDocs: Record<string, ProjectDoc> = {
  [dataVelocity.slug]: dataVelocity,
  [isoMetrics.slug]: isoMetrics,
};
