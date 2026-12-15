import { CHECK_SESSION_MOCK } from '@tests/mocks/checkSession/checkSessionMock.ts';
import { ENTRIES_MOCK } from '@tests/mocks/entries/entriesMock.ts';
import { LOGOUT_MOCK } from '@tests/mocks/logout/checkSessionMock.ts';
import { PAYMENT_STATUS_MOCK } from '@tests/mocks/payments/paymentStatusMock.ts';
import { PURCHASES_MOCK } from '@tests/mocks/purchases/purchasesMock.ts';
import { REPORTS_MOCK } from '@tests/mocks/reports/reportsMock.ts';
import {
  PENDING_SLOTS_MOCK,
  SYNC_HISTORY_ESTIMATE_MOCK,
  SYNC_HISTORY_IDLE_MOCK,
  SYNC_RESULT_MOCK,
  SYNC_SETTINGS_MOCK,
} from '@tests/mocks/sync/syncMock.ts';
import { HttpResponse, http } from 'msw';

export const handlers = [
  http.get(`${API_URL}/auth/session`, () => {
    return HttpResponse.json(CHECK_SESSION_MOCK, { status: 200 });
  }),
  http.post(`${API_URL}/auth/magic-link`, () => {
    return HttpResponse.json(
      { message: 'If the email is valid, a login link has been sent.' },
      { status: 202 },
    );
  }),
  http.post(`${API_URL}/auth/magic-link/verify`, () => {
    return HttpResponse.json(CHECK_SESSION_MOCK, { status: 200 });
  }),
  http.get(`${API_URL}/auth/logout`, () => {
    return HttpResponse.json(LOGOUT_MOCK, { status: 200 });
  }),
  http.get(`${API_URL}/reports/total-by-type`, () => {
    return HttpResponse.json(REPORTS_MOCK, { status: 200 });
  }),
  http.get(`${API_URL}/reports/payments`, () => {
    return HttpResponse.json(PAYMENT_STATUS_MOCK, { status: 200 });
  }),
  http.get(`${API_URL}/purchases`, () => {
    return HttpResponse.json(PURCHASES_MOCK, { status: 200 });
  }),
  http.post(`${API_URL}/purchases`, async ({ request }) => {
    const payload = (await request.json()) as Record<string, unknown>;
    return HttpResponse.json(
      { id: 'new-purchase-id', unit: 'MINUTES', ...payload },
      { status: 201 },
    );
  }),
  http.patch(`${API_URL}/purchases/:id`, async ({ request, params }) => {
    const payload = (await request.json()) as Record<string, unknown>;
    return HttpResponse.json({ id: params.id, ...payload }, { status: 200 });
  }),
  http.delete(`${API_URL}/purchases/:id`, () => {
    return HttpResponse.json({ ok: true }, { status: 200 });
  }),
  // Mirrors the backend: exact `type` and exact `date` filters
  http.get(`${API_URL}/entries`, ({ request }) => {
    const params = new URL(request.url).searchParams;
    const type = params.get('type');
    const date = params.get('date');

    const entries = ENTRIES_MOCK.filter(
      (entry) =>
        (!type || entry.type === type) && (!date || entry.date === date),
    );

    return HttpResponse.json(entries, { status: 200 });
  }),
  http.post(`${API_URL}/entries`, async ({ request }) => {
    const payload = (await request.json()) as Record<string, unknown>;
    return HttpResponse.json(
      { id: 'new-entry-id', ...payload },
      { status: 201 },
    );
  }),
  http.post(`${API_URL}/entries/import`, async ({ request }) => {
    const { entries } = (await request.json()) as {
      entries: Record<string, unknown>[];
    };
    return HttpResponse.json(
      entries.map((entry, index) => ({ id: `imported-${index}`, ...entry })),
      { status: 201 },
    );
  }),
  http.delete(`${API_URL}/entries/:id`, () => {
    return HttpResponse.json({ ok: true }, { status: 200 });
  }),
  http.get(`${API_URL}/sync/settings`, () => {
    return HttpResponse.json(SYNC_SETTINGS_MOCK, { status: 200 });
  }),
  http.put(`${API_URL}/sync/settings`, async ({ request }) => {
    const payload = (await request.json()) as Record<string, unknown>;
    return HttpResponse.json(
      { ...SYNC_SETTINGS_MOCK, ...payload },
      { status: 200 },
    );
  }),
  http.get(`${API_URL}/sync/pending`, () => {
    return HttpResponse.json(PENDING_SLOTS_MOCK, { status: 200 });
  }),
  http.get(`${API_URL}/sync/windoor/history/estimate`, () =>
    HttpResponse.json(SYNC_HISTORY_ESTIMATE_MOCK, { status: 200 }),
  ),
  http.get(`${API_URL}/sync/windoor/history`, () =>
    HttpResponse.json(SYNC_HISTORY_IDLE_MOCK, { status: 200 }),
  ),
  http.post(`${API_URL}/sync/windoor/history`, () =>
    HttpResponse.json(
      { ...SYNC_HISTORY_IDLE_MOCK, running: true, chunks: 38 },
      { status: 202 },
    ),
  ),
  http.post(`${API_URL}/sync/windoor`, () => {
    return HttpResponse.json(SYNC_RESULT_MOCK, { status: 200 });
  }),
  http.post(`${API_URL}/sync/pending/:id/confirm`, () => {
    return HttpResponse.json({ ok: true }, { status: 200 });
  }),
  http.post(`${API_URL}/sync/pending/:id/dismiss`, () => {
    return HttpResponse.json({ ok: true }, { status: 200 });
  }),
];
