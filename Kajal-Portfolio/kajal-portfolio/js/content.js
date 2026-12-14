/**
 * ============================================================================
 * KAJAL GUPTA PORTFOLIO — CENTRALIZED CONTENT MANAGEMENT FILE
 * ============================================================================
 * Update this file to add or edit personal info, skills, projects, videos,
 * certificates, education, internships, hackathons, achievements, courses,
 * or your Resume PDF — no HTML or CSS changes required!
 *
 * Tip: Read README.md for step-by-step examples.
 */

window.PORTFOLIO_CONTENT = {
  personal: {
    fullName: "Kajal Gupta",
    brandMark: "KG",
    professionalTitle: "Software Developer & AI/ML Enthusiast",
    location: "Indore, Madhya Pradesh, India",
    university: "Jaypee University of Engineering and Technology (JUET), Guna, Madhya Pradesh",
    degreeShort: "B.Tech in Computer Science and Artificial Intelligence & Machine Learning (CSAIML)",
    academicYear: "Second Year, Third Semester",
    internshipStatus: "Open to Internship Opportunities",
    email: "kg414426@gmail.com",
    linkedin: "https://www.linkedin.com/in/kajal-gupta-7a48ba375",
    github: "https://github.com/kg414426900",
    careerAspirations: ["Google", "Microsoft", "Amazon"],
    profilePhoto: {
      src: "assets/images/profile-photo.jpg",
      alt: "Portrait photograph of Kajal Gupta, B.Tech CSAIML undergraduate student",
    },
    hero: {
      heading: "Hi, I'm Kajal Gupta.",
      subtitle: "Software Developer & AI/ML Enthusiast.",
      introParagraphs: [
        "I am a Computer Science and Artificial Intelligence & Machine Learning undergraduate student passionate about software development, web technologies, and artificial intelligence.",
        "I enjoy learning new technologies, exploring innovative ideas, and transforming concepts into practical projects.",
        "I believe in continuous learning, creativity, and building technology that makes a meaningful difference.",
      ],
    },
    about: {
      paragraphs: [
        "I am Kajal Gupta, a B.Tech student specializing in Computer Science and Artificial Intelligence & Machine Learning at Jaypee University of Engineering and Technology.",
        "I am passionate about software development, frontend technologies, and artificial intelligence.",
        "My learning journey includes building web interfaces, exploring programming concepts, understanding data structures, and working on practical projects.",
        "I enjoy taking on new challenges, collaborating with teams, and continuously improving my technical and problem-solving abilities.",
        "My long-term goal is to become a skilled software developer and contribute to innovative technology solutions.",
      ],
    },
  },

  /**
   * RESUME CONFIGURATION
   * When your resume PDF is ready:
   * 1. Place the PDF file inside assets/resume/ (for example: assets/resume/Kajal-Gupta-Resume.pdf)
   * 2. Set isAvailable: true and update pdfUrl below.
   */
  resume: {
    isAvailable: false,
    pdfUrl: "",
    fileName: "Kajal-Gupta-Resume.pdf",
    statusLabel: "In Preparation",
    note: "My resume PDF is currently being finalized. Once uploaded through the protected Owner Portal (or enabled in js/content.js), visitors will be able to preview and download it here.",
  },

  /**
   * TECHNICAL SKILLS
   * Add a new category object or append items inside any category's `items` array.
   */
  skills: [
    {
      id: "frontend",
      category: "Frontend Development",
      icon: "code",
      summary: "Crafting responsive, accessible, and interactive user interfaces.",
      items: [
        { name: "HTML5", note: "Semantic document structure, accessible landmarks, forms, and media." },
        { name: "CSS3", note: "Modern Grid, Flexbox, custom properties, theming, and smooth transitions." },
        { name: "JavaScript", note: "Interactive DOM behavior, client-side validation, and modular UI logic." },
        { name: "React.js", note: "Component-based UI thinking and reusable frontend patterns." },
        { name: "Responsive Web Design", note: "Mobile-first layouts engineered to adapt cleanly across viewports." },
      ],
    },
    {
      id: "programming",
      category: "Programming",
      icon: "terminal",
      summary: "Writing structured, logical code for problem-solving and applications.",
      items: [
        { name: "Python", note: "Core scripting, problem-solving, and AI/ML foundational exploration." },
        { name: "C++", note: "Object-oriented programming and data structures implementation." },
      ],
    },
    {
      id: "database",
      category: "Database",
      icon: "database",
      summary: "Organizing and querying structured relational data.",
      items: [
        { name: "MySQL", note: "Relational tables, queries, and structured data fundamentals." },
      ],
    },
    {
      id: "tools",
      category: "Developer Tools",
      icon: "wrench",
      summary: "Version control and everyday software development workflows.",
      items: [
        { name: "Git", note: "Tracking code changes, branching, and collaborative version history." },
        { name: "GitHub", note: "Hosting repositories, collaborating on code, and publishing static sites." },
        { name: "Visual Studio Code", note: "Primary code editor for web, C++, and Python development." },
      ],
    },
    {
      id: "cs",
      category: "Computer Science",
      icon: "cpu",
      summary: "Core computer science foundations studied in B.Tech CSAIML.",
      items: [
        { name: "Data Structures", note: "Understanding arrays, linked structures, trees, and algorithmic efficiency." },
        { name: "Object-Oriented Programming", note: "Modular design using classes, encapsulation, and abstraction." },
        { name: "Problem Solving", note: "Breaking down real-world challenges into clear, testable steps." },
      ],
    },
    {
      id: "aiml",
      category: "AI & ML",
      icon: "sparkles",
      summary: "Foundational concepts in intelligent systems and machine learning.",
      items: [
        { name: "Artificial Intelligence Fundamentals", note: "Core AI concepts, ethical considerations, and practical use cases." },
        { name: "Machine Learning Fundamentals", note: "Data-driven modeling principles and foundational ML workflows." },
      ],
    },
  ],

  /**
   * PROJECTS
   * Add new projects to this array anytime.
   * Optional fields: githubUrl, liveUrl, videos (array), images (array), highlights (array).
   */
  projects: [
    {
      id: "arduino-line-follower",
      title: "Arduino-Based Line-Following Robot Car",
      category: "Robotics & Hardware",
      filterKey: "robotics",
      status: "Hardware & Video Demo",
      featured: true,
      description:
        "An Arduino-based robotics project focused on a robotic car designed for line-following functionality.",
      role: "Project Build & Demonstration",
      techTags: ["Arduino", "Robotics", "Line-Following Functionality", "Hardware Testing"],
      videos: [
        {
          id: "robot-video-1",
          title: "Robotics Demonstration — Clip 1",
          caption: "Muted demonstration video of the line-following robot car.",
          src: "assets/videos/robot-video-1.mp4",
        },
        {
          id: "robot-video-2",
          title: "Robotics Demonstration — Clip 2",
          caption: "Muted second test run of the robotics project.",
          src: "assets/videos/robot-video-2.mp4",
        },
      ],
      images: [
        {
          src: "assets/images/robot-photo-1.jpg",
          title: "Robotics Build — Top View",
          alt: "Top view of the robotic cars built during the robotics project",
        },
        {
          src: "assets/images/robot-photo-2.jpg",
          title: "Robotics Build — Angled View",
          alt: "Angled view of the robotic car prototypes on the test floor",
        },
      ],
      githubUrl: "",
      liveUrl: "",
    },
    {
      id: "career-catalyst",
      title: "Career Catalyst",
      category: "Web & Collaborative Concept",
      filterKey: "web",
      status: "Collaborative Student Project",
      featured: false,
      description:
        "A collaborative academic-industry collaboration portal concept focused on skills mapping, internships, and placement opportunities.",
      role: "Frontend Development & Chatbot / Design-Related Work",
      highlights: [
        "Collaborated as part of a student team on an academic-industry portal concept.",
        "Contributed to frontend interface development and user-facing layout structure.",
        "Worked on chatbot and design-related concept elements for student guidance.",
      ],
      techTags: ["Frontend Development", "UI Design", "Chatbot Concept", "Collaborative Project"],
      videos: [],
      images: [],
      githubUrl: "",
      liveUrl: "",
    },
  ],

  /**
   * CERTIFICATES & CREDENTIALS
   * Add new certificate objects here — they will render automatically with lightbox support.
   */
  certificates: [
    {
      id: "yuva-ai-for-all",
      title: "Yuva AI for All",
      organization: "NASSCOM / FutureSkills Prime",
      date: "07 November 2026",
      image: "assets/images/certificate-yuva-ai.jpg",
      imageAlt: "Certificate of Participation for Yuva AI for All awarded to Kajal Gupta by INDIAai and NASSCOM FutureSkills Prime on 07 Nov 2026",
      description:
        "Certificate of Participation issued under INDIAai and IT-ITeS SSC Nasscom (FutureSkills Prime) for completing Yuva AI for All.",
      credentialId: "",
    },
    {
      id: "hp-ai-for-beginners",
      title: "AI for Beginners",
      organization: "HP LIFE – HP Foundation",
      date: "11/12/2026",
      image: "assets/images/certificate-hp-ai.jpg",
      imageAlt: "HP LIFE and HP Foundation Certificate of Completion for AI for Beginners awarded to Kajal Gupta, Presented 11/12/2026",
      description:
        "Certificate of Completion for the HP LIFE online course covering key AI concepts, applications, the importance of data in AI, and ethical implications.",
      credentialId: "270d88cb-7fc6-44ba-99e1-7dd58d192c04",
    },
  ],

  /**
   * EDUCATION TIMELINE
   */
  education: [
    {
      id: "juet-btech",
      institution: "Jaypee University of Engineering and Technology (JUET), Guna",
      location: "Guna, Madhya Pradesh, India",
      degree: "Bachelor of Technology (B.Tech)",
      specialization: "Computer Science and Artificial Intelligence & Machine Learning",
      status: "Second Year – Third Semester",
    },
  ],

  /**
   * INTERNSHIP & CAREER OPPORTUNITIES
   */
  opportunities: {
    heading: "Open to New Opportunities",
    description:
      "I am actively looking forward to opportunities where I can learn, collaborate, strengthen my technical skills, and contribute to meaningful software development projects.",
    interests: [
      {
        title: "Frontend Development Internships",
        detail: "Building responsive, clean, user-centered web interfaces.",
      },
      {
        title: "Software Development Internships",
        detail: "Contributing to real codebases, problem solving, and engineering workflows.",
      },
      {
        title: "AI & ML Learning Opportunities",
        detail: "Applying foundational AI/ML concepts through guided projects and study.",
      },
      {
        title: "Hackathons",
        detail: "Collaborating in fast-paced teams to turn ideas into working prototypes.",
      },
      {
        title: "Technical Collaborations",
        detail: "Partnering with fellow students and builders on web or robotics projects.",
      },
    ],
    aspirationsNote:
      "Career Aspirations: Working toward future software engineering roles at technology leaders such as Google, Microsoft, and Amazon through continuous learning and practical project work.",
  },

  /**
   * FUTURE GROWTH SECTIONS (Automatically appear once you add items!)
   * Leave arrays empty ([]) when none exist yet — nothing fake will ever be rendered.
   * See README.md for copy-paste templates for each section.
   */
  internships: [],
  hackathons: [],
  achievements: [],
  courses: [],
};
