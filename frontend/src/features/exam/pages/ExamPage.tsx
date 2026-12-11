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
import { LeaveExamModal } from '../components/LeaveExamModal';
import { NavigationGrid } from '../components/NavigationGrid';
import { QuestionView } from '../components/QuestionView';
import { useExamSession } from '../hooks/useExamSession';

export function ExamPage() {
  const { id: sessionId } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isOnline = useOnlineStatus();

  const [showMobileGrid, setShowMobileGrid] = useState(false);
  const [showFinishModal, setShowFinishModal] = useState(false);
  const [showLeaveModal, setShowLeaveModal] = useState(false);

  const redirectToResult = useCallback(
    (id: string) => {
      navigate(`/hasil/${id}`, { replace: true });
    },
    [navigate]
  );

  const exam = useExamSession(sessionId, redirectToResult);

  if (exam.loading) {
    return (
      <main className="mx-auto w-full max-w-[1160px] px-4 sm:px-6 py-8 grid grid-cols-1 lg:grid-cols-12 gap-6">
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
          <h1 className="text-[18px] leading-[26px] font-semibold text-on-surface">
            Sesi Tidak Dapat Dimuat
          </h1>
          <ErrorAlert message={exam.loadError || 'Data soal tidak tersedia.'} />
          <div className="flex flex-wrap items-center gap-2.5">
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

  const handleSelectQuestion = (idx: number) => {
    exam.jumpToQuestion(idx);
    setShowMobileGrid(false);
  };

  const openFinishDialog = () => {
    setShowMobileGrid(false);
    exam.setFinishError(null);
    setShowFinishModal(true);
  };

  const isMultiModule =
    new Set(exam.session.questions.map((q) => q.subject)).size > 1;

  return (
    <>
      <ExamHeader
        sessionTitle={exam.session.title}
        sessionMode={exam.session.mode}
        remainingSeconds={exam.remainingSeconds}
        subjectLabel={isMultiModule ? exam.currentQuestion.subject : undefined}
        questionNumber={exam.currentQuestion.number}
        totalQuestions={exam.totalQuestions}
        isOffline={!isOnline}
        onRequestLeave={() => setShowLeaveModal(true)}
        onOpenMobileGrid={() => setShowMobileGrid(true)}
        onOpenFinishModal={openFinishDialog}
      />

      <main className="flex-1 mx-auto w-full max-w-[1160px] px-4 sm:px-6 py-4 sm:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <QuestionView
            question={exam.currentQuestion}
            totalQuestions={exam.totalQuestions}
            currentIndex={exam.currentIndex}
            draftOptionId={exam.draftOptionId}
            savedOptionId={exam.savedOptionId}
            isFlagged={exam.isCurrentFlagged}
            saving={exam.saving}
            saveError={exam.saveError}
            lastSavedNotice={exam.lastSavedNotice}
            onSelectOption={exam.selectOption}
            onRetrySave={() => void exam.retrySaveCurrent()}
            onToggleFlag={exam.toggleFlagCurrent}
            onPrev={() => exam.jumpToQuestion(exam.currentIndex - 1)}
            onSaveAndContinue={() => void exam.saveAndContinue()}
          />

          <aside
            aria-label="Panel navigasi nomor soal"
            className="hidden lg:block lg:col-span-4 rounded-xl border border-outline bg-surface p-6 sticky top-20"
          >
            <NavigationGrid
              questions={exam.session.questions}
              answers={exam.session.answers}
              flaggedIds={exam.flaggedIds}
              currentIndex={exam.currentIndex}
              answeredCount={exam.answeredCount}
              onSelectQuestion={handleSelectQuestion}
              onOpenFinishModal={openFinishDialog}
            />
          </aside>
        </div>
      </main>

      {/* Mobile Question Grid Drawer */}
      <BottomSheet
        open={showMobileGrid}
        title="Daftar Soal"
        subtitle={`${exam.answeredCount} / ${exam.totalQuestions} dijawab`}
        onClose={() => setShowMobileGrid(false)}
      >
        <NavigationGrid
          questions={exam.session.questions}
          answers={exam.session.answers}
          flaggedIds={exam.flaggedIds}
          currentIndex={exam.currentIndex}
          answeredCount={exam.answeredCount}
          onSelectQuestion={handleSelectQuestion}
          onOpenFinishModal={openFinishDialog}
          showHeader={false}
        />
      </BottomSheet>

      <FinishConfirmModal
        open={showFinishModal}
        answeredCount={exam.answeredCount}
        flaggedCount={exam.flaggedCount}
        unansweredCount={exam.unansweredCount}
        finishing={exam.finishing}
        error={exam.finishError}
        onCancel={() => setShowFinishModal(false)}
        onConfirm={() => void exam.finishExam()}
      />

      <LeaveExamModal
        open={showLeaveModal}
        sessionMode={exam.session.mode}
        remainingSeconds={exam.remainingSeconds}
        onStay={() => setShowLeaveModal(false)}
        onConfirmLeave={() => {
          setShowLeaveModal(false);
          navigate('/');
        }}
      />
    </>
  );
}
