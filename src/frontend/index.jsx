import React, { useEffect, useState } from "react";
import ForgeReconciler, { Badge, Inline, Lozenge, SectionMessage, Spinner, Stack, Text } from "@forge/react";
import { invoke } from "@forge/bridge";

const App = () => {
  const [data, setData] = useState(null);
  useEffect(() => { invoke("getDuplicates").then(setData).catch(e => setData({ error: String(e) })); }, []);
  if (!data) return <Spinner label="Checking for the same ask" />;
  if (data.error) return <SectionMessage appearance="error"><Text>{data.error}</Text></SectionMessage>;
  const tone = v => v === "LIKELY_DUPLICATE" ? "removed" : v === "POSSIBLE_MATCH" ? "inprogress" : "success";
  return (
    <Stack space="space.150">
      <Inline space="space.100" alignBlock="center">
        <Text weight="bold">Same Ask?</Text>
        <Badge>{data.scanned} scanned</Badge>
      </Inline>
      <Text>{data.headline}</Text>
      {data.matches.map((m, i) => (
        <Stack key={i} space="space.050">
          <Inline space="space.100" alignBlock="center">
            <Text weight="bold">{m.key}</Text>
            <Badge>{m.score}%</Badge>
            <Lozenge appearance={tone(m.verdict)}>{m.verdict.replaceAll("_", " ")}</Lozenge>
          </Inline>
          <Text>{m.summary} — {m.status}, owner {m.assignee}</Text>
          <Text>Shared terms: {m.sharedTerms.join(", ") || "none"}</Text>
        </Stack>
      ))}
      <Text weight="bold">Recommendation</Text>
      <Text>{data.recommendation}</Text>
    </Stack>
  );
};
ForgeReconciler.render(<React.StrictMode><App /></React.StrictMode>);
