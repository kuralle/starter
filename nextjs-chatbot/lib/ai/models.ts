export const DEFAULT_CHAT_MODEL = "gpt-6-luna";

export type ChatModel = {
  id: string;
  name: string;
  provider: string;
  description: string;
};

export const chatModels: ChatModel[] = [
  {
    id: "gpt-6-luna",
    name: "GPT-6 Luna",
    provider: "openai",
    description: "Fast, capable OpenAI model via Kuralle",
  },
  {
    id: "gpt-6.1-terra",
    name: "GPT-6.1 Terra",
    provider: "openai",
    description: "More capable OpenAI model via Kuralle",
  },
];

export const allowedModelIds = new Set(chatModels.map((model) => model.id));

export function getActiveModels(): ChatModel[] {
  const configured = process.env.OPENAI_MODEL;
  if (configured && allowedModelIds.has(configured)) {
    return chatModels.filter((model) => model.id === configured);
  }
  return chatModels;
}
