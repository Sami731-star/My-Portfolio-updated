export interface SkillItem {
  name: string;
  category: 'languages' | 'frontend' | 'backend' | 'tools';
  highlight?: boolean;
}

export interface SkillCategory {
  id: string;
  title: string;
  description?: string;
  column?: 1 | 2 | 3;
  skills: string[];
}

export const skillCategories: SkillCategory[] = [
  // Column 1
  {
    id: "languages",
    title: "Languages",
    description: "Core programming languages for problem solving and software development.",
    column: 1,
    skills: ["C", "C++", "Python", "JavaScript", "PHP"]
  },
  {
    id: "frontend",
    title: "Frontend",
    description: "Client-side web technologies and UI styling.",
    column: 1,
    skills: ["React", "Tailwind CSS", "HTML", "CSS"]
  },

  // Column 2
  {
    id: "backend",
    title: "Backend",
    description: "Server runtime, APIs, and web backend engineering.",
    column: 2,
    skills: ["Node.js", "Express.js", "REST API"]
  },
  {
    id: "databases",
    title: "Databases",
    description: "Relational and cloud-hosted data stores.",
    column: 2,
    skills: ["MySQL", "PostgreSQL", "Firebase"]
  },

  // Column 3
  {
    id: "ai",
    title: "AI & Data",
    description: "Reinforcement learning, prompt engineering, and data analysis.",
    column: 3,
    skills: ["Reinforcement Learning", "Prompt Engineering", "Pandas", "NumPy"]
  },
  {
    id: "others",
    title: "Tools & Core",
    description: "Version control, operating systems, and core CS foundations.",
    column: 3,
    skills: ["Git", "GitHub", "Linux", "Data Structures and Algorithms"]
  }
];
