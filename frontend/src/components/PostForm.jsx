import { useState } from 'react';
import './Post.css';

export default function PostForm({ post, categories, onSubmit, onCancel }) {
  const isEdit = Boolean(post);

  const [title, setTitle] = useState(post?.title || '');
  const [content, setContent] = useState(post?.content || '');
  const [categoryId, setCategoryId] = useState(
    post?.categoryId ?? categories[0]?.categoryId ?? ''
  );
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!title.trim() || !content.trim() || !categoryId) {
      setError('카테고리, 제목, 내용을 모두 입력해 주세요.');
      return;
    }

    onSubmit({
      title: title.trim(),
      content: content.trim(),
      categoryId: Number(categoryId),
    });
  };

  return (
    <form className="post-form" onSubmit={handleSubmit}>
      <h2>{isEdit ? '게시글 수정' : '게시글 등록'}</h2>

      <label htmlFor="post-category">카테고리</label>
      <select
        id="post-category"
        value={categoryId}
        onChange={(e) => setCategoryId(e.target.value)}
      >
        {categories.map((category) => (
          <option key={category.categoryId} value={category.categoryId}>
            {category.name}
          </option>
        ))}
      </select>

      <label htmlFor="post-title">제목</label>
      <input
        id="post-title"
        type="text"
        value={title}
        maxLength={120}
        placeholder="제목을 입력하세요."
        onChange={(e) => setTitle(e.target.value)}
      />

      <label htmlFor="post-content">내용</label>
      <textarea
        id="post-content"
        value={content}
        rows={10}
        placeholder="내용을 입력하세요."
        onChange={(e) => setContent(e.target.value)}
      />

      {error && <p className="form-error">{error}</p>}

      <div className="form-actions">
        <button type="button" onClick={onCancel}>
          취소
        </button>
        <button type="submit">
          {isEdit ? '수정 완료' : '등록하기'}
        </button>
      </div>
    </form>
  );
}
