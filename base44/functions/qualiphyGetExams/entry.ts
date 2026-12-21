// Returns the Qualiphy consultation catalog, sanitized. Guest patients on
// /PatientOnboarding and /QualiphyConsult may call this: the API key never
// leaves the server and never appears in a response.
const TEST_EXAM_ID = 5359;

Deno.serve(async () => {
  try {
    const apiKey = Deno.env.get('QUALIPHY_API_KEY');
    if (!apiKey) {
      console.error('QUALIPHY_API_KEY is not set');
      return Response.json(
        { error: 'Consultations are not configured yet.', exams: [], has_test_exam_5359: false },
        { status: 500 }
      );
    }

    const response = await fetch('https://api.qualiphy.me/api/exam_list', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ api_key: apiKey }),
    });

    const raw = await response.json().catch(() => ({}));

    if (!response.ok) {
      console.error('Qualiphy exam_list failed:', response.status, JSON.stringify(raw));
      return Response.json(
        { error: 'Could not load the consultation catalog.', exams: [], has_test_exam_5359: false },
        { status: 502 }
      );
    }

    const list = Array.isArray(raw)
      ? raw
      : raw.exams || raw.data || raw.results || raw.exam_list || [];

    const exams = (Array.isArray(list) ? list : [])
      .map((exam) => ({
        id: Number(exam.id ?? exam.exam_id ?? exam.examId),
        title: exam.title ?? exam.name ?? exam.exam_title ?? 'Consultation',
        rx_type: exam.rx_type ?? exam.rxType ?? null,
        price: exam.price ?? null,
        attachments: Array.isArray(exam.attachments) ? exam.attachments : [],
      }))
      .filter((exam) => Number.isFinite(exam.id));

    return Response.json({
      exams,
      has_test_exam_5359: exams.some((exam) => exam.id === TEST_EXAM_ID),
    });
  } catch (error) {
    console.error('qualiphyGetExams error:', error?.message || error);
    return Response.json(
      { error: 'Could not load the consultation catalog.', exams: [], has_test_exam_5359: false },
      { status: 500 }
    );
  }
});