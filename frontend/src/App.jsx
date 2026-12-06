import { useCallback, useEffect, useState } from "react";
import BoardHeader from "./components/BoardHeader";
import PostList from "./components/PostList";
import PostForm from "./components/PostForm";
import PostDetail from "./components/PostDetail";
import { getCategories } from "./api/categoryApi";
import { getPosts, createPost, updatePost, deletePost } from "./api/postApi";
import "./App.css";
import AuthForm from "./components/AuthForm";
import { TOKEN_KEY, USER_KEY, getErrorMessage } from "./api/client";
import "./components/PostStatus.css";

// 새로고침해도 로그인 유지: localStorage에 저장된 사용자 정보 읽기
const loadSavedUser = () => {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY));
  } catch {
    return null;
  }
};

function App() {
  const [categories, setCategories] = useState([]);
  const [posts, setPosts] = useState([]); // mockPosts 대신 빈 배열로 시작
  const [loading, setLoading] = useState(false); // 불러오는 중 여부
  const [error, setError] = useState(""); // 불러오기 실패 메시지
  const [selectedCategoryId, setSelectedCategoryId] = useState(null);
  const [keyword, setKeyword] = useState("");
  const [sort, setSort] = useState("latest"); // 'latest' | 'deadline'
  const [formMode, setFormMode] = useState(null);
  const [selectedPostId, setSelectedPostId] = useState(null);
  const [user, setUser] = useState(loadSavedUser); // 로그인한 사용자 (없으면 null)
  const [authMode, setAuthMode] = useState(null); // null | 'login' | 'signup'

  // 토큰 만료 등으로 401이 오면(1단계 인터셉터가 보내는 이벤트) 로그아웃 상태로
  useEffect(() => {
    const handleForcedLogout = () => setUser(null);
    window.addEventListener("auth:logout", handleForcedLogout);
    return () => window.removeEventListener("auth:logout", handleForcedLogout);
  }, []);

  // 로그인·회원가입 화면 열기
  const openAuth = (mode) => {
    setAuthMode(mode);
    setFormMode(null);
    setSelectedPostId(null);
  };

  // 로그인·회원가입 성공 → 토큰과 사용자 정보 저장
  const handleAuthSuccess = (data) => {
    const loginUser = {
      userId: data.userId,
      email: data.email,
      name: data.name,
    };
    localStorage.setItem(TOKEN_KEY, data.token);
    localStorage.setItem(USER_KEY, JSON.stringify(loginUser));
    setUser(loginUser);
    setAuthMode(null);
  };

  // 로그아웃
  const handleLogout = () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setUser(null);
    setFormMode(null);
  };

  // 카테고리 불러오기 (처음 한 번)
  useEffect(() => {
    getCategories()
      .then(setCategories)
      .catch((err) => console.error(err));
  }, []);

  // 게시글 목록 불러오기 (서버에서 검색 조건으로 걸러서 받음)
  const loadPosts = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getPosts(
        {
          categoryId: selectedCategoryId,
          keyword,
          sort,
        },
        [selectedCategoryId, keyword, sort],
      );
      setPosts(data);
    } catch (err) {
      setError(getErrorMessage(err, "게시글을 불러오지 못했습니다."));
    } finally {
      setLoading(false);
    }
  }, [selectedCategoryId, keyword,sort]);

  // 카테고리나 검색어가 바뀔 때마다 다시 불러오기
  useEffect(() => {
    loadPosts();
  }, [loadPosts]);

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
      await createPost(postData);
      alert("게시글이 등록되었습니다.");
      setFormMode(null);
      await loadPosts(); // 서버에서 목록 다시 불러오기
    } catch (err) {
      alert(getErrorMessage(err, "게시글 등록에 실패했습니다."));
    }
  };

  // 게시글 수정
  const handleUpdatePost = async (postData) => {
    try {
      await updatePost(selectedPostId, postData);
      alert("게시글이 수정되었습니다.");
      setFormMode(null);
      await loadPosts();
    } catch (err) {
      alert(getErrorMessage(err, "게시글 수정에 실패했습니다."));
    }
  };

  // 게시글 삭제
  const handleDeletePost = async (postId) => {
    if (!window.confirm("정말 게시글을 삭제하시겠습니까?")) {
      return;
    }
    try {
      await deletePost(postId);
      alert("게시글이 삭제되었습니다.");
      setSelectedPostId(null);
      await loadPosts();
    } catch (err) {
      alert(getErrorMessage(err, "게시글 삭제에 실패했습니다."));
    }
  };

  const selectedPost = posts.find((post) => post.id === selectedPostId);

  // 목록 영역: 로딩 중 / 에러 / 목록
  const renderList = () => {
    if (loading) {
      return (
        <div className="placeholder-box">
          <p>게시글을 불러오는 중입니다…</p>
        </div>
      );
    }
    if (error) {
      return (
        <div className="placeholder-box">
          <p>{error}</p>
        </div>
      );
    }
    return (
      <PostList
        posts={posts}
        categories={categories}
        onSelectPost={setSelectedPostId}
      />
    );
  };

  return (
    <div className="app-container">
      <BoardHeader
        categories={categories}
        selectedCategoryId={selectedCategoryId}
        onSelectCategory={handleSelectCategory}
        keyword={keyword}
        onSearch={handleSearch}
        user={user}
        onLogin={() => openAuth("login")}
        onSignup={() => openAuth("signup")}
        onLogout={handleLogout}
      />

      <main className="board-content">
        {authMode ? (
          <AuthForm
            mode={authMode}
            onSuccess={handleAuthSuccess}
            onSwitchMode={() =>
              setAuthMode(authMode === "login" ? "signup" : "login")
            }
            onCancel={() => setAuthMode(null)}
          />
        ) : (
          <>
            <div className="board-top">
              {!formMode && !selectedPostId && (
                <select
                  className="sort-select"
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  aria-label="정렬 기준"
                >
                  <option value="latest">최신순</option>
                  <option value="deadline">마감 임박순</option>
                </select>
              )}

              {user && !formMode && !selectedPostId && (
                <button
                  type="button"
                  className="post-create-button"
                  onClick={() => setFormMode("create")}
                >
                  게시글 등록
                </button>
              )}
            </div>

            {formMode && (
              <PostForm
                post={formMode === "edit" ? selectedPost : null}
                categories={categories}
                onSubmit={
                  formMode === "edit" ? handleUpdatePost : handleCreatePost
                }
                onCancel={() => setFormMode(null)}
              />
            )}

            {!formMode && selectedPostId && (
              <PostDetail
                post={selectedPost}
                categories={categories}
                canEdit={Boolean(user)}
                onBack={() => setSelectedPostId(null)}
                onEdit={() => setFormMode('edit')}
                onDelete={handleDeletePost}
              />
            )}

            {!formMode && !selectedPostId && renderList()}
          </>
        )}
      </main>
    </div>
  );
}

export default App;
