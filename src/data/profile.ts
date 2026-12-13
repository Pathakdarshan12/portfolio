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
  // File in public/ (relative to the site base). Leave empty to hide the Resume links.
  // TODO: this PDF is from Jan 2026: it lists IntegriChain as "Present" and has no current role.
  resumeUrl: 'Darshan_Pathak_Resume.pdf',
  headline: { lead: 'I design, build, and operate reliable', accent: 'data systems.' },
  intro:
    'End-to-end data engineering, data quality, and analytics engineering: from raw data ingestion to trusted, analytics-ready models.',
  social: {
    github: 'https://github.com/Pathakdarshan12',
    linkedin: 'https://www.linkedin.com/in/pathakdarshan12',
    medium: 'https://medium.com/@pathak12darshan',
  },
};

export const techStack = ['Python', 'SQL', 'PySpark', 'dbt', 'Snowflake', 'Databricks', 'Kafka', 'Airflow', 'Power BI'];

// TODO: confirm these numbers. Each needs a unit and context (design.md §15).
export const metrics = [
  { value: '200+', label: 'DQ rules automated', icon: 'database' },
  { value: '40%', trend: 'down', label: 'Production defects', icon: 'shield' },
  { value: '60%', trend: 'down', label: 'Manual validation', icon: 'gear' },
  { value: '< 15 s', label: 'Kafka → Gold (DataVelocity)', icon: 'zap' },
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
    validTo: '2026-02-28', // TODO: exact last day in Feb 2026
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
  { title: 'Data Engineering', icon: 'database', primary: true, text: 'Batch & streaming pipelines, data models, and scalable architectures.' },
  { title: 'Data Quality', icon: 'shield', primary: false, text: 'Automated data checks, rule engines, and production readiness.' },
  { title: 'Analytics Engineering', icon: 'layers', primary: false, text: 'Transforming data with dbt for reliable, analytics-ready datasets.' },
  { title: 'Data Science', icon: 'box', primary: false, text: 'Building and evaluating ML models and data-driven solutions.' },
] as const;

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
      { label: 'Latency', value: '< 15 s' },
      { label: 'Pattern', value: 'Lambda' },
      { label: 'History', value: 'SCD Type 2' },
      { label: 'Platform', value: 'Snowflake' },
    ],
    stack: ['Kafka', 'Snowflake', 'Python', 'SQL', 'Streamlit', 'Docker'],
    highlights: [
      'One stored-procedure engine handles both CSV and Kafka loads: no duplicated logic',
      'Data-quality rules stored as rows in a config table, with a halt threshold per table',
      'Sub-15 second streaming latency from Kafka to the Gold layer, with full DQ checks',
      '20 analytics mart views with an interactive Streamlit dashboard',
    ],
    repo: 'https://github.com/Pathakdarshan12/DataVelocity-metadata-driven-lambda-platform',
    caseStudy: 'datavelocity',
    pipeline: {
      sources: [
        { label: 'Kafka', sub: 'streaming', icon: 'workflow' },
        { label: 'Batch', sub: 'CSV files', icon: 'file' },
      ],
      transform: { label: 'Snowflake', sub: 'stored procs', icon: 'snowflake' },
      outputs: [
        { label: 'Marts', sub: '20 views', icon: 'table' },
        { label: 'Dashboard', sub: 'Streamlit', icon: 'chart' },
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
    date: '2026-01-01',
    specs: [
      { label: 'Tenants', value: '100' },
      { label: 'Models', value: '50 dbt' },
      { label: 'Tests', value: '320+' },
      { label: 'Platform', value: 'Snowflake' },
    ],
    stack: ['dbt', 'Snowflake', 'Python', 'FastAPI', 'Streamlit', 'GitHub Actions'],
    highlights: [
      'Row-level security enforcing tenant isolation at the data layer',
      'SCD Type 2 snapshots for complete historical tracking',
      'Automated CI/CD with dbt test coverage and deployment gates',
      'Freshness SLA, cost attribution and a HIPAA audit trail modelled in dbt',
    ],
    repo: 'https://github.com/Pathakdarshan12/Isometrics-Healthcare-Multi-Tenant-SaaS-Analytics-Platform',
    caseStudy: 'dbt-healthcare-row-level-security-snowflake',
    pipeline: {
      sources: [
        { label: 'Clinical', sub: 'per hospital', icon: 'activity' },
        { label: 'Billing', sub: 'per hospital', icon: 'file' },
      ],
      transform: { label: 'dbt + RLS', sub: 'on Snowflake', icon: 'layers' },
      outputs: [
        { label: 'API', sub: 'FastAPI', icon: 'code' },
        { label: 'Dashboard', sub: 'Streamlit', icon: 'chart' },
      ],
    },
  },
];

// Non-core work for the collapsed "Also built" group on /projects (hidden while empty).
export const alsoBuilt: { name: string; kind: string; summary: string; url?: string }[] = [
  {
    name: 'iTAS: Intelligent Talent Acquisition System',
    kind: 'NLP',
    summary: 'Django recruitment app that parses resumes with a Gemma-7b model and matches candidates to jobs by cosine similarity.',
    url: 'https://github.com/Pathakdarshan12/iTAS',
  },
  {
    name: 'House Price Prediction App',
    kind: 'ML',
    summary: 'XGBoost regression model served through a Streamlit interface.',
    url: 'https://github.com/Pathakdarshan12/House_Price_Prediction',
  },
  {
    name: 'Customer Segmentation & Association Analysis',
    kind: 'ML',
    summary: 'PCA and clustering to find customer segments, plus association rules on survey data.',
    url: 'https://github.com/Pathakdarshan12/Customer_Segmentation',
  },
  {
    name: 'Employee Churn Prediction',
    kind: 'ML',
    summary: 'Classification models that forecast churn, from exploration to exported predictions.',
    url: 'https://github.com/Pathakdarshan12/Employee_Churn_Prediction',
  },
  {
    name: 'Netflix Content & Trend Analysis',
    kind: 'Analysis',
    summary: 'Exploratory analysis of the Netflix catalogue with Pandas and Seaborn.',
    url: 'https://github.com/Pathakdarshan12/Netflix_Data_Analysis',
  },
];

export const statusMeta: Record<Status, { label: string; tone: 'success' | 'gold' | 'silver' | 'warning' }> = {
  prod: { label: 'PROD', tone: 'success' },
  personal: { label: 'PERSONAL', tone: 'silver' },
  synthetic: { label: 'SYNTHETIC', tone: 'silver' },
  wip: { label: 'WIP', tone: 'warning' },
};

// The blog shows only categories until it has this many posts
export const TAG_FILTER_MIN_POSTS = 5;

export const navTabs = [
  { n: '01', label: 'About', href: '' },
  { n: '02', label: 'Projects', href: 'projects' },
  { n: '03', label: 'Blog', href: 'blog' },
  { n: '04', label: 'Connect', href: 'connect' },
];
