SplatProgram
Decoder-Based Procedural Gaussian Modeling for Agentic 3D Scene Creation
Fuqiang Zhao, Crysta AI, December 2026
https://zhaofuq.github.io/SplatProgram/

Measurements accompanying the technical report

These files allow readers to check the aggregates in Tables 1–4 and Figure 11.
Unpack measurements.zip and run "python summarize.py" from the extracted
directory with Python 3.9 or later. The script uses only the standard library.
It aggregates the published measurements. Rendering the scenes requires
additional models, materials and inputs. No source photographs are included.

Use equal weight per view or crop, including when resolutions differ. Average
PSNR in dB. Ratios are stored as fractions. Multiply by 100 for percentages.
Calculate changes before rounding either mean. All files have a header row.

House 17 and camera fitting

camera-fit.csv — nine cameras. "reference" identifies the source view. Width
and height refer to the image coordinate system in which we fitted landmarks.
The reported errors are distances in pixels on those same landmarks, measured
as the median, 90th percentile and maximum. View 14 is oblique and view 5 is
frontal. Materials and camera placement both draw on the photographs. These
statistics measure the fit of the cameras, not the fidelity of novel views.

The exterior demonstration uses 4,118,101 Gaussians for the programmed house
and paving. The 18 s film adds 4,823,898 for the garden and distant scenery.
For each 8 s clip, Sharp3D reconstructs one photograph. We exclude the building,
retain the foreground conifers and adjust the garden behind the new layer.
There are 810,033 additional splats for view 14 and 823,513 for view 5.
The camera moves through a single point set within each clip. The clips use
different reconstructions. The house itself is the same in both.

edits.csv — Table 1. A separate version of the house uses explicit window bars
and panes. Each row follows one anonymous face across three exports. "six"
uses 2 by 3 panes with 34 mm bars and "twelve" uses 3 by 4 with 28 mm bars
in eight windows. "inset" moves the glass in four other windows. Each hash
covers the ordered 56-byte Gaussian records of one face. A missing face has
a count of zero and an empty hash. The last two columns compare consecutive
exports. Counts and hashes must both match. The full rebuild after the inset
edit also matches the complete incremental PLY file byte for byte.

house-scores.csv — Table 2. Six rows per view. "one" is the unsplit decoder.
"fixed" and "narrow" use gradient ranking with the fixed parameters below.
"uniform" uses the decoder with a permutation inside each priority group.
"ranked" uses the decoder with color-based ranking. "ply" is a consistency
check using the exported 3 by 4 model and is excluded from the five-way table.

The reference is a depth-buffered mesh with 8,817 triangles, assembled from
the same 2,775 faces and 76 material bindings. No exterior scenery is present.
Both renderers use two samples per axis and average in linear light. The
"pixels" column counts reference pixels with fully covered 7 by 7 neighborhoods.
Silhouette IoU uses the entire image with both alphas thresholded at 0.5.
The interactive crops use the same pixel bounds across methods. Coordinates
are left, top, width, height, with the top left pixel at (0, 0).
  View 14, entrance   521, 161, 500, 372
  View 14, exterior   176,  96, 940, 528
  View  5, dormers    198, 144, 524, 300

Planar materials and the decoder

materials.csv — Poly Haven asset identifiers and credits, map names, original
filenames and checksums of the 16 CC0 maps. Each input is the 1k JPEG. Book
Pattern and Fabric Pattern 05 supply "col1" and "col_01" respectively. Use
the texture column to join this file with scores.csv.

scores.csv — Table 3. Sixteen textures, three yaws (0, -35, +35 degrees) and
eight configurations. Each image is resampled to 512 by 512 using antialiased
bilinear interpolation. Each chart has 256 by 256 cells. We place the plane
at depth 2, use focal length 512 pixels, orbit about its center and exclude a
six-texel border. We evaluate the reference with ray-plane intersection and
bilinear interpolation in linear RGB. The variants are as follows.

  base      One learned site for each occupied cell.
  fixed     Scale 0.68 times spacing, opacity 0.90, no color adjustment.
  opaque    As fixed with opacity 0.99.
  tight     Scale 0.50 times spacing, opacity 0.99, no color adjustment.
  average   Replace each predicted parameter by its spatial mean per chart.
  uniform   Learned sites, uniform permutation within each priority group.
  decoder   Learned sites, ranked by local differences within a cell.
  dense     Split all cells.

Except for base and dense, half the eligible cells receive two sites.
Fixed, opaque, tight and average use the same selection as decoder. When
splitting, divide the tangent standard deviations by the square root of two.
Half-budget comparisons use 98,304 Gaussians per chart.

For both house-scores.csv and scores.csv the main PSNR uses sRGB in [0,1]
over 50% sRGB gray. Columns with black and white suffixes test the effect
of background color. "transmittance" is mean 1 minus rendered alpha in the
interior. "gradient_mae" compares signed forward differences of adjacent
valid RGB pixels along both axes. For "edge_ratio", rank pairs by mean
absolute channel difference in the reference. On the top tenth, divide the
sum of rendered differences in magnitude by the reference sum. This metric
can increase in the presence of noise. Inspect it together with PSNR.

Paired views and the display

rgbd.csv — Table 4. Reanalysis of stored paired Rawmantic RGB-D evaluations.
Join "base" and "decoder" on (split, index). The first uses one site per cell.
The second uses more sites with the same weights. "gallery" contains 32 crops,
"test" contains 16 classroom and villa crops used during development, and
"confirm" contains 20 additional crops from those same five environments.
Both methods evaluate the second image of a pair on mutually visible pixels
with a black background. "psnr" is in dB. The relative depth error uses pixels
with predicted alpha above 0.5. Leakage is mean transmittance over the valid
interior. Here gradient MAE and edge ratio use Sobel derivatives of sRGB luma
on fully valid 3 by 3 neighborhoods. The ratio compares mean magnitudes on
the strongest tenth of target responses. Compare this ratio within Table 4.

faces.csv — the 634 display screen faces. The circular opening changes from
438 mm to 595 mm. SHA-256 covers each face's ordered Gaussian records, as in
edits.csv. "unchanged" denotes equal counts and identical records. This test
compares two independent decodes. The flower, garden, bowl and stand are
absent from this audit.

The figure comparing the display to textured geometry uses 4,004 triangles
for the display and two additional image cards for the flower and garden.
The comparison illustrates the added depth of image-derived 3D assets. It
does not compare against a fully modeled, textured flower and garden.
