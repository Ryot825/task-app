import { useState } from 'react';
import { CATEGORY_LABELS, PRIORITY_LABELS, type Category, type Priority } from '../types';
import type { SortKey, StatusFilter, TaskFilters } from '../utils/filterTasks';

interface Props {
  filters: TaskFilters;
  onChange: (next: TaskFilters) => void;
  counts: Record<Category | 'all', number>;
  tags: string[];
}

const STATUS_LABELS: Record<StatusFilter, string> = { active: '未完了', completed: '完了', all: 'すべて' };
const SORT_LABELS: Record<SortKey, string> = { due: '期限順', priority: '優先度順', created: '作成順' };

export function FilterBar({ filters, onChange, counts, tags }: Props) {
  const [open, setOpen] = useState(false);
  const set = <K extends keyof TaskFilters>(key: K, value: TaskFilters[K]) => onChange({ ...filters, [key]: value });
  const categoryTabs: (Category | 'all')[] = ['all', 'private', 'work'];
  const activeDetailCount = (filters.priority !== 'all' ? 1 : 0) + (filters.tag ? 1 : 0);

  return (
    <div className="filter-bar">
      <nav className="tabs" role="tablist" aria-label="分類">
        {categoryTabs.map((c) => (
          <button
            key={c}
            role="tab"
            aria-selected={filters.category === c}
            className={`tab tab-${c} ${filters.category === c ? 'active' : ''}`}
            onClick={() => set('category', c)}
          >
            {c === 'all' ? 'すべて' : CATEGORY_LABELS[c]}
            <span className="count">{counts[c]}</span>
          </button>
        ))}
      </nav>

      <div className="search-row">
        <input
          type="search"
          className="search"
          placeholder="検索（タイトル・メモ・タグ）"
          value={filters.query}
          onChange={(e) => set('query', e.target.value)}
          aria-label="検索"
        />
        <button type="button" className={`btn filter-toggle ${open ? 'active' : ''}`} onClick={() => setOpen(!open)} aria-expanded={open}>
          絞り込み{activeDetailCount > 0 && <span className="count">{activeDetailCount}</span>}
        </button>
      </div>

      <div className="segmented status" aria-label="状態">
        {(Object.keys(STATUS_LABELS) as StatusFilter[]).map((s) => (
          <button key={s} type="button" className={`seg ${filters.status === s ? 'active' : ''}`} onClick={() => set('status', s)}>
            {STATUS_LABELS[s]}
          </button>
        ))}
      </div>

      {open && (
        <div className="filter-details">
          <label className="field">
            <span>優先度</span>
            <select value={filters.priority} onChange={(e) => set('priority', e.target.value as Priority | 'all')}>
              <option value="all">すべて</option>
              {(['high', 'medium', 'low'] as Priority[]).map((p) => (
                <option key={p} value={p}>{PRIORITY_LABELS[p]}</option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>タグ</span>
            <select value={filters.tag ?? ''} onChange={(e) => set('tag', e.target.value || null)}>
              <option value="">すべて</option>
              {tags.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>並び順</span>
            <select value={filters.sort} onChange={(e) => set('sort', e.target.value as SortKey)}>
              {(Object.keys(SORT_LABELS) as SortKey[]).map((s) => (
                <option key={s} value={s}>{SORT_LABELS[s]}</option>
              ))}
            </select>
          </label>
        </div>
      )}

      {filters.tag && (
        <div className="active-tag">
          タグ: <span className="chip">#{filters.tag}</span>
          <button type="button" className="link" onClick={() => set('tag', null)}>解除</button>
        </div>
      )}
    </div>
  );
}
