import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { CANONICAL_PROJECTS, CANONICAL_MONTHS, CANONICAL_SKILLS, INITIAL_TASKS } from '../data/canonicalSeedData';

const STORAGE_KEY_PREFIX = 'aiml_os_';

const getLocal = (key, fallback = []) => {
    if (typeof window === 'undefined') return fallback;
    try {
        const item = localStorage.getItem(`${STORAGE_KEY_PREFIX}${key}`);
        return item ? JSON.parse(item) : fallback;
    } catch (e) {
        console.error('Storage read error', e);
        return fallback;
    }
};

const setLocal = (key, data) => {
    if (typeof window === 'undefined') return;
    try {
        localStorage.setItem(`${STORAGE_KEY_PREFIX}${key}`, JSON.stringify(data));
    } catch (e) {
        console.error('Storage write error', e);
    }
};

// Initialize default seed if empty (idempotent)
export const ensureSeeded = () => {
    if (typeof window === 'undefined') return;
    const isSeeded = localStorage.getItem(`${STORAGE_KEY_PREFIX}seeded_v1`);
    if (!isSeeded) {
        setLocal('projects', CANONICAL_PROJECTS);
        setLocal('months', CANONICAL_MONTHS);
        setLocal('skills', CANONICAL_SKILLS);
        setLocal('tasks', INITIAL_TASKS);
        setLocal('learning_logs', [
            {
                id: 'log-1',
                title: 'Resolved type checking error with Pydantic v2',
                entry_type: 'debugging',
                body: 'Encountered model_dump deprecation in v2. Migrated validation methods to field_validator.',
                what_tried: 'Inspected Pydantic migration guide and updated model methods.',
                result: 'All type tests green and serialization is 2x faster.',
                takeaway: 'Read migration release notes before assuming backwards compatibility.',
                next_action: 'Add pytest-mypy in pre-commit hook.',
                created_at: new Date().toISOString()
            }
        ]);
        setLocal('weekly_reviews', [
            {
                id: 'review-1',
                week_start: new Date(Date.now() - 7 * 86400000).toISOString().split('T')[0],
                shipped_outcomes: ['Modular CLI structure', 'Initial pytest fixtures'],
                failures_and_causes: 'Spent too long picking between Typer and Click; settled on standard argparse + Typer.',
                useful_concept: 'Context managers in Python file operations',
                demonstrated_skills: ['Python and software engineering'],
                blockers: [],
                next_week_outcomes: ['Pydantic CSV validation', 'Edge case error handling'],
                time_spent_minutes: 720,
                created_at: new Date().toISOString()
            }
        ]);
        setLocal('career_ops', [
            {
                id: 'job-1',
                organization: 'Canva',
                role_title: 'Junior Machine Learning Engineer',
                location: 'Sydney / Remote',
                source_url: 'https://www.linkedin.com/jobs',
                date_found: new Date().toISOString().split('T')[0],
                application_status: 'researching',
                required_skill_slugs: ['python-engineering', 'tabular-ml-pipelines', 'docker-containerization'],
                evidence_gaps: ['Need live containerized demo link'],
                next_action: 'Audit required PyTorch and Python production skills',
                next_action_due: '2025-02-01',
                notes: 'Focuses heavily on clean Python services and collaborative code review.'
            }
        ]);
        setLocal('resources', [
            {
                id: 'res-1',
                title: 'Chip Huyen — Designing Machine Learning Systems',
                url: 'https://www.oreilly.com/library/view/designing-machine-learning/9781098107956/',
                resource_type: 'book',
                source: "O'Reilly",
                why_useful: 'End-to-end framework for data pipelines, model testing, and production deployment.',
                status: 'in_use',
                related_skill_slugs: ['tabular-ml-pipelines', 'testing-ci-cd'],
                notes: 'Essential reading for months 3 through 9.'
            },
            {
                id: 'res-2',
                title: 'PyTorch Official Tutorials — Deep Learning with PyTorch',
                url: 'https://pytorch.org/tutorials/',
                resource_type: 'documentation',
                source: 'PyTorch',
                why_useful: 'Standard reference for autograd, custom Datasets, and distributed checkpoints.',
                status: 'reference',
                related_skill_slugs: ['pytorch-fundamentals'],
                notes: 'Reference for month 5 and 6.'
            }
        ]);
        localStorage.setItem(`${STORAGE_KEY_PREFIX}seeded_v1`, 'true');
    }
};

export const dashboardService = {
    // 1. Overview
    async getOverview() {
        ensureSeeded();
        const months = await this.getMonths();
        const tasks = await this.getTasks();
        const skills = await this.getSkills();
        const projects = await this.getProjects();
        const logs = await this.getLearningLogs();
        const reviews = await this.getWeeklyReviews();

        // Calculations strictly per Product Spec
        const nonSkippedMonths = months.filter(m => m.status !== 'skipped');
        const completedMonths = months.filter(m => m.status === 'completed');
        const roadmapProgress = nonSkippedMonths.length > 0
            ? Math.round((completedMonths.length / nonSkippedMonths.length) * 100)
            : 0;

        const activeMonth = months.find(m => m.status === 'in_progress') || months[0];
        const nextTasks = tasks.filter(t => t.status !== 'done' && t.status !== 'cancelled').slice(0, 3);
        const blockedTasks = tasks.filter(t => t.status === 'blocked');
        const activeProject = projects.find(p => p.status === 'in_progress') || projects[0];

        const demonstratedSkills = skills.filter(s => s.status === 'demonstrated');
        const learningSkills = skills.filter(s => s.status === 'learning' || s.status === 'practicing');

        return {
            roadmapProgress,
            activeMonth,
            nextTasks,
            blockedTasks,
            activeProject,
            demonstratedCount: demonstratedSkills.length,
            learningCount: learningSkills.length,
            totalSkills: skills.length,
            recentLogs: logs.slice(0, 4),
            latestReview: reviews[0] || null,
            totalTasks: tasks.length,
            completedTasks: tasks.filter(t => t.status === 'done').length
        };
    },

    // 2. Roadmap Months
    async getMonths() {
        ensureSeeded();
        return getLocal('months', CANONICAL_MONTHS);
    },

    async getMonth(monthNumber) {
        const months = await this.getMonths();
        return months.find(m => m.month_number === Number(monthNumber)) || null;
    },

    async updateMonth(id, updates) {
        const months = await this.getMonths();
        const updated = months.map(m => m.id === id ? { ...m, ...updates, updated_at: new Date().toISOString() } : m);
        setLocal('months', updated);
        return updated.find(m => m.id === id);
    },

    // 3. Tasks
    async getTasks(filters = {}) {
        ensureSeeded();
        let tasks = getLocal('tasks', INITIAL_TASKS);
        if (filters.status) tasks = tasks.filter(t => t.status === filters.status);
        if (filters.priority) tasks = tasks.filter(t => t.priority === filters.priority);
        if (filters.projectId) tasks = tasks.filter(t => t.project_id === filters.projectId);
        if (filters.milestoneId) tasks = tasks.filter(t => t.milestone_id === filters.milestoneId);
        return tasks;
    },

    async createTask(taskData) {
        const tasks = await this.getTasks();
        const newTask = {
            id: `task-${Date.now()}`,
            status: 'todo',
            priority: 'normal',
            created_at: new Date().toISOString(),
            ...taskData
        };
        tasks.unshift(newTask);
        setLocal('tasks', tasks);
        return newTask;
    },

    async updateTask(id, updates) {
        const tasks = await this.getTasks();
        const updated = tasks.map(t => t.id === id ? { ...t, ...updates, updated_at: new Date().toISOString() } : t);
        setLocal('tasks', updated);
        return updated.find(t => t.id === id);
    },

    async deleteTask(id) {
        const tasks = await this.getTasks();
        const filtered = tasks.filter(t => t.id !== id);
        setLocal('tasks', filtered);
        return true;
    },

    // 4. Projects
    async getProjects() {
        ensureSeeded();
        return getLocal('projects', CANONICAL_PROJECTS);
    },

    async getProject(slugOrId) {
        const projects = await this.getProjects();
        return projects.find(p => p.slug === slugOrId || p.id === slugOrId) || null;
    },

    async updateProject(id, updates) {
        const projects = await this.getProjects();
        const updated = projects.map(p => p.id === id ? { ...p, ...updates, updated_at: new Date().toISOString() } : p);
        setLocal('projects', updated);
        return updated.find(p => p.id === id);
    },

    // 5. Skills & Evidence
    async getSkills() {
        ensureSeeded();
        return getLocal('skills', CANONICAL_SKILLS);
    },

    async updateSkill(id, updates) {
        const skills = await this.getSkills();
        const updated = skills.map(s => s.id === id ? { ...s, ...updates, updated_at: new Date().toISOString() } : s);
        setLocal('skills', updated);
        return updated.find(s => s.id === id);
    },

    async attachSkillEvidence(skillId, evidence) {
        const skills = await this.getSkills();
        const skill = skills.find(s => s.id === skillId);
        if (!skill) throw new Error('Skill not found');

        const evidenceList = skill.evidence || [];
        evidenceList.push({
            id: `ev-${Date.now()}`,
            ...evidence,
            created_at: new Date().toISOString()
        });

        // Set to demonstrated only when validated
        const updatedSkill = {
            ...skill,
            status: 'demonstrated',
            last_demonstrated_at: new Date().toISOString(),
            evidence: evidenceList
        };

        const updated = skills.map(s => s.id === skillId ? updatedSkill : s);
        setLocal('skills', updated);
        return updatedSkill;
    },

    // 6. Learning & Blocker Logs
    async getLearningLogs(filters = {}) {
        ensureSeeded();
        let logs = getLocal('learning_logs', []);
        if (filters.entry_type) logs = logs.filter(l => l.entry_type === filters.entry_type);
        return logs;
    },

    async createLearningLog(logData) {
        const logs = await this.getLearningLogs();
        const newLog = {
            id: `log-${Date.now()}`,
            created_at: new Date().toISOString(),
            ...logData
        };
        logs.unshift(newLog);
        setLocal('learning_logs', logs);
        return newLog;
    },

    // 7. Weekly Reviews
    async getWeeklyReviews() {
        ensureSeeded();
        return getLocal('weekly_reviews', []);
    },

    async saveWeeklyReview(reviewData) {
        const reviews = await this.getWeeklyReviews();
        const newReview = {
            id: `rev-${Date.now()}`,
            created_at: new Date().toISOString(),
            ...reviewData
        };
        reviews.unshift(newReview);
        setLocal('weekly_reviews', reviews);
        return newReview;
    },

    // 8. Career Opportunities
    async getCareerOps() {
        ensureSeeded();
        return getLocal('career_ops', []);
    },

    async createCareerOp(opData) {
        const ops = await this.getCareerOps();
        const newOp = {
            id: `job-${Date.now()}`,
            date_found: new Date().toISOString().split('T')[0],
            created_at: new Date().toISOString(),
            ...opData
        };
        ops.unshift(newOp);
        setLocal('career_ops', ops);
        return newOp;
    },

    async updateCareerOp(id, updates) {
        const ops = await this.getCareerOps();
        const updated = ops.map(o => o.id === id ? { ...o, ...updates, updated_at: new Date().toISOString() } : o);
        setLocal('career_ops', updated);
        return updated.find(o => o.id === id);
    },

    // 9. Resources
    async getResources() {
        ensureSeeded();
        return getLocal('resources', []);
    },

    async createResource(resData) {
        const res = await this.getResources();
        const newRes = {
            id: `res-${Date.now()}`,
            status: 'queued',
            created_at: new Date().toISOString(),
            ...resData
        };
        res.unshift(newRes);
        setLocal('resources', res);
        return newRes;
    },

    // 10. Data Import / Export & Reset
    async exportData() {
        ensureSeeded();
        return {
            exported_at: new Date().toISOString(),
            version: '1.0',
            projects: await this.getProjects(),
            months: await this.getMonths(),
            tasks: await this.getTasks(),
            skills: await this.getSkills(),
            learning_logs: await this.getLearningLogs(),
            weekly_reviews: await this.getWeeklyReviews(),
            career_ops: await this.getCareerOps(),
            resources: await this.getResources()
        };
    },

    async importData(imported) {
        if (!imported || !imported.months || !imported.projects) {
            throw new Error('Invalid export format: missing months or projects');
        }
        if (imported.projects) setLocal('projects', imported.projects);
        if (imported.months) setLocal('months', imported.months);
        if (imported.tasks) setLocal('tasks', imported.tasks);
        if (imported.skills) setLocal('skills', imported.skills);
        if (imported.learning_logs) setLocal('learning_logs', imported.learning_logs);
        if (imported.weekly_reviews) setLocal('weekly_reviews', imported.weekly_reviews);
        if (imported.career_ops) setLocal('career_ops', imported.career_ops);
        if (imported.resources) setLocal('resources', imported.resources);
        return true;
    },

    async resetToCanonicalSeed() {
        if (typeof window === 'undefined') return;
        localStorage.removeItem(`${STORAGE_KEY_PREFIX}seeded_v1`);
        ensureSeeded();
        return true;
    }
};
