import './Post.css';

export const formatDate = (value) => (value ? value.slice(0, 10).replaceAll('-', '.') : '');

// 게시글 목록: 서버가 검색·정렬해서 준 목록을 그대로 보여 준다.
export default function PostList({ posts, categories, onSelectPost }) {
  // 응답의 categoryName을 쓰고, 없으면 카테고리 목록에서 찾는다.
  const getCategoryName = (post) =>
    post.categoryName ?? categories.find((c) => c.categoryId === post.categoryId)?.name;

  if (posts.length === 0) {
    return (
      <div className="placeholder-box">
        <p>조건에 맞는 게시글이 없습니다.</p>
      </div>
    );
  }

  return (
    <ul className="post-list">
      {posts.map((post) => (
        <li key={post.id}>
          <button type="button" className="post-card" onClick={() => onSelectPost(post.id)}>
            {getCategoryName(post) && (
              <span className="post-badge">{getCategoryName(post)}</span>
            )}
            <h3 className="post-card-title">{post.title}</h3>
            <p className="post-card-preview">{post.content}</p>
            <span className="post-meta">{formatDate(post.createdAt)}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}