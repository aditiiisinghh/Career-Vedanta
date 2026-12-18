import test from 'node:test';
import assert from 'node:assert/strict';
import { matchesJobQuery } from '../src/lib/jobSearch.js';

test('blank queries show every valid job', () => {
    assert.equal(matchesJobQuery({ title: 'Analyst' }, '   '), true);
    assert.equal(matchesJobQuery(null, ''), false);
});

test('salary bands include 10 in 10+ and exclude missing salaries', () => {
    for (const [salary, band] of [[0, '0-5 LPA'], [5, '0-5 LPA'], [5.5, '5-10 LPA'], [9, '5-10 LPA'], [10, '10+ LPA']]) {
        assert.equal(matchesJobQuery({ salary }, band), true);
    }
    assert.equal(matchesJobQuery({ salary: 10 }, '5-10 LPA'), false);
    assert.equal(matchesJobQuery({ salary: null }, '0-5 LPA'), false);
    assert.equal(matchesJobQuery({ salary: Infinity }, '10+ LPA'), false);
});

test('preset locations and roles use their respective fields', () => {
    const job = { title: 'Senior Backend Developer', location: 'Pune, India', description: 'Mumbai team' };
    assert.equal(matchesJobQuery(job, ' PUNE '), true);
    assert.equal(matchesJobQuery(job, 'Mumbai'), false);
    assert.equal(matchesJobQuery(job, 'Backend Developer'), true);
});

test('free text matches company and handles absent or non-string fields', () => {
    const job = { title: null, description: 42, company: { name: 'Acme Labs' } };
    assert.equal(matchesJobQuery(job, 'acme analytics'), true);
    assert.equal(matchesJobQuery(job, 'rust'), false);
    assert.equal(matchesJobQuery({ company: null }, 'acme'), false);
});
