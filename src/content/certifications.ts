import type { Certification } from './schema'

export const certifications: Certification[] = [
  {
    id: "aws-practitioner",
    name: "AWS Certified Cloud Practitioner",
    issuer: "Amazon Web Services",
    domains: ["cloud"],
    level: "foundation",
    value: "valuable",
    costUSD: "≈ $100 USD before local taxes",
    why: "Cloud vocabulary and shared responsibility. useful when collaborating across technical and business teams.",
    url: "https://aws.amazon.com/certification/"
  },
  {
    id: "aws-saa",
    name: "AWS Certified Solutions Architect – Associate",
    issuer: "Amazon Web Services",
    domains: ["cloud", "backend"],
    level: "core",
    value: "valuable",
    costUSD: "≈ $150 USD before local taxes",
    why: "Maps availability and cost requirements to AWS service choices.",
    url: "https://aws.amazon.com/certification/"
  },
  {
    id: "aws-developer",
    name: "AWS Certified Developer – Associate",
    issuer: "Amazon Web Services",
    domains: ["backend", "cloud"],
    level: "core",
    value: "valuable",
    costUSD: "≈ $150 USD before local taxes",
    why: "Centers on SDKs, deployment and troubleshooting for AWS applications.",
    url: "https://aws.amazon.com/certification/"
  },
  {
    id: "aws-devops",
    name: "AWS Certified DevOps Engineer – Professional",
    issuer: "Amazon Web Services",
    domains: ["devops", "sre"],
    level: "expert",
    value: "valuable",
    costUSD: "≈ $300 USD before local taxes",
    why: "Relevant for experienced engineers responsible for AWS delivery automation and operations.",
    url: "https://aws.amazon.com/certification/"
  },
  {
    id: "aws-architect",
    name: "AWS Certified Solutions Architect – Professional",
    issuer: "Amazon Web Services",
    domains: ["cloud"],
    level: "expert",
    value: "valuable",
    costUSD: "≈ $300 USD before local taxes",
    why: "Covers organizational boundaries and architectural tradeoffs across complex AWS estates.",
    url: "https://aws.amazon.com/certification/"
  },
  {
    id: "aws-data",
    name: "AWS Certified Data Engineer – Associate",
    issuer: "Amazon Web Services",
    domains: ["data-engineering"],
    level: "core",
    value: "valuable",
    costUSD: "≈ $150 USD before local taxes",
    why: "Connects ingestion and transformation jobs to storage and governance choices on AWS.",
    url: "https://aws.amazon.com/certification/"
  },
  {
    id: "aws-ai",
    name: "AWS Certified AI Practitioner",
    issuer: "Amazon Web Services",
    domains: ["ai-engineering"],
    level: "foundation",
    value: "niche",
    costUSD: "≈ $100 USD before local taxes",
    why: "Introduces AI terminology and responsible use for teams evaluating managed AI services.",
    url: "https://aws.amazon.com/certification/"
  },
  {
    id: "aws-ml",
    name: "AWS Certified Machine Learning Engineer – Associate",
    issuer: "Amazon Web Services",
    domains: ["mlops", "machine-learning"],
    level: "core",
    value: "valuable",
    costUSD: "≈ $150 USD before local taxes",
    why: "Targets building and operating machine learning workloads on AWS.",
    url: "https://aws.amazon.com/certification/"
  },
  {
    id: "azure-fund",
    name: "Microsoft Certified: Azure Fundamentals",
    issuer: "Microsoft",
    domains: ["cloud"],
    level: "foundation",
    value: "valuable",
    why: "Introduces the platform's identity, billing and compute models.",
    url: "https://learn.microsoft.com/en-us/credentials/"
  },
  {
    id: "azure-admin",
    name: "Microsoft Certified: Azure Administrator Associate",
    issuer: "Microsoft",
    domains: ["cloud", "devops"],
    level: "core",
    value: "valuable",
    why: "Covers operating Azure subscriptions, networks, compute and storage.",
    url: "https://learn.microsoft.com/en-us/credentials/"
  },
  {
    id: "azure-network",
    name: "Microsoft Certified: Azure Network Engineer Associate",
    issuer: "Microsoft",
    domains: ["networking", "cloud"],
    level: "advanced",
    value: "valuable",
    why: "Fits teams connecting private networks and Azure services.",
    url: "https://learn.microsoft.com/en-us/credentials/"
  },
  {
    id: "azure-data",
    name: "Microsoft Certified: Azure Data Fundamentals",
    issuer: "Microsoft",
    domains: ["data-engineering", "databases"],
    level: "foundation",
    value: "valuable",
    why: "Introduces relational and analytical workloads on Azure.",
    url: "https://learn.microsoft.com/en-us/credentials/"
  },
  {
    id: "azure-fabric",
    name: "Microsoft Certified: Fabric Data Engineer Associate",
    issuer: "Microsoft",
    domains: ["data-engineering"],
    level: "core",
    value: "valuable",
    why: "Matches roles building pipelines and lakehouses in Microsoft Fabric.",
    url: "https://learn.microsoft.com/en-us/credentials/"
  },
  {
    id: "gcp-leader",
    name: "Cloud Digital Leader",
    issuer: "Google Cloud",
    domains: ["cloud"],
    level: "foundation",
    value: "niche",
    costUSD: "≈ $99 USD before local taxes",
    why: "Explains managed cloud capabilities for people participating in platform decisions.",
    url: "https://cloud.google.com/learn/certification"
  },
  {
    id: "gcp-ace",
    name: "Associate Cloud Engineer",
    issuer: "Google Cloud",
    domains: ["cloud", "devops"],
    level: "core",
    value: "valuable",
    costUSD: "≈ $125 USD before local taxes",
    why: "Tests the deployment and maintenance decisions of a Google Cloud operator.",
    url: "https://cloud.google.com/learn/certification"
  },
  {
    id: "gcp-architect",
    name: "Professional Cloud Architect",
    issuer: "Google Cloud",
    domains: ["cloud"],
    level: "advanced",
    value: "valuable",
    costUSD: "≈ $200 USD before local taxes",
    why: "Uses business and technical constraints to evaluate design choices.",
    url: "https://cloud.google.com/learn/certification"
  },
  {
    id: "gcp-data",
    name: "Professional Data Engineer",
    issuer: "Google Cloud",
    domains: ["data-engineering", "databases"],
    level: "advanced",
    value: "valuable",
    costUSD: "≈ $200 USD before local taxes",
    why: "Tests data processing design, governance and operational decisions on Google Cloud.",
    url: "https://cloud.google.com/learn/certification"
  },
  {
    id: "gcp-ml",
    name: "Professional Machine Learning Engineer",
    issuer: "Google Cloud",
    domains: ["machine-learning", "mlops", "ai-engineering"],
    level: "advanced",
    value: "valuable",
    costUSD: "≈ $200 USD before local taxes",
    why: "Connects Google Cloud model development to deployment and monitoring.",
    url: "https://cloud.google.com/learn/certification"
  },
  {
    id: "gcp-devops",
    name: "Professional Cloud DevOps Engineer",
    issuer: "Google Cloud",
    domains: ["devops", "sre"],
    level: "advanced",
    value: "valuable",
    costUSD: "≈ $200 USD before local taxes",
    why: "Connects service objectives and incident response to Google Cloud delivery practices.",
    url: "https://cloud.google.com/learn/certification"
  },
  {
    id: "gcp-network",
    name: "Professional Cloud Network Engineer",
    issuer: "Google Cloud",
    domains: ["networking", "cloud"],
    level: "advanced",
    value: "valuable",
    costUSD: "≈ $200 USD before local taxes",
    why: "Relevant to hybrid routing and connectivity decisions on Google Cloud.",
    url: "https://cloud.google.com/learn/certification"
  },
  {
    id: "cka",
    name: "Certified Kubernetes Administrator",
    issuer: "Cloud Native Computing Foundation and The Linux Foundation",
    domains: ["devops", "sre", "cloud"],
    level: "advanced",
    value: "valuable",
    why: "Hands-on cluster administration is directly relevant to platform operators.",
    url: "https://www.cncf.io/training/certification/"
  },
  {
    id: "ckad",
    name: "Certified Kubernetes Application Developer",
    issuer: "Cloud Native Computing Foundation and The Linux Foundation",
    domains: ["backend", "devops"],
    level: "core",
    value: "valuable",
    why: "Tests application deployment and troubleshooting against a live cluster.",
    url: "https://www.cncf.io/training/certification/"
  },
  {
    id: "cks",
    name: "Certified Kubernetes Security Specialist",
    issuer: "Cloud Native Computing Foundation and The Linux Foundation",
    domains: ["cybersecurity-defensive", "devops"],
    level: "advanced",
    value: "valuable",
    prerequisites: "Pass the CKA exam before attempting CKS.",
    why: "Tests cluster hardening and workload security under practical constraints.",
    url: "https://www.cncf.io/training/certification/"
  },
  {
    id: "kcna",
    name: "Kubernetes and Cloud Native Associate",
    issuer: "Cloud Native Computing Foundation and The Linux Foundation",
    domains: ["cloud", "devops"],
    level: "foundation",
    value: "valuable",
    why: "Introduces orchestration and cloud-native vocabulary before hands-on specialization.",
    url: "https://www.cncf.io/training/certification/"
  },
  {
    id: "lfcs",
    name: "Linux Foundation Certified System Administrator",
    issuer: "The Linux Foundation",
    domains: ["devops", "systems-programming", "os-internals"],
    level: "core",
    value: "valuable",
    why: "Performance-based system administration covers transferable command-line operations.",
    url: "https://training.linuxfoundation.org/certification-catalog/"
  },
  {
    id: "rhcsa",
    name: "Red Hat Certified System Administrator",
    issuer: "Red Hat",
    domains: ["devops", "sre"],
    level: "core",
    value: "valuable",
    why: "Demonstrates hands-on RHEL administration including services, filesystems and access controls.",
    url: "https://www.redhat.com/en/services/certifications"
  },
  {
    id: "rhce",
    name: "Red Hat Certified Engineer",
    issuer: "Red Hat",
    domains: ["devops"],
    level: "advanced",
    value: "valuable",
    prerequisites: "For the systems administration path, earn RHCSA and the advanced Ansible administration credential.",
    why: "The updated framework combines foundational and advanced credentials in a specialization. In systems administration the advanced credential recognizes Ansible automation.",
    url: "https://www.redhat.com/en/services/certifications"
  },
  {
    id: "ccna",
    name: "Cisco Certified Network Associate",
    issuer: "Cisco",
    domains: ["networking"],
    level: "core",
    value: "valuable",
    costUSD: "≈ $300 USD before local taxes",
    prerequisites: "Cisco specifies no formal prerequisites.",
    why: "Provides a common baseline for network support roles using Cisco equipment.",
    url: "https://www.cisco.com/site/us/en/learn/training-certifications/certifications/index.html"
  },
  {
    id: "ccnp",
    name: "CCNP Enterprise",
    issuer: "Cisco",
    domains: ["networking"],
    level: "advanced",
    value: "valuable",
    why: "Validates enterprise network specialization through a core exam and a concentration.",
    url: "https://www.cisco.com/site/us/en/learn/training-certifications/certifications/index.html"
  },
  {
    id: "network-plus",
    name: "CompTIA Network+",
    issuer: "CompTIA",
    domains: ["networking"],
    level: "foundation",
    value: "valuable",
    why: "Vendor-neutral grounding in addressing, troubleshooting and network operations.",
    url: "https://www.comptia.org/"
  },
  {
    id: "security-plus",
    name: "CompTIA Security+",
    issuer: "CompTIA",
    domains: ["cybersecurity-defensive", "cybersecurity-offensive"],
    level: "core",
    value: "valuable",
    why: "Broad security baseline for roles that explicitly list it as a qualification.",
    url: "https://www.comptia.org/"
  },
  {
    id: "linux-plus",
    name: "CompTIA Linux+",
    issuer: "CompTIA",
    domains: ["devops", "systems-programming"],
    level: "core",
    value: "valuable",
    why: "Surveys Linux operations across distributions for administrators entering mixed environments.",
    url: "https://www.comptia.org/"
  },
  {
    id: "cissp",
    name: "Certified Information Systems Security Professional",
    issuer: "ISC2",
    domains: ["cybersecurity-defensive"],
    level: "expert",
    value: "valuable",
    prerequisites: "Five years of qualifying experience across at least two domains, subject to ISC2 waiver rules.",
    why: "Recognizes broad security leadership experience across technical and organizational domains.",
    url: "https://www.isc2.org/certifications"
  },
  {
    id: "cc",
    name: "Certified in Cybersecurity",
    issuer: "ISC2",
    domains: ["cybersecurity-defensive"],
    level: "foundation",
    value: "valuable",
    why: "An entry point for security principles, access control and security operations.",
    url: "https://www.isc2.org/certifications"
  },
  {
    id: "ccsp",
    name: "Certified Cloud Security Professional",
    issuer: "ISC2",
    domains: ["cloud", "cybersecurity-defensive"],
    level: "advanced",
    value: "valuable",
    prerequisites: "ISC2 requires qualifying IT, security and cloud experience or an applicable substitution.",
    why: "Useful for experienced practitioners reviewing shared responsibility and cloud controls.",
    url: "https://www.isc2.org/certifications"
  },
  {
    id: "db-data",
    name: "Databricks Certified Data Engineer Associate",
    issuer: "Databricks",
    domains: ["data-engineering", "databases"],
    level: "core",
    value: "valuable",
    why: "Assesses introductory ETL and platform workflows on Databricks.",
    url: "https://www.databricks.com/learn/training/certification"
  },
  {
    id: "db-data-pro",
    name: "Databricks Certified Data Engineer Professional",
    issuer: "Databricks",
    domains: ["data-engineering"],
    level: "advanced",
    value: "valuable",
    why: "Targets operation and optimization of production Databricks pipelines.",
    url: "https://www.databricks.com/learn/training/certification"
  },
  {
    id: "db-ml",
    name: "Databricks Certified Machine Learning Associate",
    issuer: "Databricks",
    domains: ["machine-learning", "mlops"],
    level: "core",
    value: "valuable",
    why: "Validates platform-specific experience in model development and tracking.",
    url: "https://www.databricks.com/learn/training/certification"
  },
  {
    id: "db-gen",
    name: "Databricks Certified Generative AI Engineer Associate",
    issuer: "Databricks",
    domains: ["ai-engineering"],
    level: "core",
    value: "niche",
    why: "Matches engineers evaluating and deploying generative AI applications on Databricks.",
    url: "https://www.databricks.com/learn/training/certification"
  },
  {
    id: "db-analyst",
    name: "Databricks Certified Data Analyst Associate",
    issuer: "Databricks",
    domains: ["data-science", "databases"],
    level: "core",
    value: "valuable",
    why: "Relevant to producing analytical queries and dashboards in Databricks SQL.",
    url: "https://www.databricks.com/learn/training/certification"
  },
  {
    id: "github-foundations",
    name: "GitHub Foundations",
    issuer: "GitHub",
    domains: ["devops", "fullstack"],
    level: "foundation",
    value: "valuable",
    why: "Useful for new contributors learning collaboration, repositories and account permissions.",
    url: "https://resources.github.com/learn/certifications/"
  },
  {
    id: "github-actions",
    name: "GitHub Actions",
    issuer: "GitHub",
    domains: ["devops", "qa-testing"],
    level: "core",
    value: "valuable",
    why: "Validates CI workflow design that transfers directly to repositories hosted on GitHub.",
    url: "https://resources.github.com/learn/certifications/"
  },
  {
    id: "github-admin",
    name: "GitHub Administration",
    issuer: "GitHub",
    domains: ["devops"],
    level: "advanced",
    value: "niche",
    why: "Relevant to administrators managing organization policy, identity and repository settings.",
    url: "https://resources.github.com/learn/certifications/"
  },
  {
    id: "github-security",
    name: "GitHub Advanced Security",
    issuer: "GitHub",
    domains: ["cybersecurity-defensive"],
    level: "advanced",
    value: "valuable",
    why: "Fits organizations operating dependency, secret and code scanning at scale.",
    url: "https://resources.github.com/learn/certifications/"
  },
  {
    id: "terraform",
    name: "HashiCorp Certified: Terraform Associate",
    issuer: "HashiCorp",
    domains: ["devops", "cloud"],
    level: "core",
    value: "valuable",
    costUSD: "≈ $70.50 USD before local taxes",
    prerequisites: "Basic command-line skills and familiarity with infrastructure.",
    why: "Tests configuration, providers and state management for infrastructure as code.",
    url: "https://developer.hashicorp.com/certifications/terraform-associate"
  },
  {
    id: "ceh",
    name: "Certified Ethical Hacker",
    issuer: "EC-Council",
    domains: ["cybersecurity-offensive"],
    level: "core",
    value: "niche",
    prerequisites: "Check EC-Council eligibility for the training or experience-based route.",
    why: "Most relevant when a hiring framework explicitly requests CEH.",
    url: "https://www.eccouncil.org/"
  },
  {
    id: "oscp",
    name: "OffSec Certified Professional",
    issuer: "OffSec",
    domains: ["cybersecurity-offensive"],
    level: "advanced",
    value: "valuable",
    why: "Passing the updated exam earns OSCP and the renewable OSCP+ designation. OSCP itself remains valid indefinitely.",
    url: "https://www.offsec.com/blog/everything-you-need-to-know-about-the-oscp-plus/"
  },
  {
    id: "ejpt",
    name: "Junior Penetration Tester",
    issuer: "INE Security",
    domains: ["cybersecurity-offensive"],
    level: "foundation",
    value: "valuable",
    why: "An entry-level practical assessment for learners pursuing authorized assessment work.",
    url: "https://ine.com/security/certifications/ejpt-certification"
  },
  {
    id: "pnpt",
    name: "Practical Network Penetration Tester",
    issuer: "TCM Security",
    domains: ["cybersecurity-offensive"],
    level: "advanced",
    value: "valuable",
    prerequisites: "Prior networking and system administration practice is helpful.",
    why: "Relevant to assessment roles that require a written report and communication of findings.",
    url: "https://certifications.tcm-sec.com/"
  },
  {
    id: "btl1",
    name: "Blue Team Level 1",
    issuer: "Security Blue Team",
    domains: ["cybersecurity-defensive"],
    level: "core",
    value: "valuable",
    why: "Practical incident analysis and evidence handling align with junior SOC responsibilities.",
    url: "https://www.securityblue.team/"
  },
  {
    id: "google-analytics",
    name: "Google Data Analytics Professional Certificate",
    issuer: "Google",
    domains: ["data-science"],
    level: "foundation",
    value: "valuable",
    why: "Course-completion credential with applied analytical exercises for a first portfolio.",
    url: "https://grow.google/certificates/data-analytics/"
  },
  {
    id: "ipc-cis",
    name: "Certified IPC Specialist, IPC-A-610 endorsement",
    issuer: "Global Electronics Association (formerly IPC)",
    domains: ["embedded-iot", "robotics", "vlsi-digital-design"],
    level: "core",
    value: "niche",
    prerequisites: "Training and assessment depend on the endorsement modules.",
    why: "Relevant to electronics assembly inspection against workmanship and acceptance criteria.",
    url: "https://www.ipc.org/"
  },
  {
    id: "istqb",
    name: "Certified Tester Foundation Level",
    issuer: "International Software Testing Qualifications Board",
    domains: ["qa-testing"],
    level: "foundation",
    value: "valuable",
    why: "Introduces shared terminology for test design and is the entry credential for advanced ISTQB study.",
    url: "https://istqb.org/"
  }
]

