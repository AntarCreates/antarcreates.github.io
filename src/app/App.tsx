import { useState, useEffect, useRef } from "react";
import { Link, Routes, Route, useLocation, useNavigate } from "react-router";
import { motion } from "motion/react";
import * as THREE from "three";
import {
  ChevronRight, Satellite, Cpu, Radio, Globe, Mail,
  Github, FileText, Users, ExternalLink, Menu, X,
  Zap, Target, Activity, MapPin, Linkedin, AlertTriangle,
  BookOpen, Award,
} from "lucide-react";

// ─── Data ────────────────────────────────────────────────────────────────────

const NAV_LINKS: ({ label: string; to: string } | { label: string; section: string })[] = [
  { label: "ME", section: "about" },
  { label: "RESEARCH", to: "/research" },
  { label: "PROJECTS", to: "/projects" },
  { label: "COMMUNITY", section: "community" },
  { label: "CONTACT", section: "contact" },
];

const RESEARCH_PROJECTS = [
  {
    id: "MLSS-DT",
    branch: "DT-SIM",
    name: "Digital Twin of MLSS",
    full: "Mines Lunar Surface Simulation Testbed — Digital Twin Reconstruction",
    status: "ACTIVE" as const,
    description:
      "Reconstructing the digital twin of the Mines Lunar Surface Simulation (MLSS) testbed with high RTF simulation backend. Engineering multi-modal robot perception pipelines for planetary surface operations under Dr. Frankie Zhu at the RoSE Lab.",
    tags: ["Digital Twin", "Simulation", "ROS2", "Perception"],
    year: "2025–PRESENT",
    icon: <Target className="w-5 h-5" />,
    image: "/media/mlss.gif",
  },
  {
    id: "RTG-01",
    branch: "3D-RECON",
    name: "RoSE Terrain Generator",
    full: "Zero-Shot Monocular Terrain Generator for Robotic Simulators",
    status: "ACTIVE" as const,
    description:
      "Converts a single monocular aerial image into a 3D terrain mesh ready for Isaac Sim and Gazebo. Featured in ROS News for the Week (Feb 24, 2025) and presented as an invited talk at the Gazebo Community Meeting (Apr 30, 2025).",
    tags: ["3D Reconstruction", "Gaussian Splatting", "Isaac Sim", "Gazebo"],
    year: "2025–PRESENT",
    icon: <Globe className="w-5 h-5" />,
    image: undefined as string | undefined,
  },
  {
    id: "LVITEX-1",
    branch: "PERCEPTION",
    name: "L-VITeX",
    full: "Light-Weight Visual Intuition for Terrain Exploration",
    status: "COMPLETE" as const,
    description:
      "TinyML-based approach for terrain exploration and visual guidance targeting resource-constrained planetary explorers and small robot swarms. Achieved up to 99% RoI detection accuracy at less than 200 KB peak RAM. Published on arXiv (2024).",
    tags: ["TinyML", "Edge AI", "Edge Impulse", "Swarm Robotics"],
    year: "AUG–SEP 2024",
    icon: <Cpu className="w-5 h-5" />,
    image: undefined as string | undefined,
  },
  {
    id: "LAVA-3D",
    branch: "SLAM",
    name: "Martian Lava Cave 3D Mapping",
    full: "3D Mapping & Obstacle Cluster Segmentation in Simulated Martian Lava Cave",
    status: "COMPLETE" as const,
    description:
      "Integrated Octomap to reconstruct a simulated Martian lava cave in 3D using a six-wheeled UGV. Extended with RANSAC & DBSCAN-based obstacle segmentation in ROS-Gazebo. Featured in ROS News for the Week (Jan 23, 2022).",
    tags: ["SLAM", "Octomap", "RANSAC", "DBSCAN", "ROS"],
    year: "JAN–AUG 2022",
    icon: <Radio className="w-5 h-5" />,
    image: undefined as string | undefined,
  },
];

const SCHOLAR_URL = "https://scholar.google.com/citations?user=BfGfzocAAAAJ&hl=en";

const PUBLICATIONS = [
  {
    title: "Robotics for Energy Infrastructure Construction on Earth and Beyond: Pilot Study Exploring Level 3-4 Semi-Autonomous Installation of a Reduced-Scale Photovoltaic Power Plant",
    venue: "National Laboratory of the Rockies",
    year: "2026",
    featured: true,
    citations: 1,
    url: "https://scholar.google.com/citations?view_op=view_citation&hl=en&user=BfGfzocAAAAJ&sortby=pubdate&citation_for_view=BfGfzocAAAAJ:zYLM7Y9cAGgC",
  },
  {
    title: "A Cost-Effective, Stand-Alone, and Real-Time TinyML-Based Gait Diagnosis Unit Aimed at Lower-Limb Robotic Prostheses and Exoskeletons",
    venue: "IEEE RAAICON 2025",
    year: "2025",
    featured: true,
    citations: 2,
    url: "https://scholar.google.com/citations?view_op=view_citation&hl=en&user=BfGfzocAAAAJ&sortby=pubdate&citation_for_view=BfGfzocAAAAJ:IjCSPb-OGe4C",
  },
  {
    title: "A Transformer-In-Transformer Network Utilizing Knowledge Distillation for Image Recognition",
    venue: "arXiv preprint",
    year: "2025",
    featured: false,
    citations: 1,
    url: "https://scholar.google.com/citations?view_op=view_citation&hl=en&user=BfGfzocAAAAJ&sortby=pubdate&citation_for_view=BfGfzocAAAAJ:qjMakFHDy7sC",
  },
  {
    title: "L-VITeX: Light-Weight Visual Intuition for Terrain Exploration",
    venue: "arXiv preprint",
    year: "2024",
    featured: false,
    citations: 1,
    url: "https://scholar.google.com/citations?view_op=view_citation&hl=en&user=BfGfzocAAAAJ&sortby=pubdate&citation_for_view=BfGfzocAAAAJ:d1gkVwhDpl0C",
  },
  {
    title: "Towards Next Generation Digital Twin in Robotics: Trends, Scopes, Challenges, and Future",
    venue: "Heliyon, 9(2)",
    year: "2023",
    featured: true,
    citations: 179,
    url: "https://scholar.google.com/citations?view_op=view_citation&hl=en&user=BfGfzocAAAAJ&sortby=pubdate&citation_for_view=BfGfzocAAAAJ:u-x6o8ySG0sC",
  },
  {
    title: "Performance Evaluation of Navigation Schemes for Autonomous Exploration of a Secondary Explorer Rover in a Martian Lava Cave",
    venue: "IEEE TENSYMP 2022",
    year: "2022",
    featured: false,
    citations: 1,
    url: "https://scholar.google.com/citations?view_op=view_citation&hl=en&user=BfGfzocAAAAJ&sortby=pubdate&citation_for_view=BfGfzocAAAAJ:u5HHmVD_uO8C",
  },
];

const COMMUNITY_ITEMS = [
  {
    type: "TALK",
    title: "Presented RoSE Terrain Generator at Gazebo Community Meeting",
    event: "Gazebo Community Meeting",
    date: "APR 30, 2025",
    icon: <Zap className="w-4 h-4" />,
  },
  {
    type: "FEATURE",
    title: "RoSE Terrain Generator — ROS News for the Week",
    event: "ROS Discourse",
    date: "FEB 24, 2025",
    icon: <Radio className="w-4 h-4" />,
  },
  {
    type: "AWARD",
    title: "11th Global — International Rover Design Challenge 2023",
    event: "SPROS — Team Lead",
    date: "2023",
    icon: <Activity className="w-4 h-4" />,
  },
  {
    type: "FEATURE",
    title: "3D Martian Lava Cave Mapping — ROS News for the Week",
    event: "ROS Discourse",
    date: "JAN 23, 2022",
    icon: <Users className="w-4 h-4" />,
  },
];

// ─── 3D Globe Scene ───────────────────────────────────────────────────────────

function StarfieldCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const stars = Array.from({ length: 320 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: Math.random() * 1.1 + 0.15,
      baseAlpha: Math.random() * 0.65 + 0.15,
      speed: Math.random() * 0.015 + 0.005,
      phase: Math.random() * Math.PI * 2,
    }));

    let frame: number;
    let t = 0;

    const draw = () => {
      t += 0.016;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const s of stars) {
        const alpha = s.baseAlpha * (0.55 + 0.45 * Math.sin(t * s.speed * 60 + s.phase));
        ctx.beginPath();
        ctx.arc(s.x * canvas.width, s.y * canvas.height, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(190, 225, 255, ${alpha.toFixed(2)})`;
        ctx.fill();
      }
      frame = requestAnimationFrame(draw);
    };

    draw();
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return <canvas ref={canvasRef} className="fixed inset-0 z-[1] pointer-events-none" />;
}

function HeroGlobe() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const w = container.clientWidth;
    const h = container.clientHeight;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, w / h, 0.1, 100);
    camera.position.z = 8;

    const group = new THREE.Group();
    group.rotation.x = 0.25;
    scene.add(group);

    // Dark core sphere
    group.add(new THREE.Mesh(
      new THREE.SphereGeometry(1.8, 48, 48),
      new THREE.MeshStandardMaterial({ color: 0x060D1C, roughness: 0.9, metalness: 0.1 })
    ));

    // Cyan wireframe overlay
    group.add(new THREE.Mesh(
      new THREE.SphereGeometry(1.83, 20, 20),
      new THREE.MeshBasicMaterial({ color: 0x00C8F0, wireframe: true, transparent: true, opacity: 0.18 })
    ));

    // Orbital rings
    const mkRing = (radius: number, tube: number, opacity: number, rx: number, ry: number) => {
      const m = new THREE.Mesh(
        new THREE.TorusGeometry(radius, tube, 8, 160),
        new THREE.MeshBasicMaterial({ color: 0x00C8F0, transparent: true, opacity })
      );
      m.rotation.x = rx;
      m.rotation.y = ry;
      return m;
    };
    const ring1 = mkRing(2.6, 0.012, 0.7,  Math.PI / 2,   0);
    const ring2 = mkRing(3.3, 0.007, 0.35, Math.PI / 2.8, 0.4);
    const ring3 = mkRing(4.0, 0.005, 0.15, Math.PI / 1.6, -0.3);
    group.add(ring1, ring2, ring3);

    // Lighting
    scene.add(new THREE.AmbientLight(0xffffff, 0.3));
    const pt = new THREE.PointLight(0x00C8F0, 80);
    pt.position.set(6, 4, 6);
    scene.add(pt);

    let frame: number;
    const animate = () => {
      frame = requestAnimationFrame(animate);
      group.rotation.y += 0.002;
      ring1.rotation.z += 0.004;
      ring2.rotation.z -= 0.0025;
      ring3.rotation.z += 0.0015;
      renderer.render(scene, camera);
    };
    animate();

    const onResize = () => {
      const nw = container.clientWidth, nh = container.clientHeight;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener("resize", onResize);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", onResize);
      renderer.dispose();
      container.removeChild(renderer.domElement);
    };
  }, []);

  return (
    <div className="relative w-full h-full">
      <div ref={containerRef} className="absolute inset-0" />
      <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 500 500">
        <text x="255" y="48" fill="rgba(0,200,240,0.5)" fontSize="10" fontFamily="Share Tech Mono, monospace" letterSpacing="2">TGT LOCK</text>
        <text x="30" y="258" fill="rgba(255,114,0,0.5)" fontSize="10" fontFamily="Share Tech Mono, monospace">OBJ // LUNA-1</text>
        <line x1="250" y1="55" x2="250" y2="75" stroke="rgba(0,200,240,0.4)" strokeWidth="1" />
        <line x1="250" y1="425" x2="250" y2="445" stroke="rgba(0,200,240,0.4)" strokeWidth="1" />
        <line x1="55" y1="250" x2="75" y2="250" stroke="rgba(0,200,240,0.4)" strokeWidth="1" />
        <line x1="425" y1="250" x2="445" y2="250" stroke="rgba(0,200,240,0.4)" strokeWidth="1" />
      </svg>
    </div>
  );
}

// ─── Primitive Components ─────────────────────────────────────────────────────

function HudBrackets({ className = "" }: { className?: string }) {
  return (
    <div className={`absolute pointer-events-none ${className}`}>
      <div className="absolute top-0 left-0 w-5 h-5 border-t-2 border-l-2 border-primary" />
      <div className="absolute top-0 right-0 w-5 h-5 border-t-2 border-r-2 border-primary" />
      <div className="absolute bottom-0 left-0 w-5 h-5 border-b-2 border-l-2 border-primary" />
      <div className="absolute bottom-0 right-0 w-5 h-5 border-b-2 border-r-2 border-primary" />
    </div>
  );
}

function StatusDot({ color = "primary" }: { color?: "primary" | "accent" | "muted" }) {
  const colors = {
    primary: "bg-primary shadow-[0_0_6px_#00C8F0]",
    accent: "bg-accent shadow-[0_0_6px_#FF7200]",
    muted: "bg-muted-foreground",
  };
  return (
    <span className={`inline-block w-2 h-2 rounded-full flex-shrink-0 animate-pulse ${colors[color]}`} />
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3 mb-2">
      <div className="w-8 h-px bg-primary" />
      <span
        className="text-xs tracking-widest uppercase"
        style={{ fontFamily: "Share Tech Mono, monospace", color: "var(--primary)" }}
      >
        {children}
      </span>
      <div className="flex-1 h-px bg-border" />
      <div className="w-1.5 h-1.5 border border-primary rotate-45" />
    </div>
  );
}

function MonoLabel({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <span
      className={`text-xs tracking-widest ${className}`}
      style={{ fontFamily: "Share Tech Mono, monospace" }}
    >
      {children}
    </span>
  );
}

// ─── Navigation ──────────────────────────────────────────────────────────────

function Nav({ scrollY, time }: { scrollY: number; time: Date }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const formatTime = (d: Date) =>
    `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}:${String(d.getSeconds()).padStart(2, "0")}`;

  const goToSection = (id: string) => {
    const scroll = () => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    if (pathname === "/") {
      scroll();
    } else {
      navigate("/");
      setTimeout(scroll, 120);
    }
  };

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
        scrollY > 60 ? "bg-background/95 backdrop-blur-md border-b border-border" : ""
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="relative w-8 h-8 flex-shrink-0">
            <div className="absolute inset-0 border-2 border-primary rotate-45 opacity-60" />
            <div
              className="absolute inset-[5px] bg-primary rotate-45"
              style={{ boxShadow: "0 0 8px #00C8F0" }}
            />
          </div>
          <div>
            <MonoLabel className="text-muted-foreground block">SYS // RoSE-LAB</MonoLabel>
            <div
              className="text-sm font-bold text-foreground tracking-widest leading-none"
              style={{ fontFamily: "Rajdhani, sans-serif" }}
            >
              ANTAR MAZUMDER
            </div>
          </div>
        </div>

        <div className="hidden md:flex items-center gap-8">
          {NAV_LINKS.map((link) => {
            const inner = (
              <>
                <MonoLabel className="text-muted-foreground group-hover:text-primary transition-colors duration-200">
                  {link.label}
                </MonoLabel>
                <span className="absolute -bottom-0.5 left-0 w-0 h-px bg-primary transition-all duration-200 group-hover:w-full" />
              </>
            );
            return "to" in link ? (
              <Link key={link.label} to={link.to} className="relative group">{inner}</Link>
            ) : (
              <button key={link.label} className="relative group cursor-pointer" onClick={() => goToSection(link.section)}>{inner}</button>
            );
          })}
        </div>

        <div className="hidden md:flex items-center gap-2">
          <StatusDot />
          <MonoLabel className="text-primary">{formatTime(time)} UTC</MonoLabel>
        </div>

        <button
          className="md:hidden text-foreground hover:text-primary transition-colors"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {menuOpen && (
        <div className="md:hidden bg-card border-b border-border px-6 py-4 space-y-4">
          {NAV_LINKS.map((link) => {
            const inner = (
              <>
                <ChevronRight className="w-3 h-3 text-primary" />
                <MonoLabel className="text-muted-foreground hover:text-primary transition-colors">
                  {link.label}
                </MonoLabel>
              </>
            );
            return "to" in link ? (
              <Link key={link.label} to={link.to} className="flex items-center gap-2" onClick={() => setMenuOpen(false)}>{inner}</Link>
            ) : (
              <button key={link.label} className="flex items-center gap-2 cursor-pointer" onClick={() => { goToSection(link.section); setMenuOpen(false); }}>{inner}</button>
            );
          })}
        </div>
      )}
    </nav>
  );
}

// ─── Hero ────────────────────────────────────────────────────────────────────

function Hero() {
  return (
    <section id="hero" className="relative min-h-screen flex flex-col justify-center overflow-hidden">
      {/* Mars backdrop photo (very subtle, behind the 3D canvas) */}
      <div className="absolute inset-0 z-0">
        <img
          src="https://images.unsplash.com/photo-1614313913007-2b4ae8ce32d6?w=1800&h=1000&fit=crop&auto=format"
          alt="Mars surface panorama"
          className="w-full h-full object-cover opacity-08"
          style={{ opacity: 0.06 }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-background via-background/85 to-background/50" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-background/30" />
      </div>

      {/* 3D Globe */}
      <div className="absolute right-0 top-0 bottom-0 w-full lg:w-[55%] z-[5] pointer-events-none hidden lg:block">
        <HeroGlobe />
      </div>

      {/* HUD status panel */}
      <div className="absolute top-24 right-6 hidden xl:block z-10">
        <div className="border border-border bg-card/80 backdrop-blur-sm p-4 w-52">
          <MonoLabel className="text-muted-foreground block mb-3">// STATUS BOARD</MonoLabel>
          {[
            { label: "NAV SYS", status: "NOMINAL", ok: true },
            { label: "COMMS", status: "ACTIVE", ok: true },
            { label: "POWER", status: "98.4%", ok: true },
          ].map((row) => (
            <div key={row.label} className="flex justify-between items-center py-1.5 border-b border-border/50 last:border-0">
              <MonoLabel className="text-muted-foreground">{row.label}</MonoLabel>
              <div className="flex items-center gap-1.5">
                <StatusDot color={row.ok ? "primary" : "accent"} />
                <MonoLabel className="text-primary">{row.status}</MonoLabel>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Main content */}
      <div className="relative z-10 max-w-7xl mx-auto px-6 pt-32 pb-24">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9 }}
          className="relative"
        >
          {/* Gradient backdrop so text stays readable over the globe */}
          <div
            className="absolute pointer-events-none"
            style={{
              inset: "-2rem -1rem -2rem -2rem",
              zIndex: 0,
              background: "linear-gradient(to right, rgba(3,7,15,0.92) 55%, rgba(3,7,15,0.6) 78%, transparent 100%)",
            }}
          />
          <div className="relative" style={{ zIndex: 1 }}>
            <div className="flex items-center gap-3 mb-8">
              <StatusDot />
              <MonoLabel className="text-primary">SYSTEM ONLINE // UNIT IDENTIFIED // RoSE LAB — CSM</MonoLabel>
            </div>

            <h1
              className="text-7xl md:text-9xl font-black tracking-tight mb-4 text-foreground leading-none"
              style={{ fontFamily: "Rajdhani, sans-serif" }}
            >
              <span className="neon-white-flicker">ANTAR</span>
              <br />
              <span className="neon-cyan-flicker" style={{ color: "var(--primary)" }}>
                MAZUMDER
              </span>
            </h1>

            <div className="flex items-center gap-4 mb-8">
              <div className="h-px w-12 bg-accent" />
              <MonoLabel className="text-accent uppercase">Space &amp; Field Robotics // Colorado School of Mines</MonoLabel>
            </div>

            <p
              className="text-foreground/80 max-w-xl text-lg leading-relaxed mb-12"
              style={{ fontFamily: "Exo 2, sans-serif" }}
            >
              PhD researcher at the RoSE Lab building the systems that let robots explore worlds
              we cannot yet reach. My work spans digital twins, terrain generation, TinyML perception,
              and autonomous navigation for planetary surface operations.
            </p>

            <div className="flex flex-wrap gap-4">
              <Link
                to="/research"
                className="group flex items-center gap-3 px-7 py-3.5 bg-primary text-primary-foreground hover:bg-primary/80 transition-colors"
                style={{ fontFamily: "Share Tech Mono, monospace", fontSize: "11px", letterSpacing: "0.15em" }}
              >
                VIEW RESEARCH
                <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link
                to="/research"
                className="group flex items-center gap-3 px-7 py-3.5 border border-primary text-primary hover:bg-primary/10 transition-colors"
                style={{ fontFamily: "Share Tech Mono, monospace", fontSize: "11px", letterSpacing: "0.15em" }}
              >
                PUBLICATIONS
                <FileText className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </motion.div>

        {/* Stats bar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.8 }}
          className="mt-20 grid grid-cols-2 md:grid-cols-4 border border-border"
        >
          {[
            { val: "6+", label: "Publications" },
            { val: "185+", label: "Paper Citations" },
            { val: "11th", label: "Global Rover Challenge" },
            { val: "2×", label: "ROS News Features" },
          ].map((stat) => (
            <div key={stat.label} className="bg-card/80 backdrop-blur-sm px-6 py-5 border-r border-border last:border-r-0">
              <div
                className="text-3xl font-black mb-1"
                style={{
                  fontFamily: "Rajdhani, sans-serif",
                  color: "var(--primary)",
                  textShadow: "0 0 20px rgba(0,200,240,0.35)",
                }}
              >
                {stat.val}
              </div>
              <MonoLabel className="text-muted-foreground uppercase">{stat.label}</MonoLabel>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

// ─── About ───────────────────────────────────────────────────────────────────

function About() {
  return (
    <section id="about" className="py-28 relative z-10">
      <div className="max-w-7xl mx-auto px-6">
        <SectionLabel>UNIT // BIOGRAPHICAL DATA</SectionLabel>

        <div className="mt-14 grid lg:grid-cols-[1fr_1.2fr] gap-16 items-start">
          <div className="relative">
            <HudBrackets className="inset-0" />
            <div className="m-5 overflow-hidden bg-secondary">
              <img
                src="/media/antar.jpg"
                alt="Antar Mazumder"
                className="w-full aspect-[4/5] object-cover"
                style={{ filter: "grayscale(40%) contrast(1.1) brightness(0.8)" }}
              />
              <div className="absolute bottom-5 left-5 right-5 bg-card/95 border border-border p-4">
                <MonoLabel className="text-muted-foreground block mb-1">CURRENT STATION</MonoLabel>
                <div className="text-primary text-sm font-semibold" style={{ fontFamily: "Share Tech Mono, monospace" }}>
                  RoSE Lab — Colorado School of Mines
                </div>
                <MonoLabel className="text-muted-foreground">Golden, CO, USA</MonoLabel>
              </div>
            </div>
          </div>

          <div>
            <h2
              className="text-5xl font-black text-foreground mb-8 tracking-tight"
              style={{ fontFamily: "Rajdhani, sans-serif" }}
            >
              MISSION
              <br />
              <span className="text-primary">BRIEF</span>
            </h2>

            <div className="space-y-5 text-foreground/65 leading-relaxed" style={{ fontFamily: "Exo 2, sans-serif" }}>
              <p>
                I am a PhD researcher in Robotics at the Colorado School of Mines, working in the
                Robotic Space Exploration (RoSE) Lab under Dr. Frankie Zhu. I currently serve as
                Digital Twin Sub-team Lead, reconstructing the Mines Lunar Surface Simulation (MLSS)
                testbed and engineering multi-modal perception systems for planetary surface operations.
              </p>
              <p>
                Before joining CSM, I worked as a Remote Research Assistant at RoSE Lab and as a
                Machine Learning Software Engineer at FringeCore_, where I built EdgeAI vision systems
                deployed in production. My undergraduate research at RUET produced multiple IEEE and
                journal publications on swarm robotics, SLAM, and digital twins.
              </p>
              <p>
                I believe that intelligent, autonomous machines are humanity&apos;s best scouts —
                and I spend every day making them better at reading terrain, reasoning about uncertainty,
                and surviving the unknown.
              </p>
            </div>

            <div className="mt-10 space-y-0 border-t border-border">
              {[
                { label: "SPECIALIZATION", value: "Robot Perception // Digital Twin // SLAM // TinyML" },
                { label: "AFFILIATION", value: "RoSE Lab, Colorado School of Mines" },
                { label: "ADVISOR", value: "Dr. Frankie Zhu (PI)" },
                { label: "DEGREES", value: "PhD Robotics CSM (Ongoing) // BSc MTE RUET (3.53/4.00)" },
              ].map((item) => (
                <div
                  key={item.label}
                  className="flex gap-6 py-4 border-b border-border items-start hover:bg-secondary/30 transition-colors px-2"
                >
                  <MonoLabel className="text-primary min-w-[9rem] flex-shrink-0 pt-0.5">{item.label}</MonoLabel>
                  <MonoLabel className="text-foreground/80">{item.value}</MonoLabel>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── Research ────────────────────────────────────────────────────────────────

function Research() {
  return (
    <section
      id="research"
      className="py-28 relative z-10"
      style={{ background: "linear-gradient(180deg, #03070F 0%, #060D1C 100%)" }}
    >
      <div className="max-w-7xl mx-auto px-6">
        <SectionLabel>ACTIVE OPERATIONS // RESEARCH REGISTRY</SectionLabel>

        <div className="mt-4 flex flex-wrap items-end justify-between mb-14 gap-4">
          <h2
            className="text-5xl font-black text-foreground tracking-tight"
            style={{ fontFamily: "Rajdhani, sans-serif" }}
          >
            FIELD PROJECTS
          </h2>
          <div className="flex items-center gap-3">
            <StatusDot />
            <MonoLabel className="text-muted-foreground">4 UNITS REGISTERED</MonoLabel>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-5">
          {RESEARCH_PROJECTS.map((proj, i) => (
            <motion.div
              key={proj.id}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08, duration: 0.5 }}
              viewport={{ once: true }}
              className="relative bg-card border border-border hover:border-primary/50 transition-all duration-300 overflow-hidden group"
            >
              <HudBrackets className="inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

              {/* Figure / GIF */}
              {proj.image ? (
                <img src={proj.image} alt={proj.name} className="w-full object-cover aspect-video border-b border-border" />
              ) : (
                <div className="w-full aspect-video border-b border-border bg-secondary/20 flex items-center justify-center">
                  <MonoLabel className="text-border">// NO PREVIEW</MonoLabel>
                </div>
              )}

              <div className="p-6">
              <div className="flex items-start justify-between mb-5">
                <div className="flex items-center gap-3">
                  <div className="text-primary p-2 border border-border bg-secondary">{proj.icon}</div>
                  <div>
                    <MonoLabel className="text-primary block">{proj.branch}</MonoLabel>
                    <h3
                      className="text-xl font-bold text-foreground leading-tight"
                      style={{ fontFamily: "Rajdhani, sans-serif" }}
                    >
                      {proj.name}
                    </h3>
                  </div>
                </div>

                <span
                  className={`flex items-center gap-1.5 px-2.5 py-1 border ${
                    proj.status === "ACTIVE"
                      ? "border-primary/40 bg-primary/10 text-primary"
                      : proj.status === "COMPLETE"
                      ? "border-border bg-muted text-muted-foreground"
                      : "border-accent/40 bg-accent/10 text-accent"
                  }`}
                  style={{ fontFamily: "Share Tech Mono, monospace", fontSize: "10px", letterSpacing: "0.12em" }}
                >
                  {proj.status === "ACTIVE" && (
                    <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                  )}
                  {proj.status}
                </span>
              </div>

              <p className="text-foreground/50 text-xs leading-snug mb-4" style={{ fontFamily: "Exo 2, sans-serif" }}>{proj.full}</p>

              <p className="text-foreground/60 text-sm leading-relaxed mb-5" style={{ fontFamily: "Exo 2, sans-serif" }}>
                {proj.description}
              </p>

              <div className="flex flex-wrap gap-2 mb-4">
                {proj.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-2.5 py-0.5 bg-secondary border border-border text-foreground/70"
                    style={{ fontFamily: "Share Tech Mono, monospace", fontSize: "10px", letterSpacing: "0.08em" }}
                  >
                    {tag}
                  </span>
                ))}
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-border">
                <MonoLabel className="text-muted-foreground">{proj.year}</MonoLabel>
                <button
                  className="flex items-center gap-1 text-primary opacity-0 group-hover:opacity-100 transition-opacity"
                  style={{ fontFamily: "Share Tech Mono, monospace", fontSize: "10px", letterSpacing: "0.12em" }}
                >
                  EXPAND DATA <ExternalLink className="w-3 h-3 ml-0.5" />
                </button>
              </div>
              </div>{/* end p-6 */}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Publications ─────────────────────────────────────────────────────────────

function Publications() {
  return (
    <section id="publications" className="py-28 relative z-10">
      <div className="max-w-7xl mx-auto px-6">
        <SectionLabel>DATA ARCHIVE // PEER-REVIEWED OUTPUT</SectionLabel>

        <div className="mt-4 mb-14 flex flex-wrap items-end justify-between gap-4">
          <h2
            className="text-5xl font-black text-foreground tracking-tight"
            style={{ fontFamily: "Rajdhani, sans-serif" }}
          >
            PUBLICATIONS
          </h2>
          <a
            href={SCHOLAR_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-primary hover:underline"
            style={{ fontFamily: "Share Tech Mono, monospace", fontSize: "11px", letterSpacing: "0.12em" }}
          >
            GOOGLE SCHOLAR <ExternalLink className="w-3 h-3" />
          </a>
        </div>

        <div className="space-y-px">
          {PUBLICATIONS.map((pub, i) => (
            <motion.a
              key={i}
              href={pub.url}
              target="_blank"
              rel="noopener noreferrer"
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.06, duration: 0.4 }}
              viewport={{ once: true }}
              className="group flex gap-6 items-start bg-card hover:bg-secondary/40 border-l-2 border-border hover:border-primary transition-all duration-200 px-6 py-5 cursor-pointer"
            >
              <MonoLabel className="text-muted-foreground w-8 flex-shrink-0 pt-0.5">
                {String(i + 1).padStart(2, "0")}
              </MonoLabel>

              <div className="flex-1 min-w-0">
                <p className="text-foreground/85 text-sm leading-relaxed mb-2.5 group-hover:text-primary transition-colors" style={{ fontFamily: "Exo 2, sans-serif" }}>
                  {pub.title}
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  <MonoLabel className="text-primary">{pub.venue}</MonoLabel>
                  <MonoLabel className="text-muted-foreground">{pub.year}</MonoLabel>
                  {pub.featured && (
                    <span
                      className="px-2 py-0.5 bg-accent/15 text-accent border border-accent/30"
                      style={{ fontFamily: "Share Tech Mono, monospace", fontSize: "9px", letterSpacing: "0.12em" }}
                    >
                      FEATURED
                    </span>
                  )}
                  {pub.citations > 0 && (
                    <span
                      className="px-2 py-0.5 bg-primary/10 text-primary border border-primary/25"
                      style={{ fontFamily: "Share Tech Mono, monospace", fontSize: "9px", letterSpacing: "0.12em" }}
                    >
                      {pub.citations} {pub.citations === 1 ? "CITATION" : "CITATIONS"}
                    </span>
                  )}
                </div>
              </div>

              <ExternalLink className="flex-shrink-0 w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity text-primary pt-0.5" />
            </motion.a>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Community ───────────────────────────────────────────────────────────────

function Community() {
  return (
    <section
      id="community"
      className="py-28 relative z-10"
      style={{ background: "linear-gradient(180deg, #03070F 0%, #060D1C 100%)" }}
    >
      <div className="max-w-7xl mx-auto px-6">
        <SectionLabel>BROADCAST // COMMUNITY ENGAGEMENT</SectionLabel>

        <div className="mt-4 mb-14 grid md:grid-cols-2 gap-12 items-end">
          <h2
            className="text-5xl font-black text-foreground tracking-tight"
            style={{ fontFamily: "Rajdhani, sans-serif" }}
          >
            OUTREACH &amp;
            <br />
            <span className="text-primary">ENGAGEMENT</span>
          </h2>
          <p className="text-foreground/55 text-sm leading-relaxed" style={{ fontFamily: "Exo 2, sans-serif" }}>
            Science advances collectively. I engage the broader public and research community
            through talks, workshops, mentorship, and interdisciplinary collaboration.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 border border-border">
          {COMMUNITY_ITEMS.map((item, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              viewport={{ once: true }}
              className="bg-card hover:bg-secondary/40 transition-colors p-6 flex flex-col gap-5 border-r border-b border-border"
            >
              <div className="flex items-center justify-between">
                <div className="text-primary p-2 border border-border bg-secondary">{item.icon}</div>
                <MonoLabel className="text-muted-foreground">{item.type}</MonoLabel>
              </div>

              <h3
                className="text-base font-bold text-foreground leading-snug"
                style={{ fontFamily: "Rajdhani, sans-serif" }}
              >
                {item.title}
              </h3>

              <div className="mt-auto space-y-0.5">
                <MonoLabel className="text-primary block">{item.event}</MonoLabel>
                <MonoLabel className="text-muted-foreground block">{item.date}</MonoLabel>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="mt-16 relative border border-primary/25 bg-primary/[0.04] p-10">
          <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-primary" />
          <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-primary" />
          <div className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-primary" />
          <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-primary" />

          <div className="max-w-2xl">
            <MonoLabel className="text-primary block mb-3">// OPEN CHANNEL — COLLABORATORS WELCOME</MonoLabel>
            <h3
              className="text-3xl font-black text-foreground mb-4"
              style={{ fontFamily: "Rajdhani, sans-serif" }}
            >
              SEEKING COLLABORATORS
            </h3>
            <p className="text-foreground/60 leading-relaxed mb-8 text-sm" style={{ fontFamily: "Exo 2, sans-serif" }}>
              I welcome collaboration with researchers in robotics, planetary science, machine learning,
              and aerospace engineering. Available for advisory roles, thesis supervision,
              and interdisciplinary project partnerships.
            </p>
            <a
              href="mailto:antar_mazumder@mines.edu"
              className="inline-flex items-center gap-3 px-7 py-3.5 bg-primary text-primary-foreground hover:bg-primary/80 transition-colors cursor-pointer"
              style={{ fontFamily: "Share Tech Mono, monospace", fontSize: "11px", letterSpacing: "0.15em" }}
            >
              INITIATE CONTACT
              <ChevronRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── Contact ─────────────────────────────────────────────────────────────────

function Contact() {
  return (
    <section id="contact" className="py-28 relative z-10">
      <div className="max-w-7xl mx-auto px-6">
        <SectionLabel>TRANSMISSION // CONTACT ARRAY</SectionLabel>

        <div className="mt-4 mb-14">
          <h2
            className="text-5xl font-black text-foreground tracking-tight"
            style={{ fontFamily: "Rajdhani, sans-serif" }}
          >
            OPEN CHANNEL
          </h2>
        </div>

        <div className="grid lg:grid-cols-2 gap-16">
          <div className="lg:col-span-2">
            <MonoLabel className="text-muted-foreground block mb-8">// KNOWN COORDINATES</MonoLabel>

            <div className="space-y-0 border-t border-border">
              {[
                { icon: <Mail className="w-4 h-4" />, label: "EMAIL", value: "antar_mazumder(at)mines.edu" },
                { icon: <MapPin className="w-4 h-4" />, label: "LOCATION", value: "Colorado School of Mines\nGolden, CO, USA" },
                { icon: <Github className="w-4 h-4" />, label: "GITHUB", value: "@AntarCreates" },
                { icon: <Linkedin className="w-4 h-4" />, label: "LINKEDIN", value: "/in/antarmazumder" },
              ].map((item) => (
                <div
                  key={item.label}
                  className="flex gap-5 items-start py-5 border-b border-border hover:bg-secondary/30 transition-colors px-2"
                >
                  <div className="text-primary flex-shrink-0 mt-0.5">{item.icon}</div>
                  <div>
                    <MonoLabel className="text-muted-foreground block mb-1">{item.label}</MonoLabel>
                    <MonoLabel className="text-foreground whitespace-pre-line">{item.value}</MonoLabel>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-10 bg-card border border-border p-6">
              <div className="flex items-center gap-2 mb-5">
                <StatusDot />
                <MonoLabel className="text-muted-foreground">TERMINAL // RESPONSE PROTOCOL</MonoLabel>
              </div>
              <div className="space-y-2.5">
                {[
                  ["affiliation", "RoSE Lab, Colorado School of Mines"],
                  ["available_for", "collaborations, research, talks"],
                  ["website", "sites.google.com/view/antarbio"],
                  ["status", "ONLINE"],
                ].map(([key, val]) => (
                  <div key={key} className="flex gap-3">
                    <MonoLabel className="text-primary flex-shrink-0">$</MonoLabel>
                    <MonoLabel className="text-foreground/70">
                      <span className="text-foreground/50">{key}</span>
                      {" — "}
                      <span className={key === "status" ? "text-primary" : ""}>{val}</span>
                    </MonoLabel>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── Footer ──────────────────────────────────────────────────────────────────

function Footer({ time }: { time: Date }) {
  const formatTime = (d: Date) =>
    `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}:${String(d.getSeconds()).padStart(2, "0")}`;

  return (
    <footer className="border-t border-border py-8 relative z-10 bg-card/30">
      <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
        <MonoLabel className="text-muted-foreground">
          © 2025 ANTAR MAZUMDER // RoSE LAB — COLORADO SCHOOL OF MINES // ALL SYSTEMS NOMINAL
        </MonoLabel>
        <div className="flex items-center gap-3">
          <StatusDot />
          <MonoLabel className="text-muted-foreground">UPTIME: NOMINAL // {formatTime(time)} UTC</MonoLabel>
        </div>
      </div>
    </footer>
  );
}

// ─── Root ────────────────────────────────────────────────────────────────────

// ─── Scroll reset on route change ────────────────────────────────────────────

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

// ─── Project Highlights (home page teaser) ────────────────────────────────────

function ProjectHighlights() {
  const active = RESEARCH_PROJECTS.filter((p) => p.status === "ACTIVE");
  return (
    <section
      id="project-highlights"
      className="py-28 relative z-10"
      style={{ background: "linear-gradient(180deg, #03070F 0%, #060D1C 100%)" }}
    >
      <div className="max-w-7xl mx-auto px-6">
        <SectionLabel>ACTIVE OPERATIONS // PROJECT HIGHLIGHTS</SectionLabel>

        <div className="mt-4 flex flex-wrap items-end justify-between mb-14 gap-4">
          <h2
            className="text-5xl font-black text-foreground tracking-tight"
            style={{ fontFamily: "Rajdhani, sans-serif" }}
          >
            PROJECTS
          </h2>
          <Link
            to="/projects"
            className="flex items-center gap-2 text-primary hover:underline"
            style={{ fontFamily: "Share Tech Mono, monospace", fontSize: "11px", letterSpacing: "0.12em" }}
          >
            VIEW ALL PROJECTS <ChevronRight className="w-3 h-3" />
          </Link>
        </div>

        <div className="grid md:grid-cols-2 gap-5">
          {active.map((proj, i) => (
            <motion.div
              key={proj.id}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08, duration: 0.5 }}
              viewport={{ once: true }}
              className="relative bg-card border border-border hover:border-primary/50 transition-all duration-300 overflow-hidden group"
            >
              <HudBrackets className="inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

              {proj.image ? (
                <img src={proj.image} alt={proj.name} className="w-full object-cover aspect-video border-b border-border" />
              ) : (
                <div className="w-full aspect-video border-b border-border bg-secondary/20 flex items-center justify-center">
                  <MonoLabel className="text-border">// NO PREVIEW</MonoLabel>
                </div>
              )}

              <div className="p-6">
              <div className="flex items-start justify-between mb-5">
                <div className="flex items-center gap-3">
                  <div className="text-primary p-2 border border-border bg-secondary">{proj.icon}</div>
                  <div>
                    <MonoLabel className="text-primary block">{proj.branch}</MonoLabel>
                    <h3
                      className="text-xl font-bold text-foreground leading-tight"
                      style={{ fontFamily: "Rajdhani, sans-serif" }}
                    >
                      {proj.name}
                    </h3>
                  </div>
                </div>
                <span
                  className="flex items-center gap-1.5 px-2.5 py-1 border border-primary/40 bg-primary/10 text-primary"
                  style={{ fontFamily: "Share Tech Mono, monospace", fontSize: "10px", letterSpacing: "0.12em" }}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                  ACTIVE
                </span>
              </div>

              <p className="text-foreground/50 text-xs leading-snug mb-4" style={{ fontFamily: "Exo 2, sans-serif" }}>{proj.full}</p>

              <p className="text-foreground/60 text-sm leading-relaxed mb-5" style={{ fontFamily: "Exo 2, sans-serif" }}>
                {proj.description}
              </p>

              <div className="flex flex-wrap gap-2 mb-4">
                {proj.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-2.5 py-0.5 bg-secondary border border-border text-foreground/70"
                    style={{ fontFamily: "Share Tech Mono, monospace", fontSize: "10px", letterSpacing: "0.08em" }}
                  >
                    {tag}
                  </span>
                ))}
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-border">
                <MonoLabel className="text-muted-foreground">{proj.year}</MonoLabel>
                <Link
                  to="/projects"
                  className="flex items-center gap-1 text-primary opacity-0 group-hover:opacity-100 transition-opacity"
                  style={{ fontFamily: "Share Tech Mono, monospace", fontSize: "10px", letterSpacing: "0.12em" }}
                >
                  VIEW ALL <ExternalLink className="w-3 h-3 ml-0.5" />
                </Link>
              </div>
              </div>{/* end p-6 */}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Projects Page ────────────────────────────────────────────────────────────

function ProjectsPage() {
  return (
    <section
      id="projects"
      className="py-28 relative z-10 min-h-[60vh]"
      style={{ background: "linear-gradient(180deg, #03070F 0%, #060D1C 100%)" }}
    >
      <div className="max-w-7xl mx-auto px-6">
        <SectionLabel>ENGINEERING // PROJECT REGISTRY</SectionLabel>

        <div className="mt-4 flex flex-wrap items-end justify-between mb-14 gap-4">
          <h2
            className="text-5xl font-black text-foreground tracking-tight"
            style={{ fontFamily: "Rajdhani, sans-serif" }}
          >
            PROJECTS
          </h2>
          <div className="flex items-center gap-3">
            <StatusDot />
            <MonoLabel className="text-muted-foreground">0 UNITS REGISTERED</MonoLabel>
          </div>
        </div>

        <div className="border border-border bg-card p-16 text-center">
          <MonoLabel className="text-muted-foreground block mb-3">// DATABANK EMPTY</MonoLabel>
          <p
            className="text-foreground/40 text-sm"
            style={{ fontFamily: "Exo 2, sans-serif" }}
          >
            Projects will be listed here as they are logged.
          </p>
        </div>
      </div>
    </section>
  );
}

export default function App() {
  const [scrollY, setScrollY] = useState(0);
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const onScroll = () => setScrollY(window.scrollY);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="min-h-screen bg-background text-foreground relative overflow-x-hidden">

      {/* Canvas 2D starfield */}
      <StarfieldCanvas />

      {/* CRT scanline overlay */}
      <div
        className="pointer-events-none fixed inset-0 z-50 opacity-[0.025]"
        style={{
          backgroundImage:
            "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,1) 2px, rgba(0,0,0,1) 4px)",
        }}
      />

      {/* Subtle grid */}
      <div
        className="pointer-events-none fixed inset-0 z-[2] opacity-[0.03]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(0,200,240,1) 1px, transparent 1px), linear-gradient(90deg, rgba(0,200,240,1) 1px, transparent 1px)",
          backgroundSize: "64px 64px",
        }}
      />

      <ScrollToTop />
      <Nav scrollY={scrollY} time={time} />
      <Routes>
        <Route
          path="/"
          element={
            <>
              <Hero />
              <About />
              <ProjectHighlights />
              <Community />
              <Contact />
              <Footer time={time} />
            </>
          }
        />
        <Route
          path="/research"
          element={
            <>
              <Publications />
              <Footer time={time} />
            </>
          }
        />
        <Route
          path="/projects"
          element={
            <>
              <Research />
              <Footer time={time} />
            </>
          }
        />
      </Routes>
    </div>
  );
}
