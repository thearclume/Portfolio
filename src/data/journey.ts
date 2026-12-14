export interface JourneyMilestone {
  id: string;
  phase: string;
  timeframe: string;
  status: "Foundation" | "Active" | "Milestone" | "Upcoming";
  title: string;
  summary: string;
  topics: string[];
  link?: {
    label: string;
    url: string;
  };
}

export const LEARNING_JOURNEY: JourneyMilestone[] = [
  {
    id: "cs-education",
    phase: "Academic Foundation",
    timeframe: "Ongoing · B.Tech CSE",
    status: "Active",
    title: "Computer Science & Core Systems Education",
    summary:
      "Pursuing a B.Tech in Computer Science Engineering — building mental models across Data Structures and Algorithms, Discrete Mathematics, Operating Systems, Computer Networks, and Database Management Systems.",
    topics: [
      "Data Structures & Algorithms",
      "Operating Systems",
      "Computer Networks",
      "DBMS",
      "Discrete Mathematics",
    ],
  },
  {
    id: "programming-java-python",
    phase: "Programming Practice",
    timeframe: "Foundations → Present",
    status: "Active",
    title: "Python & Java Problem Solving",
    summary:
      "Practicing core programming logic, object-oriented design in Java, and scripting & problem-solving in Python to build fluency in how software structures state and control flow.",
    topics: ["Python Programming", "Java Programming", "Logic & Algorithms"],
  },
  {
    id: "databases",
    phase: "Data Systems",
    timeframe: "Ongoing Exploration",
    status: "Active",
    title: "SQL & Relational Databases with PostgreSQL",
    summary:
      "Learning how relational schemas, normalization, indexing, and SQL queries work beneath applications using Database Management Systems theory and PostgreSQL.",
    topics: ["SQL", "PostgreSQL", "Relational Modeling", "DBMS"],
  },
  {
    id: "arclume-github-start",
    phase: "Digital Footprint",
    timeframe: "September 2025",
    status: "Milestone",
    title: "Launched the @thearclume GitHub Workspace",
    summary:
      "Started documenting code experiments, web builds, and learning repositories publicly under the ARCLUME identity.",
    topics: ["Git", "GitHub", "Public Learning"],
    link: {
      label: "View @thearclume on GitHub",
      url: "https://github.com/thearclume",
    },
  },
  {
    id: "linux-networking",
    phase: "Systems & Infrastructure",
    timeframe: "Ongoing Exploration",
    status: "Active",
    title: "Linux Environments & Networking Fundamentals",
    summary:
      "Exploring the Linux command line, file permissions, processes, TCP/IP, and DNS to understand the operating layer that powers servers and cloud infrastructure.",
    topics: ["Linux", "Shell", "TCP/IP", "DNS", "Networking"],
  },
  {
    id: "web-experiments",
    phase: "Building & Shipping",
    timeframe: "March – November 2026",
    status: "Milestone",
    title: "Early Web & Application Experiments (eco-ai-app, RAWFORM, UNMUTE)",
    summary:
      "Experimented with JavaScript, TypeScript, React, Node.js, and live deployments on Vercel while iterating on ideas in public repositories.",
    topics: ["React", "TypeScript", "JavaScript", "Node.js", "Deployment"],
    link: {
      label: "Explore Repositories",
      url: "https://github.com/thearclume?tab=repositories",
    },
  },
  {
    id: "100-days-python",
    phase: "Consistent Practice",
    timeframe: "November – December 2026",
    status: "Active",
    title: "100 Days of Python",
    summary:
      "An active public repository tracking daily Python practice, scripting exercises, and small projects.",
    topics: ["Python", "Daily Practice", "Git Commits"],
    link: {
      label: "Open 100-days-of-python",
      url: "https://github.com/thearclume/100-days-of-python",
    },
  },
  {
    id: "cloud-devops",
    phase: "Infrastructure Path",
    timeframe: "Current Focus",
    status: "Active",
    title: "Cloud Infrastructure & DevOps Workflows",
    summary:
      "Exploring AWS core services (EC2, S3, IAM, RDS), containerization with Docker and Docker Compose, Nginx reverse proxying, and CI/CD fundamentals.",
    topics: ["AWS", "EC2", "S3", "IAM", "RDS", "Docker", "Nginx", "CI/CD"],
  },
  {
    id: "cybersecurity-exploration",
    phase: "Security Mindset",
    timeframe: "Current Focus",
    status: "Active",
    title: "Cybersecurity Fundamentals & Defensive Thinking",
    summary:
      "Studying Linux security hygiene, firewall concepts, network traffic behavior, and foundational security principles to build safer systems from the start.",
    topics: ["Linux Security", "Firewalls", "Network Defense", "Security Fundamentals"],
  },
  {
    id: "next-horizon",
    phase: "Next Horizon",
    timeframe: "Upcoming Milestones",
    status: "Upcoming",
    title: "Deeper Infrastructure & Backend Systems",
    summary:
      "Future milestones to be documented here — combining backend engineering, containerized deployments, cloud networking labs, and security hardening.",
    topics: ["Backend Systems", "Cloud Labs", "Automation"],
  },
];
