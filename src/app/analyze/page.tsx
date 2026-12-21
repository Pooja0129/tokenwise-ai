import LLMOptimizer from "@/components/LLMOptimizer";

export const metadata = {
  title: "Estimate LLM API costs | Tokenwise",
  description: "Estimate monthly LLM API spend from request volume and token counts, then compare public model prices.",
};

export default function AnalyzePage() {
  return <LLMOptimizer />;
}
