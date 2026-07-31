import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../components/Icon.jsx';
import GuidanceFigure from '../components/GuidanceFigures.jsx';
import { useToast } from '../components/Toasts.jsx';
import usePersistentState from '../lib/usePersistentState.js';
import { KEYS } from '../lib/storage.js';
import { downloadPdf, stamped } from '../lib/exporters.js';
import { GUIDANCE_TOPICS } from '../data/index.js';

const BLANK_FEEDBACK = { helpful: '', comment: '', email: '' };

/* The public-facing counterpart to the policy screen: when an amendment is
   adopted, this is the page an applicant would actually read. Written plainly,
   structured for screen readers, and printable as a single sheet. */
export default function Guidance() {
  const [state, setState] = usePersistentState(KEYS.guidance, {
    topicId: GUIDANCE_TOPICS[0].id,
    feedback: {},          /* { [topicId]: { helpful, comment, email } }       */
    submitted: {}          /* { [topicId]: isoTimestamp }                      */
  });
  const [errors, setErrors] = useState({});
  const toast = useToast();

  const topic = useMemo(
    () => GUIDANCE_TOPICS.find(t => t.id === state.topicId) ?? GUIDANCE_TOPICS[0],
    [state.topicId]
  );

  const feedback = state.feedback[topic.id] ?? BLANK_FEEDBACK;
  const submittedAt = state.submitted[topic.id];

  function setFeedback(patch) {
    setState(s => ({
      ...s,
      feedback: { ...s.feedback, [topic.id]: { ...feedback, ...patch } }
    }));
  }

  function selectTopic(id) {
    setState(s => ({ ...s, topicId: id }));
    setErrors({});
  }

  function handleFeedback(e) {
    e.preventDefault();
    const found = {};
    if (!feedback.helpful) {
      found.helpful = 'Choose whether this page answered your question.';
    }
    if (feedback.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(feedback.email.trim())) {
      found.email = 'Enter a valid email address, or leave the field blank.';
    }
    setErrors(found);
    if (Object.keys(found).length) return;

    setState(s => ({ ...s, submitted: { ...s.submitted, [topic.id]: new Date().toISOString() } }));
    toast('Feedback saved to this browser', 'save');
  }

  function clearFeedback() {
    setState(s => {
      const nextFeedback = { ...s.feedback };
      const nextSubmitted = { ...s.submitted };
      delete nextFeedback[topic.id];
      delete nextSubmitted[topic.id];
      return { ...s, feedback: nextFeedback, submitted: nextSubmitted };
    });
    setErrors({});
  }

  function handlePdf() {
    downloadPdf(stamped(`guidance-${topic.id}`, 'pdf'), {
      title: topic.title,
      subtitle: `${topic.subtitle} · Montgomery County Department of Permitting Services`,
      meta: [
        ['Code section', topic.section],
        ['Who this is for', topic.audience],
        ['Last updated', topic.updated],
        ['Reading level', topic.readingLevel]
      ],
      blocks: [
        { heading: 'In short' },
        { paragraph: topic.summary },
        ...topic.sections.flatMap(section => [
          { heading: section.heading },
          ...(section.paragraphs || []).map(p => ({ paragraph: p })),
          ...(section.list ? [{ bullets: section.list }] : [])
        ]),
        { heading: 'What to do, step by step' },
        { bullets: topic.steps.map((s, i) => `${i + 1}. ${s.title} — ${s.body}`) },
        { heading: 'Common questions' },
        ...topic.faqs.flatMap(faq => [
          { paragraph: `Q: ${faq.q}` },
          { paragraph: `A: ${faq.a}` }
        ]),
        { rule: true },
        { heading: 'Questions?' },
        { paragraph: topic.contact },
        {
          paragraph:
            'This document is a sample produced by the Energy Code Data Intake and ' +
            'Reporting Tool demonstration build. It is not official County guidance.'
        }
      ],
      footer: 'Sample guidance - demonstration build'
    });
    toast('Guidance sheet downloaded as PDF', 'download');
  }

  return (
    <div className="view">
      <div className="view-head no-print">
        <p className="eyebrow">Public guidance</p>
        <h1>Sample guidance document</h1>
        <p className="lede">
          When the department adopts one of the clarifications on the{' '}
          <Link to="/policy">policy insights</Link> screen, this is what the public
          would see. One code topic, written plainly, structured for screen readers,
          and sized to print on a single sheet.
        </p>
      </div>

      <div className="topic-picker no-print" role="group" aria-label="Choose a guidance topic">
        {GUIDANCE_TOPICS.map(t => (
          <button
            key={t.id}
            type="button"
            className={t.id === topic.id ? 'topic-card is-active' : 'topic-card'}
            aria-pressed={t.id === topic.id}
            onClick={() => selectTopic(t.id)}
          >
            <span className="t-section">{t.section}</span>
            <span className="t-title">{t.title}</span>
            <span className="t-aud">{t.audience}</span>
          </button>
        ))}
      </div>

      <div className="btn-row no-print" style={{ marginBottom: '1.25rem', justifyContent: 'flex-end' }}>
        <button type="button" className="btn secondary small" onClick={() => window.print()}>
          <Icon name="print" size={16} />
          Print this sheet
        </button>
        <button type="button" className="btn secondary small" onClick={handlePdf}>
          <Icon name="doc" size={16} />
          Download as PDF
        </button>
      </div>

      <article className="onepager" aria-labelledby="guidance-title">
        <h1 id="guidance-title">{topic.title}</h1>
        <p className="doc-lead">{topic.subtitle}</p>

        <p className="doc-meta">
          Montgomery County Department of Permitting Services · Code section{' '}
          <strong>{topic.section}</strong> · For {topic.audience.toLowerCase()} ·
          Updated {topic.updated}
        </p>

        <div className="plain-summary">
          <h2 style={{ fontSize: '1rem', margin: '0 0 .4rem' }}>In short</h2>
          <p>{topic.summary}</p>
        </div>

        <figure>
          <GuidanceFigure name={topic.figure} />
          <figcaption>
            A written description of this diagram is included for screen readers.
            Everything the drawing shows is also stated in the text on this page.
          </figcaption>
        </figure>

        {topic.sections.map(section => (
          <section key={section.heading}>
            <h2>{section.heading}</h2>
            {(section.paragraphs || []).map(p => <p key={p.slice(0, 40)}>{p}</p>)}
            {section.list && (
              <ul>
                {section.list.map(item => <li key={item.slice(0, 40)}>{item}</li>)}
              </ul>
            )}
          </section>
        ))}

        <h2>What to do, step by step</h2>
        <ol className="steps">
          {topic.steps.map(step => (
            <li key={step.title}>
              <span>
                <span className="s-title">{step.title}</span>
                <span className="s-body">{step.body}</span>
              </span>
            </li>
          ))}
        </ol>

        <h2>Common questions</h2>
        {topic.faqs.map(faq => (
          <div key={faq.q}>
            <h3>{faq.q}</h3>
            <p>{faq.a}</p>
          </div>
        ))}

        <h2>Questions about your permit?</h2>
        <p>{topic.contact}</p>
        <p>
          If you need this information in another language, in large print, or read
          aloud, call the number above and we will provide it at no cost.
        </p>

        <div className="a11y-note">
          <strong>How this page was written</strong>
          <ul>
            <li>Reading level: {topic.readingLevel}. Short sentences, and every technical term is defined the first time it appears.</li>
            <li>The requirement is stated before the reasoning, so a reader in a hurry gets the answer first.</li>
            <li>Headings are in order and the diagram carries a full text description, so a screen reader conveys the same content.</li>
            <li>Colour is never the only way information is given, and body text meets WCAG AA contrast.</li>
            <li>Prints as one sheet with the navigation and controls removed.</li>
          </ul>
        </div>
      </article>

      <section className="card feedback-card no-print">
        <div className="card-head">
          <div>
            <h2>Was this page helpful?</h2>
            <p className="sub">
              Responses go to the code outreach team. In this demo they are saved in
              your browser only.
            </p>
          </div>
        </div>

        {submittedAt ? (
          <div className="card-body">
            <div className="alert success" style={{ marginBottom: '1rem' }} role="status">
              <Icon name="check-circle" size={20} />
              <div>
                <h3>Thank you — your response was recorded</h3>
                <p>
                  Saved {new Date(submittedAt).toLocaleString()} for{' '}
                  <strong>{topic.section}</strong>. You answered “{feedback.helpful}”.
                  {feedback.comment.trim() && ` Your comment: “${feedback.comment.trim()}”`}
                </p>
              </div>
            </div>
            <button type="button" className="btn ghost" onClick={clearFeedback}>
              <Icon name="refresh" size={16} />
              Submit a different response
            </button>
          </div>
        ) : (
          <form onSubmit={handleFeedback} noValidate>
            <div className="card-body">
              <fieldset>
                <legend>
                  Did this page answer your question?{' '}
                  <span className="req" aria-hidden="true">*</span>
                </legend>
                <div className="radio-row">
                  {['Yes', 'Partly', 'No'].map(option => (
                    <label className="radio-card" key={option}>
                      <input
                        type="radio"
                        name="helpful"
                        value={option}
                        checked={feedback.helpful === option}
                        onChange={e => setFeedback({ helpful: e.target.value })}
                        aria-invalid={errors.helpful ? 'true' : undefined}
                        aria-describedby={errors.helpful ? 'helpful-err' : undefined}
                      />
                      <span>
                        <span className="rc-title">{option}</span>
                      </span>
                    </label>
                  ))}
                </div>
                {errors.helpful && (
                  <p className="err-msg" id="helpful-err">
                    <Icon name="alert" size={15} />
                    {errors.helpful}
                  </p>
                )}
              </fieldset>

              <div className="field">
                <label htmlFor="g-comment">What was missing or confusing?</label>
                <p className="hint" id="g-comment-hint">Optional. Saved as you type.</p>
                <textarea
                  id="g-comment"
                  aria-describedby="g-comment-hint"
                  placeholder="Tell us what you were looking for…"
                  value={feedback.comment}
                  onChange={e => setFeedback({ comment: e.target.value })}
                />
              </div>

              <div className="field">
                <label htmlFor="g-email">Email address</label>
                <p className="hint" id="g-email-hint">
                  Optional. Only used if you want a reply.
                </p>
                <input
                  id="g-email"
                  type="email"
                  placeholder="you@example.com"
                  value={feedback.email}
                  onChange={e => setFeedback({ email: e.target.value })}
                  aria-invalid={errors.email ? 'true' : undefined}
                  aria-describedby={[errors.email ? 'g-email-err' : null, 'g-email-hint'].filter(Boolean).join(' ')}
                />
                {errors.email && (
                  <p className="err-msg" id="g-email-err">
                    <Icon name="alert" size={15} />
                    {errors.email}
                  </p>
                )}
              </div>
            </div>

            <div className="dialog-foot">
              <button type="button" className="btn ghost" onClick={clearFeedback}>Clear</button>
              <button type="submit" className="btn">
                <Icon name="megaphone" size={16} />
                Send feedback
              </button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}
