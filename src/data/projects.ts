import { slotCenterZ, type Slot } from "@/lib/grid";

export type Item = {
    id: string;
    title: string;
    subtitle: string;
    description: string;
    media: string;
    slot: Slot;
    gallery?: string[];
    tags?: string[];
    tagGroups?: { label: string; tags: string[] }[];
    link?: { label: string; href: string };
    github?: { label: string; href: string };
};

export const items: Item[] = [
    {
        id: "about",
        title: "About me",
        subtitle: "Uday Shankar Senapati",
        description:
            "An aspiring Full-Stack AI Developer exploring the intersection of web engineering and artificial intelligence. Currently developing the e-commerce website for Kirthya, a women's fashion brand, and working on an embedded Active Noise Cancellation (ANC) system for real-time noise reduction. For my final-year group project, I am developing an attack path prediction model as part of a Cyber Threat Intelligence platform. I've also designed and developed the Antariksha website for our social media marketing team, which provides web development, digital marketing, and creative services.",
        media: "https://res.cloudinary.com/dthpzuhja/video/upload/v1798540648/Uday_about_me_lmcf7e.mp4",
        slot: { surface: "right", col: 1, row: 6 },
        gallery: [],
    },
    {
        id: "creative-interests",
        title: "Creative Interests",
        subtitle: "Beyond engineering",
        description:
            "Outside software development, I enjoy exploring visual design, UI/UX, typography, and creating visually engaging digital experiences. I'm equally interested in photography, videography, brand identity, and the creative side of marketing. Through Antariksha, our social media marketing team, I get to explore how design, content, web development, and marketing come together to build a brand's digital presence. I also enjoy exploring business ideas, understanding how brands grow, and experimenting with different creative approaches.",
        media: "https://res.cloudinary.com/dthpzuhja/video/upload/v1798474864/b51f2e19e1e6562d029bff384ea5e404_twcwdi.mp4",
        slot: { surface: "left", col: 2, row: 8 },
        tags: ["UI/UX Design", "Visual Design", "Typography", "Branding"],
    },
    {
        id: "skills",
        title: "Technical Skills",
        subtitle: "Technologies & expertise",
        description:
            "My technical skill set covers full-stack web development, backend architecture, database management, AI integration, cloud infrastructure, and embedded systems.",
        media: "https://res.cloudinary.com/dthpzuhja/video/upload/v1798474705/bfb5388eea903f9b988f1054cff3f780_g5aq8j.mp4",
        slot: { surface: "left", col: 1, row: 10 },
        tagGroups: [
            { label: "Languages", tags: ["JavaScript", "TypeScript", "C++", "Python", "SQL"] },
            { label: "Frontend development", tags: ["React", "Next.js", "Tailwind CSS", "TanStack Query", "GSAP", "Framer Motion"] },
            { label: "Backend development", tags: ["Node.js", "Express.js", "NestJS", "REST APIs", "BullMQ"] },
            { label: "Database and ORM", tags: ["PostgreSQL", "MongoDB", "Prisma ORM", "Redis"] },
            { label: "AI and machine learning", tags: ["Generative AI", "RAG", "AI Agents", "Machine Learning"] },
            { label: "Authentication and payments", tags: ["Clerk", "Razorpay", "PayPal"] },
            { label: "DevOps and infrastructure", tags: ["Docker", "Docker Compose", "GitHub Actions", "Vercel", "Render"] },
            { label: "Tools and workflows", tags: ["Git", "GitHub", "Turborepo", "Yarn", "pnpm", "Cloudinary", "Figma", "Postman"] },
        ],
    },
    {
        id: "project-one",
        title: "Kirthya",
        subtitle: "E-commerce for a women's fashion brand",
        description:
            "A full-stack online store built to handle the parts of commerce that cost a business money when they fail: stock, payments and orders. Stock is reserved atomically during checkout using Redis Lua scripts to guard against overselling. Idempotent checkout prevents duplicate orders, while Razorpay webhooks and scheduled reconciliation recover payments that might otherwise be missed. An outbox pattern and background queues handle follow-up work reliably, alongside GST invoicing, refunds, shipment tracking, admin tools and audit logs. Built as a TypeScript monorepo with Next.js, NestJS, Prisma and Clerk.",
        media: "https://res.cloudinary.com/dthpzuhja/video/upload/v1798549363/Kirthya_showcase_xwljvm.mp4",
        slot: { surface: "floor", col: 2, row: 12 },
        tags: ["Next.js", "NestJS", "TypeScript", "Prisma", "Redis", "BullMQ", "Razorpay", "Turborepo"],
        link: { label: "Visit live site", href: "https://kirthya.vercel.app/" },
        github: { label: "View on GitHub", href: "https://github.com/UDAY005-UI/kirthya" },
    },
    {
        id: "project-two",
        title: "Adaptive Noise Cancellation",
        subtitle: "AI for clearer defence communication · In development",
        description:
            "A team project to keep speech clear in harsh, noisy environments using a single microphone on embedded hardware. I own the AI and software side: building and training the neural noise suppression stage and the backend around it. The key engineering challenge is balancing audio quality against real-time speed, memory and power limits. Code and design details are private while we work towards a patent.",
        media: "https://res.cloudinary.com/dthpzuhja/video/upload/v1798474310/66125d4d2688bbd6414212dd07586fa4_ohjfaf.mp4",
        slot: { surface: "right", col: 1, row: 14 },
        tags: ["Python", "PyTorch", "RNNoise", "Audio DSP", "Embedded AI"],
    },
    {
        id: "project-three",
        title: "Attack Path Prediction",
        subtitle: "Cyber Threat Intelligence platform · In development",
        description:
            "My part of our final-year group project: a model that aims to predict the route an attacker is likely to take through an organisation's network, so security teams can act before critical systems are reached. The work spans researching existing approaches, sourcing real and synthetic security data, and building the prediction model. Code and design details are private while we work towards a patent.",
        media: "https://res.cloudinary.com/dthpzuhja/video/upload/v1798474142/7b6c1c3c44c4b1cf912d0dd02d01979f_vyjc8u.mp4",
        slot: { surface: "ceiling", col: 2, row: 16 },
        tags: ["Machine Learning", "Python", "Cybersecurity", "Threat Intelligence"],
    },
    {
        id: "antariksha",
        title: "Antariksha",
        subtitle: "Creative studio website",
        description:
            "The website for Antariksha Creative Studio, where I handle web development. It presents our photography, videography, web and branding services, showcases client work on dedicated brand pages, introduces the team and lets visitors get in touch. Built with Next.js, TypeScript and Tailwind CSS, with GSAP, Framer Motion and smooth scrolling for an experience that reflects a creative brand.",
        media: "https://res.cloudinary.com/dthpzuhja/video/upload/v1798556874/WhatsApp_Video_2026-12-29_at_20.35.33_zrqhcp.mp4",
        slot: { surface: "floor", col: 1, row: 18 },
        tags: ["Next.js", "TypeScript", "Tailwind CSS", "GSAP", "Framer Motion", "EmailJS"],
        link: { label: "Visit live site", href: "https://www.antariksha.online/" },
        github: { label: "View on GitHub", href: "https://github.com/UDAY005-UI/antariksha" },
    },
    {
        id: "resume",
        title: "Resume",
        subtitle: "Experience and education",
        description:
            "Third-year engineering student and full-stack TypeScript developer with a backend focus. As a software engineering intern, I built a finance dashboard using NestJS and Prisma with JWT and OAuth authentication in a monorepo. I also handle web development at Antariksha Creative Studio. Current CGPA: 7.78.",
        media: "https://res.cloudinary.com/dthpzuhja/video/upload/v1798540642/Uday_resume_video_square_l5c2tc.mp4",
        slot: { surface: "left", col: 1, row: 20 },
        tags: ["Full-Stack", "Backend", "TypeScript", "NestJS", "Prisma"],
        link: { label: "Open resume", href: "https://res.cloudinary.com/dthpzuhja/image/upload/v1798473668/resume_2_w78xq3.pdf" },
    },
];

export const END = -slotCenterZ(items[items.length - 1].slot) + 2;