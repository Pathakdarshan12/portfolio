// ---------------------------------------------------------------------------
// Site content. Every page reads from this file, so edit your details here.
// Values marked TODO were copied from the design mockups (.temp/*.png):
// check them before deploying.
// ---------------------------------------------------------------------------

export type Layer = 'bronze' | 'silver' | 'gold';
export type Status = 'prod' | 'personal' | 'synthetic' | 'wip';

export const profile = {
  name: 'Darshan Pathak',
  brand: 'DP/>',
  roles: ['Data Engineer', 'Analytics Engineer'],
  email: 'pathak12darshan@gmail.com',
  location: 'Pune, IN',
  availability: 'Open to Data Engineering roles',
  available: true,
  // Put your resume at public/resume.pdf and set this to 'resume.pdf'
  // (relative to the site base). Leave empty to hide the Resume buttons.
  resumeUrl: '',
  headline: { lead: 'I design, build, and operate reliable', accent: 'data systems.' },
  intro:
    'End-to-end data engineering, data quality, and analytics engineering — from raw data ingestion to trusted, analytics-ready models.',
  social: {
    github: 'https://github.com/Pathakdarshan12',
    linkedin: 'https://www.linkedin.com/in/pathakdarshan12',
    medium: 'https://medium.com/@pathak12darshan',
  },
};

export const techStack = ['Python', 'SQL', 'PySpark', 'dbt', 'Snowflake', 'Databricks', 'Kafka', 'Airflow', 'Power BI'];

export const focusAreas = ['Data Engineering', 'Analytics Engineering', 'Data Quality', 'Data Platform (ETL/ELT)'];

// TODO: confirm these numbers. Each needs a unit and context (design.md §15).
export const metrics = [
  { value: '200+', label: 'DQ rules automated', icon: 'database' },
  { value: '40%', trend: 'down', label: 'Production defects', icon: 'shield' },
  { value: '60%', trend: 'down', label: 'Manual validation', icon: 'gear' },
  { value: '2M+', label: 'Events / day (project scale)', icon: 'zap' },
] as const;

// Hero console: the query and the single result row it "returns"
export const heroQuery = {
  file: 'worksheet.sql',
  sql: ['SELECT role, focus, status', 'FROM darshan_profile', "WHERE status = 'open_to_roles';"],
  columns: ['role', 'focus', 'status'],
  row: ['Data Engineer', 'Platforms, Quality, Analytics', 'open'],
};

// TODO: confirm roles and dates. SCD Type 2: validTo '9999-12-31' = current row.
export const experience = [
  {
    sk: 3,
    role: 'Data Analytics Engineer',
    company: 'K D Aher Building Systems',
    validFrom: '2026-04-18',
    validTo: '9999-12-31',
    isCurrent: true,
    keyFocus: 'End-to-end data solutions, data models, and analytics',
  },
  {
    sk: 2,
    role: 'Associate Data Quality Analyst',
    company: 'IntegriChain',
    validFrom: '2025-01-01',
    validTo: '2026-03-31',
    isCurrent: false,
    keyFocus: 'Automated DQ framework, Snowflake ELT, 200+ rules',
  },
  {
    sk: 1,
    role: 'Data Science Engineering Intern',
    company: 'KodeZera',
    validFrom: '2024-02-01',
    validTo: '2024-08-31',
    isCurrent: false,
    keyFocus: 'Data pipelines, ML model training, NLP use cases',
  },
];

export const areasOfWork = [
  { title: 'Data Engineering', icon: 'database', layer: 'bronze', text: 'Batch & streaming pipelines, data models, and scalable architectures.' },
  { title: 'Data Quality', icon: 'shield', layer: 'silver', text: 'Automated data checks, rule engines, and production readiness.' },
  { title: 'Analytics Engineering', icon: 'layers', layer: 'silver', text: 'Transforming data with dbt for reliable, analytics-ready datasets.' },
  { title: 'Data Science', icon: 'box', layer: 'gold', text: 'Building and evaluating ML models and data-driven solutions.' },
] as const;

// Recent pipeline runs shown in the RUN LOG panel. TODO: replace with real job names.
export const runLog = [
  { job: 'dq_validation_daily', duration: '2m 14s' },
  { job: 'model_build (dbt)', duration: '6m 32s' },
  { job: 'ingest_sales (kafka)', duration: '1m 09s' },
  { job: 'scd_type2_merge', duration: '3m 27s' },
  { job: 'optimize_tables', duration: '4m 11s' },
];

export interface Project {
  slug: string;
  name: string;
  tagline: string;
  domain: 'Data Engineering' | 'Analytics Engineering' | 'Data Quality';
  status: Status;
  summary: string;
  date: string; // YYYY-MM-DD, used to sort the list view
  specs: { label: string; value: string }[];
  stack: string[];
  highlights: string[];
  repo?: string;
  caseStudy?: string; // blog post id, e.g. 'datavelocity'
  // Mini pipeline for the project card: sources -> transform -> outputs
  pipeline: {
    sources: { label: string; sub: string; icon: string }[];
    transform: { label: string; sub: string; icon: string };
    outputs: { label: string; sub: string; icon: string }[];
  };
}

export const projects: Project[] = [
  {
    slug: 'datavelocity',
    name: 'DataVelocity',
    tagline: 'Unified Lambda Architecture',
    domain: 'Data Engineering',
    status: 'personal',
    summary: 'Metadata-driven Lambda architecture for unified batch and streaming processing with SCD Type 2.',
    date: '2026-01-01',
    specs: [
      { label: 'Scale', value: '~2M events/day' },
      { label: 'Pattern', value: 'Lambda' },
      { label: 'History', value: 'SCD Type 2' },
      { label: 'Platform', value: 'Snowflake' },
    ],
    stack: ['Kafka', 'Python', 'PySpark', 'dbt', 'Snowflake', 'SCD2'],
    highlights: [
      'One stored procedure handles both CSV and Kafka transformations: zero logic duplication',
      'Metadata-driven validation framework with 50+ configurable rules',
      'Sub-15 second streaming latency from Kafka to the Gold layer, with full DQ checks',
      '20+ analytics mart tables with an interactive Streamlit dashboard',
    ],
    repo: 'https://github.com/Pathakdarshan12/DataVelocity-metadata-driven-lambda-platform',
    caseStudy: 'datavelocity',
    pipeline: {
      sources: [
        { label: 'Kafka', sub: 'streaming', icon: 'workflow' },
        { label: 'Batch', sub: 'files / DB', icon: 'file' },
      ],
      transform: { label: 'Transform', sub: 'PySpark / dbt', icon: 'code' },
      outputs: [
        { label: 'Snowflake', sub: 'warehouse', icon: 'snowflake' },
        { label: 'Analytics', sub: 'Power BI', icon: 'chart' },
      ],
    },
  },
  {
    slug: 'isometrics',
    name: 'IsoMetrics Healthcare',
    tagline: 'Multi-tenant Analytics',
    domain: 'Analytics Engineering',
    status: 'personal',
    summary: 'Multi-tenant healthcare analytics platform with governed dbt models and Row-Level Security.',
    date: '2025-10-01', // TODO: real date
    specs: [
      { label: 'Tenants', value: 'Multi-tenant' },
      { label: 'Models', value: '50+' }, // TODO
      { label: 'Governance', value: 'RLS' },
      { label: 'Platform', value: 'Snowflake' },
    ],
    stack: ['dbt', 'Snowflake', 'RLS', 'SQL', 'Data Modeling'],
    highlights: [
      'Row-level security enforcing tenant isolation at the data layer',
      'SCD Type 2 snapshots for complete historical tracking',
      'Automated CI/CD with dbt test coverage and deployment gates',
      'SLA tracking with automated alerting for pipeline failures',
    ],
    repo: 'https://github.com/Pathakdarshan12', // TODO: project repo URL
    pipeline: {
      sources: [
        { label: 'Tenant A', sub: 'source', icon: 'users' },
        { label: 'Tenant B', sub: 'source', icon: 'users' },
        { label: 'Tenant C', sub: 'source', icon: 'users' },
      ],
      transform: { label: 'dbt', sub: 'models', icon: 'layers' },
      outputs: [{ label: 'Snowflake', sub: 'RLS', icon: 'snowflake' }],
    },
  },
];

// Non-core work for the collapsed "Also built" group on /projects.
// TODO: add ML / NLP / analysis projects; the group is hidden while this is empty.
export const alsoBuilt: { name: string; kind: string; summary: string; url?: string }[] = [];

export const statusMeta: Record<Status, { label: string; tone: 'success' | 'gold' | 'silver' | 'warning' }> = {
  prod: { label: 'PROD', tone: 'success' },
  personal: { label: 'PERSONAL', tone: 'silver' },
  synthetic: { label: 'SYNTHETIC', tone: 'silver' },
  wip: { label: 'WIP', tone: 'warning' },
};

export const navTabs = [
  { n: '01', label: 'About', href: '' },
  { n: '02', label: 'Projects', href: 'projects' },
  { n: '03', label: 'Blog', href: 'blog' },
  { n: '04', label: 'Case Studies', href: 'case-studies' },
  { n: '05', label: 'Connect', href: 'connect' },
];
