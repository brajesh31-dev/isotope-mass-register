# Isotope Mass Register

![Original geometric count register](site/art/register.svg)

An independently authored educational arithmetic lab for weighted means of stable-isotope masses. It has three elements (carbon, nitrogen, magnesium), seven factual isotope rows, and a hypothetical set of 10,000 counting tokens. It is not an isotope production, enrichment, separation, laboratory or sample-measurement tool.

## Reading the source

| Isotope | NIST relative mass (value and parenthetical uncertainty) | NIST representative fraction |
|---|---:|---:|
| C-12 | 12.0000000(00) | 0.9893(8) |
| C-13 | 13.00335483507(23) | 0.0107(8) |
| N-14 | 14.00307400443(20) | 0.99636(20) |
| N-15 | 15.00010889888(64) | 0.00364(20) |
| Mg-24 | 23.985041697(14) | 0.7899(4) |
| Mg-25 | 24.985836976(50) | 0.1000(1) |
| Mg-26 | 25.982592968(31) | 0.1101(3) |

Source: [NIST Atomic Weights and Isotopic Compositions](https://physics.nist.gov/cgi-bin/Compositions/stand_alone.pl?ascii=ascii&isotype=some), consulted 29 December 2026; [NIST column definitions](https://www.nist.gov/pml/atomic-weights-and-isotopic-compositions-column-descriptions), updated 1 March 2023. Values on the neutral carbon-12 relative mass scale correspond numerically to atomic mass in unified atomic mass units (u). Parenthetical digits refer to reported last-digit uncertainties, retained verbatim for the selected data rows. The representative composition is a mole fraction, not a guarantee about each natural material.

The separately sourced [CIAAW 2024 standard atomic weight intervals](https://ciaaw.org/atomic-weights.htm) are C [12.0096,12.0116], N [14.00643,14.00728] and Mg [24.304,24.307]. [CIAAW 2024 isotope composition ranges](https://ciaaw.org/isotopic-abundances.htm) are shown in the receipt. We do not substitute those intervals for the NIST representative fractions, combine independent uncertainties, or estimate sample purity.

## Count model

For isotope mass m and hypothetical count n, weighted mean = sum(n × m) / 10,000. The representative-fraction mean separately computes sum(f × m) from the exact published central fractions. Counts are initialized using largest remainder: floor each reference fraction ×10,000, then give remaining tokens to the largest fractional remainder (ties in fixed source order). The seven chosen rows' central fractions sum exactly to one in each element.

| Element | 10,000-token baseline | Fraction mean (u) | Count baseline mean (u) |
|---|---|---:|---:|
| Carbon | 9893,107 | 12.010736 | 12.010736 |
| Nitrogen | 9964,36 | 14.006703 | 14.006663 |
| Magnesium | 7899,1000,1101 | 24.305052 | 24.305052 |

Nitrogen requires integer rounding (exact reference fractions imply 9963.6 and 36.4 tokens). The fraction mean remains distinct. The other two baseline counts correspond exactly to the representative central fractions. Six decimal display is numerical arithmetic, not measured precision.

Native independent count sliders cover integer values up to the remaining permitted count; the last count is derived (10,000 minus others). Draft controls update their own composition and mean; Apply commits the draft, and identical Apply makes no history. Undo restores up to 32 prior changed applied sets and synchronizes the draft. Selecting a different element opens its baseline and clears history. Reset restores the current element baseline. The SVG bars share a fixed 600 diagram-unit width, proportional to token counts, not mass or physical size.

```text
Selected source isotope rows
             │
      reference fractions ── reference weighted mean
             │
      largest remainder ── counted baseline
             │
 draft controls → conservation (derived last) → draft bar and mean
             │ Apply
       applied count history → applied bar and weighted mean
```

## Source layout and tests

- `site/model.mjs`: immutable factual rows, bounded count conservation, bar geometry, reference calculation, transaction state.
- `site/app.mjs`: native element/count sliders, actual SVG proportional rectangles, semantic table and receipts.
- `site/art/register.svg`, `site/style.css`: original ledger-style counting illustration.
- `tests/model.test.mjs`: complete integer two-isotope domains, 100-token ternary lattice plus exact baselines, independent BigInt fixed-point weighted mean and geometry.
- `tests/browser.cjs`: actual keyboard and touch controls, baseline/draft separation, conserved receipt, native max value, applied SVG widths, element changes and reset.
- Pinned Pages workflow and documented full-coverage CodeQL extractor opt-in.

[Model](docs/MODEL.md) · [Provenance](docs/PROVENANCE.md) · [Accessibility](docs/ACCESSIBILITY.md) · [Testing](docs/TESTING.md) · [Security](SECURITY.md) · [Contributing](CONTRIBUTING.md) · [Support](SUPPORT.md)

Serve the static site with JavaScript module MIME support. No runtime packages, tracking, accounts, API requests, audio or storage. In-memory model verification passed 25,156 count combinations, 55,464 segment checks and transaction tests. Observed hosted and live verification is recorded below. No separate license, release or registry publication included.

## Observed verification — 29 December 2026

[Live register](https://brajesh31-dev.github.io/isotope-mass-register/) · [Pages and responsive browser gate](https://github.com/brajesh31-dev/isotope-mass-register/actions/runs/52473685110) · [CodeQL](https://github.com/brajesh31-dev/isotope-mass-register/actions/runs/52473685136) passed at corrected source commit `7a99617398cee89fa895d2d791a2bf5a436a3e14`. The first hosted browser run failed its strict page-overflow test at a responsive width; the correction bounded the grid's intrinsic sizing and preserved the separately scrollable table, with stronger diagnostics and a mobile table-scroll assertion. The original model, geometry and interaction tests were preserved. The actual CodeQL log reported 4 of 4 JavaScript files and 2 of 2 Actions files scanned and results uploaded.

Independent live interaction: opening Magnesium counted baseline 7899/1000/1101 and 24.305052 u. Keyboard Home on the first slider changed draft to 0/1000/9000 with mean25.882917 u while applied stayed24.305052. The second slider End (native max10000) gave draft0/10000/0; Apply showed24.985837 u, conserved total10000, history1, and actual SVG widths0/600/0. Repeated Apply made no history; Undo restored the opening counts and mean. Selecting Nitrogen showed reference14.006703 u and counted14.006663 u (9964/36); Reset restored that element's counted baseline, and Carbon selected9893/107 with mean12.010736 u. The original comparative graphics were visually inspected. No real sample or physical process was used. Main only, zero open issues or pull requests and all four GitHub security lists zero open alerts. This is point-in-time evidence, not a perfect-security guarantee.
