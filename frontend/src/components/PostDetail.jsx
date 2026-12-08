import { formatDate } from './PostList';
import './Post.css';

// 게시글 상세 화면
export default function PostDetail({
  post,
  categories,
  onBack,
  onEdit,
  onDelete,
}) {
  if (!post) {
    return (
      <div className="placeholder-box">
        <p>존재하지 않는 게시글입니다.</p>
        <button type="button" className="post-back" onClick={onBack}>
          ← 목록으로
        </button>
      </div>
    );
  }

  const categoryName = categories.find(
    (c) => c.categoryId === post.categoryId
  )?.name;

  return (
    <article className="post-detail">
      <button type="button" className="post-back" onClick={onBack}>
        ← 목록으로
      </button>

      {categoryName && (
        <span className="post-badge">{categoryName}</span>
      )}

      <h2 className="post-detail-title">{post.title}</h2>

      <span className="post-meta">
        작성일 {formatDate(post.createdAt)}
      </span>

      {post.imagePath && (
        <img
          className="post-detail-image"
          src={post.imagePath}
          alt={post.title}
        />
      )}

      <p className="post-detail-content">{post.content}</p>

      <div className="post-detail-actions">
        <button type="button" onClick={onEdit}>
          게시글 수정
        </button>

        <button type="button" onClick={() => onDelete(post.id)}>
          게시글 삭제
        </button>
      </div>
    </article>
  );
}
