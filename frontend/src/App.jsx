import { useEffect, useState } from 'react';
import BoardHeader from './components/BoardHeader';
import PostList from './components/PostList';
import PostForm from './components/PostForm';
import PostDetail from './components/PostDetail';
import { mockPosts } from './mock/posts';
import './App.css';

function App() {
  const [categories, setCategories] = useState([]);
  const [posts, setPosts] = useState(
    mockPosts.map((post) => ({
      ...post,
      id: `mock-${post.id}`,
      isMock: true,
    }))
  );
  const [selectedCategoryId, setSelectedCategoryId] = useState(null);
  const [formMode, setFormMode] = useState(null);
  const [keyword, setKeyword] = useState('');
  const [selectedPostId, setSelectedPostId] = useState(null);

  // 카테고리 불러오기
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await fetch('/api/categories');

        if (!response.ok) {
          throw new Error('카테고리를 불러오지 못했습니다.');
        }

        const data = await response.json();
        setCategories(data);
      } catch (error) {
        console.error(error);
      }
    };

    fetchCategories();
  }, []);

  // 실제 DB 게시글 불러오기 + 기본 예시 게시글 유지
  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const response = await fetch('/api/posts');

        if (!response.ok) {
          throw new Error('게시글을 불러오지 못했습니다.');
        }

        const data = await response.json();

        const examplePosts = mockPosts.map((post) => ({
          ...post,
          id: `mock-${post.id}`,
          isMock: true,
        }));

        setPosts([...data, ...examplePosts]);
      } catch (error) {
        console.error(error);
      }
    };

    fetchPosts();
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
  const handleCreatePost = async (postData) => {
    try {
      const response = await fetch('/api/posts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(postData),
      });

      if (!response.ok) {
        throw new Error('게시글 등록에 실패했습니다.');
      }

      const newPostId = await response.json();

      const newPost = {
        id: newPostId,
        ...postData,
        createdAt: new Date().toISOString(),
      };

      setPosts((prev) => [newPost, ...prev]);
      alert('게시글이 등록되었습니다.');
      setFormMode(null);
    } catch (error) {
      alert(error.message);
    }
  };

  // 게시글 수정
  const handleUpdatePost = async (postData) => {
    try {
      // 기본 예시 게시글은 화면에서만 수정
      if (selectedPost?.isMock) {
        setPosts((prev) =>
          prev.map((post) =>
            post.id === selectedPostId
              ? { ...post, ...postData }
              : post
          )
        );

        alert('예시 게시글이 수정되었습니다.');
        setFormMode(null);
        return;
      }

      const response = await fetch(`/api/posts/${selectedPostId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(postData),
      });

      if (!response.ok) {
        throw new Error('게시글 수정에 실패했습니다.');
      }

      setPosts((prev) =>
        prev.map((post) =>
          post.id === selectedPostId
            ? { ...post, ...postData }
            : post
        )
      );

      alert('게시글이 수정되었습니다.');
      setFormMode(null);
    } catch (error) {
      alert(error.message);
    }
  };

  // 게시글 삭제
  const handleDeletePost = async (postId) => {
    if (!window.confirm('정말 게시글을 삭제하시겠습니까?')) {
      return;
    }

    try {
      const targetPost = posts.find((post) => post.id === postId);

      // 기본 예시 게시글은 화면에서만 삭제
      if (targetPost?.isMock) {
        setPosts((prev) => prev.filter((post) => post.id !== postId));
        setSelectedPostId(null);
        alert('예시 게시글이 삭제되었습니다.');
        return;
      }

      const response = await fetch(`/api/posts/${postId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('게시글 삭제에 실패했습니다.');
      }

      setPosts((prev) => prev.filter((post) => post.id !== postId));
      setSelectedPostId(null);
      alert('게시글이 삭제되었습니다.');
    } catch (error) {
      alert(error.message);
    }
  };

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
        <div className="board-top">
          {!formMode && !selectedPostId && (
            <button
              type="button"
              className="post-create-button"
              onClick={() => setFormMode('create')}
            >
              게시글 등록
            </button>
          )}
        </div>

        {formMode && (
          <PostForm
            post={formMode === 'edit' ? selectedPost : null}
            categories={categories}
            onSubmit={
              formMode === 'edit'
                ? handleUpdatePost
                : handleCreatePost
            }
            onCancel={() => setFormMode(null)}
          />
        )}

        {!formMode && selectedPostId && selectedPost && (
          <PostDetail
            post={selectedPost}
            categories={categories}
            onBack={() => setSelectedPostId(null)}
            onEdit={() => setFormMode('edit')}
            onDelete={handleDeletePost}
          />
        )}

        {!formMode && !selectedPostId && (
          <PostList
            posts={posts}
            categories={categories}
            selectedCategoryId={selectedCategoryId}
            keyword={keyword}
            onSelectPost={setSelectedPostId}
          />
        )}
      </main>
    </div>
  );
}

export default App;
