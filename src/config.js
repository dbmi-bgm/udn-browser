// Gene-level VCF. On localhost (dev preview) a local copy in preview-data/ is used instead,
// served by `webpack serve --static-directory preview-data --static-public-path /preview-data`.
const GENE_VCF_NAME = "udn.genes.20261209.vcf.gz";
const LOCAL_PREVIEW =
  typeof window !== "undefined" && window.location.hostname === "localhost";
export const GENE_VCF_URL = LOCAL_PREVIEW
  ? `${window.location.origin}/preview-data/${GENE_VCF_NAME}`
  : `https://aveit.s3.amazonaws.com/udn/${GENE_VCF_NAME}`;
export const GENE_TBI_URL = `${GENE_VCF_URL}.tbi`;

// Gene-level statistics, in table order. `field` is the INFO key in the gene VCF, which stores
// -log10 values (larger = stronger; ASCEND wFDR is not capped at 1). The gene table shows the
// actual value (capped at 1) and sorts by the stored -log10 value, so ties at 1 keep their order.
export const GENE_STATISTICS = [
  {
    field: "UDN_denovos_neglog10_q",
    key: "udnDenovos",
    group: "udn",
    label: "UDN de novos",
    unit: "q-value",
    trackLabel: "UDN de novos",
    tooltip:
      "GeneBayes-weighted q-value (unadjusted) from RaMeDiES-DN for cohort-level<br/>" +
      "recurrence of de novo variants across UDN probands. Coding SNVs and indels<br/>" +
      "scored by AlphaMissense, PrimateAI-3D, CADD and REVEL are considered.",
  },
  {
    field: "UDN_comphets_neglog10_p",
    key: "udnComphets",
    group: "udn",
    label: "UDN comphets",
    unit: "P-value",
    trackLabel: "UDN comphets",
    tooltip:
      "Unadjusted P-value from RaMeDiES-IND for individual-level compound-heterozygous<br/>" +
      "variants in UDN probands. Coding SNVs and indels scored by AlphaMissense,<br/>" +
      "PrimateAI-3D, CADD and REVEL, and intronic variants scored by SpliceAI, are considered.",
  },
  {
    field: "ASCEND_NDD_neglog10_wFDR",
    key: "ascendNDD",
    cohort: "NDD",
    group: "ascend",
    label: "NDD",
    unit: "wFDR",
    trackLabel: "ASCEND NDD",
    tooltip:
      "ASCEND weighted FDR for de novo variant enrichment in neurodevelopmental<br/>" +
      "disorders (50,121 trios). “flagged”: gene excluded for evidence of clonal<br/>" +
      "expansion in spermatogonia (CES) or clonal hematopoiesis (CHIP).",
  },
  {
    field: "ASCEND_ASD_neglog10_wFDR",
    key: "ascendASD",
    cohort: "ASD",
    group: "ascend",
    label: "ASD",
    unit: "wFDR",
    trackLabel: "ASCEND ASD",
    tooltip:
      "ASCEND weighted FDR for de novo variant enrichment in autism spectrum<br/>" +
      "disorder (19,219 trios). “flagged”: gene excluded for evidence of clonal<br/>" +
      "expansion in spermatogonia (CES) or clonal hematopoiesis (CHIP).",
  },
  {
    field: "ASCEND_CHDCDH_neglog10_wFDR",
    key: "ascendCHDCDH",
    cohort: "CHDCDH",
    group: "ascend",
    label: "CHD/CDH",
    unit: "wFDR",
    trackLabel: "ASCEND CHD/CDH",
    tooltip:
      "ASCEND weighted FDR for de novo variant enrichment in congenital heart<br/>" +
      "disease (4,230 trios) and congenital diaphragmatic hernia (1,064 trios).<br/>" +
      "“flagged”: gene excluded for evidence of clonal expansion in<br/>" +
      "spermatogonia (CES) or clonal hematopoiesis (CHIP).",
  },
  {
    field: "ASCEND_DEE_neglog10_wFDR",
    key: "ascendDEE",
    cohort: "DEE",
    group: "ascend",
    label: "DEE",
    unit: "wFDR",
    trackLabel: "ASCEND DEE",
    tooltip:
      "ASCEND weighted FDR for de novo variant enrichment in developmental and<br/>" +
      "epileptic encephalopathy (356 trios). “flagged”: gene excluded for evidence<br/>" +
      "of clonal expansion in spermatogonia (CES) or clonal hematopoiesis (CHIP).",
  },
];

export const STATISTICAL_TEST_OPTIONS = GENE_STATISTICS.map((s) => ({
  value: s.field,
  label: s.trackLabel,
}));

// Default statistic for the gene track and the gene table's initial sort.
export const SELECTED_STATISTICAL_TEST = STATISTICAL_TEST_OPTIONS.find(
  (o) => o.value === "ASCEND_NDD_neglog10_wFDR"
);

export const SELECTED_AFFECTED_STATUS = {
  value: "AFF:AFF|UA:UA",
  label: "Any",
};

export const AFFECTED_STATUS_OPTIONS = [
  { value: "AFF:AFF|UA:UA", label: "Any" },
  { value: "AFF:AFF|UA", label: "Appeared in an affected individual" },
  { value: "UA", label: "Appeared only in unaffected individuals" },
];

export const KEGG_CATEGORY_OPTIONS = [
  { value: "amino_acid_metabolism", label: "Amino acid metabolism" },
  { value: "cancer", label: "Cancer" },
  {
    value: "carbohydrate_energy_metabolism",
    label: "Carbohydrate energy metabolism",
  },
  { value: "cell_cell_interaction", label: "Cell-cell interaction" },
  { value: "cell_cycle", label: "Cell cycle" },
  { value: "cell_motility", label: "Cell motility" },
  { value: "circadian_rhythm", label: "Circadian rhythm" },
  {
    value: "cofactor_and_vitamin_metabolism",
    label: "Cofactor and vitamin metabolism",
  },
  {
    value: "development_and_regeneration",
    label: "Development and regeneration",
  },
  { value: "dna_replication_repair", label: "DNA replication repair" },
  {
    value: "drug_targets_nuclear_receptors",
    label: "Drug targets nuclear receptors",
  },
  {
    value: "endocrine_and_metabolic_disease",
    label: "Endocrine and metabolic disease",
  },
  { value: "endocrine_system", label: "Endocrine system" },
  { value: "immune_process", label: "Immune process" },
  { value: "lipid_metabolism", label: "Lipid metabolism" },
  { value: "membrane_transport", label: "Membrane transport" },
  { value: "nervous_system", label: "Nervous system" },
  { value: "neurodegenerative_disease", label: "Neurodegenerative disease" },
  { value: "nucleotide_metabolism", label: "Nucleotide metabolism" },
  { value: "other_metabolism", label: "Other metabolism" },
  {
    value: "protein_folding_sorting_degradation",
    label: "Protein folding sorting degradation",
  },
  { value: "sensory_system", label: "Sensory system" },
  { value: "signal_transduction", label: "Signal transduction" },
  { value: "substance_dependence", label: "Substance dependence" },
  { value: "transcription", label: "Transcription" },
  { value: "translation", label: "Translation" },
  { value: "transport_and_catabolism", label: "Transport and catabolism" },
];
