function reply(content) {
  return { content, toolCalls: [] };
}

function call(name, args = {}) {
  return {
    content: "",
    toolCalls: [{
      id: "repro-" + name, type: "function",
      function: { name, arguments: JSON.stringify(args) },
    }],
  };
}

export const localRouter = {
  baseUrl: "browser://repro-check",
  mock: false,
  async chat({ messages, tools }) {
    const available = tools.map(({ function: tool }) => tool.name);
    const result = messages.findLast((message) => message.role === "tool");
    if (available.includes("evidence_reviewer")) {
      if (!result) return call("evidence_reviewer", { request: "Report seed differences, checklist gaps and evidence locations." });
      const data = JSON.parse(result.content);
      return reply(data.text || data.response || result.content);
    }
    if (!available.includes("website_read_checklist")) throw new Error("Checklist action is unavailable.");
    if (!result) return call("website_read_checklist");
    const receipt = JSON.parse(result.content);
    if (receipt.status !== "succeeded") throw new Error("Checklist action did not succeed.");
    const { ready, checks, seedMismatch } = receipt.result;
    if (!ready) return reply("Run a source check first.");
    const missing = checks.filter(({ locations }) => locations.length === 0);
    const found = checks.filter(({ locations }) => locations.length > 0);
    const seedLines = seedMismatch?.references.map(({ source, line, value }) => source + " L" + line + " · seed " + value);
    return reply([
      seedMismatch ? [seedMismatch.message, ...seedLines].join("\n") : "",
      missing.length ? "Missing evidence\n" + missing.map((item) => item.label + " — " + item.ask).join("\n")
        : "All five checks have candidate evidence. Review the cited lines before using the report.",
      found.length ? "Evidence locations\n" + found.map((item) => item.label + " · " + item.locations.join(", ")).join("\n") : "",
    ].filter(Boolean).join("\n\n"));
  },
};
