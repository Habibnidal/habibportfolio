'use client'

import { useState, useRef, useCallback } from 'react'
import Image from 'next/image'
import {
  AlertCircle,
  ArrowUpRight,
  CheckCircle2,
  ChevronDown,
  Code2,
  Database,
  Loader2,
  Mail,
  Menu,
  Network,
  Sparkles,
  Workflow,
  X,
} from 'lucide-react'
import { PortfolioChatbot } from '@/components/PortfolioChatbot'
import { ServiceSelect } from '@/components/ServiceSelect'
import {
  type ChatbotNavigationAction,
  type NavTarget,
  type ProjectHighlight,
} from '@/lib/chatbot-navigation'
import {
  PROJECT_NAVS,
  PROJECTS,
  SERVICES,
  SKILL_NAVS,
  SKILLS_DATA,
  type ProjectCategoryId,
  type SkillCategoryId,
} from '@/lib/portfolio-data'

const SERVICE_ICONS = {
  Code2,
  Sparkles,
  Workflow,
  Network,
  Database,
} as const

const services = SERVICES.map((service) => ({
  ...service,
  icon: SERVICE_ICONS[service.iconName],
}))
const projectNavs = PROJECT_NAVS
const projects = PROJECTS
const skillNavs = SKILL_NAVS
const skillsData = SKILLS_DATA
const INQUIRY_SERVICE_OPTIONS = [
  'AI Application',
  'Automation',
  'Full-Stack Application',
  'Business Application',
  'Zoho Development',
] as const

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [activeService, setActiveService] = useState(0)
  const [motionOn, setMotionOn] = useState(true)
  const [projectCategory, setProjectCategory] = useState<ProjectCategoryId>('all')
  const [projectHighlight, setProjectHighlight] = useState<ProjectHighlight | null>(null)
  const [skillCategory, setSkillCategory] = useState<SkillCategoryId>('all')

  // Contact form state
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    service: '',
    description: '',
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle')
  const [statusMessage, setStatusMessage] = useState('')

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.name.trim() || !formData.email.trim() || !formData.service) {
      setSubmitStatus('error')
      setStatusMessage('Please fill in your name, email, and what you need.')
      return
    }

    setIsSubmitting(true)
    setSubmitStatus('idle')

    const scriptUrl =
      process.env.NEXT_PUBLIC_GOOGLE_SCRIPT_URL?.trim() ||
      'https://script.google.com/macros/s/AKfycbzAjslOUdRu-PdTkcGEEk8l_3l1yH4FIxRcb7-Igza7gCmV-sWIpOT36kHxz75dNbNgVQ/exec'

    try {
      // Maps directly to Google Sheet headers:
      // NAME, EMAIL, WHAT DO YOU NEED ?, BRIEF DESCRIPTION
      const payload = new URLSearchParams()
      payload.append('NAME', formData.name.trim())
      payload.append('EMAIL', formData.email.trim())
      payload.append('WHAT DO YOU NEED ?', formData.service)
      payload.append('BRIEF DESCRIPTION', formData.description.trim())

      // Also include lowercase aliases for safety
      payload.append('name', formData.name.trim())
      payload.append('email', formData.email.trim())
      payload.append('service', formData.service)
      payload.append('description', formData.description.trim())

      if (scriptUrl) {
        await fetch(scriptUrl, {
          method: 'POST',
          mode: 'no-cors',
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          body: payload.toString(),
        })
      } else {
        // Fallback delay if web app URL is not yet added to .env.local
        await new Promise((r) => setTimeout(r, 800))
      }

      setSubmitStatus('success')
      setStatusMessage("Thank you! Your message has been sent. I'll get back to you shortly.")
      setFormData({ name: '', email: '', service: '', description: '' })
    } catch (err) {
      console.error('Contact submission error:', err)
      setSubmitStatus('error')
      setStatusMessage('Could not send message. Please reach out directly via WhatsApp or Email.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const projectSliderRef = useRef<HTMLDivElement>(null)

  const handleSelectProjectCategory = (id: ProjectCategoryId) => {
    setProjectCategory(id)
    setProjectHighlight(null)
    if (projectSliderRef.current) {
      projectSliderRef.current.scrollTo({ left: 0, behavior: 'smooth' })
    }
  }

  const handleChatbotNavigate = useCallback(
    (nav: ChatbotNavigationAction) => {
      setMenuOpen(false)

      if (nav.target === 'projects') {
        const nextCategory = nav.projectCategory ?? 'all'
        const nextHighlight = nav.highlight ?? null
        setProjectCategory(nextCategory)
        setProjectHighlight(nextHighlight)

        setTimeout(() => {
          if (!projectSliderRef.current) return
          if (nextHighlight === 'ai') {
            const highlightedCard = projectSliderRef.current.querySelector(
              '[data-ai-project="true"]',
            ) as HTMLElement | null
            if (highlightedCard) {
              projectSliderRef.current.scrollTo({
                left: Math.max(0, highlightedCard.offsetLeft - 8),
                behavior: motionOn ? 'smooth' : 'auto',
              })
              return
            }
          }
          projectSliderRef.current.scrollTo({
            left: 0,
            behavior: motionOn ? 'smooth' : 'auto',
          })
        }, 450)
      }

      if (nav.target === 'skills' && nav.skillCategory) {
        setSkillCategory(nav.skillCategory)
      }

      if (nav.target === 'services' && typeof nav.serviceIndex === 'number') {
        setActiveService(nav.serviceIndex)
      }

      const sectionIdMap: Record<NavTarget, string> = {
        home: 'top',
        about: 'about',
        services: 'services',
        projects: 'projects',
        experience: 'experience',
        skills: 'skills',
        contact: 'contact',
      }

      const targetElement = document.getElementById(sectionIdMap[nav.target])
      if (typeof window !== 'undefined') {
        window.history.replaceState(null, '', nav.route)
        if (targetElement) {
          requestAnimationFrame(() => {
            const targetTop =
              targetElement.getBoundingClientRect().top + window.scrollY
            window.scrollTo({
              top: targetTop,
              behavior: motionOn ? 'smooth' : 'auto',
            })
          })
        }
      }
    },
    [motionOn],
  )

  const filteredProjects = projectCategory === 'all'
    ? projects
    : projects.filter((p) => p.type === projectCategory)

  const filteredSkills = skillCategory === 'all'
    ? skillsData
    : skillsData.filter((s) => s.category === skillCategory)

  return (
    <main className={motionOn ? 'site-shell' : 'site-shell reduced-motion'}>
      <div className="grain" aria-hidden="true" />
      <header className="nav-wrap">
        <a href="#top" className="brand" aria-label="Habib Nidal home">
          <div className="brand-logo-wrap">
            <Image
              src="/logo.png"
              alt="Habib Nidal logo"
              width={52}
              height={52}
              className="brand-logo-img"
              priority
            />
          </div>
          <strong>Habib Nidal</strong>
        </a>
        <nav className={menuOpen ? 'nav-links is-open' : 'nav-links'} aria-label="Main navigation">
          {['About', 'Services', 'Projects', 'Experience', 'Skills'].map((item) => <a key={item} href={`#${item.toLowerCase()}`} onClick={() => setMenuOpen(false)}>{item}</a>)}
          <a href="#contact" onClick={() => setMenuOpen(false)}>Contact</a>
          <a className="nav-cta" href="#contact" onClick={() => setMenuOpen(false)}>Start a Project <ArrowUpRight size={15} /></a>
        </nav>
        <button className="menu-button" aria-label={menuOpen ? 'Close menu' : 'Open menu'} onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X /> : <Menu />}</button>
      </header>

      <section className="hero" id="top">
        <div className="hero-copy reveal">
          <div className="eyebrow"><span className="status-dot" />Available for Projects &amp; Opportunities</div>
          <p className="kicker">Software Developer <i>/</i> AI &amp; Automation</p>
          <h1>I build software solutions that turn <em>business ideas</em> and problems into practical digital products.</h1>
          <p className="hero-description">Building software, AI solutions &amp; business automation for teams ready to work smarter.</p>
          <div className="hero-actions"><a href="#contact" className="button button-gold">Start a Project <ArrowUpRight size={17} /></a><a href="#projects" className="button button-ghost">View My Work <span>↘</span></a></div>
          <div className="hero-foot"><span>Based in Kerala, India</span><span className="line" /><span>Working globally</span></div>
        </div>
        <div className="hero-visual reveal delay-2" aria-label="Habib Nidal portrait workspace">
          <div className="orbit orbit-one" /><div className="orbit orbit-two" />
          <div className="portrait-card">
            <div className="portrait-glow" />
            <Image
              src="/profile1.png"
              alt="Habib Nidal working on software"
              fill
              priority
              className="portrait-image"
              sizes="(max-width: 800px) 76vw, 380px"
            />
            <div className="portrait-overlay" />
            <div className="portrait-label">HN <span>01 / 06</span></div>
          </div>
          {/* Floating Pill Badges around Profile Photo */}
          <div className="code-float hero-pill pill-systems">
            <span className="code-dot" />
            <span>systems</span>
            <b>that work.</b>
          </div>

          <a href="#services" className="hero-pill pill-ai" onClick={() => setActiveService(1)} title="Explore AI-Integrated Applications">
            <Sparkles size={12} className="pill-icon" />
            <span>AI-Integrated Applications</span>
          </a>

          <a href="#services" className="hero-pill pill-automation" onClick={() => setActiveService(2)} title="Explore Automations">
            <Workflow size={12} className="pill-icon" />
            <span>Automations</span>
          </a>

          <a href="#services" className="hero-pill pill-fullstack" onClick={() => setActiveService(0)} title="Explore Full-Stack Applications">
            <Code2 size={12} className="pill-icon" />
            <span>Full-Stack Applications</span>
          </a>

          <a href="#services" className="hero-pill pill-business" onClick={() => setActiveService(3)} title="Explore Business Applications">
            <Network size={12} className="pill-icon" />
            <span>Business Applications</span>
          </a>

          <a href="#services" className="hero-pill pill-zoho" onClick={() => setActiveService(4)} title="Explore Zoho Development">
            <Database size={12} className="pill-icon" />
            <span>Zoho Development</span>
          </a>

          <div className="visual-caption"><span>01</span><span>Practical by design</span></div>
        </div>
      </section>

      <section className="tech-strip" aria-label="Technology stack">{['Python', 'FastAPI', 'Django', 'JavaScript', 'PostgreSQL', 'n8n', 'Zoho', 'AI'].map((tech) => <span key={tech}>{tech}<i>↗</i></span>)}</section>

      <section className="section about" id="about"><div className="section-intro reveal"><p className="section-label">02 / About</p><h2>Good software starts with <em>understanding.</em></h2></div><div className="about-grid"><div className="about-statement reveal"><p>I work at the intersection of software, AI, and business operations. My job is to make complex things feel simple for the people using them and the businesses depending on them.</p><a href="#experience" className="text-link">More about my journey <ArrowUpRight size={16} /></a></div><div className="principles reveal delay-1"><div><span>01</span><h3>Listen first</h3><p>Every strong solution begins with the right questions.</p></div><div><span>02</span><h3>Build with intent</h3><p>Technology should solve a real problem, not add another layer.</p></div><div><span>03</span><h3>Leave it better</h3><p>Clean systems, clear handoffs, and room to grow.</p></div></div></div></section>

      <section className="dark-section services" id="services"><div className="section-intro light reveal"><p className="section-label">03 / Services</p><h2>From business problems<br />to <em>working solutions.</em></h2></div><div className="service-layout"><div className="service-list">{services.map((service, index) => { const Icon = service.icon; return <button key={service.number} className={activeService === index ? 'service-row active' : 'service-row'} onClick={() => setActiveService(index)}><span>{service.number}</span><span className="service-title">{service.title.split('\n').map((line) => <span key={line}>{line}</span>)}</span><Icon /><ChevronDown className="service-chevron" /></button> })}</div><div className="service-detail"><span className="detail-mark">0{activeService + 1}</span><h3>{services[activeService].title.split('\n').map((line) => <span key={line}>{line} </span>)}</h3><p>{services[activeService].text}</p><div className="tag-list">{services[activeService].tags.map((tag) => <span key={tag}>{tag}</span>)}</div><a href="#contact" className="text-link light-link">Discuss this service <ArrowUpRight size={16} /></a></div></div></section>

      <section className="section projects" id="projects">
        <div className="section-intro split reveal">
          <div>
            <p className="section-label">04 / Selected work</p>
            <h2>Built for the <em>real world.</em></h2>
          </div>
          <a href="#contact" className="text-link">Start a Project <ArrowUpRight size={16} /></a>
        </div>

        {/* Project Navigation Tabs */}
        <div className="project-nav-bar reveal delay-1">
          <div className="project-nav-wrap" role="tablist" aria-label="Project categories">
            {projectNavs.map((nav) => {
              const count = nav.id === 'all'
                ? projects.length
                : projects.filter((p) => p.type === nav.id).length
              const isActive = projectCategory === nav.id
              return (
                <button
                  key={nav.id}
                  role="tab"
                  aria-selected={isActive}
                  className={isActive ? 'project-nav-btn active' : 'project-nav-btn'}
                  onClick={() => handleSelectProjectCategory(nav.id)}
                >
                  {isActive && <span className="nav-pill-dot" />}
                  <span>{nav.label}</span>
                  <span className="project-count">{count}</span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Fully Horizontal Project Slider */}
        <div className="project-slider-wrapper reveal delay-2">
          <div
            className="project-slider"
            ref={projectSliderRef}
            tabIndex={0}
            role="region"
            aria-label="Horizontal projects list"
          >
            {filteredProjects.map((project, index) => {
              const isHighlighted = projectHighlight === 'ai' && Boolean(project.isAI)
              return (
                <article
                  className={`project-card ${project.accent}${isHighlighted ? ' is-highlighted' : ''}`}
                  key={project.title}
                  data-ai-project={project.isAI ? 'true' : undefined}
                >
                  <div className="project-card-header">
                    <span className="project-badge">
                      {isHighlighted ? `${project.category} · AI` : project.category}
                    </span>
                    <span className="project-number">0{index + 1}</span>
                  </div>
                  <div className="project-info">
                    <h3>{project.title}</h3>
                    <p className="project-desc">{project.description}</p>
                    <div className="project-tags">
                      {project.tags.map((tag) => <b key={tag}>{tag}</b>)}
                    </div>
                    <div className="project-footer">
                      <a
                        href={project.link}
                        target={project.isExternal ? '_blank' : undefined}
                        rel={project.isExternal ? 'noreferrer' : undefined}
                        aria-label={`View ${project.title}`}
                      >
                        <span>{project.linkText}</span>
                        <ArrowUpRight size={15} />
                      </a>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        </div>

        {/* Horizontal Scroll Hint */}
        <div className="slider-hint">
          <span className="slider-hint-text">
            Showing {filteredProjects.length} {filteredProjects.length === 1 ? 'project' : 'projects'}
            {projectHighlight === 'ai' && (
              <button
                type="button"
                className="highlight-reset-btn"
                onClick={() => setProjectHighlight(null)}
              >
                AI Highlighted · Clear
              </button>
            )}
          </span>
          <span className="slider-hint-drag">← Swipe or scroll horizontally to explore →</span>
        </div>
      </section>

      <section className="dark-section experience" id="experience"><div className="experience-head reveal"><p className="section-label">05 / Experience</p><h2>A career in <em>building.</em></h2><p>Working across product development, automation, and AI to help businesses move forward.</p></div><div className="timeline"><div className="timeline-line" /><div className="timeline-item reveal"><span className="timeline-year">2026 - Now</span><div><span className="role">System Engineer</span><h3>HyprFlow Business Solutions</h3><p>Building business applications, intelligent automations, and connected systems that turn operational friction into momentum.</p><small>Kannur, Kerala</small></div></div><div className="timeline-item reveal delay-1"><span className="timeline-year">2025 - 2026</span><div><span className="role">Full Stack Developer</span><h3>Uptrail Ltd</h3><p>Developing full-stack products and automation workflows with a focus on practical user experiences and reliable delivery.</p><small>London, UK</small></div></div></div></section>

      <section className="section skills" id="skills">
        <div className="section-intro reveal">
          <p className="section-label">06 / Toolkit</p>
          <h2>The tools behind<br /><em>the work.</em></h2>
        </div>

        {/* Toolkit Navigation Tabs */}
        <div className="project-nav-wrap reveal delay-1" role="tablist" aria-label="Tool categories">
          {skillNavs.map((nav) => {
            const count = nav.id === 'all'
              ? skillsData.length
              : skillsData.filter((s) => s.category === nav.id).length
            const isActive = skillCategory === nav.id
            return (
              <button
                key={nav.id}
                role="tab"
                aria-selected={isActive}
                className={isActive ? 'project-nav-btn active' : 'project-nav-btn'}
                onClick={() => setSkillCategory(nav.id)}
              >
                {isActive && <span className="nav-pill-dot" />}
                <span>{nav.label}</span>
                <span className="project-count">{count}</span>
              </button>
            )
          })}
        </div>

        <div className="skills-layout">
          <p className="skills-note reveal">A considered toolkit shaped by the problems I solve from first API call to final deployment.</p>
          <div className="skill-cloud reveal delay-1">
            {filteredSkills.map((skill) => (
              <span key={skill.name} className="skill-chip">
                <strong>{skill.name}</strong>
                <small>{skill.role}</small>
                <i>↗</i>
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className="contact-section" id="contact"><div className="contact-copy reveal"><p className="section-label">07 / Contact</p><h2>Have an idea?<br /><em>Let&apos;s build it.</em></h2><p>Tell me what you&apos;re trying to build, automate, or improve. I&apos;ll help turn the idea into a practical digital solution.</p><div className="contact-links"><a href="mailto:habibnidal2003@gmail.com"><Mail size={16} />habibnidal2003@gmail.com</a><a href="https://www.linkedin.com/in/habibnidal" target="_blank" rel="noreferrer"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" /><rect width="4" height="12" x="2" y="9" /><circle cx="4" cy="4" r="2" /></svg>LinkedIn</a><a href="https://github.com/habibnidal" target="_blank" rel="noreferrer"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" /><path d="M9 18c-4.51 2-5-2-7-2" /></svg>GitHub</a><a href="https://wa.me/917306020083" target="_blank" rel="noreferrer"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 21l1.65-3.8a9 9 0 1 1 3.4 2.9L3 21" /><path d="M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1a5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1" /></svg>WhatsApp</a></div></div><form className="contact-form reveal delay-1" onSubmit={handleContactSubmit}><label>Name<input required placeholder="Your name" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} disabled={isSubmitting} /></label><label>Email<input required type="email" placeholder="you@company.com" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} disabled={isSubmitting} /></label><div className="contact-field"><span id="contact-service-label" className="contact-field-label">What do you need?</span><ServiceSelect ariaLabelledBy="contact-service-label" value={formData.service} onChange={(service) => setFormData({ ...formData, service })} options={INQUIRY_SERVICE_OPTIONS} disabled={isSubmitting} /></div><label>Brief description<textarea rows={4} placeholder="Tell me a little about the problem..." value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} disabled={isSubmitting} /></label>{submitStatus === 'success' && (<div className="form-status-msg success"><CheckCircle2 size={18} className="status-icon" /><span>{statusMessage}</span></div>)}{submitStatus === 'error' && (<div className="form-status-msg error"><AlertCircle size={18} className="status-icon" /><span>{statusMessage}</span></div>)}<button className="button button-gold" type="submit" disabled={isSubmitting} style={{ opacity: isSubmitting ? 0.75 : 1, cursor: isSubmitting ? 'not-allowed' : 'pointer' }}>{isSubmitting ? (<>Sending... <Loader2 size={16} className="animate-spin" /></>) : (<>Submit Inquiry <ArrowUpRight size={17} /></>)}</button></form></section>

      <footer>
        <div className="footer-brand">
          <div className="brand-logo-wrap">
            <Image
              src="/logo.png"
              alt="Habib Nidal logo"
              width={52}
              height={52}
              className="brand-logo-img"
            />
          </div>
          <div><strong>Habib Nidal</strong><small>Software Developer / AI &amp; Automation</small></div>
        </div>
        <div className="footer-meta"><span>© 2026 Habib Nidal</span><span>Built with clarity &amp; intent</span><button onClick={() => setMotionOn(!motionOn)}>Motion: {motionOn ? 'On' : 'Reduced'}</button></div>
      </footer>
      <PortfolioChatbot onNavigate={handleChatbotNavigate} />
    </main>
  )
}
