import { useEffect, useState } from 'react';
import BoardHeader from './components/BoardHeader';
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
  const [selectedCategoryId, setSelectedCategoryId] = useState(null);
  const [keyword, setKeyword] = useState('');

  useEffect(() => {
    const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';

    fetch(`${apiBaseUrl}/api/categories`)
        .then((res) => {
          if (!res.ok) throw new Error('카테고리 조회 실패');
          return res.json();
        })
        .then((data) => {
          if (Array.isArray(data) && data.length > 0) {
            setCategories(data);
          }
        })
        .catch(() => {
          // 배포 환경 등 로컬 백엔드 미연결 시 기본 카테고리 유지
        });
  }, []);

  const selectedCategoryName =
      categories.find((c) => c.categoryId === selectedCategoryId)?.name || '전체';

  return (
      <div className="app-container">
        <BoardHeader
            categories={categories}
            selectedCategoryId={selectedCategoryId}
            onSelectCategory={setSelectedCategoryId}
            keyword={keyword}
            onSearch={setKeyword}
        />

        <main className="board-content">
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

          <div className="placeholder-box">
            <p>게시글 목록 영역 (팀원 구현 파트 연동 예정)</p>
            <p className="sub-text">
              선택된 필터 조건(categoryId: {selectedCategoryId ?? '전체'}, keyword:{' '}
              {keyword || '없음'})이 이 영역으로 전달됩니다.
            </p>
          </div>
        </main>
      </div>
  );
}