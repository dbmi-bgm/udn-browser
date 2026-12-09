import { CHROMS, chr2Abs } from "./chrom-utils";
import { format } from "d3-format";
import { GENE_STATISTICS } from "./config";

// Display text for a statistic stored as -log10 (see GENE_STATISTICS in config.js).
// Shown as the actual value, capped at 1; 300 means the source value was 0.
export const formatStatistic = (neglog10) => {
  if (neglog10 === null) return "–";
  if (neglog10 >= 300) return "<1e-300";
  if (neglog10 <= 0) return "1";
  const v = Math.pow(10, -neglog10);
  return v >= 0.001 ? format(".2~r")(v) : format(".1e")(v);
};

export const vcfRecordToJson = (vcfRecord, chrom) => {
  const info = vcfRecord["INFO"];
  const posAbs = chr2Abs(vcfRecord.CHROM, +vcfRecord.POS);

  // Per statistic: the stored -log10 value (null if absent) and whether the gene is
  // CES/CHIP-flagged for that ASCEND cohort. sortKey: larger = more significant;
  // absent or flagged genes sort last.
  const flaggedCohorts = info["ASCEND_CES_CHIP_flagged"]
    ? String(info["ASCEND_CES_CHIP_flagged"][0]).split("|")
    : [];
  const stats = {};
  GENE_STATISTICS.forEach((s) => {
    const raw = info[s.field] ? Number(info[s.field][0]) : null;
    const flagged = s.cohort !== undefined && flaggedCohorts.includes(s.cohort);
    stats[s.key] = {
      neglog10: raw,
      flagged: flagged,
      sortKey: raw === null || flagged ? -Infinity : raw,
    };
  });
  const goTerms = info["go_terms"]
    ? info["go_terms"][0].split("|").map((k) => k.replaceAll("_", " "))
    : [];
  const keggCategoryFormatted = info["kegg_category"]
    ? info["kegg_category"][0].split("|").map((k) => k.replaceAll("_", " "))
    : [];
  const keggCategory = info["kegg_category"]
    ? info["kegg_category"][0].split("|")
    : [];

  return {
    id: vcfRecord.ID,
    chrom: vcfRecord.CHROM,
    chromOrder: chrom["order"],
    start: vcfRecord.POS,
    end: info.END[0],
    posAbs: posAbs,
    symbol: info.SYMBOL[0],
    stats: stats,
    goTerms: goTerms,
    keggCategoryFormatted: keggCategoryFormatted,
    keggCategory: keggCategory,
  };
};

export const parseLocation = (str) => {
  const chromNames = CHROMS.map((c) => c.name);
  if (str.includes(":")) {
    const ss = str.split(":").filter((n) => n); // remove empty elements
    if (ss.length === 1 && chromNames.includes(ss[0])) {
      const chrName = ss[0];
      return {
        posAbs: chr2Abs(chrName, 0),
      };
    } else if (
      ss.length > 1 &&
      chromNames.includes(ss[0]) &&
      parseInt(ss[1], 10)
    ) {
      const chrName = ss[0];
      const pos = parseInt(ss[1], 10);
      return {
        posAbs: chr2Abs(chrName, pos),
      };
    }
  } else if (chromNames.includes(str)) {
    return {
      posAbs: chr2Abs(str, 0),
    };
  }

  return null;
};
