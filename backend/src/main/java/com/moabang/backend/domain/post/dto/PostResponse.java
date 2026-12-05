package com.moabang.backend.domain.post.dto;

import com.moabang.backend.domain.post.Post;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter
public class PostResponse {

    private final Long id;
    private final String title;
    private final String content;
    private final LocalDateTime createdAt;
    private final Long categoryId;
    private final LocalDateTime deadline;
    private final boolean status;
    private final String imagePath;

    public PostResponse(Post post) {
        this.id = post.getId();
        this.title = post.getTitle();
        this.content = post.getContent();
        this.createdAt = post.getCreatedAt();
        this.categoryId = post.getCategory() != null
                ? post.getCategory().getCategoryId()
                : null;
        this.deadline = post.getDeadline();
        this.status = post.getStatus();
        this.imagePath = post.getImagePath();
    }
}
