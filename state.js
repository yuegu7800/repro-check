export const review = { checks: null };

export function registerActions(registry) {
  registry.register({
    name: "read_checklist",
    description: "Read the current verified checklist. Returns item labels, status and citation locations. Call this before reporting what is missing.",
    effect: "read",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    execute() {
      return {
        ready: Boolean(review.checks),
        checks: (review.checks ?? []).map(({ label, citations, ask }) => ({
          label, ask, locations: citations.map(({source, line}) => source + " L" + line),
        })),
      };
    },
  });
}
