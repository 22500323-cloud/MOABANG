
import { useEffect, useState } from 'react';
import BoardHeader from './components/BoardHeader';
import PostList from './components/PostList';
import PostDetail from './components/PostDetail';
import PostForm from './components/PostForm';
import './App.css';

const DEFAULT_CATEGORIES = [
  { categoryId: 1, name: '공지' },
  { categoryId: 2, name: '공간 대여' },
  { categoryId: 3, name: '행사/공연' },
  { categoryId: 4, name: '학회/동아리' },
  { categoryId: 5, name: '분실물' },
];

export default function App() {
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const [posts, setPosts] = useState([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState(null);
  const [formMode, setFormMode] = useState(null);
  const [keyword, setKeyword] = useState('');
  const [selectedPostId, setSelectedPostId] = useState(null);

  // 카테고리와 게시글 조회
  useEffect(() => {
    fetch('/api/categories')
      .then((res) => {
        if (!res.ok) throw new Error('카테고리 조회 실패');
        return res.json();
      })
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setCategories(data);
        }
      })
      .catch((error) => console.error(error));

    fetch('/api/posts')
      .then((res) => {
        if (!res.ok) throw new Error('게시글 조회 실패');
        return res.json();
      })
      .then((data) => {
        setPosts(data);
      })
      .catch((error) => console.error(error));
  }, []);

  // 카테고리 선택
  const handleSelectCategory = (categoryId) => {
    setSelectedCategoryId(categoryId);
    setSelectedPostId(null);
  };

  // 검색
  const handleSearch = (value) => {
    setKeyword(value);
    setSelectedPostId(null);
  };

  // 게시글 등록
  const handleCreatePost = async (data) => {
    try {
      const response = await fetch('/api/posts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error('게시글 등록에 실패했습니다.');
      }

      alert('게시글이 등록되었습니다!');
      setFormMode(null);

      const listResponse = await fetch('/api/posts');

      if (!listResponse.ok) {
        throw new Error('게시글 목록 조회에 실패했습니다.');
      }

      const updatedPosts = await listResponse.json();
      setPosts(updatedPosts);
    } catch (error) {
      alert(error.message);
    }
  };

  // 게시글 수정
  const handleUpdatePost = async (data) => {
    try {
      const response = await fetch(`/api/posts/${selectedPostId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error('게시글 수정에 실패했습니다.');
      }

      const listResponse = await fetch('/api/posts');

      if (!listResponse.ok) {
        throw new Error('게시글 목록 조회에 실패했습니다.');
      }

      const updatedPosts = await listResponse.json();
      setPosts(updatedPosts);
      setFormMode(null);

      alert('게시글이 수정되었습니다!');
    } catch (error) {
      alert(error.message);
    }
  };

  const selectedCategoryName =
    categories.find((c) => c.categoryId === selectedCategoryId)?.name || '전체';

  const selectedPost = posts.find(
    (post) => post.id === selectedPostId
  );

  return (
    <div className="app-container">
      <BoardHeader
        categories={categories}
        selectedCategoryId={selectedCategoryId}
        onSelectCategory={handleSelectCategory}
        keyword={keyword}
        onSearch={handleSearch}
      />

      <main className="board-content">
        <button
          type="button"
          onClick={() => {
            setSelectedPostId(null);
            setFormMode('create');
          }}
        >
          게시글 등록
        </button>

        <div className="filter-status">
          <span>
            현재 카테고리: <strong>{selectedCategoryName}</strong>
          </span>

          {keyword && (
            <span className="keyword-tag">
              검색어: <strong>"{keyword}"</strong>
            </span>
          )}
        </div>

        {formMode ? (
          <PostForm
            post={formMode === 'edit' ? selectedPost : null}
            onSubmit={
              formMode === 'edit' ? handleUpdatePost : handleCreatePost
            }
            onCancel={() => setFormMode(null)}
          />
        ) : selectedPostId === null ? (
          <PostList
            posts={posts}
            categories={categories}
            selectedCategoryId={selectedCategoryId}
            keyword={keyword}
            onSelectPost={setSelectedPostId}
          />
        ) : selectedPost ? (
          <PostDetail
            post={selectedPost}
            categories={categories}
            onBack={() => setSelectedPostId(null)}
            onEdit={() => setFormMode('edit')}
          />
        ) : (
          <p>게시글을 찾을 수 없습니다.</p>
        )}
      </main>
    </div>
  );
}
