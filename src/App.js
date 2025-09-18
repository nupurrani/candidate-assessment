// src/App.js
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Container, Row, Col, Card, Button, Form, ProgressBar, Badge } from 'react-bootstrap';
import QUESTIONS from './questions';

const STORAGE_KEY = 'dynamic_tech_assess_v1';
const MAX_UPLOAD_BYTES = 2.5 * 1024 * 1024; // 2.5MB
const ALLOWED_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
];

function shuffle(array) {
  const a = array.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export default function App() {
  const availableLanguages = useMemo(() => Object.keys(QUESTIONS), []);
  const [selectedLangs, setSelectedLangs] = useState([]);
  const [stage, setStage] = useState('landing'); // landing | quiz | result
  const [questions, setQuestions] = useState([]); // merged/questions for quiz
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({}); // { questionId: selectedOption }
  const [score, setScore] = useState(null);
  const [threshold, setThreshold] = useState(60);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const uploadTimerRef = useRef(null);

  // Restore session
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      if (raw) {
        const s = JSON.parse(raw);
        setSelectedLangs(s.selectedLangs || []);
        setStage(s.stage || 'landing');
        setQuestions(s.questions || []);
        setCurrentIndex(s.currentIndex || 0);
        setAnswers(s.answers || {});
        setScore(s.score ?? null);
        setThreshold(s.threshold ?? 60);
        setUploadSuccess(s.uploadSuccess ?? false);
      }
    } catch (e) {
      console.warn('Session restore failed', e);
    }
  }, []);

  // Save session
  useEffect(() => {
    const sess = { selectedLangs, stage, questions, currentIndex, answers, score, threshold, uploadSuccess };
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(sess));
  }, [selectedLangs, stage, questions, currentIndex, answers, score, threshold, uploadSuccess]);

  // Toggle language selection
  function toggleLang(lang) {
    setSelectedLangs(prev => (prev.includes(lang) ? prev.filter(l => l !== lang) : [...prev, lang]));
  }

  // Create balanced randomized question set across selected languages
  function startTest() {
    if (selectedLangs.length === 0) {
      alert('Please select at least one language to start the test.');
      return;
    }
    // Decide target total questions (e.g., 12 or 10)
    const TARGET_TOTAL = 12;
    const perLang = Math.max(1, Math.floor(TARGET_TOTAL / selectedLangs.length));
    let pool = [];
    selectedLangs.forEach(lang => {
      const arr = QUESTIONS[lang] || [];
      const take = Math.min(perLang, arr.length);
      pool = pool.concat(shuffle(arr).slice(0, take).map(q => ({ ...q, language: lang })));
    });
    // If not enough questions to reach TARGET_TOTAL, add more from selected langs
    const allAvailable = selectedLangs.flatMap(l => QUESTIONS[l] || []);
    const remainingNeeded = Math.min(TARGET_TOTAL, allAvailable.length) - pool.length;
    if (remainingNeeded > 0) {
      const extras = shuffle(allAvailable.filter(q => !pool.some(p => p.id === q.id))).slice(0, remainingNeeded);
      pool = pool.concat(extras.map(q => ({ ...q, language: selectedLangs.find(l => QUESTIONS[l].some(x => x.id === q.id)) })));
    }
    pool = shuffle(pool).slice(0, Math.min(TARGET_TOTAL, pool.length));
    setQuestions(pool);
    setAnswers({});
    setCurrentIndex(0);
    setScore(null);
    setStage('quiz');
    setUploadSuccess(false);
  }

  function selectOption(questionId, option) {
    setAnswers(prev => ({ ...prev, [questionId]: option }));
  }

  function nextQuestion() {
    setCurrentIndex(i => Math.min(questions.length - 1, i + 1));
  }
  function prevQuestion() {
    setCurrentIndex(i => Math.max(0, i - 1));
  }

  function computeScoreAndFinish() {
    let correct = 0;
    questions.forEach(q => {
      if (answers[q.id] && answers[q.id] === q.correctAnswer) correct++;
    });
    const percent = questions.length ? Math.round((correct / questions.length) * 100) : 0;
    setScore({ correct, total: questions.length, percent });
    setStage('result');
  }

  function handleFileUpload(file) {
    if (!file) return alert('No file selected.');
    if (!ALLOWED_TYPES.includes(file.type)) return alert('Only PDF, DOC, DOCX files allowed.');
    if (file.size > MAX_UPLOAD_BYTES) return alert('File too large. Max 2.5MB.');

    // Simulate upload progress
    setUploading(true);
    setUploadProgress(0);
    setUploadSuccess(false);
    uploadTimerRef.current = setInterval(() => {
      setUploadProgress(p => {
        const next = Math.min(100, p + Math.floor(Math.random() * 20) + 10);
        if (next >= 100) {
          clearInterval(uploadTimerRef.current);
          setUploading(false);
          setUploadSuccess(true);
          return 100;
        }
        return next;
      });
    }, 400);
  }

  function resetAll() {
    setSelectedLangs([]);
    setStage('landing');
    setQuestions([]);
    setAnswers({});
    setCurrentIndex(0);
    setScore(null);
    setUploading(false);
    setUploadProgress(0);
    setUploadSuccess(false);
    sessionStorage.removeItem(STORAGE_KEY);
  }

  const progressPercent = questions.length ? Math.round(((currentIndex + 1) / questions.length) * 100) : 0;

  return (
    <div>
      <section>
        <Container className="py-5">
      <Row className="justify-content-center">
        <Col lg={9} md={10}>
          <Card className="p-4 shadow-sm">
            {/* Header */}
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h4 className="mb-0">Dynamic Technical Assessment Platform</h4>
              <div>
                <Badge bg="secondary" className="me-2">Stage: {stage}</Badge>
                <Badge bg="info">{selectedLangs.length} languages</Badge>
              </div>
            </div>

            {/* Landing: language selection */}
            {stage === 'landing' && (
              <>
                <p>Select one or more languages to include in the test. The system will build a randomized, balanced question set.</p>
                <Row>
                  {availableLanguages.map(lang => (
                    <Col sm={6} md={4} key={lang} className="mb-2">
                      <Form.Check
                        type="checkbox"
                        id={`lang-${lang}`}
                        label={lang}
                        checked={selectedLangs.includes(lang)}
                        onChange={() => toggleLang(lang)}
                      />
                    </Col>
                  ))}
                </Row>

                <Row className="mt-3">
                  <Col>
                    <Button variant="primary" onClick={startTest}>Start Test</Button>{' '}
                    <Button variant="outline-secondary" onClick={() => setSelectedLangs(availableLanguages)}>Select All</Button>{' '}
                    <Button variant="outline-secondary" onClick={() => setSelectedLangs([])}>Clear</Button>
                  </Col>
                </Row>

                <Row className="mt-3">
                  <Col>
                    <small className="text-muted">Tip: For balanced tests choose 1–3 languages. The prototype uses sessionStorage so refresh preserves progress.</small>
                  </Col>
                </Row>
              </>
            )}

            {/* Quiz */}
            {stage === 'quiz' && questions.length > 0 && (
              <>
                <div className="mb-2">
                  <div className="d-flex justify-content-between align-items-center">
                    <div>Question {currentIndex + 1} / {questions.length}</div>
                    <div><strong>{questions[currentIndex].language}</strong></div>
                  </div>
                  <ProgressBar now={progressPercent} className="mt-2" />
                </div>

                <Card className="mb-3 p-3">
                  <h5>{questions[currentIndex].question}</h5>
                  <div className="mt-3">
                    {questions[currentIndex].options.map(opt => (
                      <Form.Check
                        type="radio"
                        key={opt}
                        id={`${questions[currentIndex].id}-${opt}`}
                        name={`q-${questions[currentIndex].id}`}
                        label={opt}
                        checked={answers[questions[currentIndex].id] === opt}
                        onChange={() => selectOption(questions[currentIndex].id, opt)}
                        className="mb-2"
                      />
                    ))}
                  </div>
                </Card>

                <div className="d-flex justify-content-between">
                  <div>
                    <Button variant="outline-secondary" onClick={prevQuestion} disabled={currentIndex === 0}>Previous</Button>{' '}
                    <Button variant="outline-secondary" onClick={nextQuestion} disabled={currentIndex === questions.length - 1}>Next</Button>
                  </div>
                  <div>
                    <Button variant="danger" onClick={() => {
                      if (window.confirm('Submit the test now?')) computeScoreAndFinish();
                    }}>Submit Test</Button>
                  </div>
                </div>

                <Row className="mt-3">
                  <Col>
                    <small>Answered: {Object.keys(answers).length} / {questions.length} • You can navigate back to change answers before submitting.</small>
                  </Col>
                </Row>
              </>
            )}

            {/* Result */}
            {stage === 'result' && score && (
              <>
                <div className="text-center mb-3">
                  <h5>Final Score</h5>
                  <h2>{score.correct} / {score.total} <small className="text-muted">({score.percent}%)</small></h2>
                  <div className="mt-2">
                    {score.percent >= threshold ? <Badge bg="success">Passed</Badge> : <Badge bg="danger">Failed</Badge>}
                    <div className="mt-2"><small className="text-muted">Pass threshold: {threshold}%</small></div>
                  </div>
                </div>

                {score.percent >= threshold ? (
                  <Card className="p-3 mb-3">
                    <h6>Upload Resume</h6>
                    <Form.Group controlId="resumeFile">
                      <Form.Control type="file" accept=".pdf,.doc,.docx" onChange={(e) => handleFileUpload(e.target.files[0])} />
                      <Form.Text className="text-muted">Allowed: PDF, DOC, DOCX • Max 2.5MB</Form.Text>
                    </Form.Group>

                    {uploading && <ProgressBar now={uploadProgress} label={`${uploadProgress}%`} className="mt-3" /> }
                    {uploadSuccess && <div className="text-success mt-3">Upload complete — resume received.</div>}
                  </Card>
                ) : (
                  <Card className="p-3 mb-3 text-center">
                    <div className="text-danger">You did not meet the required threshold. Try again later.</div>
                  </Card>
                )}

                <Card className="p-3">
                  <h6>Review Answers</h6>
                  {questions.map(q => (
                    <div key={q.id} className="border-bottom py-2">
                      <div className="d-flex justify-content-between">
                        <div><strong>{q.language}</strong> — {q.question}</div>
                        <div>{answers[q.id] ? (answers[q.id] === q.correctAnswer ? <Badge bg="success">Correct</Badge> : <Badge bg="danger">Wrong</Badge>) : <Badge bg="secondary">Not answered</Badge>}</div>
                      </div>
                      <div className="mt-1"><small>Your answer: <strong>{answers[q.id] ?? '—'}</strong> • Correct: <strong>{q.correctAnswer}</strong></small></div>
                    </div>
                  ))}
                </Card>

                <div className="mt-3 d-flex justify-content-between">
                  <Button variant="outline-secondary" onClick={() => { setStage('landing'); }}>Back to Home</Button>
                  <div>
                    <Button variant="secondary" onClick={() => { resetAll(); }}>Reset All</Button>
                  </div>
                </div>
              </>
            )}

            {/* Footer control when in landing or quiz */}
            <div className="mt-4 d-flex justify-content-between align-items-center">
              <div>
                <small className="text-muted">Session saved in browser (sessionStorage).</small>
              </div>
              <div className="d-flex align-items-center gap-3">
                <div className="d-flex align-items-center">
                  <small className="me-2">Pass threshold</small>
                  <Form.Range min={10} max={80} value={threshold} onChange={(e) => setThreshold(Number(e.target.value))} style={{ width: 140 }} />
                  <small className="ms-2"><strong>{threshold}%</strong></small>
                </div>
                <Button variant="outline-danger" size="sm" onClick={resetAll}>Clear</Button>
              </div>
            </div>
          </Card>
        </Col>
      </Row>
    </Container>
      </section>
    </div>
  );
}
