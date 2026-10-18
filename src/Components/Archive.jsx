'use client';
import React from 'react';
import DecryptedText from './DecryptedText';

const techStackData = [
    {
        id: "01",
        category: "Frontend Architecture",
        name: "React 19 & Next.js 15",
        description: "Server components, streaming SSR, luxury micro-interactions, and responsive high-performance web applications.",
        tools: ["TypeScript", "Tailwind CSS", "Framer Motion", "Radix UI", "Zustand"]
    },
    {
        id: "02",
        category: "Artificial Intelligence",
        name: "PyTorch & AI Systems",
        description: "Autonomous agentic workflows, LangChain / LangGraph, fine-tuned models, RAG vector pipelines, and neural networks.",
        tools: ["LangChain", "OpenAI / Claude", "Hugging Face", "Vector Search", "Fine-Tuning", "Python"]
    },
    {
        id: "03",
        category: "Game Dev & Interactive 3D",
        name: "Unity & Unreal Engine",
        description: "High-fidelity 3D game mechanics, custom shaders, physics engines, procedural worlds, and real-time rendering.",
        tools: ["Unreal Engine 5", "Unity", "Blender 3D", "C# & C++", "Shader Graph", "Rigging"]
    },
    {
        id: "04",
        category: "Creative & WebGL",
        name: "Three.js & Shaders",
        description: "Procedural GLSL fragment shaders, interactive 3D canvases, liquid physics simulations, and 120 FPS motion.",
        tools: ["GLSL Shaders", "React Three Fiber", "Lenis Scroll", "GSAP Flip", "3D Canvas"]
    },
    {
        id: "05",
        category: "Backend & Systems",
        name: "Node.js & Python APIs",
        description: "Scalable asynchronous backends, real-time WebSockets, microservices architecture, and high-throughput REST APIs.",
        tools: ["FastAPI", "Go", "Express.js", "Docker", "GraphQL", "WebSockets"]
    },
    {
        id: "06",
        category: "Cloud & Infrastructure",
        name: "AWS, Docker & Vercel",
        description: "Zero-downtime global edge deployments, automated CI/CD pipelines, container orchestration, and serverless compute.",
        tools: ["AWS EC2 / S3", "Cloudflare Edge", "Docker", "CI/CD Pipelines", "Linux / Bash"]
    },
    {
        id: "07",
        category: "Mobile Platforms",
        name: "React Native & Expo",
        description: "Native iOS and Android mobile solutions with shared business logic and device-level performance.",
        tools: ["Expo", "iOS / Swift", "Android", "Redux Toolkit", "Native Modules"]
    }
];

const Archive = () => {
    return (
        <section className="relative z-40 w-full bg-white text-black">

            <div className="container-custom relative mx-auto max-w-[1440px] px-[24px] pb-[160px] flex flex-col gap-[60px] md:gap-[100px]">

                {/* 1. Header Bar */}
                <div className="w-full flex justify-between items-center text-[12px] md:text-[13px] font-normal tracking-normal border-t border-black/10 pt-4 relative">
                    <span className="flex items-center gap-1.5"><span className="text-[10px]">•</span> (06)</span>
                    <span className="absolute left-1/2 transform -translate-x-1/2 font-medium tracking-tight">(Tech Stacks)</span>
                    <span>© 2025</span>
                </div>

                {/* 2. List Items */}
                <div className="w-full flex flex-col">
                    {techStackData.map((item) => (
                        <div key={item.id} className="w-full flex flex-col group cursor-pointer hover:bg-[#fafafa] transition-colors">
                            {/* Top Line */}
                            <div className="w-full h-px bg-black/10 transition-colors group-hover:bg-black/30"></div>

                            {/* Row Content */}
                            <div className="w-full flex flex-col lg:flex-row lg:items-center justify-between gap-4 md:gap-6 lg:gap-10 py-5 md:py-7">

                                {/* Left Column: Number + Domain */}
                                <div className="w-full lg:w-[212px] flex-shrink-0 flex items-center justify-between lg:justify-start gap-2">
                                    <span className="text-[12px] font-mono text-black/40">[{item.id}]</span>
                                    <span className="text-[13px] md:text-[14px] font-[500] text-black tracking-tight">
                                        {item.category}
                                    </span>
                                </div>

                                {/* Middle Column: Name with DecryptedText + sub-description */}
                                <div className="flex-1 w-full flex flex-col justify-center">
                                    <h3 className="text-[28px] sm:text-[36px] md:text-[44px] lg:text-[48px] font-[500] tracking-[-1.5px] leading-tight text-black transition-transform transform group-hover:translate-x-2 duration-300">
                                        <DecryptedText
                                            text={item.name}
                                            animateOn="inViewHover"
                                            speed={50}
                                            maxIterations={10}
                                            revealDirection="start"
                                            encryptedClassName="text-black/35 font-mono"
                                        />
                                    </h3>
                                    <p className="text-[13px] sm:text-[14px] text-[#777777] font-normal leading-relaxed mt-1.5 group-hover:text-black/80 transition-colors max-w-[560px]">
                                        {item.description}
                                    </p>
                                </div>

                                {/* Right Column: Tech Badges / Pills */}
                                <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 lg:justify-end max-w-full lg:max-w-[420px] pt-1 lg:pt-0">
                                    {item.tools.map((tool, i) => (
                                        <span
                                            key={i}
                                            className="text-[11px] sm:text-[12px] font-mono tracking-tight px-3 py-1 rounded-full bg-black/[0.04] text-black/75 border border-black/[0.08] group-hover:border-black/25 group-hover:bg-white group-hover:shadow-sm transition-all duration-300"
                                        >
                                            {tool}
                                        </span>
                                    ))}
                                </div>

                            </div>
                        </div>
                    ))}
                    {/* Bottom Line for the last item */}
                    <div className="w-full h-px bg-black/10"></div>
                </div>

            </div>
        </section>
    );
};

export default Archive;
