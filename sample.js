export const sample = {
  methods: [
    "We trained a nearest-centroid classifier on the UCI Iris dataset (https://doi.org/10.24432/C56C76).",
    "We used a stratified 80/20 train/test split with random seed 42.",
    "We report macro F1 across the three classes on the held-out test set.",
  ].join("\n"),
  readme: [
    "# Iris nearest-centroid example",
    "Data source: UCI Iris dataset. The model uses all four numeric features.",
    "Install Python and scikit-learn.",
    "python reproduce.py --seed 42",
    "Expected output: test-set macro F1.",
  ].join("\n"),
};
