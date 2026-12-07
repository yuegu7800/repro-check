export const MAX_SOURCE = 30000;

const checks = [
  { id: "data", label: "Dataset", ask: "Name the dataset and its version or access URL.", weight: [
    /\bhttps?:\S+|\bdoi:/i, /\b(?:dataset|corpus|data source|dataset version)\b/i,
    /\b(?:UCI|OpenML|Hugging Face|ImageNet|MNIST|CIFAR(?:-10)?|Iris|Zenodo)\b/i
  ], include: /\b(?:dataset|corpus|data source|OpenML|ImageNet|MNIST|CIFAR|Iris|Zenodo|load_(?:iris|wine|digits))\b/i },
  { id: "environment", label: "Software versions", ask: "Pin the runtime and library versions or link a lockfile.", weight: [
    /(?:===?|~=|>=)\s*v?\d+(?:\.\d+)+/i, /\b(?:Python|R|Node(?:\.js)?|scikit-learn|PyTorch|TensorFlow|numpy|pandas|CUDA)\s+v?\d+(?:\.\d+)+/i,
    /\b(?:uv\.lock|poetry\.lock|package-lock\.json|conda-lock\.yml|Cargo\.lock)\b/i
  ], include: /(?:===?|~=|>=)\s*v?\d+(?:\.\d+)+|\b(?:Python|R|Node(?:\.js)?|scikit-learn|PyTorch|TensorFlow|numpy|pandas|CUDA)\s+v?\d+(?:\.\d+)+|\b(?:uv\.lock|poetry\.lock|package-lock\.json|conda-lock\.yml|Cargo\.lock)\b/i },
  { id: "command", label: "Run command", ask: "Add the exact command that produces the reported result.", weight: [
    /\b(?:python3?|Rscript|node|julia|bash|make|snakemake|uv run)\s+[\w./-]+/i
  ], include: /^(?:[$>]\s*|\x60)?(?:python3?|Rscript|node|julia|bash|make|snakemake|uv run)\s+[\w./-]+/i },
  { id: "split", label: "Evaluation split", ask: "Record the split, its grouping or stratification, and the seed when applicable.", weight: [
    /\b(?:seed|random_state|random seed)\s*(?:[=:]|\bis\b)?\s*\d+\b/i,
    /\b(?:stratif\w+|grouped|GroupKFold|cross.validation|train_test_split|hold.out|leave.one.out|\d+[- ]fold)\b/i
  ], include: /\b(?:train_test_split|train.test split|hold.out|cross.validation|GroupKFold|stratifi\w+|\d+[- ]fold|random_state|random seed|(?:test|train)_(?:size|split))\b/i },
  { id: "metric", label: "Evaluation metric", ask: "Name the metric and how scores are computed or aggregated.", weight: [
    /\b(?:macro|micro|weighted|balanced|mean|median|per.class|overall)\b/i, /\b(?:sklearn\.metrics|scoring\s*=)\b/i
  ], include: /\b(?:accuracy|precision|recall|F1|AUROC|ROC.?AUC|AUPRC|RMSE|MAE|R²|R2|r2_score|BLEU|WER|perplexity)\b/i },
];

function candidateLines(text, source) {
  if (text.length > MAX_SOURCE) throw new Error("Each source can contain up to 30,000 characters.");
  return text.split(/\r\n?|\n/).flatMap((line, index) => {
    const quote = line.trim();
    if (!quote || /^(\x60{3,}|~{3,})/.test(quote)) return [];
    return [{ source, line: index + 1, quote }];
  });
}

export function auditSources(methods, readme) {
  const inputs = [candidateLines(methods, "Methods"), candidateLines(readme, "README")];
  return checks.map((check) => {
    const citations = inputs.flatMap((entries) => entries
      .filter(({ quote }) => quote.length <= 600 && check.include.test(quote))
      .filter(({ quote }) => !/\b(?:will (?:be|use|run)|to be (?:added|determined)|not (?:reported|recorded|specified|pinned|available|used|provided)|no (?:fixed|random|reported) seed|no .{0,48}\b(?:specified|provided|recorded|reported|pinned)|TODO|TBD)\b/i.test(quote))
      .map((entry) => ({ ...entry, score: check.weight.filter((pattern) => pattern.test(entry.quote)).length }))
      .sort((a, b) => b.score - a.score || a.line - b.line)
      .slice(0, 2)
      .map(({ source, line, quote }) => ({ source, line, quote })));
    return { id: check.id, label: check.label, ask: check.ask, citations };
  });
}

