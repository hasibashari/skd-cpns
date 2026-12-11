import { useCallback, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { BottomSheet } from '../../../shared/components/BottomSheet';
import { Button } from '../../../shared/components/Button';
import { Card } from '../../../shared/components/Card';
import { ErrorAlert } from '../../../shared/components/ErrorAlert';
import { CardSkeleton } from '../../../shared/components/Skeleton';
import { useOnlineStatus } from '../../../shared/hooks/useOnlineStatus';
import { ExamHeader } from '../components/ExamHeader';
import { FinishConfirmModal } from '../components/FinishConfirmModal';
import { NavigationGrid } from '../components/NavigationGrid';
import { QuestionView } from '../components/QuestionView';
import { useExamSession } from '../hooks/useExamSession';

export function ExamPage() {
  const { id: sessionId } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isOnline = useOnlineStatus();

  const [showMobileGrid, setShowMobileGrid] = useState(false);
  const [showFinishModal, setShowFinishModal] = useState(false);

  const redirectToResult = useCallback(
    (id: string) => {
      navigate(`/hasil/${id}`, { replace: true });
    },
    [navigate]
  );

  const exam = useExamSession(sessionId, redirectToResult);

  if (exam.loading) {
    return (
      <main className="max-w-[1280px] w-full mx-auto px-4 sm:px-6 py-8 grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8">
          <CardSkeleton lines={6} />
        </div>
        <div className="hidden lg:block lg:col-span-4">
          <CardSkeleton lines={5} />
        </div>
      </main>
    );
  }

  if (exam.loadError || !exam.session || !exam.currentQuestion) {
    return (
      <main className="flex-1 flex items-center justify-center p-4 sm:p-6">
        <Card className="max-w-md w-full space-y-4">
          <h1 className="text-lg font-bold text-ink-900">Sesi Tidak Dapat Dimuat</h1>
          <ErrorAlert message={exam.loadError || 'Data soal tidak tersedia.'} />
          <div className="flex flex-wrap items-center gap-3">
            <Button variant="primary" size="md" onClick={() => void exam.reload()}>
              Coba Lagi
            </Button>
            <Button variant="secondary" size="md" onClick={() => navigate('/')}>
              Kembali ke Beranda
            </Button>
          </div>
        </Card>
      </main>
    );
  }

  const savedForCurrent =
    exam.session.answers[exam.currentQuestion.id]?.selectedOptionId ?? null;

  const handleSelectQuestion = (idx: number) => {
    exam.jumpToQuestion(idx);
    setShowMobileGrid(false);
  };

  return (
    <>
      <ExamHeader
        sessionTitle={exam.session.title}
        remainingSeconds={exam.remainingSeconds}
        subject={exam.currentQuestion.subject}
        topic={exam.currentQuestion.topic}
        questionNumber={exam.currentQuestion.number}
        totalQuestions={exam.totalQuestions}
        answeredCount={exam.answeredCount}
        unansweredCount={exam.unansweredCount}
        isOffline={!isOnline}
        onOpenMobileGrid={() => setShowMobileGrid(true)}
        onOpenFinishModal={() => {
          exam.setFinishError(null);
          setShowFinishModal(true);
        }}
      />

      <main className="flex-1 max-w-[1280px] w-full mx-auto px-4 sm:px-6 py-5 sm:py-6 pb-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <QuestionView
          question={exam.currentQuestion}
          totalQuestions={exam.totalQuestions}
          currentIndex={exam.currentIndex}
          draftOptionId={exam.draftOptionId}
          savedOptionId={savedForCurrent}
          saving={exam.saving}
          saveError={exam.saveError}
          lastSavedNotice={exam.lastSavedNotice}
          onSelectOption={exam.selectOption}
          onPrev={() => exam.jumpToQuestion(exam.currentIndex - 1)}
          onSkip={exam.skipQuestion}
          onSaveAndContinue={() => void exam.saveAndContinue()}
        />

        <aside
          aria-label="Panel navigasi nomor soal"
          className="hidden lg:block lg:col-span-4 bg-surface border border-border rounded-2xl p-5 sticky top-20"
        >
          <NavigationGrid
            questions={exam.session.questions}
            answers={exam.session.answers}
            currentIndex={exam.currentIndex}
            answeredCount={exam.answeredCount}
            unansweredCount={exam.unansweredCount}
            onSelectQuestion={handleSelectQuestion}
          />
        </aside>
      </main>

      {/* Mobile Question Navigator Bottom Sheet */}
      <BottomSheet
        open={showMobileGrid}
        title="Daftar Nomor Soal"
        subtitle={`${exam.answeredCount} dijawab · ${exam.unansweredCount} belum dijawab`}
        onClose={() => setShowMobileGrid(false)}
      >
        <NavigationGrid
          questions={exam.session.questions}
          answers={exam.session.answers}
          currentIndex={exam.currentIndex}
          answeredCount={exam.answeredCount}
          unansweredCount={exam.unansweredCount}
          onSelectQuestion={handleSelectQuestion}
        />
      </BottomSheet>

      <FinishConfirmModal
        open={showFinishModal}
        answeredCount={exam.answeredCount}
        unansweredCount={exam.unansweredCount}
        finishing={exam.finishing}
        error={exam.finishError}
        onCancel={() => setShowFinishModal(false)}
        onConfirm={() => void exam.finishExam()}
      />
    </>
  );
}
