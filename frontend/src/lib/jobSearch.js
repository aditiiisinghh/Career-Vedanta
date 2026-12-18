const locations = new Set(['delhi ncr', 'bangalore', 'hyderabad', 'pune', 'mumbai']);
const roles = new Set(['frontend developer', 'backend developer', 'fullstack developer']);

const contains = (value, query) =>
    typeof value === 'string' && value.toLowerCase().includes(query);

/** Match the same query on the browse and job-list pages. Salaries are in LPA. */
export function matchesJobQuery(job, search) {
    if (!job || typeof job !== 'object') return false;
    const query = typeof search === 'string' ? search.trim().toLowerCase() : '';
    if (!query) return true;

    if (['0-5 lpa', '5-10 lpa', '10+ lpa'].includes(query)) {
        const salary = job.salary;
        if (!Number.isFinite(salary) || salary < 0) return false;
        if (query === '0-5 lpa') return salary <= 5;
        if (query === '5-10 lpa') return salary > 5 && salary < 10;
        return salary >= 10;
    }
    if (locations.has(query)) return contains(job.location, query);
    if (roles.has(query)) return contains(job.title, query);

    const fields = [job.title, job.description, job.location, job.company?.name];
    return query.split(/\s+/).some(word => fields.some(field => contains(field, word)));
}
