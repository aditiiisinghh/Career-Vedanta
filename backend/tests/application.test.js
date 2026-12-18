import test from 'node:test';
import assert from 'node:assert/strict';
import { Application } from '../models/application.model.js';
import { Job } from '../models/job.model.js';
import { applyJob, getAppliedJobs, getApplicants, updateStatus } from '../controllers/application.controller.js';

function response() {
    return {
        code: 200,
        status(code) { this.code = code; return this; },
        json(body) { this.body = body; return this; },
    };
}

test('applicant lookup returns the documented success field', async t => {
    const job = { _id: 'job', applications: [] };
    t.mock.method(Job, 'findById', () => ({ populate: async () => job }));
    const res = response();
    await getApplicants({ params: { id: 'job' } }, res);
    assert.equal(res.code, 200);
    assert.deepEqual(res.body, { job, success: true });
});

test('application handlers respond when database queries fail', async t => {
    const fail = async () => { throw new Error('database unavailable'); };
    t.mock.method(Application, 'findOne', fail);
    t.mock.method(Application, 'find', () => ({ sort: () => ({ populate: fail }) }));
    t.mock.method(Job, 'findById', () => ({ populate: fail }));
    for (const handler of [applyJob, getAppliedJobs, getApplicants, updateStatus]) {
        const res = response();
        await handler({ id: 'user', params: { id: 'job' }, body: { status: 'accepted' } }, res);
        assert.equal(res.code, 500);
        assert.equal(res.body.success, false);
    }
});

test('status updates reject invalid values and normalize valid ones', async t => {
    let saved = false;
    const application = { save: async () => { saved = true; } };
    const find = t.mock.method(Application, 'findOne', async () => application);
    for (const status of [undefined, null, 42, 'unknown']) {
        const res = response();
        await updateStatus({ params: { id: 'app' }, body: { status } }, res);
        assert.equal(res.code, 400);
    }
    assert.equal(find.mock.callCount(), 0);
    const res = response();
    await updateStatus({ params: { id: 'app' }, body: { status: 'ACCEPTED' } }, res);
    assert.equal(res.code, 200);
    assert.equal(application.status, 'accepted');
    assert.equal(saved, true);
});
