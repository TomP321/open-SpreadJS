# Regenerating `src/features/web-fonts-data.ts`

The data is a Latin subset of Carlito (SIL OFL 1.1), renamed "OpenSheets Calibri Fallback", as WOFF2 in base64.

1. Download `Carlito-Regular.ttf` and `Carlito-Bold.ttf` from https://github.com/google/fonts/tree/main/ofl/carlito.
2. `pip install fonttools brotli`, then for each style run:
   `pyftsubset Carlito-<Style>.ttf --unicodes="U+0000-024F,U+02C6,U+02DA,U+02DC,U+0300-036F,U+1E00-1EFF,U+2000-206F,U+20A0-20CF,U+2100-214F,U+2190-2199,U+2212,U+2215,U+221E,U+2248,U+2260,U+2264-2265,U+25CF,U+FEFF,U+FFFD" --layout-features='kern,liga,mark,mkmk' --output-file=S-<Style>.ttf`
3. Rename it with fontTools, because the OFL forbids the Reserved Font Name on a modified version. Set name IDs 1 and 16 to
   `OpenSheets Calibri Fallback`, ID 4 to `OpenSheets Calibri Fallback <Style>`, ID 6 to `OpenSheetsCalibriFallback-<Style>`
   and ID 3 to `OpenSheets: OpenSheetsCalibriFallback-<Style>`. Keep the copyright (ID 0) and licence (IDs 13/14) records.
   Save with `flavor = "woff2"`.
4. Base64-encode both files into `CALIBRI_FALLBACK_REGULAR` / `CALIBRI_FALLBACK_BOLD`.
