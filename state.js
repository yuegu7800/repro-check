export const review = { checks: null, seedMismatch: null };

export function registerActions(registry) {
  registry.register({
    name: "read_checklist",
    description: "Read candidate evidence locations, missing items and any differing random seeds in the current checklist.",
    effect: "read",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    execute() {
      return {
        ready: Boolean(review.checks),
        seedMismatch: review.seedMismatch,
        checks: (review.checks ?? []).map(({ label, citations, ask }) => ({
          label, ask, locations: citations.map(({source, line}) => source + " L" + line),
        })),
      };
    },
  });
}
