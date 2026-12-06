"use client";

import { useCallback, useEffect, useState } from "react";
import { get, push, ref, set } from "firebase/database";
import QuestionCard from "../components/QuestionCard";
import { database, isFirebaseConfigured } from "../lib/firebase";

const EMPTY_FORM = {
  question: "",
  optionA: "",
  optionB: "",
  optionC: "",
  optionD: "",
  correctAnswer: "",
};

const OPTIONS = ["A", "B", "C", "D"];

export default function Home() {
  const [form, setForm] = useState(EMPTY_FORM);
  const [questions, setQuestions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [notice, setNotice] = useState(null);

  const loadQuestions = useCallback(async () => {
    if (!database) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    try {
      const snapshot = await get(ref(database, "questions"));
      const savedQuestions = snapshot.exists()
        ? Object.entries(snapshot.val()).map(([id, value]) => ({
            id,
            ...value,
          }))
        : [];
      setQuestions(savedQuestions.reverse());
    } catch (error) {
      console.error("Could not load questions from Firebase:", error);
      setNotice({
        type: "error",
        message:
          "Questions could not be loaded. Check your Firebase configuration and database rules, then try again.",
      });
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadQuestions();
  }, [loadQuestions]);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((currentForm) => ({ ...currentForm, [name]: value }));
    setNotice(null);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setNotice(null);

    const cleanedForm = Object.fromEntries(
      Object.entries(form).map(([key, value]) => [key, value.trim()]),
    );

    if (Object.values(cleanedForm).some((value) => !value)) {
      setNotice({
        type: "error",
        message: "Complete every field and choose the correct answer.",
      });
      return;
    }

    if (!database) {
      setNotice({
        type: "error",
        message: "Add your Firebase settings to .env.local before saving.",
      });
      return;
    }

    setIsSaving(true);
    try {
      const questionRef = push(ref(database, "questions"));
      await set(questionRef, cleanedForm);
      setQuestions((currentQuestions) => [
        { id: questionRef.key, ...cleanedForm },
        ...currentQuestions,
      ]);
      setForm(EMPTY_FORM);
      setNotice({ type: "success", message: "Question saved successfully." });
    } catch (error) {
      console.error("Could not save question to Firebase:", error);
      setNotice({
        type: "error",
        message:
          "Question could not be saved. Check your internet connection and Firebase database rules.",
      });
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <main>
      <header className="site-header">
        <a className="brand" href="/" aria-label="Quiz Creator home">
          <span className="brand-mark" aria-hidden="true">
            Q
          </span>
          <span>quiz<span className="brand-accent">craft</span></span>
        </a>
        <a className="header-link" href="#saved-questions">
          Your questions <span aria-hidden="true">↓</span>
        </a>
      </header>

      <section className="hero">
        <div className="hero-content">
          <span className="eyebrow"><span className="eyebrow-dot" /> YOUR IDEAS, QUIZZED</span>
          <h1>Make learning<br />a little more <em>memorable.</em></h1>
          <p>Build a question at a time. Your quizzes are saved and ready whenever you are.</p>
        </div>
        <div className="hero-decoration" aria-hidden="true">
          <span className="decoration-spark">✳</span>
          <span className="decoration-circle" />
          <span className="decoration-check">✓</span>
        </div>
      </section>

      <div className="content-grid">
        <section className="editor-panel" aria-labelledby="create-heading">
          <div className="section-heading">
            <div>
              <span className="section-kicker">QUESTION BUILDER</span>
              <h2 id="create-heading">Create a question</h2>
            </div>
            <span className="step-badge">01</span>
          </div>

          {!isFirebaseConfigured && (
            <div className="notice notice--error config-notice" role="alert">
              <strong>Firebase setup needed.</strong> Add the Firebase project
              values to <code>.env.local</code>, then restart the dev server.
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <label className="field-label" htmlFor="question">
              Quiz question <span className="required-mark">*</span>
            </label>
            <textarea
              id="question"
              name="question"
              value={form.question}
              onChange={handleChange}
              placeholder="What would you like to ask?"
              rows={3}
              maxLength={500}
              required
            />

            <div className="options-heading">
              <span className="field-label">Answer options</span>
              <span className="field-hint">Add four possible answers</span>
            </div>
            <div className="form-options">
              {OPTIONS.map((option) => (
                <label className="option-field" key={option}>
                  <span className="option-input-letter">{option}</span>
                  <input
                    type="text"
                    name={`option${option}`}
                    value={form[`option${option}`]}
                    onChange={handleChange}
                    placeholder={`Option ${option}`}
                    maxLength={200}
                    aria-label={`Option ${option}`}
                    required
                  />
                </label>
              ))}
            </div>

            <label className="field-label correct-label-field" htmlFor="correctAnswer">
              Correct answer <span className="required-mark">*</span>
            </label>
            <div className="select-wrap">
              <select
                id="correctAnswer"
                name="correctAnswer"
                value={form.correctAnswer}
                onChange={handleChange}
                required
              >
                <option value="" disabled>Select the correct option</option>
                {OPTIONS.map((option) => (
                  <option value={option} key={option}>
                    Option {option}
                  </option>
                ))}
              </select>
              <span aria-hidden="true" className="select-chevron">⌄</span>
            </div>

            {notice && (
              <div
                className={`notice notice--${notice.type}`}
                role={notice.type === "error" ? "alert" : "status"}
              >
                <span aria-hidden="true">{notice.type === "success" ? "✓" : "!"}</span>
                {notice.message}
              </div>
            )}

            <button
              className="save-button"
              type="submit"
              disabled={isSaving || !isFirebaseConfigured}
            >
              {isSaving ? (
                <>
                  <span className="spinner" aria-hidden="true" /> Saving question…
                </>
              ) : (
                <>Save question <span aria-hidden="true">↗</span></>
              )}
            </button>
            <p className="form-footnote">All fields are required. Your question is saved securely to your Firebase database.</p>
          </form>
        </section>

        <section className="saved-panel" id="saved-questions" aria-labelledby="saved-heading">
          <div className="section-heading saved-heading">
            <div>
              <span className="section-kicker">YOUR COLLECTION</span>
              <h2 id="saved-heading">Saved questions</h2>
            </div>
            <span className="count-badge">{questions.length}</span>
          </div>

          {isLoading ? (
            <div className="loading-state" role="status">
              <span className="spinner spinner--dark" aria-hidden="true" />
              Loading your questions…
            </div>
          ) : questions.length > 0 ? (
            <div className="question-list">
              {questions.map((question, index) => (
                <QuestionCard
                  key={question.id}
                  question={question}
                  number={questions.length - index}
                />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <span className="empty-icon" aria-hidden="true">✳</span>
              <h3>No questions yet</h3>
              <p>Your saved questions will show up here. Create your first one to get started.</p>
            </div>
          )}
        </section>
      </div>

      <footer className="site-footer">
        <span>QUIZCRAFT</span>
        <span>Curiosity looks good on you.</span>
      </footer>
    </main>
  );
}
