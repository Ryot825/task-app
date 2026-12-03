import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import App from '../App';
import { STORAGE_KEY } from '../store/storage';
import { TaskProvider } from '../store/TaskContext';

const renderApp = () =>
  render(
    <TaskProvider>
      <App />
    </TaskProvider>,
  );

async function addTask(user: ReturnType<typeof userEvent.setup>, title: string, opts: { work?: boolean; tags?: string } = {}) {
  await user.click(screen.getByRole('button', { name: 'タスクを追加' }));
  const form = screen.getByRole('form', { name: 'タスクを追加' });
  if (opts.work) await user.click(within(form).getByLabelText('仕事'));
  await user.type(within(form).getByLabelText('タイトル'), title);
  if (opts.tags) await user.type(within(form).getByLabelText(/タグ/), opts.tags);
  await user.click(within(form).getByRole('button', { name: '追加' }));
}

describe('App', () => {
  it('adds, filters by category, completes, edits, deletes and persists tasks', async () => {
    const user = userEvent.setup();
    const { unmount } = renderApp();

    await addTask(user, '牛乳を買う', { tags: '買い物' });
    await addTask(user, '資料作成', { work: true });
    expect(screen.getByText('牛乳を買う')).toBeInTheDocument();
    expect(screen.getByText('資料作成')).toBeInTheDocument();

    // タイトル欄で Enter でも追加できる
    await user.click(screen.getByRole('button', { name: 'タスクを追加' }));
    await user.type(screen.getByLabelText('タイトル'), 'Enterで追加{Enter}');
    expect(screen.getByText('Enterで追加')).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: /プライベート/ }));
    await user.click(screen.getByLabelText('Enterで追加 を完了にする'));
    await user.click(screen.getByRole('tab', { name: /すべて/ }));

    // カテゴリタブで絞り込み
    await user.click(screen.getByRole('tab', { name: /仕事/ }));
    expect(screen.queryByText('牛乳を買う')).not.toBeInTheDocument();
    expect(screen.getByText('資料作成')).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: /すべて/ }));

    // 検索
    await user.type(screen.getByLabelText('検索'), '牛乳');
    expect(screen.queryByText('資料作成')).not.toBeInTheDocument();
    await user.clear(screen.getByLabelText('検索'));

    // 完了 → 未完了フィルタでは消える
    await user.click(screen.getByLabelText('牛乳を買う を完了にする'));
    expect(screen.queryByText('牛乳を買う')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: '完了' }));
    expect(screen.getByText('牛乳を買う')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: '未完了' }));

    // 編集
    await user.click(screen.getByRole('button', { name: '資料作成 を編集' }));
    const form = screen.getByRole('form', { name: 'タスクを編集' });
    const title = within(form).getByLabelText('タイトル');
    await user.clear(title);
    await user.type(title, '企画書作成');
    await user.click(within(form).getByRole('button', { name: '保存' }));
    expect(screen.getByText('企画書作成')).toBeInTheDocument();

    // 永続化
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!)).toHaveLength(3);
    unmount();
    renderApp();
    expect(screen.getByText('企画書作成')).toBeInTheDocument();

    // 削除
    await user.click(screen.getByRole('button', { name: '企画書作成 を削除' }));
    const dialog = screen.getByRole('alertdialog');
    await user.click(within(dialog).getByRole('button', { name: 'キャンセル' }));
    expect(screen.getByText('企画書作成')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: '企画書作成 を削除' }));
    await user.click(within(screen.getByRole('alertdialog')).getByRole('button', { name: '削除' }));
    expect(screen.queryByText('企画書作成')).not.toBeInTheDocument();
  });

  it('shows due-date group headings only when sorted by due date', async () => {
    const user = userEvent.setup();
    const today = new Date();
    const ymd = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify([
        { id: '1', title: '今日の仕事', completed: false, priority: 'medium', category: 'work', tags: [], dueDate: ymd, createdAt: 'a', updatedAt: 'a' },
        { id: '2', title: 'いつか', completed: false, priority: 'low', category: 'private', tags: [], createdAt: 'b', updatedAt: 'b' },
      ]),
    );
    renderApp();

    const todayGroup = screen.getByRole('region', { name: /今日/ });
    expect(within(todayGroup).getByText('今日の仕事')).toBeInTheDocument();
    expect(within(screen.getByRole('region', { name: /期限なし/ })).getByText('いつか')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: '絞り込み' }));
    await user.selectOptions(screen.getByLabelText('並び順'), '優先度順');
    expect(screen.queryByRole('region', { name: /今日/ })).not.toBeInTheDocument();
    expect(screen.getByText('今日の仕事')).toBeInTheDocument();
  });
});
