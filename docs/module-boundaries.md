# Batas Modul & Aturan Dependency (`Module Boundaries`)

Dokumen ini mendefinisikan public interface setiap modul serta aturan ketergantungan yang ditegakkan secara otomatis melalui `tests/architecture.test.ts`.

---

## 1. Aturan Dependency Global

1. **`app/`**: Boleh mengimpor public interface dari seluruh `features/` (frontend) atau `modules/` (backend), serta `shared/` dan `infrastructure/`.
2. **`shared/`**: **Dilarang keras** mengimpor kode dari `features/`, `modules/`, atau `app/`.
3. **Antar-modul / Antar-fitur**: Modul A **hanya** boleh mengimpor modul B melalui barrel file publiknya (`index.ts` / `index.js`), tidak pernah mengimpor file internal seperti `*.repository.ts`, `components/*`, atau `services/*` milik modul lain.
4. **Arah Dependency Asiklik (DAG)**: Tidak diperbolehkan *circular dependency* antar modul.

---

## 2. Public Interface Modul Backend (`server/modules/*/index.ts`)

| Modul | Public Interface | Boleh Bergantung Pada |
|---|---|---|
| `users` | `createUsersService`, `UsersService`, `PublicUserRecord`, `UserRecord` | `shared` |
| `auth` | `createAuthService`, `AuthService`, `createAuthRouter`, `createResolveIdentityMiddleware`, `AUTH_COOKIE_NAME`, `GUEST_COOKIE_NAME` | `users`, `shared`, `app/config` |
| `questions` | `createQuestionsService`, `QuestionsService`, `TopicSummaryDTO`, `createQuestionAssetsRouter` | `shared` |
| `packages` | `createPackagesService`, `PackagesService`, `createPackagesRouter` | `practice`, `shared` |
| `practice` | `createPracticeService`, `PracticeService` | `questions`, `shared` |
| `sessions` | `createSessionsService`, `SessionsService`, `createSessionsRouter`, `SessionRecord`, `ExpireSessionCallback`, `SavedAnswersLookup` | `packages`, `practice`, `shared` |
| `answers` | `createAnswersService`, `AnswersService`, `createAnswersRouter` | `sessions`, `questions`, `shared` |
| `results` | `createResultsService`, `ResultsService`, `createResultsRouter`, `evaluateSimulationPass`, `computeTotalScore` | `sessions`, `answers`, `shared` |
| `review` | `createReviewService`, `ReviewService`, `createReviewRouter` | `sessions`, `results`, `shared` |
| `history` | `createHistoryService`, `HistoryService`, `createHistoryRouter` | `sessions`, `results`, `shared` |

> **Catatan pencegahan siklus:** Kebutuhan auto-finalisasi sesi kedaluwarsa di `sessions` dan `answers` disuntikkan melalui callback `ExpireSessionCallback` pada composition root (`server/app/routes.ts`), sehingga `sessions` dan `answers` tidak pernah mengimpor `results`.

---

## 3. Public Interface Fitur Frontend (`src/features/*/index.ts`)

| Fitur | Public Interface | Boleh Bergantung Pada |
|---|---|---|
| `auth` | `AuthProvider`, `useAuth`, `AuthPage`, `AuthState`, `AuthUser` | `shared` |
| `packages` | `useCatalog`, `SimulationPackageCard`, `PackageItem`, `TopicSummary`, `CatalogResponse` | `shared` |
| `practice` | `PracticeSection`, `usePracticeFilter` | `packages` (public), `shared` |
| `exam` | `ExamPage`, `examApi`, `ActiveSession`, `ActiveQuestion`, `ActiveOption`, `StartSessionInput`, `StartSessionResponse` | `shared` |
| `dashboard` | `DashboardPage` | `auth`, `packages`, `practice`, `exam` (public), `shared` |
| `review` | `ReviewSection`, `useReviewSession`, `ReviewFilter`, `ReviewItem`, `ReviewOption`, `ReviewResponse` | `shared` |
| `results` | `ResultPage`, `ScoreSummaryPanel` | `review` (public), `shared` |
| `history` | `HistoryPage` | `auth` (public), `shared` |

---

## 4. Verifikasi Otomatis

Suite `tests/architecture.test.ts` memindai seluruh pernyataan `import` dan `export ... from` di `src/` dan `server/` untuk memastikan:
- `src/shared/` tidak pernah mengimpor `features/` atau `app/`.
- `server/shared/` tidak pernah mengimpor `modules/`.
- Setiap modul backend dan fitur frontend memiliki `index.ts` dan seluruh impor lintas modul hanya melewati public interface tersebut.
