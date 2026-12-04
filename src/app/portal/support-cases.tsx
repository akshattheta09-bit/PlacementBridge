import Link from 'next/link';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { currentUser } from '@/lib/auth';
import { db } from '@/lib/db';

const scenarios = {
  eligibility: 'Clarify a fictional eligibility decision',
  notice: 'Report conflicting sample placement notices',
  deadline: 'Ask about a fictional application deadline',
} as const;

type Actor = NonNullable<Awaited<ReturnType<typeof currentUser>>>;

export function sampleCasesEnabled(actor: Actor) {
  return (
    process.env.NODE_ENV !== 'production' &&
    process.env.APP_MODE === 'development' &&
    actor.institutionId === 'demo-institution'
  );
}

async function submitCase(form: FormData) {
  'use server';
  const actor = await currentUser();
  if (!actor || !sampleCasesEnabled(actor) || !actor.roles.includes('STUDENT'))
    throw new Error('Access denied');

  const scenario = form.get('scenario');
  if (typeof scenario !== 'string' || !Object.hasOwn(scenarios, scenario))
    redirect('/portal?view=cases&error=case');

  await db.supportCase.create({
    data: { institutionId: actor.institutionId, studentId: actor.id, scenario },
  });
  revalidatePath('/portal');
  redirect('/portal?view=cases&result=case-submitted');
}

async function reviewCase(form: FormData) {
  'use server';
  const actor = await currentUser();
  if (!actor || !sampleCasesEnabled(actor) || !actor.roles.includes('REVIEWER'))
    throw new Error('Access denied');

  const id = form.get('id');
  const action = form.get('action');
  if (typeof id !== 'string' || (action !== 'claim' && action !== 'resolve'))
    redirect('/portal?view=cases&error=case');

  const result = await db.supportCase.updateMany({
    where: {
      id,
      institutionId: actor.institutionId,
      studentId: { not: actor.id },
      reviewerId: action === 'claim' ? null : actor.id,
      resolvedAt: null,
    },
    data:
      action === 'claim'
        ? { reviewerId: actor.id }
        : { resolvedAt: new Date() },
  });
  revalidatePath('/portal');
  redirect(
    result.count ? '/portal?view=cases' : '/portal?view=cases&error=case',
  );
}

export async function SupportCases({
  actor,
  review,
}: {
  actor: Actor;
  review: boolean;
}) {
  if (!sampleCasesEnabled(actor))
    return (
      <p className="panel">
        Case handling is available only in the local sample workspace.
      </p>
    );

  const cases = await db.supportCase.findMany({
    where: {
      institutionId: actor.institutionId,
      ...(review
        ? {
            studentId: { not: actor.id },
            OR: [{ reviewerId: null }, { reviewerId: actor.id }],
          }
        : { studentId: actor.id }),
    },
    orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
    take: 50,
  });

  return (
    <div className="activity-grid">
      {!review && (
        <section className="panel desk-section">
          <h2>Submit a sample case</h2>
          <p>Choose a fictional scenario to try the review workflow.</p>
          <form action={submitCase} className="form">
            <label htmlFor="case-scenario">Scenario</label>
            <select id="case-scenario" name="scenario" required defaultValue="">
              <option value="" disabled>
                Select a scenario
              </option>
              {Object.entries(scenarios).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
            <button className="button" type="submit">
              Submit case
            </button>
          </form>
        </section>
      )}
      <section className="panel desk-section">
        <h2>{review ? 'Case queue' : 'My cases'}</h2>
        {!cases.length && (
          <p>
            {review
              ? 'No cases are available for review.'
              : 'You have no cases yet.'}
          </p>
        )}
        {cases.map((item) => (
          <div className="request-entry" key={item.id}>
            <strong>
              {scenarios[item.scenario as keyof typeof scenarios]}
            </strong>
            <p className="request-status">
              {item.resolvedAt
                ? 'Resolved'
                : item.reviewerId
                  ? 'In review'
                  : 'Awaiting review'}
            </p>
            {review && !item.resolvedAt && (
              <form action={reviewCase}>
                <input type="hidden" name="id" value={item.id} />
                <button
                  className="button outline"
                  name="action"
                  value={item.reviewerId ? 'resolve' : 'claim'}
                >
                  {item.reviewerId ? 'Resolve case' : 'Claim case'}
                </button>
              </form>
            )}
          </div>
        ))}
      </section>
    </div>
  );
}

export function CaseShortcut({ review }: { review: boolean }) {
  return (
    <section className="panel desk-section case-status">
      <h2>{review ? 'Case review' : 'Student support'}</h2>
      <p>
        {review
          ? 'Claim and resolve sample cases submitted by students.'
          : 'Submit a sample support case and track its status.'}
      </p>
      <Link className="text-link" href="/portal?view=cases">
        {review ? 'Open case queue' : 'Open my cases'} →
      </Link>
    </section>
  );
}
