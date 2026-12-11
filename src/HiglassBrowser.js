"use strict";

import React, { useRef } from "react";
import { HiGlassComponent } from "higlass/dist/hglib";
import { default as higlassRegister } from "higlass-register/dist/higlass-register";
import { default as SequenceTrack } from "higlass-sequence/es/SequenceTrack";
import { default as TranscriptsTrack } from "higlass-transcripts/es/TranscriptsTrack";
import { default as ClinvarTrack } from "higlass-clinvar/es/ClinvarTrack";
import { default as TextTrack } from "higlass-text/es/TextTrack";
import { default as OrthologsTrack } from "higlass-orthologs/es/OrthologsTrack";
import { default as GnomadTrack } from "higlass-gnomad/es/GnomadTrack";
import { default as GeneralVcfTrack } from 'higlass-general-vcf/es/GeneralVcfTrack';
import { default as CohortTrack } from "higlass-cohort/es/CohortTrack";
import { default as GeneListTrack } from 'higlass-cohort/es/GeneListTrack';
import { BigwigDataFetcher } from "higlass-bigwig-datafetcher";
import viewConfig from "./viewConfig.json";
import { GENE_VCF_URL, GENE_TBI_URL, GENE_STATISTICS } from "./config";

// Rows of the gene popup (click a gene in the gene track), from the same list as the gene table.
// Read by the patched higlass-cohort GeneDetailsUDN (patches/higlass-cohort+0.4.0-beta.6.patch).
const UNIT_SHORT = { "q-value": "q", "P-value": "P", wFDR: "wFDR" };
const GENE_DETAILS_STATISTICS = GENE_STATISTICS.map((s) => ({
  field: s.field,
  label: `${s.trackLabel} (−log10 ${UNIT_SHORT[s.unit] || s.unit})`,
  cohort: s.cohort,
  flagField: s.cohort ? "ASCEND_CES_CHIP_flagged" : undefined,
}));
const GENE_DETAILS_INTRO =
  "Gene-based association test results across cohort trios: Undiagnosed Diseases Network (UDN), " +
  "neurodevelopmental disorders (NDD), autism (ASD), congenital heart disease or diaphragmatic " +
  "hernia (CHD/CDH) and developmental and epileptic encephalopathy (DEE).";

// The gene track reads the same gene VCF as the gene table (config.js is the single source,
// which also switches to the local copy during a localhost preview), and gets the popup rows.
const withGeneVcfUrls = (vc) => {
  vc.views.forEach((view) =>
    Object.values(view.tracks || {}).forEach((tracks) =>
      (Array.isArray(tracks) ? tracks : []).forEach((track) => {
        if (track.type === "geneList" && track.data) {
          track.data.vcfUrl = GENE_VCF_URL;
          track.data.tbiUrl = GENE_TBI_URL;
          track.options = {
            ...track.options,
            geneDetailsStatistics: GENE_DETAILS_STATISTICS,
            geneDetailsIntro: GENE_DETAILS_INTRO,
          };
        }
      })
    )
  );
  return vc;
};

export class HiglassBrowser extends React.PureComponent {
  constructor(props) {
    super(props);
    this.hgc = React.createRef();
    window.hgc = this.hgc;
    window.Buffer = window.Buffer || require("buffer").Buffer;
    this.viewConfig = withGeneVcfUrls(viewConfig.viewConfig);
    higlassRegister({
      name: "SequenceTrack",
      track: SequenceTrack,
      config: SequenceTrack.config,
    });
    higlassRegister({
      name: "TranscriptsTrack",
      track: TranscriptsTrack,
      config: TranscriptsTrack.config,
    });
    higlassRegister({
      name: "ClinvarTrack",
      track: ClinvarTrack,
      config: ClinvarTrack.config,
    });
    higlassRegister({
      name: "TextTrack",
      track: TextTrack,
      config: TextTrack.config,
    });
    higlassRegister({
      name: "OrthologsTrack",
      track: OrthologsTrack,
      config: OrthologsTrack.config,
    });
    higlassRegister({
      name: "GnomadTrack",
      track: GnomadTrack,
      config: GnomadTrack.config,
    });
    higlassRegister({
      name: "GeneralVcfTrack",
      track: GeneralVcfTrack,
      config: GeneralVcfTrack.config,
    });
    higlassRegister({
      name: "CohortTrack",
      track: CohortTrack,
      config: CohortTrack.config,
    });
    higlassRegister({
      name: "GeneListTrack",
      track: GeneListTrack,
      config: GeneListTrack.config,
    });
    higlassRegister(
      {
        dataFetcher: BigwigDataFetcher,
        config: BigwigDataFetcher.config,
      },
      { pluginType: "dataFetcher" }
    );
  }

  componentDidMount() {
    setTimeout(() => {
      if (!window.hgc) {
        return;
      }
      const hgc = window.hgc.current;
      hgc.api.reload();
    }, "2000");
    
  }

  render() {
    return (
      <HiGlassComponent
        viewConfig={this.viewConfig}
        bounded={true}
        ref={this.hgc}
      />
    );
  }
}
