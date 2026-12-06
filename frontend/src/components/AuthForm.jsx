import { useState } from 'react';
import { login, signup } from '../api/authApi';
import { getErrorMessage } from '../api/client';
import './Post.css';
import './Auth.css';

// mode: 'login' | 'signup'
export default function AuthForm({ mode, onSuccess, onSwitchMode, onCancel }) {
  const isSignup = mode === 'signup';

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password || (isSignup && !name.trim())) {
      setError(isSignup ? '이름, 이메일, 비밀번호를 모두 입력해 주세요.' : '이메일과 비밀번호를 입력해 주세요.');
      return;
    }

    setSubmitting(true);
    try {
      const data = isSignup
        ? await signup({ name: name.trim(), email: email.trim(), password })
        : await login({ email: email.trim(), password });
      onSuccess(data);
    } catch (err) {
      const fallback = isSignup
        ? '회원가입에 실패했습니다. 이미 가입된 이메일인지 확인해 주세요.'
        : '이메일 또는 비밀번호가 올바르지 않습니다.';
      // 4xx는 서버 메시지를 그대로, 500 등은 알아보기 쉬운 기본 문구로
      const status = err.response?.status;
      setError(status && status < 500 ? getErrorMessage(err, fallback) : fallback);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="post-form auth-form" onSubmit={handleSubmit}>
      <h2>{isSignup ? '회원가입' : '로그인'}</h2>

      {isSignup && (
        <>
          <label htmlFor="auth-name">이름</label>
          <input
            id="auth-name"
            type="text"
            value={name}
            maxLength={50}
            placeholder="이름을 입력하세요."
            onChange={(e) => setName(e.target.value)}
          />
        </>
      )}

      <label htmlFor="auth-email">이메일</label>
      <input
        id="auth-email"
        type="email"
        value={email}
        autoComplete="email"
        placeholder="example@handong.ac.kr"
        onChange={(e) => setEmail(e.target.value)}
      />

      <label htmlFor="auth-password">비밀번호</label>
      <input
        id="auth-password"
        type="password"
        value={password}
        autoComplete={isSignup ? 'new-password' : 'current-password'}
        placeholder="비밀번호를 입력하세요."
        onChange={(e) => setPassword(e.target.value)}
      />

      {error && <p className="form-error">{error}</p>}

      <div className="form-actions">
        <button type="button" onClick={onCancel}>
          취소
        </button>
        <button type="submit" disabled={submitting}>
          {submitting ? '처리 중…' : isSignup ? '가입하기' : '로그인'}
        </button>
      </div>

      <p className="auth-switch">
        {isSignup ? '이미 계정이 있나요?' : '아직 계정이 없나요?'}
        <button type="button" onClick={onSwitchMode}>
          {isSignup ? '로그인' : '회원가입'}
        </button>
      </p>
    </form>
  );
}