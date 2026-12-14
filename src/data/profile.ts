export const PROFILE = {
  name: "Manutej Reddy",
  identity: "ARCLUME",
  githubUsername: "thearclume",
  email: "manutej18reddy@gmail.com",
  status: "An engineer in progress · Exploring systems & building",
  hero: {
    heading: "Hey, I'm Manutej.",
    supporting:
      "An engineer in progress. Curious about how things work, interested in building things that matter.",
    secondary: "Exploring technology, systems, ideas and everything in between.",
    pillars: [
      { label: "CLOUD ENGINEERING", slug: "cloud" },
      { label: "DEVOPS ENGINEERING", slug: "devops" },
      { label: "CYBERSECURITY", slug: "cybersecurity" },
    ],
  },
  about: {
    // Editable initial personal narrative
    paragraphs: [
      "I'm Manutej, the person behind ARCLUME.",
      "I'm a Computer Science student interested in understanding how technology works beneath the surface.",
      "From writing code and working with databases to exploring Linux, cloud infrastructure, networking and security, I'm interested in the complete journey of turning an idea into something that actually works.",
      "I like experimenting, questioning things, learning independently and building along the way.",
      "ARCLUME is my digital space to document that journey.",
    ],
    philosophy: [
      {
        title: "Curiosity before certainty",
        detail:
          "Understanding why a system behaves the way it does matters more to me than memorizing surface-level syntax.",
      },
      {
        title: "Learning in the open",
        detail:
          "Every commit, experiment, and note is part of an evolving record — progress documented honestly rather than polished into perfection.",
      },
      {
        title: "From code to infrastructure",
        detail:
          "Software does not live in isolation. Knowing how code meets operating systems, networks, containers, and cloud environments completes the picture.",
      },
      {
        title: "Independent thinking",
        detail:
          "Questioning defaults, testing assumptions in Linux terminals and sandboxes, and building small real things to see what breaks.",
      },
    ],
  },
  education: {
    degree: "B.Tech — Computer Science Engineering",
    academicFocus: [
      "Data Structures and Algorithms",
      "Database Management Systems",
      "Python Programming",
      "Java Programming",
      "Discrete Mathematics",
      "Computer Networks",
      "Operating Systems",
    ],
  },
  learningAreas: [
    { name: "Python", category: "Languages" },
    { name: "Java", category: "Languages" },
    { name: "SQL", category: "Data" },
    { name: "PostgreSQL", category: "Data" },
    { name: "Git & GitHub", category: "Workflow" },
    { name: "Linux", category: "Systems" },
    { name: "AWS", category: "Cloud" },
    { name: "Docker", category: "DevOps" },
    { name: "Networking", category: "Systems" },
    { name: "React", category: "Web" },
    { name: "Node.js", category: "Backend" },
    { name: "Cloud Infrastructure", category: "Cloud" },
    { name: "Cybersecurity Fundamentals", category: "Security" },
  ],
  broaderInterests: [
    "Cloud Engineering",
    "DevOps Engineering",
    "Cybersecurity",
    "Software Development",
    "Backend Engineering",
    "Linux Systems",
    "Networking",
    "Automation",
    "Infrastructure",
    "Technology and society",
  ],
  technicalDomains: [
    {
      id: "cloud",
      title: "CLOUD",
      subtitle: "Cloud Engineering & Infrastructure",
      summary:
        "Learning how virtualized compute, storage, permissions, and managed databases come together to host resilient applications.",
      focusTags: [
        "AWS",
        "EC2",
        "S3",
        "IAM",
        "RDS",
        "Linux",
        "Networking",
        "Cloud Infrastructure",
      ],
      exploring: [
        "Provisioning compute and isolating permissions cleanly with IAM",
        "Connecting applications to relational storage (RDS / PostgreSQL)",
        "Understanding VPC routing, subnets, and cloud networking boundaries",
      ],
    },
    {
      id: "devops",
      title: "DEVOPS",
      subtitle: "Automation, Containers & Delivery",
      summary:
        "Exploring the bridge between writing software and running it reliably — reproducibility, containerization, and automated workflows.",
      focusTags: [
        "Git",
        "GitHub",
        "Docker",
        "Docker Compose",
        "CI/CD",
        "Nginx",
        "Deployment",
      ],
      exploring: [
        "Packaging local environments consistently with Docker and Docker Compose",
        "Serving and reverse-proxying applications using Nginx",
        "Automating checks and deployment steps via Git-centered workflows",
      ],
    },
    {
      id: "cybersecurity",
      title: "CYBERSECURITY",
      subtitle: "Systems Defense & Network Mechanics",
      summary:
        "Studying how systems are secured from the ground up — from packets and ports to Linux permissions and firewall rules.",
      focusTags: [
        "Linux Security",
        "Networking",
        "TCP/IP",
        "DNS",
        "Firewalls",
        "Security Fundamentals",
      ],
      exploring: [
        "How TCP/IP handshakes, DNS resolution, and ports shape attack surfaces",
        "Linux file permissions, user isolation, and service hardening",
        "Configuring firewall rules and practicing defensive fundamentals",
      ],
    },
  ],
  socials: {
    github: "https://github.com/thearclume",
    linkedin: "https://www.linkedin.com/in/nareddy-manutej-reddy-349917383/",
    email: "manutej18reddy@gmail.com",
  },
} as const;
