import React from "react";
import CircularProgress from "react-cssfx-loading/lib/CircularProgress";
import { TabixIndexedFile } from "@gmod/tabix";
import VCF from "@gmod/vcf";
import { RemoteFile } from "generic-filehandle";
//import fetch from 'node-fetch'
import { CHROMS } from "./chrom-utils";
import Select from "react-select";
import { Tooltip } from "react-tooltip";
import { format } from "d3-format";
import { vcfRecordToJson, parseLocation, formatStatistic } from "./gene-data-utils";

import {
  GENE_VCF_URL,
  GENE_TBI_URL,
  KEGG_CATEGORY_OPTIONS,
  GENE_STATISTICS,
  SELECTED_STATISTICAL_TEST,
} from "./config";

const PAGE_SIZE = 30;
const DEFAULT_SORT = GENE_STATISTICS.find(
  (s) => s.field === SELECTED_STATISTICAL_TEST.value
).key;
// Most significant first; absent/flagged genes (-Infinity) last.
const bySignificance = (key) => (a, b) => {
  const x = a.stats[key].sortKey;
  const y = b.stats[key].sortKey;
  return x === y ? 0 : x < y ? 1 : -1;
};

export class GeneTable extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      showFilter: false,
      loading: true,
      variants: [],
      displayedVariants: [],
      tablePage: 0,
      filter: {},
      sortBy: DEFAULT_SORT,
      showGoTerms: false,
      selectedKeggCategory: null,
    };
    this.variants = [];
    this.loadingVariantsCalled = false;
  }

  componentDidMount() {
    this.loadVariants();
  }

  nextPage = () => {
    this.setState((prevState) => ({
      tablePage: prevState.tablePage + 1,
    }));
  };

  previousPage = () => {
    this.setState((prevState) => ({
      tablePage: prevState.tablePage - 1,
    }));
  };

  handleKeggChange = (selectedKeggCategory) => {
    this.setState((prevState) => ({
      selectedKeggCategory: selectedKeggCategory,
    }));
  };

  toggleGoTerms = () => {
    this.setState((prevState) => ({
      showGoTerms: !prevState.showGoTerms,
    }));
  };

  sortTable = (event) => {
    this.setState((prevState) => ({
      sortBy: event.target.dataset.col,
    }));
  };

  filterChange = (event) => {
    const filtertype = event.target.dataset.filtertype;
    const filter = this.state.filter;

    filter[filtertype] = event.target.value;
    if (event.target.value === "") {
      delete filter[filtertype];
    }
    this.applyFilter(filter);
  };

  applyFilter(filter) {
    let variants = this.state.variants;
    if (filter["gene"] !== undefined) {
      variants = variants.filter((v) =>
        v["symbol"].toLowerCase().includes(filter["gene"].toLowerCase())
      );
    }
    if (filter["from"] !== undefined) {
      const locFrom = parseLocation(filter["from"]);
      if (locFrom) {
        variants = variants.filter((v) => {
          return v["posAbs"] >= locFrom["posAbs"];
        });
      }
    }
    if (filter["to"] !== undefined) {
      const locTo = parseLocation(filter["to"]);
      if (locTo) {
        variants = variants.filter((v) => {
          return v["posAbs"] <= locTo["posAbs"];
        });
      }
    }

    this.setState((prevState) => ({
      filter: filter,
      displayedVariants: variants,
      tablePage: 0,
    }));
  }

  loadVariants() {
    if (this.loadingVariantsCalled) {
      return;
    }
    this.loadingVariantsCalled = true;

    this.vcfFile = new TabixIndexedFile({
      filehandle: new RemoteFile(GENE_VCF_URL),
      tbiFilehandle: new RemoteFile(GENE_TBI_URL),
    });
    const vcfHeader = this.vcfFile.getHeader(); // Promise

    vcfHeader.then((header) => {
      const tbiVCFParser = new VCF({ header: header });
      const dataPromises = [];
      CHROMS.forEach((chrom) => {
        const dataPromise = this.vcfFile.getLines(
          chrom["name"],
          0,
          chrom["length"],
          (line) => {
            const vcfRecord = tbiVCFParser.parseLine(line);
            const vcfRecordJson = vcfRecordToJson(vcfRecord, chrom);
            //console.log(vcfRecord, vcfRecordJson);
            this.variants.push(vcfRecordJson);
          }
        );
        dataPromises.push(dataPromise);
      });

      Promise.all(dataPromises).then((values) => {
        this.setState((prevState) => ({
          loading: false,
          variants: this.variants,
          displayedVariants: this.variants,
        }));
      });
    });
  }

  render() {
    if (this.state.loading) {
      return (
        <div className="text-center">
          <CircularProgress color="#999999" width="50px" height="50px" />
          <div className="mt-2 mb-5 small text-muted">Loading variants...</div>
        </div>
      );
    }

    const variantRows = [];
    const selectedKeggCategories = this.state.selectedKeggCategory
      ? this.state.selectedKeggCategory.map((c) => c.value)
      : [];
    const variantsToDisplay = this.state.displayedVariants
      .filter((v) => {
        if (selectedKeggCategories.length === 0) {
          return true;
        }
        const keggIntersect = v.keggCategory.filter((c) =>
          selectedKeggCategories.includes(c)
        );
        return keggIntersect.length > 0;
      })
      .sort(bySignificance(this.state.sortBy));
    const variantsToDisplaySliced = variantsToDisplay.slice(
      this.state.tablePage * PAGE_SIZE,
      (this.state.tablePage + 1) * PAGE_SIZE
    );

    variantsToDisplaySliced.forEach((variant, index) => {
      const goTerms = [];
      variant.goTerms.forEach((goTerm) => {
        goTerms.push(
          <div>
            <span className="badge bg-light text-muted me-1">{goTerm}</span>
          </div>
        );
      });

      const kegg = [];
      variant.keggCategoryFormatted.forEach((k) => {
        kegg.push(
          <div>
            <span className="badge bg-light text-muted me-1">{k}</span>
          </div>
        );
      });

      const statCells = GENE_STATISTICS.map((s) => {
        const st = variant.stats[s.key];
        return (
          <td key={s.key} className="text-nowrap">
            {st.flagged ? (
              <span className="small text-muted">flagged</span>
            ) : (
              formatStatistic(st.neglog10)
            )}
          </td>
        );
      });

      variantRows.push(
        <tr key={variant.id}>
          <td>{variant.symbol}</td>
          <td>{variant.chrom}</td>
          {statCells}
          <td>{kegg}</td>
          <td className={this.state.showGoTerms ? "" : "collapse"}>
            {goTerms}
          </td>
        </tr>
      );
    });

    const navButtons = [];

    if (
      variantsToDisplay.length > PAGE_SIZE &&
      (this.state.tablePage + 1) * PAGE_SIZE <= variantsToDisplay.length
    ) {
      navButtons.push(
        <button className="btn btn-primary btn-sm" onClick={this.nextPage}>
          Next
        </button>
      );
    }

    if (this.state.tablePage > 0) {
      navButtons.push(
        <button
          className="btn btn-primary btn-sm mx-2"
          onClick={this.previousPage}
        >
          Previous
        </button>
      );
    }

    let message = "No genes found";
    if (variantsToDisplay.length > 0) {
      message = `Displaying genes ${
        this.state.tablePage * PAGE_SIZE + 1
      }-${Math.min(
        (this.state.tablePage + 1) * PAGE_SIZE,
        variantsToDisplay.length
      )} of ${variantsToDisplay.length}`;
    }

    const statHeaders = GENE_STATISTICS.map((s) => {
      const sortClass =
        "fa fa-sort-amount-asc pointer gene-table-sort-symbol pl-1" +
        (this.state.sortBy === s.key ? " active" : "");
      return (
        <th scope="col" key={s.key}>
          <div className="d-flex flex-row bd-highlight">
            <div className="align-self-center">
              <span
                data-tooltip-id="stat_tooltip"
                data-tooltip-html={
                  s.tooltip +
                  "<br/><br/>Click the sort icon to list the most significant genes first."
                }
                className="underline-dotted"
              >
                {s.label}{" "}
                <span className="text-nowrap small text-muted">{s.unit}</span>
              </span>
            </div>
            <div className="pl-1 pr-2 align-self-center">
              <i
                className={sortClass}
                onClick={this.sortTable}
                data-col={s.key}
                title="Sort: most significant first"
              ></i>
            </div>
          </div>
        </th>
      );
    });
    const groupSpan = (g) => GENE_STATISTICS.filter((s) => s.group === g).length;

    return (
      <div>
        <Tooltip id="stat_tooltip" style={{ zIndex: "2000" }} />
        <div className="d-flex flex-row-reverse">
          {navButtons}
          <div className="pt-1 mx-2 ">{message}</div>
        </div>

        <div className="row pb-5 pt-4">
          <div className="col-md-3">
            <div className="small pt-1">FILTER</div>
            <div className="mt-1 p-3 border">
              <div>Gene</div>
              <input
                className="form-control"
                id="filter-gene"
                data-filtertype="gene"
                placeholder="e.g. TNFRSF8"
                onChange={this.filterChange}
              />
              <div className="mt-2">From</div>
              <input
                className="form-control"
                id="filter-from"
                placeholder="e.g. chr1:1000000"
                data-filtertype="from"
                onChange={this.filterChange}
              />
              <div className="mt-2">To</div>
              <input
                className="form-control"
                id="filter-to"
                placeholder="e.g. chr3:20000000"
                data-filtertype="to"
                onChange={this.filterChange}
              />

              <div className="custom-control custom-checkbox mt-3">
                <input
                  type="checkbox"
                  className="custom-control-input"
                  id="customCheck1"
                  onChange={this.toggleGoTerms}
                />
                <label className="custom-control-label" htmlFor="customCheck1">
                  Show GO terms
                </label>
              </div>

              <div className="mt-2">KEGG category</div>
              <Select
                value={this.state.selectedKeggCategory}
                onChange={this.handleKeggChange}
                options={KEGG_CATEGORY_OPTIONS}
                closeMenuOnSelect={false}
                isMulti
                placeholder="Select multiple..."
              />
            </div>
          </div>
          <div className="col-md-9">
            <div className="table-responsive-lg">
              <table className="table table-hover table-sm">
                <thead className="sticky-table-header bg-white">
                  <tr>
                    <th scope="col" rowSpan="2" className="align-middle">
                      Gene
                    </th>
                    <th scope="col" rowSpan="2" className="align-middle">
                      Chrom.
                    </th>
                    <th
                      scope="colgroup"
                      colSpan={groupSpan("udn")}
                      className="text-center border-bottom-0 small"
                    >
                      UDN-specific (RaMeDiES)
                    </th>
                    <th
                      scope="colgroup"
                      colSpan={groupSpan("ascend")}
                      className="text-center border-bottom-0 small"
                    >
                      Cross-cohort (ASCEND wFDR)
                    </th>
                    <th scope="col" rowSpan="2" className="align-middle">
                      KEGG category
                    </th>
                    <th
                      scope="col"
                      rowSpan="2"
                      className={
                        this.state.showGoTerms
                          ? "align-middle"
                          : "align-middle collapse"
                      }
                    >
                      GO terms
                    </th>
                  </tr>
                  <tr>{statHeaders}</tr>
                </thead>
                <tbody>{variantRows}</tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    );
  }
}
