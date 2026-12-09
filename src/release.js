// Facts about the current data release, shown on the landing page.
// Update this file (only) when the browser data are refreshed. Numbers come from the data build
// (udn_external_browser repo: WORK_DIR/samples.tsv and families.tsv).

export const RELEASE = {
  name: "November 2026",
  tag: "20261101",
  families: 2818,
  participants: 8204,
  affected: 3271,
  unaffected: 4495,
  unknownStatus: 438,
  genomeParticipants: 7150,
  exomeParticipants: 1054,
  caller: "Illumina DRAGEN v4.4",
  // DRAGEN reference used for alignment (named in the family VCF headers). The link is a
  // text-fragment URL: supporting browsers scroll to and highlight that row on Illumina's page.
  // In the fragment, "-" must be encoded as %2D.
  reference: {
    name: "DRAGEN hg38 v5 pangenome reference, hg38-alt_masked.cnv.graph.hla.methyl_cg.rna-11-r5.0-1",
    url:
      "https://support.illumina.com/sequencing/sequencing_software/dragen-bio-it-platform/product_files.html" +
      "#:~:text=hg38%2Dalt_masked.cnv.graph.hla.methyl_cg.rna%2D11%2Dr5.0%2D1",
  },
  previous: "February 2024 (≈4,500 participants, cohort-wide joint calling)",
  annotations: [
    "Consequences: Ensembl VEP 107 (most severe consequence across transcripts)",
    "Population frequency: gnomAD v4.1 genomes and v4.0 exomes (including group-max)",
    "CADD v1.7 and SpliceAI scores",
    "ClinVar (15 November 2026 release)",
    "Phenotypes: HPO release 2026-09-01",
  ],
};

export const PUBLICATIONS = [
  {
    authors: "Kobren SN*, Moldovan MA*, et al.",
    title:
      "Joint, multifaceted genomic analysis enables diagnosis of diverse, ultra-rare monogenic presentations",
    journal: "Nature Communications",
    details: "16, 7267 (2025)",
    url: "https://www.nature.com/articles/s41467-025-61712-2",
    doi: "10.1038/s41467-025-61712-2",
    note: "The study this browser was first built for; the UDN-specific gene-level statistics above are from this work.",
  },
  {
    authors: "Moldovan MA, et al.",
    title: "Trio meta-analysis finds disease genes and quantifies diagnostic evidence",
    journal: "Nature",
    details: "to appear",
    url: null,
    doi: null,
    note: "Follow-up study (ASCEND); the cross-cohort gene-level statistics above are from this work.",
  },
];
