package com.moabang.backend.domain.post;

import com.moabang.backend.domain.category.Category;
import com.moabang.backend.domain.category.CategoryRepository;
import com.moabang.backend.domain.post.dto.PostRequest;
import com.moabang.backend.domain.post.dto.PostResponse;
import com.moabang.backend.global.exception.CustomException;
import com.moabang.backend.global.exception.ErrorCode;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class PostService {

    private final PostRepository postRepository;
    private final CategoryRepository categoryRepository;

    // 게시글 등록
    public Long createPost(PostRequest request) {
        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new CustomException(ErrorCode.CATEGORY_NOT_FOUND));

        Post post = Post.builder()
                .title(request.getTitle())
                .content(request.getContent())
                .category(category)
                .imagePath(request.getImagePath())
                .deadline(request.getDeadline())
                .build();

        return postRepository.save(post).getId();
    }

    // 게시글 수정
    public void updatePost(Long id, PostRequest request) {
        Post post = postRepository.findById(id)
                .orElseThrow(() -> new CustomException(ErrorCode.POST_NOT_FOUND));

        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new CustomException(ErrorCode.CATEGORY_NOT_FOUND));

        post.update(
                category,
                request.getTitle(),
                request.getContent(),
                request.getImagePath(),
                request.getDeadline()
        );
    }

    // 게시글 삭제
    public void deletePost(Long id) {
        Post post = postRepository.findById(id)
                .orElseThrow(() -> new CustomException(ErrorCode.POST_NOT_FOUND));

        postRepository.delete(post);
    }

    // 전체 게시글 조회
    @Transactional(readOnly = true)
    public List<PostResponse> getPosts() {
        return postRepository.findAll().stream()
                .map(PostResponse::new)
                .toList();
    }

    // 게시글 상세 조회
    @Transactional(readOnly = true)
    public PostResponse getPost(Long id) {
        Post post = postRepository.findById(id)
                .orElseThrow(() -> new CustomException(ErrorCode.POST_NOT_FOUND));

        return new PostResponse(post);
    }

    // 제목 검색
    @Transactional(readOnly = true)
    public List<PostResponse> getPosts(String keyword) {
        List<Post> posts;

        if (keyword == null || keyword.isBlank()) {
            posts = postRepository.findAll();
        } else {
            posts = postRepository.findByTitleContaining(keyword);
        }

        return posts.stream()
                .map(PostResponse::new)
                .toList();
    }
}
