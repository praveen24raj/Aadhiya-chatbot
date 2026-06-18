export type PersonaType = "general" | "creative" | "developer" | "academic";
export type ModelType = "standard" | "pro";

export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: number;
}

export interface ChatConversation {
  id: string;
  title: string;
  messages: Message[];
  selectedPersona: PersonaType;
  model: ModelType;
  lastUpdated: number;
}

export interface PersonaDetails {
  id: PersonaType;
  name: string;
  tagline: string;
  avatarColor: string;
  iconName: string;
  description: string;
}
