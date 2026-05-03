export type AgentName = "concept-architect" | "pixel-weaver" | "code-conjurer" | "bug-slayer";
export type AgentStatus = "idle" | "thinking" | "complete" | "error";

export interface AgentState {
  name: AgentName;
  displayName: string;
  icon: string;
  role: string;
  status: AgentStatus;
  output: string;
  color: string;
}

export interface GenerateRequest {
  prompt: string;
  existingCode?: string;
}

export interface StreamEvent {
  agent: AgentName;
  status: AgentStatus;
  content: string;
}

export const INITIAL_AGENTS: AgentState[] = [
  {
    name: "concept-architect",
    displayName: "Concept Architect",
    icon: "🏗️",
    role: "Designs game mechanics, rules & entities",
    status: "idle",
    output: "",
    color: "#00f0ff",
  },
  {
    name: "pixel-weaver",
    displayName: "Pixel Weaver",
    icon: "🎨",
    role: "Defines visual style, colors & art direction",
    status: "idle",
    output: "",
    color: "#ff00aa",
  },
  {
    name: "code-conjurer",
    displayName: "Code Conjurer",
    icon: "💻",
    role: "Writes the full HTML5 game code",
    status: "idle",
    output: "",
    color: "#b347ea",
  },
  {
    name: "bug-slayer",
    displayName: "Bug Slayer",
    icon: "🐛",
    role: "Polishes & debugs to a playable state",
    status: "idle",
    output: "",
    color: "#39ff14",
  },
];
