# Kajal Gupta — Personal Portfolio Website

A responsive, data-driven personal portfolio website built with **HTML5**, **Modern CSS3** (light/dark theming via `color-scheme` & `light-dark()`, reduced-motion support, native `<dialog>` lightbox, and delayed `:user-invalid` form validation), and **Vanilla JavaScript**.

All editable portfolio content is centralized in [`js/content.js`](js/content.js) so you can add new projects, certificates, skills, videos, internships, hackathons, achievements, courses, or your resume PDF without modifying CSS or HTML.

---

## Folder Structure

```text
kajal-portfolio/
├── index.html
├── README.md
├── css/
│   └── style.css
├── js/
│   ├── content.js       # <-- Edit this file to add or update portfolio content
│   └── main.js          # <-- Renders sections & handles interactivity
└── assets/
    ├── images/
    │   ├── profile-photo.jpg
    │   ├── certificate-yuva-ai.jpg
    │   ├── certificate-hp-ai.jpg
    │   ├── robot-photo-1.jpg
    │   └── robot-photo-2.jpg
    ├── videos/
    │   ├── robot-video-1.mp4
    │   └── robot-video-2.mp4
    └── resume/          # <-- Place your future PDF resume here
```

---

## How to Run Locally (Full-Stack with Protected Owner Backend)

Run the zero-dependency Node.js backend server so your contact form, owner-protected resume PDF upload, and owner-protected profile photo manager work:

```bash
cd kajal-portfolio
node server/server.js
```

Then open:
- **Public Portfolio:** `http://127.0.0.1:4173`
- **Owner Controls (Inline or Portal):** Click **Owner: Upload Resume / Photo** inside the Resume section on the homepage, or open `http://127.0.0.1:4173/owner.html`

> **Security:** On your first visit, set your private Owner Password (min. 8 characters). Once set, setup locks permanently. Visitors cannot upload, replace, or delete your Resume PDF or Profile Photo (`401 Unauthorized` enforced on the server for every `/api/owner/*` route).

*(Static-only preview without backend features also works via VS Code Live Server, `npx serve .`, or `python -m http.server 8080`.)*

---

## How to Update Portfolio Content (No CSS Edits Needed)

Open **`js/content.js`** and edit the `window.PORTFOLIO_CONTENT` object.

### 1. Add a New Project (with Images or Videos)
1. Put any new project images in `assets/images/` and videos in `assets/videos/`.
2. Add a new object inside the `projects` array in `js/content.js`:

```js
{
  id: "my-new-project",
  title: "Project Title",
  category: "Web Development",
  filterKey: "web",
  status: "Completed",
  featured: false,
  description: "Short honest summary of what the project does.",
  role: "Frontend Developer",
  highlights: [
    "Key contribution or milestone 1",
    "Key contribution or milestone 2",
  ],
  techTags: ["HTML5", "CSS3", "JavaScript"],
  videos: [
    // Optional: videos always render muted with play/pause controls
    // { id: "vid-1", title: "Demo Clip", caption: "Short caption", src: "assets/videos/demo.mp4" }
  ],
  images: [
    // Optional: { src: "assets/images/screenshot.jpg", title: "App Screen", alt: "Screenshot description" }
  ],
  githubUrl: "https://github.com/kg414426900/your-repo",
  liveUrl: "https://your-live-demo.netlify.app",
}
```

### 2. Add a New Certificate
1. Save the certificate image inside `assets/images/` (e.g., `assets/images/certificate-react.jpg`).
2. Add an object inside the `certificates` array in `js/content.js`:

```js
{
  id: "new-certificate-id",
  title: "Certificate Title",
  organization: "Issuing Organization",
  date: "DD Month YYYY",
  image: "assets/images/certificate-react.jpg",
  imageAlt: "Certificate for ...",
  description: "Brief description of what the course or credential covered.",
  credentialId: "",
}
```

### 3. Add a New Skill or Category
Inside the `skills` array in `js/content.js`, add `{ name: "Skill Name", note: "How you use it." }` to an existing category's `items` array, or add a new category object.

### 4. Activate Your Resume PDF Later
1. Save your PDF as `assets/resume/Kajal-Gupta-Resume.pdf`.
2. In `js/content.js`, update the `resume` block:

```js
resume: {
  isAvailable: true,
  pdfUrl: "assets/resume/Kajal-Gupta-Resume.pdf",
  fileName: "Kajal-Gupta-Resume.pdf",
  statusLabel: "Available for Download",
  note: "Download my latest resume in PDF format.",
}
```

### 5. Add Internships, Hackathons, Achievements, or Courses
In `js/content.js`, add objects to `internships`, `hackathons`, `achievements`, or `courses`. Any section with at least one item automatically appears on the page:

```js
internships: [
  {
    title: "Software Engineering Intern",
    organization: "Company Name",
    period: "May 2027 – July 2027",
    description: "Summary of work and responsibilities.",
  },
],
```

---

## Deploying Online

### Deploy on Netlify (Fastest — Free)
1. Go to [app.netlify.com/drop](https://app.netlify.com/drop).
2. Drag and drop the entire `kajal-portfolio` folder onto the page.
3. Netlify will instantly publish your live URL (you can also connect a GitHub repository in Netlify for automatic updates whenever you push changes).

### Deploy on GitHub Pages
1. Create a new repository on GitHub (for example `kajal-portfolio`) and push all files inside `kajal-portfolio/`.
2. Open **Settings → Pages** in your GitHub repository.
3. Under **Build and deployment**, select **Deploy from a branch**, pick `main` and `/ (root)`, then click **Save**.
4. Your site will be published at `https://kg414426900.github.io/kajal-portfolio/`.
