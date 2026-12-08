import './Post.css';

export const formatDate = (value) =>
  value ? value.slice(0, 10).replaceAll('-', '.') : '';

// 게시글 목록 (메인 피드)
export default function PostList({
  posts,
  categories,
  selectedCategoryId,
  keyword,
  onSelectPost,
}) {
  const categoryName = (id) =>
    categories.find((c) => c.categoryId === id)?.name;

  const filtered = posts
    .filter(
      (p) =>
        selectedCategoryId === null ||
        p.categoryId === selectedCategoryId
    )
    .filter((p) => p.title.includes(keyword))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  if (filtered.length === 0) {
    return (
      <div className="placeholder-box">
        <p>조건에 맞는 게시글이 없습니다.</p>
      </div>
    );
  }

  return (
    <ul className="post-list">
      {filtered.map((post) => (
        <li key={post.id}>
          <button
            type="button"
            className="post-card"
            onClick={() => onSelectPost(post.id)}
          >
            {categoryName(post.categoryId) && (
              <span className="post-badge">
                {categoryName(post.categoryId)}
              </span>
            )}

            <h3 className="post-card-title">{post.title}</h3>

            {post.imagePath && (
              <img
                className="post-card-image"
                src={post.imagePath}
                alt={post.title}
              />
            )}

            <p className="post-card-preview">{post.content}</p>

            <span className="post-meta">
              {formatDate(post.createdAt)}
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}
