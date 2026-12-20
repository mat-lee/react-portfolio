import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, ExternalLink, Github, FileText } from "lucide-react";
import { Tetrahedron } from "../components/Tetrahedron";
import { useDocumentMeta } from "../lib/useDocumentMeta";
import projectsData from "../data/projects.json";
import writeupsData from "../data/writeups.json";

const ACCENTS = ["#ef4444", "#3b82f6", "#f59e0b", "#10b981"];

// `minor: true` projects get a one-line mention at the bottom instead of a card.
const featured = projectsData.filter((p) => !p.minor);
const minor = projectsData.filter((p) => p.minor);

function statusColor(status = "") {
  const s = status.toLowerCase();
  if (s.includes("ongoing")) return "#facc15";
  if (s.includes("public") || s.includes("complete")) return "#22c55e";
  return "#ef4444";
}

export function Projects() {
  const navigate = useNavigate();
  useDocumentMeta(
    "Projects — Matthew Lee",
    "Selected projects by Matthew Lee: reinforcement learning, machine learning, and full-stack work."
  );

  return (
    <div className="w-full min-h-screen bg-[#FBFBF9] dark:bg-[#020617] text-slate-900 dark:text-slate-100 px-6 py-16 md:py-24">
      <motion.div
        className="max-w-3xl mx-auto"
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <button
          onClick={() => navigate("/")}
          className="flex items-center gap-2 mb-12 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" /> Back
        </button>

        <h1 className="text-3xl font-bold tracking-tight mb-2">Projects</h1>
        <p className="text-slate-500 dark:text-slate-400 mb-10">A few things I've built and iterated on.</p>

        <ul className="space-y-10">
          {featured.map((project, i) => {
            const projectWriteups = writeupsData.filter((writeup) => project.writeups?.includes(writeup.id));
            return (
              <motion.li
                key={project.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 + i * 0.1 }}
              >
                {/* items-center on the header row (not the whole li) so the
                    icon aligns with the title's own line box via flexbox's
                    native vertical centering. Stacks on narrow screens — a
                    long title fighting for space with the links on one
                    fixed row wrapped badly on mobile. */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-4">
                  <div className="flex items-center">
                    <Tetrahedron color={ACCENTS[i % ACCENTS.length]} />
                    <h3 className="text-xl font-semibold">{project.title}</h3>
                  </div>
                  <div className="flex items-center gap-4 shrink-0 text-sm ml-9 sm:ml-0">
                    {project.link && (
                      <a
                        href={project.link}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
                      >
                        {project.linkText || "Demo"} <ExternalLink className="w-4 h-4" />
                      </a>
                    )}
                    {project.github && (
                      <a
                        href={project.github}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
                      >
                        GitHub <Github className="w-4 h-4" />
                      </a>
                    )}
                  </div>
                </div>

                <p className="text-slate-600 dark:text-slate-400 mt-1 ml-9">{project.summary}</p>

                <div className="flex flex-wrap items-center justify-between gap-3 mt-3 ml-9">
                  {/* Tags are plain mono text (same treatment as the Simple
                      page's skills line) so they read as metadata, not as
                      something clickable like the writeup links below. */}
                  <div className="font-mono text-[13px] text-slate-500 dark:text-slate-400">
                    {(project.tags || []).join(" · ")}
                  </div>
                  {project.status && (
                    <span className="inline-flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400 shrink-0">
                      <span
                        className="inline-block w-2.5 h-2.5 rounded-full"
                        style={{ backgroundColor: statusColor(project.status) }}
                      />
                      {project.status}
                    </span>
                  )}
                </div>

                {projectWriteups.length > 0 && (
                  <ul
                    className="mt-4 ml-9 pl-4 border-l-2 space-y-1.5"
                    style={{ borderColor: ACCENTS[i % ACCENTS.length] }}
                  >
                    {projectWriteups.map((writeup) => (
                      <li key={writeup.id}>
                        <a
                          href={writeup.url}
                          className="group inline-flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
                        >
                          <FileText className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
                          {writeup.title}
                          <ArrowRight className="w-3.5 h-3.5 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
              </motion.li>
            );
          })}
        </ul>

        {minor.length > 0 && (
          <div className="mt-14 pt-6 border-t border-slate-200 dark:border-slate-800">
            <h2 className="text-[13px] uppercase tracking-[0.08em] font-semibold text-slate-500 dark:text-slate-400 mb-3">
              Smaller experiments
            </h2>
            <ul className="space-y-2 text-sm">
              {minor.map((project) => (
                <li key={project.id} className="text-slate-500 dark:text-slate-400">
                  <a
                    href={project.link || project.github}
                    target="_blank"
                    rel="noreferrer"
                    className="font-medium text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
                  >
                    {project.title}
                  </a>
                  {" — "}
                  {project.summary}
                  {project.link && project.github && (
                    <>
                      {" "}
                      <a
                        href={project.github}
                        target="_blank"
                        rel="noreferrer"
                        className="underline hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
                      >
                        GitHub
                      </a>
                    </>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}
      </motion.div>
    </div>
  );
}
