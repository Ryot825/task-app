import { useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { CATEGORY_LABELS, PRIORITY_LABELS, type Category, type Priority, type Task, type TaskInput } from '../types';

interface Props {
  initial?: Task;
  defaultCategory?: Category;
  knownTags: string[];
  onSubmit: (input: TaskInput) => void;
  onCancel: () => void;
}

function parseTags(text: string): string[] {
  return text.split(/[,、\s]+/).map((t) => t.trim()).filter(Boolean);
}

export function TaskForm({ initial, defaultCategory = 'private', knownTags, onSubmit, onCancel }: Props) {
  const [title, setTitle] = useState(initial?.title ?? '');
  const [memo, setMemo] = useState(initial?.memo ?? '');
  const [dueDate, setDueDate] = useState(initial?.dueDate ?? '');
  const [priority, setPriority] = useState<Priority>(initial?.priority ?? 'medium');
  const [category, setCategory] = useState<Category>(initial?.category ?? defaultCategory);
  const [tagText, setTagText] = useState(initial?.tags.join(', ') ?? '');
  const titleRef = useRef<HTMLInputElement>(null);
  const id = useId();

  useEffect(() => {
    titleRef.current?.focus();
  }, []);

  const currentTags = parseTags(tagText);
  const suggestions = knownTags.filter((t) => !currentTags.includes(t));

  // フォーム送信が禁止された環境（プレビューの sandbox）でも動くよう、送信はボタン/Enter で直接処理する
  const submit = () => {
    if (!title.trim()) return;
    onSubmit({ title, memo, dueDate: dueDate || undefined, priority, category, tags: currentTags });
  };
  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    submit();
  };
  const submitOnEnter = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
      e.preventDefault();
      submit();
    }
  };

  return (
    <form className="task-form" onSubmit={handleSubmit} aria-label={initial ? 'タスクを編集' : 'タスクを追加'}>
      <h2>{initial ? 'タスクを編集' : '新しいタスク'}</h2>

      <fieldset className="segmented" aria-label="分類">
        {(Object.keys(CATEGORY_LABELS) as Category[]).map((c) => (
          <label key={c} className={`seg seg-${c} ${category === c ? 'active' : ''}`}>
            <input type="radio" name={`${id}-category`} value={c} checked={category === c} onChange={() => setCategory(c)} />
            {CATEGORY_LABELS[c]}
          </label>
        ))}
      </fieldset>

      <label className="field">
        <span>タイトル</span>
        <input ref={titleRef} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="例: 牛乳を買う" required enterKeyHint="done" onKeyDown={submitOnEnter} />
      </label>

      <label className="field">
        <span>メモ</span>
        <textarea value={memo} onChange={(e) => setMemo(e.target.value)} rows={2} />
      </label>

      <div className="field-row">
        <label className="field">
          <span>期限</span>
          <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
        </label>
        <fieldset className="field">
          <span>優先度</span>
          <div className="segmented small" aria-label="優先度">
            {(['high', 'medium', 'low'] as Priority[]).map((p) => (
              <label key={p} className={`seg prio-${p} ${priority === p ? 'active' : ''}`}>
                <input type="radio" name={`${id}-priority`} value={p} checked={priority === p} onChange={() => setPriority(p)} />
                {PRIORITY_LABELS[p]}
              </label>
            ))}
          </div>
        </fieldset>
      </div>

      <label className="field">
        <span>タグ（カンマ・スペース区切り）</span>
        <input value={tagText} onChange={(e) => setTagText(e.target.value)} placeholder="例: 買い物, 会議" autoCapitalize="off" />
      </label>
      {suggestions.length > 0 && (
        <div className="tag-suggestions">
          {suggestions.map((t) => (
            <button type="button" key={t} className="chip" onClick={() => setTagText([...currentTags, t].join(', '))}>
              + {t}
            </button>
          ))}
        </div>
      )}

      <div className="form-actions">
        <button type="button" className="btn" onClick={onCancel}>キャンセル</button>
        <button type="button" className="btn primary" disabled={!title.trim()} onClick={submit}>{initial ? '保存' : '追加'}</button>
      </div>
    </form>
  );
}
