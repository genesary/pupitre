import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { describe, expect, it, vi } from 'vitest';

import { listCourses, myCourses, myPaths, mySkills } from '@pupitre/core/lib/api';
import type { Course, MyCourse, MyPath } from '@pupitre/core/lib/api-types';
import { Catalogue } from '@/routes/Catalogue';

vi.mock('@pupitre/core/lib/api', () => ({
  listCourses: vi.fn(),
  myCourses: vi.fn(),
  myPaths: vi.fn(),
  mySkills: vi.fn(),
}));
vi.mock('@pupitre/core/lib/session', () => ({ useSession: () => ({ token: 't', user: { username: 'alice' } }) }));
// The difficulty slider needs ResizeObserver, which jsdom lacks.
vi.stubGlobal(
  'ResizeObserver',
  class {
    observe() {}
    unobserve() {}
    disconnect() {}
  },
);

function course(slug: string, title: string): Course {
  return {
    slug,
    id: slug,
    title,
    description: '',
    category: 'devops',
    difficulty: 'beginner',
    isPublic: true,
    moduleCount: 4,
    labCount: 4,
    enrollmentCount: 1,
  };
}

function enrolled(slug: string, title: string, completedLabs: number, lastActivity: string | null = null): MyCourse {
  return {
    slug,
    id: slug,
    title,
    description: '',
    category: 'devops',
    difficulty: 'beginner',
    isPublic: true,
    labCount: 4,
    enrollmentCount: 1,
    completedLabs,
    totalScore: 0,
    lastActivity,
    completed: completedLabs === 4,
  };
}

function renderCatalogue(mine: MyCourse[], paths: MyPath[] = []) {
  vi.mocked(myPaths).mockResolvedValue({ paths } as Awaited<ReturnType<typeof myPaths>>);
  vi.mocked(listCourses).mockResolvedValue({
    courses: [
      course('done', 'Cours terminé'),
      course('todo', 'Cours à commencer'),
      course('old', 'Cours arrêté'),
      course('new', 'Cours commencé'),
    ],
  } as Awaited<ReturnType<typeof listCourses>>);
  vi.mocked(myCourses).mockResolvedValue({ courses: mine } as Awaited<ReturnType<typeof myCourses>>);
  vi.mocked(mySkills).mockResolvedValue({ skills: [] } as unknown as Awaited<ReturnType<typeof mySkills>>);
  const router = createMemoryRouter([{ path: '/courses', element: <Catalogue /> }], { initialEntries: ['/courses'] });
  render(
    <QueryClientProvider client={new QueryClient()}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );
}

describe('catalogue « Reprendre » hero', () => {
  it('skips a completed course for an unfinished one', async () => {
    renderCatalogue([enrolled('done', 'Cours terminé', 4), enrolled('todo', 'Cours à commencer', 0)]);
    expect(await screen.findByText('Reprendre')).toBeInTheDocument();
    expect(screen.getByText('0/4 modules · 0%')).toBeInTheDocument();
  });

  it('shows the unfinished course worked on last', async () => {
    renderCatalogue([
      enrolled('done', 'Cours terminé', 4, '2026-11-16 09:00:00+00'),
      enrolled('todo', 'Cours à commencer', 0),
      enrolled('old', 'Cours arrêté', 2, '2026-11-10 09:00:00+00'),
      enrolled('new', 'Cours commencé', 0, '2026-11-15 09:00:00+00'),
    ]);
    const hero = (await screen.findByText('Reprendre')).closest('.continue-hero')!;
    expect(hero).toHaveTextContent('Cours commencé');
  });

  it('is hidden when every enrolled course is completed', async () => {
    renderCatalogue([enrolled('done', 'Cours terminé', 4)]);
    expect(await screen.findByRole('button', { name: /Terminés/ })).toBeInTheDocument();
    expect(screen.queryByText('Reprendre')).toBeNull();
  });
});

describe('catalogue completed courses', () => {
  it('are hidden until the learner asks to see them', async () => {
    renderCatalogue([enrolled('done', 'Cours terminé', 4), enrolled('todo', 'Cours à commencer', 0)]);
    const toggle = await screen.findByRole('button', { name: /Terminés/ });
    expect(toggle).toHaveAttribute('aria-pressed', 'false');
    expect(screen.queryByText('Cours terminé')).toBeNull();
    expect(screen.getByText('3 cours')).toBeInTheDocument();

    await userEvent.click(toggle);
    expect(await screen.findByText('Cours terminé')).toBeInTheDocument();
    expect(toggle).toHaveAttribute('aria-pressed', 'true');
    // Only the completed one carries the badge.
    expect(screen.getByText('Terminé')).toHaveClass('badge-done');
    expect(screen.getByText('4 cours')).toBeInTheDocument();
  });

  it('offer no toggle when nothing is completed', async () => {
    renderCatalogue([enrolled('todo', 'Cours à commencer', 0)]);
    expect(await screen.findByText('4 cours')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Terminés/ })).toBeNull();
  });
});

describe('catalogue with only completed courses left', () => {
  const allDone = [
    enrolled('done', 'Cours terminé', 4),
    enrolled('todo', 'Cours à commencer', 4),
    enrolled('old', 'Cours arrêté', 4),
    enrolled('new', 'Cours commencé', 4),
  ];

  it('congratulates the learner and shows the completed courses on demand', async () => {
    renderCatalogue(allDone);
    expect(await screen.findByText('Bravo, vous avez terminé tous les cours !')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Afficher les cours terminés' }));
    expect(await screen.findByText('4 cours')).toBeInTheDocument();
  });

  it('keeps « Aucun cours trouvé » for a search without result', async () => {
    renderCatalogue(allDone);
    await userEvent.type(await screen.findByRole('searchbox'), 'zzz');
    expect(await screen.findByText('Aucun cours trouvé')).toBeInTheDocument();
  });
});

describe('catalogue courses locked by a path', () => {
  const devops: MyPath = {
    slug: 'devops',
    title: 'DevOps',
    kind: 'course',
    enrolledAt: '2026-12-01T00:00:00Z',
    courses: [
      { slug: 'todo', status: 'available' },
      { slug: 'old', status: 'locked' },
    ],
  };

  it('are marked and never offered to resume', async () => {
    renderCatalogue([enrolled('old', 'Cours arrêté', 0)], [devops]);
    expect(await screen.findByRole('link', { name: 'Cours arrêté — verrouillé' })).toBeInTheDocument();
    expect(screen.getAllByText('Verrouillé')).toHaveLength(1);
    expect(screen.queryByText('Reprendre')).toBeNull();
  });

  it('stay open once started', async () => {
    renderCatalogue([enrolled('old', 'Cours arrêté', 1, '2026-12-02 09:00:00+00')], [devops]);
    expect(await screen.findByText('Reprendre')).toBeInTheDocument();
    expect(screen.queryByText('Verrouillé')).toBeNull();
  });
});
