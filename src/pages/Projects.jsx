import { useEffect, useMemo, useState } from "react";
import { getProjects, getSkills, personalProjects, personalSkills } from "../services/api.js";
import ProjectCard from "../components/ProjectCard.jsx";
import "./Projects.css";

export default function Projects() {
  const [projects, setProjects] = useState(personalProjects);
  const [skills, setSkills] = useState(personalSkills);
  const [activeStack, setActiveStack] = useState("all");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    Promise.allSettled([getProjects(), getSkills()])
      .then(([projectResult, skillResult]) => {
        if (projectResult.status === "fulfilled" && projectResult.value.length) setProjects(projectResult.value);
        else if (!projects.length) setError("Couldn't load projects right now. Try again in a moment.");
        if (skillResult.status === "fulfilled") setSkills(skillResult.value);
      })
      .finally(() => setLoading(false));
  }, []);

  // Only show filter chips for skills that are actually tagged on at least
  // one project, so the filter bar never has dead options.
  const availableStacks = useMemo(() => {
    const names = new Set();
    projects.forEach((p) => (p.stack_tags || []).forEach((t) => names.add(t.name)));
    return skills.filter((s) => names.has(s.name));
  }, [projects, skills]);

  const filteredProjects = useMemo(() => {
    if (activeStack === "all") return projects;
    return projects.filter((p) =>
      (p.stack_tags || []).some((t) => t.name === activeStack)
    );
  }, [projects, activeStack]);

  return (
    <section className="container projects-page">
      <header className="projects-header">
        <h1>Projects</h1>
        <p>
          Selected web and mobile projects I have built and continue to improve, using React, React Native (Expo), FastAPI, PostgreSQL, and CSS.
        </p>
      </header>

      {availableStacks.length > 0 && (
        <div className="stack-filter" role="tablist" aria-label="Filter projects by stack">
          <button
            type="button"
            role="tab"
            aria-selected={activeStack === "all"}
            className={activeStack === "all" ? "chip chip-active" : "chip"}
            onClick={() => setActiveStack("all")}
          >
            All
          </button>
          {availableStacks.map((skill) => (
            <button
              key={skill.id}
              type="button"
              role="tab"
              aria-selected={activeStack === skill.name}
              className={activeStack === skill.name ? "chip chip-active" : "chip"}
              onClick={() => setActiveStack(skill.name)}
            >
              {skill.name}
            </button>
          ))}
        </div>
      )}

      {loading ? (
        <p className="section-note" aria-live="polite">
          Loading projects…
        </p>
      ) : error ? (
        <div className="empty-state">
          <p>{error}</p>
        </div>
      ) : filteredProjects.length === 0 ? (
        <div className="empty-state">
          <p>
            {projects.length === 0
              ? "The project archive is taking shape. New work will appear here soon."
              : "Nothing in the archive uses that tool yet. Try another filter or view all projects."}
          </p>
        </div>
      ) : (
        <div className="project-grid">
          {filteredProjects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      )}
    </section>
  );
}
